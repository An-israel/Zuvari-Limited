/**
 * Create the product metafield definitions (versioned, re-runnable, idempotent).
 *   npm run setup:metafields            # shows what it would do
 *   npm run setup:metafields -- --apply # does it
 */
import { getConfig, parseArgs } from './lib/config.js';
import { createLogger } from './lib/logger.js';
import { ShopifyClient } from './lib/shopify.js';

export const SCHEMA_VERSION = 1;
export const DEFINITIONS = [
  { key: 'benefit', name: 'Benefit line', type: 'single_line_text_field', description: 'One short line on what the product does for the customer (80 characters max).', validations: [{ name: 'max', value: '80' }] },
  { key: 'solves', name: 'What it solves', type: 'multi_line_text_field', description: 'The everyday problem this product solves.' },
  { key: 'dimensions', name: 'Dimensions', type: 'single_line_text_field', description: 'Size, e.g. 30 x 20 x 15 cm.' },
  { key: 'materials', name: 'Materials', type: 'single_line_text_field', description: 'What it is made of.' },
  { key: 'in_the_box', name: "What's in the box", type: 'multi_line_text_field', description: 'Contents of the package.' },
  { key: 'care', name: 'Care instructions', type: 'multi_line_text_field', description: 'How to clean and look after it.' },
  { key: 'safety_info', name: 'Safety information', type: 'rich_text_field', description: 'Warnings, age limits, battery or electrical notes.' },
  { key: 'manufacturer', name: 'Manufacturer or UK importer', type: 'single_line_text_field', description: 'Where required by law.' },
  { key: 'age_restricted', name: 'Age restricted', type: 'boolean', description: 'Shows an age-restriction notice on the product page.' },
] as const;

const log = createLogger('setup-metafields');
const { flags } = parseArgs();
const apply = flags.has('apply');
const client = new ShopifyClient(getConfig(), log);

const existing = await client.graphql<{ metafieldDefinitions: { nodes: { key: string }[] } }>(
  `{ metafieldDefinitions(ownerType: PRODUCT, namespace: "custom", first: 100) { nodes { key } } }`);
const have = new Set(existing.metafieldDefinitions.nodes.map((n) => n.key));

for (const d of DEFINITIONS) {
  if (have.has(d.key)) { log.info(`custom.${d.key} already exists. Skipping.`); continue; }
  if (!apply) { log.info(`[dry run] would create custom.${d.key} (${d.type})`); continue; }
  const res = await client.graphql<{ metafieldDefinitionCreate: { userErrors: { field?: string[]; message: string }[] } }>(
    `mutation($def: MetafieldDefinitionInput!) { metafieldDefinitionCreate(definition: $def) { userErrors { field message } } }`,
    { def: { name: d.name, namespace: 'custom', key: d.key, type: d.type, description: d.description, ownerType: 'PRODUCT', validations: 'validations' in d ? d.validations : [], access: { storefront: 'PUBLIC_READ' } } });
  ShopifyClient.assertNoUserErrors(`create custom.${d.key}`, res.metafieldDefinitionCreate.userErrors);
  log.info(`Created custom.${d.key}`);
}
log.info(apply ? `Done (schema v${SCHEMA_VERSION}).` : 'Dry run only. Re-run with --apply to make changes.');
