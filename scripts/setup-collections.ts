/**
 * Create the working collections as smart collections driven by tags (re-runnable; existing ones are left alone).
 *   npm run setup:collections -- --apply
 * Collections that have no products are hidden automatically by the theme, so it is safe to create all of them.
 */
import { getConfig, parseArgs } from './lib/config.js';
import { createLogger } from './lib/logger.js';
import { ShopifyClient } from './lib/shopify.js';
import { collectionIdByHandle, publish } from './lib/setup.js';

interface Def { title: string; handle: string; tag?: string; sort?: string; rule?: 'ALL' | 'REDUCED'; blurb: string }

/** [TO CONFIRM against the real product list.] Intro copy is [FOR APPROVAL]. */
export const COLLECTIONS: Def[] = [
  { title: 'Kitchen & Dining', handle: 'kitchen-dining', tag: 'kitchen', blurb: 'Tidy, practical helpers for cooking, storing and serving.' },
  { title: 'Home Organisation', handle: 'home-organisation', tag: 'organisation', blurb: 'Storage boxes, wardrobe helpers and ways to put everything in its place.' },
  { title: 'Cleaning & Laundry', handle: 'cleaning-laundry', tag: 'cleaning', blurb: 'Make cleaning and laundry quicker and easier.' },
  { title: 'Bathroom', handle: 'bathroom', tag: 'bathroom', blurb: 'Storage and accessories for a calmer bathroom.' },
  { title: 'Bedroom & Living', handle: 'bedroom-living', tag: 'bedroom-living', blurb: 'Comfort, décor and lighting for the rooms you relax in.' },
  { title: 'Bags & Accessories', handle: 'bags-accessories', tag: 'bags', blurb: 'Handbags, travel bags and everyday accessories.' },
  { title: 'Fashion', handle: 'fashion', tag: 'fashion', blurb: 'Everyday fashion pieces.' },
  { title: 'Kids', handle: 'kids', tag: 'kids', blurb: 'Everyday essentials for kids and parents.' },
  { title: 'Beauty & Care', handle: 'beauty-care', tag: 'beauty', blurb: 'Personal care essentials.' },
  { title: 'Everyday Essentials', handle: 'everyday-essentials', tag: 'essentials', blurb: 'Health, comfort and household basics.' },
  { title: 'New Arrivals', handle: 'new-arrivals', tag: 'new-arrival', sort: 'CREATED_DESC', blurb: 'The newest products in the shop.' },
  { title: 'Best Sellers', handle: 'best-sellers', rule: 'ALL', sort: 'BEST_SELLING', blurb: 'What customers buy most.' },
  { title: 'Special Offers', handle: 'special-offers', rule: 'REDUCED', blurb: 'Genuine reductions. Only products with a real earlier price appear here.' },
];

const log = createLogger('setup-collections');
const { flags } = parseArgs();
const apply = flags.has('apply');
const client = new ShopifyClient(getConfig(), log);

for (const c of COLLECTIONS) {
  if (await collectionIdByHandle(client, c.handle)) { log.info(`${c.handle} already exists. Skipping.`); continue; }
  const rules = c.tag
    ? [{ column: 'TAG', relation: 'EQUALS', condition: c.tag }]
    : c.rule === 'REDUCED'
      ? [{ column: 'IS_PRICE_REDUCED', relation: 'IS_SET', condition: '' }]
      : [{ column: 'VARIANT_PRICE', relation: 'GREATER_THAN', condition: '0' }];
  if (!apply) { log.info(`[dry run] would create "${c.title}" (${JSON.stringify(rules[0])})`); continue; }
  const res = await client.graphql<{ collectionCreate: { collection?: { id: string }; userErrors: { field?: string[]; message: string }[] } }>(
    `mutation($input: CollectionInput!) { collectionCreate(input: $input) { collection { id } userErrors { field message } } }`,
    { input: { title: c.title, handle: c.handle, descriptionHtml: `<p>${c.blurb}</p>`, sortOrder: c.sort ?? 'BEST_SELLING', ruleSet: { appliedDisjunctively: false, rules } } });
  ShopifyClient.assertNoUserErrors(`create ${c.handle}`, res.collectionCreate.userErrors);
  if (res.collectionCreate.collection) await publish(client, log, res.collectionCreate.collection.id);
  log.info(`Created and published "${c.title}"`);
}
log.info(apply ? 'Done.' : 'Dry run only. Re-run with --apply to make changes.');
