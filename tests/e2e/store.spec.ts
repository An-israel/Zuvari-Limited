import { test, expect, needStore, open } from './helpers';
import AxeBuilder from '@axe-core/playwright';

needStore();

const PAGES = ['/', '/collections', '/collections/all', '/collections/new-arrivals', '/collections/best-sellers', '/collections/special-offers', '/cart', '/search?q=storage', '/account/login',
  '/pages/about', '/pages/faq', '/pages/contact', '/pages/our-prices', '/pages/reviews', '/pages/track-order', '/pages/delivery-and-shipping', '/pages/returns',
  '/pages/refunds-and-cancellation', '/pages/privacy-policy', '/pages/terms-and-conditions', '/pages/cookie-policy', '/pages/accessibility', '/pages/product-safety-information', '/blogs/news'];

test.describe('all 23 pages and the blog respond', () => {
  for (const p of PAGES) test(`GET ${p}`, async ({ page }) => {
    await open(page, p);
    await expect(page.locator('#MainContent')).toBeVisible();
    await expect(page.locator('h1').first()).toBeVisible();
  });
  test('404 page offers search', async ({ page }) => {
    const res = await page.goto('/this-page-should-not-exist');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('search')).toBeVisible();
  });
});

test('shopper journey: home, category, filter, product, basket, checkout', async ({ page }) => {
  await open(page);
  const category = page.locator('.tile').first();
  test.skip((await category.count()) === 0, 'No category tiles yet (needs products and collections).');
  await category.click();
  const filterBox = page.locator('[data-filter-form] input[type="checkbox"]:not([disabled])').first();
  if (await filterBox.count()) {
    if (!(await filterBox.isVisible())) await page.locator('[data-filter-toggle]').click();
    await filterBox.check();
    await page.waitForLoadState('load');
  }
  await page.locator('.card__title a').first().click();
  await page.locator('[data-add-btn]').click();
  await expect(page.locator('[data-cart-dialog]')).toBeVisible();
  await expect(page.locator('.cart-line')).toHaveCount(1);
  await page.getByRole('button', { name: 'Checkout' }).or(page.getByRole('link', { name: 'Checkout' })).first().click();
  await expect(page).toHaveURL(/checkout/);
});

test('search works, including a typo', async ({ page }) => {
  await open(page);
  const input = page.locator('#HeaderSearch');
  await input.fill('storge'); // typo of "storage": needs Search & Discovery synonyms or typo tolerance
  await input.press('Enter');
  await expect(page).toHaveURL(/search/);
  await expect(page.locator('#MainContent')).toBeVisible();
});

test('empty collections never appear in the main menu', async ({ page, isMobile }) => {
  await open(page);
  const links = await page.locator(isMobile ? '[data-menu-dialog] a[href*="/collections/"]' : '.header__nav a[href*="/collections/"]').evaluateAll((a) => a.map((x) => (x as HTMLAnchorElement).pathname));
  for (const path of [...new Set(links)].filter((p) => p !== '/collections' && p !== '/collections/all').slice(0, 15)) {
    await open(page, path);
    expect(await page.locator('.card').count(), `${path} should have products`).toBeGreaterThan(0);
  }
});

test('mobile menu opens and closes', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await open(page);
  await page.locator('[data-menu-open]').click();
  await expect(page.locator('[data-menu-dialog]')).toBeVisible();
  await page.getByRole('button', { name: 'Close menu' }).click();
  await expect(page.locator('[data-menu-dialog]')).toBeHidden();
});

test('WhatsApp button is a plain link to wa.me', async ({ page }) => {
  await open(page);
  const href = await page.locator('[data-whatsapp]').first().getAttribute('href');
  expect(href).toMatch(/^https:\/\/wa\.me\/\d+/);
});

test('newsletter sign-up has no pre-ticked consent and links to the privacy policy', async ({ page }) => {
  await open(page);
  const form = page.locator('#FooterNewsletter');
  await expect(form.locator('input[type="checkbox"][checked]')).toHaveCount(0);
  await expect(form.getByRole('link', { name: /privacy policy/i })).toBeVisible();
  await expect(form.locator('input[type="email"][required]')).toBeVisible();
});

test('order tracking page explains how to track and links to contact', async ({ page }) => {
  await open(page, '/pages/track-order');
  await expect(page.locator('.track-steps li')).toHaveCount(3);
  await expect(page.getByRole('link', { name: /contact us/i }).first()).toBeVisible();
});

test('no analytics or marketing requests before consent', async ({ page }) => {
  const trackers: string[] = [];
  page.on('request', (r) => { if (/google-analytics\.com|googletagmanager\.com|facebook\.net|connect\.facebook|tiktok\.com\/i18n|analytics\.tiktok/.test(r.url())) trackers.push(r.url()); });
  await open(page);
  await page.waitForLoadState('networkidle');
  expect(trackers, 'trackers fired before the visitor accepted cookies').toEqual([]);
});

test('sold-out product cannot be bought', async ({ page }) => {
  const handle = process.env.E2E_SOLD_OUT_PRODUCT;
  test.skip(!handle, 'Set E2E_SOLD_OUT_PRODUCT to a sold-out product handle.');
  await open(page, `/products/${handle}`);
  await expect(page.locator('[data-add-btn]')).toHaveAttribute('aria-disabled', 'true');
  await expect(page.locator('[data-add-btn]')).toHaveText(/sold out/i);
});

test.describe('accessibility (axe, WCAG 2.2 AA)', () => {
  for (const path of ['/', '/collections/all', '/pages/contact', '/cart']) {
    test(`axe ${path}`, async ({ page }) => {
      await open(page, path);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  }
});
