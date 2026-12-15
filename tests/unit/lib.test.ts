import { describe, expect, it } from 'vitest';
import { backoffDelay, isRetryableStatus } from '../../scripts/lib/retry';
import { isAllowedUploadHost } from '../../scripts/lib/stage-upload';
import { getConfig } from '../../scripts/lib/config';
import { parseContent } from '../../scripts/lib/content';

describe('backoff', () => {
  it('grows exponentially and is capped', () => {
    const lo = () => 0;
    expect(backoffDelay(0, 500, 30000, lo)).toBe(250);
    expect(backoffDelay(3, 500, 30000, lo)).toBe(2000);
    expect(backoffDelay(20, 500, 30000, () => 1)).toBe(30000);
  });
  it('retries 429 and 5xx only', () => {
    expect([429, 500, 502, 503].every(isRetryableStatus)).toBe(true);
    expect([200, 400, 401, 404].some(isRetryableStatus)).toBe(false);
  });
});

describe('safety guards', () => {
  it('only allows Shopify-controlled upload hosts', () => {
    expect(isAllowedUploadHost('https://shopify-staged-uploads.storage.googleapis.com/x')).toBe(true);
    expect(isAllowedUploadHost('https://storage.googleapis.com/x')).toBe(true);
    expect(isAllowedUploadHost('https://evil.example.com/x')).toBe(false);
    expect(isAllowedUploadHost('not a url')).toBe(false);
  });
  it('rejects a non-myshopify domain', () => {
    process.env.SHOPIFY_STORE_DOMAIN = 'evil.example.com';
    process.env.SHOPIFY_ADMIN_TOKEN = 'x';
    expect(() => getConfig()).toThrow(/myshopify\.com/);
    process.env.SHOPIFY_STORE_DOMAIN = 'zuvgo.myshopify.com';
    expect(getConfig().domain).toBe('zuvgo.myshopify.com');
  });
});

describe('content files', () => {
  it('every page and blog file has valid meta and a body', async () => {
    const { readdirSync } = await import('node:fs');
    for (const dir of ['content/pages', 'content/blog']) {
      for (const f of readdirSync(dir).filter((x) => x.endsWith('.html'))) {
        const { meta, body } = parseContent(`${dir}/${f}`);
        expect(meta.title, f).toBeTruthy();
        expect(f.replace('.html', ''), f).toBe(meta.handle);
        expect(body.length, f).toBeGreaterThan(50);
        expect(body, f).toContain('draft-banner');
      }
    }
  });
});
