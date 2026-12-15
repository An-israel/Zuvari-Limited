import { test, expect, type Page } from '@playwright/test';

export const hasStore = !!process.env.E2E_BASE_URL;
export const needStore = (): void => { test.skip(!hasStore, 'Set E2E_BASE_URL to run store tests.'); };

/** Gets past the storefront password page if the store is not live yet. */
export async function open(page: Page, path = '/'): Promise<void> {
  await page.goto(path);
  if (page.url().includes('/password') && process.env.E2E_STORE_PASSWORD) {
    await page.getByLabel('Password').fill(process.env.E2E_STORE_PASSWORD);
    await page.getByRole('button', { name: /enter/i }).click();
    await page.goto(path);
  }
}
export { test, expect };
