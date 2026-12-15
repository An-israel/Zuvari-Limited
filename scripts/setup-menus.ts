/**
 * Create or update the navigation menus. Run after setup:collections and setup:content.
 *   npm run setup:menus -- --apply
 */
import { getConfig, parseArgs } from './lib/config.js';
import { createLogger } from './lib/logger.js';
import { ShopifyClient } from './lib/shopify.js';
import { collectionIdByHandle, pageIdByHandle } from './lib/setup.js';

type Item = { title: string; kind: 'collection' | 'page' | 'collections' | 'catalog' | 'blog'; handle?: string; items?: Item[] };
const col = (title: string, handle: string): Item => ({ title, kind: 'collection', handle });
const page = (title: string, handle: string): Item => ({ title, kind: 'page', handle });

export const MENUS: Record<string, { title: string; items: Item[] }> = {
  'main-menu': {
    title: 'Main menu',
    items: [
      { title: 'Shop by Category', kind: 'collections', items: [
        col('Kitchen & Dining', 'kitchen-dining'), col('Home Organisation', 'home-organisation'), col('Cleaning & Laundry', 'cleaning-laundry'),
        col('Bathroom', 'bathroom'), col('Bedroom & Living', 'bedroom-living'), col('Bags & Accessories', 'bags-accessories'),
        col('Fashion', 'fashion'), col('Kids', 'kids'), col('Beauty & Care', 'beauty-care'), col('Everyday Essentials', 'everyday-essentials'),
      ] },
      col('New Arrivals', 'new-arrivals'),
      col('Best Sellers', 'best-sellers'),
      col('Special Offers', 'special-offers'),
      { title: 'Help', kind: 'page', handle: 'faq', items: [page('FAQ', 'faq'), page('Delivery', 'delivery-and-shipping'), page('Returns', 'returns'), page('Track your order', 'track-order'), page('Contact', 'contact')] },
    ],
  },
  footer: { title: 'Footer: Shop', items: [{ title: 'All categories', kind: 'collections' }, col('New Arrivals', 'new-arrivals'), col('Best Sellers', 'best-sellers'), col('Special Offers', 'special-offers')] },
  'footer-help': { title: 'Footer: Help', items: [page('FAQ', 'faq'), page('Delivery', 'delivery-and-shipping'), page('Returns', 'returns'), page('Refunds and cancellation', 'refunds-and-cancellation'), page('Track your order', 'track-order'), page('Contact', 'contact')] },
  'footer-company': { title: 'Footer: Company', items: [page('About ZUVGO', 'about'), page('Our prices & value promise', 'our-prices'), page('Customer reviews', 'reviews'), page('Product safety', 'product-safety-information')] },
  'footer-legal': { title: 'Footer: Legal', items: [page('Privacy policy', 'privacy-policy'), page('Terms and conditions', 'terms-and-conditions'), page('Cookie policy', 'cookie-policy'), page('Accessibility', 'accessibility')] },
};

const log = createLogger('setup-menus');
const { flags } = parseArgs();
const apply = flags.has('apply');
const client = new ShopifyClient(getConfig(), log);

async function toInput(item: Item): Promise<any | null> {
  const children = (await Promise.all((item.items ?? []).map(toInput))).filter(Boolean);
  const base = { title: item.title, items: children };
  if (item.kind === 'collections') return { ...base, type: 'COLLECTIONS', url: '/collections' };
  if (item.kind === 'catalog') return { ...base, type: 'CATALOG', url: '/collections/all' };
  if (item.kind === 'collection') {
    const id = await collectionIdByHandle(client, item.handle!);
    if (!id) { log.warn(`Collection ${item.handle} not found. Run setup:collections first. Skipping "${item.title}".`); return null; }
    return { ...base, type: 'COLLECTION', resourceId: id };
  }
  const id = await pageIdByHandle(client, item.handle!);
  if (!id) { log.warn(`Page ${item.handle} not found. Run setup:content first. Skipping "${item.title}".`); return null; }
  return { ...base, type: 'PAGE', resourceId: id };
}

const existing = await client.graphql<{ menus: { nodes: { id: string; handle: string }[] } }>(`{ menus(first: 50) { nodes { id handle } } }`);
for (const [handle, def] of Object.entries(MENUS)) {
  const items = (await Promise.all(def.items.map(toInput))).filter(Boolean);
  const current = existing.menus.nodes.find((m) => m.handle === handle);
  if (!apply) { log.info(`[dry run] would ${current ? 'update' : 'create'} menu ${handle} with ${items.length} top-level item(s)`); continue; }
  const r = current
    ? await client.graphql<any>(`mutation($id: ID!, $title: String!, $handle: String!, $items: [MenuItemUpdateInput!]!) { menuUpdate(id: $id, title: $title, handle: $handle, items: $items) { userErrors { field message } } }`, { id: current.id, title: def.title, handle, items })
    : await client.graphql<any>(`mutation($title: String!, $handle: String!, $items: [MenuItemCreateInput!]!) { menuCreate(title: $title, handle: $handle, items: $items) { userErrors { field message } } }`, { title: def.title, handle, items });
  ShopifyClient.assertNoUserErrors(`menu ${handle}`, (r.menuCreate ?? r.menuUpdate).userErrors);
  log.info(`${current ? 'Updated' : 'Created'} menu ${handle}`);
}
log.info(apply ? 'Done.' : 'Dry run only. Re-run with --apply to make changes.');
