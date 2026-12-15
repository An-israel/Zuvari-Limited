import { existsSync, readFileSync } from 'node:fs';

/** Load .env (simple KEY=VALUE lines) without extra dependencies. Real environment variables win. */
export function loadEnv(file = '.env'): void {
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    const value = m[2].replace(/^['"]|['"]$/g, '');
    if (process.env[m[1]] === undefined) process.env[m[1]] = value;
  }
}

export interface ShopifyConfig {
  domain: string;
  token: string;
  apiVersion: string;
}

/**
 * Pinned Admin API version (infrastructure item 102). Check shopify.dev/docs/api/usage/versioning
 * each quarter and update SHOPIFY_API_VERSION when a version is close to retirement.
 */
export const DEFAULT_API_VERSION = '2026-10';

export function getConfig(): ShopifyConfig {
  loadEnv();
  const domain = (process.env.SHOPIFY_STORE_DOMAIN ?? '').trim().toLowerCase();
  const token = (process.env.SHOPIFY_ADMIN_TOKEN ?? '').trim();
  if (!domain || !token) {
    throw new Error('Missing SHOPIFY_STORE_DOMAIN or SHOPIFY_ADMIN_TOKEN. Copy .env.example to .env and fill them in.');
  }
  // SSRF guard (item 80): scripts only talk to Shopify's own admin domain.
  if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(domain)) {
    throw new Error(`SHOPIFY_STORE_DOMAIN must look like your-store.myshopify.com (got "${domain}").`);
  }
  return { domain, token, apiVersion: process.env.SHOPIFY_API_VERSION?.trim() || DEFAULT_API_VERSION };
}

export function parseArgs(argv = process.argv.slice(2)): { flags: Set<string>; values: Record<string, string>; rest: string[] } {
  const flags = new Set<string>();
  const values: Record<string, string> = {};
  const rest: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const [k, v] = a.slice(2).split('=');
      if (v !== undefined) values[k] = v;
      else if (argv[i + 1] && !argv[i + 1].startsWith('--') && ['file', 'dir', 'out', 'limit', 'url', 'in'].includes(k)) values[k] = argv[++i];
      else flags.add(k);
    } else rest.push(a);
  }
  return { flags, values, rest };
}
