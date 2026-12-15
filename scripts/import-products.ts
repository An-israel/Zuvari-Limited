/**
 * Import products from a CSV, keyed by SKU. Re-running updates and never duplicates.
 *   npm run products:import -- --file catalogue/products.csv                 # dry run (default)
 *   npm run products:import -- --file catalogue/products.csv --apply --sample # first 10 as DRAFT for approval
 *   npm run products:import -- --file catalogue/products.csv --apply         # full import
 * Failed rows go to reports/failed_rows.csv with the reason, for the owner to fix and re-run.
 * Products edited in the Shopify admin since the last import are skipped with a warning (use --force to override).
 */
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { getConfig, parseArgs } from './lib/config.js';
import { createLogger } from './lib/logger.js';
import { ShopifyClient } from './lib/shopify.js';
import { COL, readCsv, writeCsv, type Row } from './lib/csv.js';
import { groupProducts, isTrue, type ProductDraft } from './lib/products.js';
import { summarise, validateProducts } from './lib/validate.js';
import { uploadLocalImage } from './lib/stage-upload.js';
import { BATCH_SIZE, chunk } from './lib/images.js';

const log = createLogger('import-products');
const { flags, values } = parseArgs();
const apply = flags.has('apply');
const force = flags.has('force');
const sample = flags.has('sample');
const file = values.file ?? 'catalogue/zuvgo_products_template.csv';
const csvDir = resolve(dirname(file));
const OPTIMISTIC_TOLERANCE_MS = 120_000;

const rows = readCsv(file);
let products = groupProducts(rows);
const issues = validateProducts(products, { csvDir });
const { errors, warnings } = summarise(issues);
log.info(`Validation: ${errors} error(s), ${warnings} warning(s).`);
const badHandles = new Set(issues.filter((i) => i.severity === 'ERROR').map((i) => i.handle));
if (badHandles.size) log.warn(`${badHandles.size} product(s) have errors and will be skipped: ${[...badHandles].join(', ')}`);
products = products.filter((p) => !badHandles.has(p.handle));
if (sample) products = products.slice(0, 10);

const client = new ShopifyClient(getConfig(), log);
const failed: { product: ProductDraft; reason: string }[] = [];
const counts = { created: 0, updated: 0, skipped: 0, failed: badHandles.size };

const locationId = await client.cached('location', async () => {
  const d = await client.graphql<{ locations: { nodes: { id: string }[] } }>(`{ locations(first: 1, query: "active:true") { nodes { id } } }`);
  if (!d.locations.nodes[0]) throw new Error('No active location found for inventory.');
  return d.locations.nodes[0].id;
});

async function findExisting(sku: string) {
  const d = await client.graphql<{ productVariants: { nodes: { product: { id: string; updatedAt: string; syncedAt: { value: string } | null } }[] } }>(
    `query($q: String!) { productVariants(first: 1, query: $q) { nodes { product { id updatedAt syncedAt: metafield(namespace: "zuvgo_import", key: "synced_at") { value } } } } }`,
    { q: `sku:${JSON.stringify(sku)}` });
  return d.productVariants.nodes[0]?.product;
}

function buildInput(p: ProductDraft, imageUrls: string[]) {
  const hasOptions = p.optionNames.length > 0;
  const optionNames = hasOptions ? p.optionNames : ['Title'];
  const optionValues = optionNames.map((_, i) => [...new Set(p.variants.map((v) => (hasOptions ? v.optionValues[i] : 'Default Title')))]);
  const meta = (key: string, type: string, value: string) => (value.trim() ? [{ namespace: 'custom', key, type, value: value.trim() }] : []);
  const richText = (t: string) => JSON.stringify({ type: 'root', children: t.split(/\n{1,}/).filter(Boolean).map((line) => ({ type: 'paragraph', children: [{ type: 'text', value: line.replace(/<[^>]*>/g, '') }] })) });
  return {
    title: p.title, handle: p.handle, descriptionHtml: p.bodyHtml, vendor: p.vendor || 'ZUVGO', productType: p.type, tags: p.tags,
    status: sample ? 'DRAFT' : p.status,
    seo: { title: p.seoTitle || undefined, description: p.seoDescription || undefined },
    metafields: [
      ...meta('benefit', 'single_line_text_field', p.meta.benefit), ...meta('solves', 'multi_line_text_field', p.meta.solves),
      ...meta('dimensions', 'single_line_text_field', p.meta.dimensions), ...meta('materials', 'single_line_text_field', p.meta.materials),
      ...meta('in_the_box', 'multi_line_text_field', p.meta.inTheBox), ...meta('care', 'multi_line_text_field', p.meta.care),
      ...(p.meta.safety.trim() ? [{ namespace: 'custom', key: 'safety_info', type: 'rich_text_field', value: richText(p.meta.safety) }] : []),
      ...meta('manufacturer', 'single_line_text_field', p.meta.manufacturer),
      ...(p.meta.ageRestricted ? [{ namespace: 'custom', key: 'age_restricted', type: 'boolean', value: String(isTrue(p.meta.ageRestricted)) }] : []),
    ],
    productOptions: optionNames.map((name, i) => ({ name, position: i + 1, values: optionValues[i].map((v) => ({ name: v })) })),
    variants: p.variants.map((v) => ({
      optionValues: optionNames.map((name, i) => ({ optionName: name, name: hasOptions ? v.optionValues[i] : 'Default Title' })),
      sku: v.sku, price: v.price, compareAtPrice: v.compareAt || null, barcode: v.barcode || null, inventoryPolicy: 'DENY',
      inventoryItem: { tracked: true, cost: v.cost || undefined, measurement: { weight: { value: v.grams, unit: 'GRAMS' } } },
      inventoryQuantities: [{ locationId, name: 'available', quantity: v.qty }],
    })),
    files: imageUrls.map((src, i) => ({ originalSource: src, alt: p.images[i]?.alt ?? '', contentType: 'IMAGE' })),
  };
}

for (const batch of chunk(products, BATCH_SIZE)) {
  for (const p of batch) {
    try {
      const existing = await findExisting(p.variants[0].sku);
      if (existing && !force) {
        const synced = existing.syncedAt?.value ? Date.parse(existing.syncedAt.value) : 0;
        if (Date.parse(existing.updatedAt) > synced + OPTIMISTIC_TOLERANCE_MS) {
          log.warn(`${p.handle}: edited in the admin since the last import. Skipping (use --force to overwrite).`);
          counts.skipped++;
          continue;
        }
      }
      if (!apply) { log.info(`[dry run] would ${existing ? 'update' : 'create'} ${p.handle} (${p.variants.length} variant(s), ${p.images.length} image(s))`); existing ? counts.updated++ : counts.created++; continue; }
      const imageUrls: string[] = [];
      for (const img of p.images) imageUrls.push(/^https?:\/\//i.test(img.src) ? img.src : await uploadLocalImage(client, resolve(csvDir, img.src)));
      const res = await client.graphql<{ productSet: { product?: { id: string }; userErrors: { field?: string[]; message: string }[] } }>(
        `mutation($input: ProductSetInput!, $identifier: ProductSetIdentifiers) { productSet(synchronous: true, input: $input, identifier: $identifier) { product { id } userErrors { field message } } }`,
        { input: buildInput(p, imageUrls), identifier: existing ? { id: existing.id } : undefined });
      ShopifyClient.assertNoUserErrors(p.handle, res.productSet.userErrors);
      await client.graphql(`mutation($m: [MetafieldsSetInput!]!) { metafieldsSet(metafields: $m) { userErrors { field message } } }`,
        { m: [{ ownerId: res.productSet.product!.id, namespace: 'zuvgo_import', key: 'synced_at', type: 'date_time', value: new Date().toISOString() }] });
      existing ? counts.updated++ : counts.created++;
      log.info(`${existing ? 'Updated' : 'Created'} ${p.handle}${sample ? ' (draft sample)' : ''}`);
    } catch (err) {
      counts.failed++;
      failed.push({ product: p, reason: (err as Error).message });
      log.error(`${p.handle}: ${(err as Error).message}`);
    }
  }
}

if (failed.length) {
  mkdirSync('reports', { recursive: true });
  const failedHandles = new Map(failed.map((f) => [f.product.handle, f.reason]));
  const out: Row[] = rows.filter((r) => failedHandles.has(r[COL.handle])).map((r) => ({ ...r, 'Failure reason': failedHandles.get(r[COL.handle]) ?? '' }));
  writeCsv('reports/failed_rows.csv', out);
  log.warn(`Wrote ${out.length} failed row(s) to reports/failed_rows.csv. Fix them and run the import again.`);
}
log.info(`${apply ? '' : '[DRY RUN] '}Created ${counts.created}, updated ${counts.updated}, skipped ${counts.skipped}, failed ${counts.failed}.`);
if (!apply) log.info('Nothing was changed. Add --apply to import for real.');
process.exit(counts.failed ? 1 : 0);
