/**
 * Weekly report (the "cron job"): run it every Monday. Writes reports/weekly-<date>.md
 *   - sold-out products still featured (New Arrivals / Best Sellers / Special Offers)
 *   - products missing safety information or alt text
 *   - low-stock best sellers
 *   - "new-arrival" tags older than 30 days
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { getConfig } from './lib/config.js';
import { createLogger } from './lib/logger.js';
import { ShopifyClient } from './lib/shopify.js';
import { needsSafetyInfo } from './lib/validate.js';

const log = createLogger('weekly-report');
const client = new ShopifyClient(getConfig(), log);
const LOW_STOCK = 5;

interface P {
  title: string; handle: string; status: string; tags: string[]; createdAt: string; totalInventory: number; productType: string; description: string;
  safety: { value: string } | null; media: { nodes: { alt?: string; image?: { altText?: string | null } | null }[] };
  collections: { nodes: { handle: string }[] };
}
const products: P[] = [];
let after: string | null = null;
do {
  const d: { products: { nodes: P[]; pageInfo: { hasNextPage: boolean; endCursor: string } } } = await client.graphql(
    `query($after: String) { products(first: 100, after: $after, query: "status:active") { nodes { title handle status tags createdAt totalInventory productType description safety: metafield(namespace: "custom", key: "safety_info") { value } media(first: 10) { nodes { alt ... on MediaImage { image { altText } } } } collections(first: 10) { nodes { handle } } } pageInfo { hasNextPage endCursor } } }`,
    { after });
  products.push(...d.products.nodes);
  after = d.products.pageInfo.hasNextPage ? d.products.pageInfo.endCursor : null;
} while (after);

const featured = new Set(['new-arrivals', 'best-sellers', 'special-offers']);
const soldOutFeatured = products.filter((p) => p.totalInventory <= 0 && p.collections.nodes.some((c) => featured.has(c.handle)));
const missingSafety = products.filter((p) => needsSafetyInfo(`${p.title} ${p.productType} ${p.tags.join(' ')} ${p.description}`) && !p.safety?.value);
const missingAlt = products.filter((p) => p.media.nodes.some((m) => m.image && !(m.image.altText ?? m.alt ?? '').trim()));
const lowStock = products.filter((p) => p.totalInventory > 0 && p.totalInventory <= LOW_STOCK && p.collections.nodes.some((c) => c.handle === 'best-sellers'));
const old = products.filter((p) => p.tags.includes('new-arrival') && Date.now() - Date.parse(p.createdAt) > 30 * 864e5);

const section = (title: string, list: P[], hint: string): string =>
  `## ${title} (${list.length})\n${hint}\n\n${list.length ? list.map((p) => `- ${p.title} (${p.handle})`).join('\n') : '- None. Nothing to do.'}\n`;
const report = [
  `# ZUVGO weekly report, ${new Date().toISOString().slice(0, 10)}`,
  `Active products: ${products.length}`, '',
  section('Sold out but still featured', soldOutFeatured, 'Restock, or remove from New Arrivals / Best Sellers / Special Offers.'),
  section('Missing safety information', missingSafety, 'Electrical, battery, children\'s and cosmetic items need safety information.'),
  section('Missing image alt text', missingAlt, 'Add a short description to each photo (Products > product > image > Edit alt text).'),
  section(`Low-stock best sellers (${LOW_STOCK} or fewer)`, lowStock, 'Reorder soon.'),
  section('"new-arrival" tag older than 30 days', old, 'Remove the tag so New Arrivals stays fresh.'),
].join('\n');

mkdirSync('reports', { recursive: true });
const out = `reports/weekly-${new Date().toISOString().slice(0, 10)}.md`;
writeFileSync(out, report);
log.info(`Report written to ${out}. Sold out featured: ${soldOutFeatured.length}, missing safety: ${missingSafety.length}, missing alt: ${missingAlt.length}, low stock: ${lowStock.length}, stale new-arrival: ${old.length}.`);
