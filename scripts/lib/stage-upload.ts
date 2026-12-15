import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { ShopifyClient } from './shopify.js';

/** Staged-upload targets are Shopify-controlled storage hosts. Refuse anything else (item 80). */
export function isAllowedUploadHost(url: string): boolean {
  try {
    const h = new URL(url).hostname;
    return /(^|\.)shopify(cdn)?\.com$/.test(h) || /(^|\.)storage\.googleapis\.com$/.test(h) || /\.amazonaws\.com$/.test(h);
  } catch { return false; }
}

export async function uploadLocalImage(client: ShopifyClient, path: string): Promise<string> {
  const filename = basename(path);
  const mime = /\.png$/i.test(filename) ? 'image/png' : /\.webp$/i.test(filename) ? 'image/webp' : 'image/jpeg';
  const buf = readFileSync(path);
  const res = await client.graphql<{ stagedUploadsCreate: { stagedTargets: { url: string; resourceUrl: string; parameters: { name: string; value: string }[] }[]; userErrors: { field?: string[]; message: string }[] } }>(
    `mutation($input: [StagedUploadInput!]!) { stagedUploadsCreate(input: $input) { stagedTargets { url resourceUrl parameters { name value } } userErrors { field message } } }`,
    { input: [{ filename, mimeType: mime, resource: 'IMAGE', httpMethod: 'POST', fileSize: String(buf.byteLength) }] });
  ShopifyClient.assertNoUserErrors('stagedUploadsCreate', res.stagedUploadsCreate.userErrors);
  const target = res.stagedUploadsCreate.stagedTargets[0];
  if (!isAllowedUploadHost(target.url)) throw new Error(`Refusing to upload to unexpected host: ${new URL(target.url).hostname}`);
  const form = new FormData();
  for (const p of target.parameters) form.append(p.name, p.value);
  form.append('file', new Blob([buf], { type: mime }), filename);
  const up = await fetch(target.url, { method: 'POST', body: form, signal: AbortSignal.timeout(60_000) });
  if (!up.ok) throw new Error(`Image upload failed (${up.status}) for ${filename}`);
  return target.resourceUrl;
}
