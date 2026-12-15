import type { Logger } from './logger.js';
import type { ShopifyConfig } from './config.js';
import { backoffDelay, isRetryableStatus, sleep } from './retry.js';

const TIMEOUT_MS = 30_000; // item 11: timeout on every Admin API call
const MAX_ATTEMPTS = 6; // item 12: retries

export interface GraphQLResult<T> {
  data: T;
  extensions?: { cost?: { requestedQueryCost: number; actualQueryCost: number; throttleStatus: { maximumAvailable: number; currentlyAvailable: number; restoreRate: number } } };
}

export class ShopifyClient {
  private cache = new Map<string, unknown>();
  constructor(private cfg: ShopifyConfig, private log: Logger) {}

  get endpoint(): string {
    return `https://${this.cfg.domain}/admin/api/${this.cfg.apiVersion}/graphql.json`;
  }

  /** Run a GraphQL query or mutation with timeout, retry, backoff and throttle awareness (item 1). */
  async graphql<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
    let lastError: unknown;
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      try {
        const res = await fetch(this.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': this.cfg.token },
          body: JSON.stringify({ query, variables }),
          signal: controller.signal,
        });
        if (isRetryableStatus(res.status)) {
          const retryAfter = Number(res.headers.get('retry-after')) * 1000;
          const wait = retryAfter > 0 ? retryAfter : backoffDelay(attempt);
          this.log.warn(`Shopify returned ${res.status}. Waiting ${wait} ms before retry ${attempt + 1}/${MAX_ATTEMPTS}.`);
          await sleep(wait);
          continue;
        }
        if (!res.ok) throw new Error(`Shopify HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
        const body = (await res.json()) as GraphQLResult<T> & { errors?: { message: string; extensions?: { code?: string } }[] };
        if (body.errors?.length) {
          if (body.errors.some((e) => e.extensions?.code === 'THROTTLED')) {
            const wait = backoffDelay(attempt, 1000);
            this.log.warn(`Throttled by Shopify. Waiting ${wait} ms.`);
            await sleep(wait);
            continue;
          }
          throw new Error(`GraphQL error: ${body.errors.map((e) => e.message).join('; ')}`);
        }
        const status = body.extensions?.cost?.throttleStatus;
        if (status && status.currentlyAvailable < 200) {
          const wait = Math.ceil(((200 - status.currentlyAvailable) / status.restoreRate) * 1000);
          this.log.info(`Rate-limit budget low (${status.currentlyAvailable}). Pausing ${wait} ms.`);
          await sleep(wait);
        }
        return body.data;
      } catch (err) {
        lastError = err;
        const aborted = err instanceof Error && err.name === 'AbortError';
        const network = err instanceof TypeError; // fetch network failure
        if ((aborted || network) && attempt < MAX_ATTEMPTS - 1) {
          const wait = backoffDelay(attempt);
          this.log.warn(`${aborted ? 'Timeout' : 'Network error'}. Retry ${attempt + 1}/${MAX_ATTEMPTS} in ${wait} ms.`);
          await sleep(wait);
          continue;
        }
        throw err;
      } finally {
        clearTimeout(timer);
      }
    }
    throw lastError instanceof Error ? lastError : new Error('Shopify request failed after retries.');
  }

  /** Script-side cache for lookups that do not change during a run (item 2). */
  async cached<T>(key: string, load: () => Promise<T>): Promise<T> {
    if (!this.cache.has(key)) this.cache.set(key, await load());
    return this.cache.get(key) as T;
  }

  /** Throw a readable error if a mutation returned userErrors. */
  static assertNoUserErrors(label: string, errors: { field?: string[]; message: string }[] | undefined): void {
    if (errors && errors.length) {
      throw new Error(`${label}: ${errors.map((e) => `${e.field?.join('.') ?? ''} ${e.message}`.trim()).join('; ')}`);
    }
  }
}
