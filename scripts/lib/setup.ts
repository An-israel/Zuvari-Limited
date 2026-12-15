import { ShopifyClient } from './shopify.js';
import type { Logger } from './logger.js';

/** Look up the Online Store publication so new collections and pages are visible on the storefront. */
export async function onlineStorePublicationId(client: ShopifyClient): Promise<string | undefined> {
  return client.cached('publication', async () => {
    const data = await client.graphql<{ publications: { nodes: { id: string; name: string }[] } }>(
      `{ publications(first: 20) { nodes { id name } } }`,
    );
    return data.publications.nodes.find((p) => p.name === 'Online Store')?.id;
  });
}

export async function collectionIdByHandle(client: ShopifyClient, handle: string): Promise<string | undefined> {
  return client.cached(`collection:${handle}`, async () => {
    const d = await client.graphql<{ collectionByHandle: { id: string } | null }>(
      `query($h: String!) { collectionByHandle(handle: $h) { id } }`, { h: handle });
    return d.collectionByHandle?.id;
  });
}

export async function pageIdByHandle(client: ShopifyClient, handle: string): Promise<string | undefined> {
  return client.cached(`page:${handle}`, async () => {
    const d = await client.graphql<{ pages: { nodes: { id: string; handle: string }[] } }>(
      `query($q: String!) { pages(first: 5, query: $q) { nodes { id handle } } }`, { q: `handle:${handle}` });
    return d.pages.nodes.find((p) => p.handle === handle)?.id;
  });
}

export async function publish(client: ShopifyClient, log: Logger, id: string): Promise<void> {
  const pub = await onlineStorePublicationId(client);
  if (!pub) { log.warn('Online Store publication not found; publish manually in Shopify admin.'); return; }
  const d = await client.graphql<{ publishablePublish: { userErrors: { field?: string[]; message: string }[] } }>(
    `mutation($id: ID!, $input: [PublicationInput!]!) { publishablePublish(id: $id, input: $input) { userErrors { field message } } }`,
    { id, input: [{ publicationId: pub }] });
  ShopifyClient.assertNoUserErrors('publish', d.publishablePublish.userErrors);
}
