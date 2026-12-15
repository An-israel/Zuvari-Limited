/**
 * Monthly backup: exports products (with metafields), collections, pages, blog articles and menus to
 * backups/<date>/ as JSON, plus a products CSV in the import template format.
 *   npm run backup
 * Keep the folder somewhere safe (not only on this computer).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { getConfig } from './lib/config.js';
import { createLogger } from './lib/logger.js';
import { ShopifyClient } from './lib/shopify.js';
import { META_COLS, COL, writeCsv, type Row } from './lib/csv.js';

const log = createLogger('backup-export');
const client = new ShopifyClient(getConfig(), log);
const dir = `backups/${new Date().toISOString().slice(0, 10)}`;
mkdirSync(dir, { recursive: true });

async function all(field: string, nodeFields: string, extra = ''): Promise<any[]> {
  const out: any[] = [];
  let after: string | null = null;
  do {
    const d: any = await client.graphql(`query($after: String) { ${field}(first: 50, after: $after ${extra}) { nodes { ${nodeFields} } pageInfo { hasNextPage endCursor } } }`, { after });
    out.push(...d[field].nodes);
    after = d[field].pageInfo.hasNextPage ? d[field].pageInfo.endCursor : null;
  } while (after);
  return out;
}

const products = await all('products', `id handle title descriptionHtml vendor productType tags status seo { title description }
  metafields(first: 30) { nodes { namespace key type value } }
  media(first: 10) { nodes { alt ... on MediaImage { image { url altText } } } }
  variants(first: 100) { nodes { sku barcode price compareAtPrice selectedOptions { name value } inventoryQuantity inventoryItem { unitCost { amount } measurement { weight { value } } } } }
  options { name }`);
const collections = await all('collections', 'id handle title descriptionHtml sortOrder ruleSet { appliedDisjunctively rules { column relation condition } }');
const pages = await all('pages', 'id handle title body isPublished templateSuffix');
const articles = await all('articles', 'id handle title body summary isPublished blog { handle }');
const menus = (await client.graphql<any>(`{ menus(first: 50) { nodes { handle title items { title type url items { title type url } } } } }`)).menus.nodes;

for (const [name, data] of Object.entries({ products, collections, pages, articles, menus })) {
  writeFileSync(`${dir}/${name}.json`, JSON.stringify(data, null, 2));
  log.info(`Saved ${data.length} ${name}`);
}

const rows: Row[] = [];
for (const p of products) {
  const meta = (k: string): string => p.metafields.nodes.find((m: any) => m.namespace === 'custom' && m.key === k)?.value ?? '';
  const images = p.media.nodes.filter((m: any) => m.image);
  const n = Math.max(p.variants.nodes.length, images.length);
  for (let i = 0; i < n; i++) {
    const v = p.variants.nodes[i];
    const img = images[i];
    const r: Row = { [COL.handle]: p.handle };
    if (i === 0) Object.assign(r, { [COL.title]: p.title, [COL.body]: p.descriptionHtml, [COL.vendor]: p.vendor, [COL.type]: p.productType, [COL.tags]: p.tags.join(', '), [COL.status]: p.status.toLowerCase(),
      [COL.seoTitle]: p.seo?.title ?? '', [COL.seoDesc]: p.seo?.description ?? '',
      [META_COLS.benefit]: meta('benefit'), [META_COLS.solves]: meta('solves'), [META_COLS.dimensions]: meta('dimensions'), [META_COLS.materials]: meta('materials'),
      [META_COLS.inTheBox]: meta('in_the_box'), [META_COLS.care]: meta('care'), [META_COLS.safety]: meta('safety_info'), [META_COLS.manufacturer]: meta('manufacturer'), [META_COLS.ageRestricted]: meta('age_restricted') });
    if (v) Object.assign(r, { [COL.sku]: v.sku ?? '', [COL.price]: v.price, [COL.compare]: v.compareAtPrice ?? '', [COL.barcode]: v.barcode ?? '', [COL.qty]: String(v.inventoryQuantity ?? ''), [COL.tracker]: 'shopify', [COL.policy]: 'deny',
      [COL.grams]: String(v.inventoryItem?.measurement?.weight?.value ?? ''), [COL.cost]: v.inventoryItem?.unitCost?.amount ?? '',
      ...Object.fromEntries(v.selectedOptions.map((o: any, idx: number) => [`Option${idx + 1} Name`, o.name]).concat(v.selectedOptions.map((o: any, idx: number) => [`Option${idx + 1} Value`, o.value]))) });
    if (img) Object.assign(r, { [COL.image]: img.image.url, [COL.imagePos]: String(i + 1), [COL.imageAlt]: img.image.altText ?? '' });
    rows.push(r);
  }
}
const columns = [...new Set(rows.flatMap((r) => Object.keys(r)))];
writeCsv(`${dir}/products.csv`, rows.map((r) => Object.fromEntries(columns.map((c) => [c, r[c] ?? '']))), columns);
log.info(`Backup complete in ${dir}. Products CSV can be re-imported with the import script.`);
