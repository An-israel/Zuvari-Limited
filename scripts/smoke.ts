/**
 * Post-deploy smoke test: hits the key pages on the live (or preview) URL and checks status and key elements.
 *   npm run smoke -- --url https://your-domain.co.uk
 * Exit code 1 if anything fails, so it can gate a launch or run on a schedule.
 */
import { parseArgs } from './lib/config.js';
import { createLogger } from './lib/logger.js';

export const PAGE_HANDLES = ['about', 'contact', 'faq', 'our-prices', 'reviews', 'track-order', 'delivery-and-shipping', 'returns', 'refunds-and-cancellation', 'privacy-policy', 'terms-and-conditions', 'cookie-policy', 'accessibility', 'product-safety-information'];

const log = createLogger('smoke');
const { values } = parseArgs();
const base = (values.url ?? process.env.SMOKE_URL ?? '').replace(/\/$/, '');
if (!/^https:\/\//.test(base)) { log.error('Give the site address, e.g. --url https://example.co.uk'); process.exit(2); }

let failures = 0;
async function check(path: string, mustContain: (string | RegExp)[] = []): Promise<string> {
  const res = await fetch(base + path, { redirect: 'follow', signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'zuvgo-smoke/1.0' } });
  const html = await res.text();
  const missing = mustContain.filter((m) => (typeof m === 'string' ? !html.includes(m) : !m.test(html)));
  if (res.status !== 200 || missing.length) {
    failures++;
    log.error(`FAIL ${path} status ${res.status}${missing.length ? `, missing: ${missing.join(', ')}` : ''}`);
  } else log.info(`OK   ${path}`);
  return html;
}

await check('/', ['id="MainContent"', '<h1']);
const collection = await check('/collections/all', ['id="MainContent"']);
void collection;
const products = (await (await fetch(`${base}/products.json?limit=1`, { signal: AbortSignal.timeout(20_000) })).json().catch(() => ({ products: [] }))) as { products: { handle: string }[] };
if (products.products[0]) await check(`/products/${products.products[0].handle}`, ['data-product-form', 'application/ld+json']);
else log.warn('No products found yet, skipping product page check.');
await check('/cart', ['id="MainContent"']);
await check('/search?q=test', ['id="MainContent"']);
for (const h of PAGE_HANDLES) await check(`/pages/${h}`, ['id="MainContent"']);
log.info(failures ? `${failures} check(s) FAILED.` : 'All smoke checks passed.');
process.exit(failures ? 1 : 0);
