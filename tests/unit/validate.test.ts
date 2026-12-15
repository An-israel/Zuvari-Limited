import { describe, expect, it } from 'vitest';
import { groupProducts } from '../../scripts/lib/products';
import { validateProducts, needsSafetyInfo, summarise } from '../../scripts/lib/validate';
import { COL, META_COLS, type Row } from '../../scripts/lib/csv';

const base = (over: Row = {}): Row => ({
  [COL.handle]: 'tidy-box', [COL.title]: 'Tidy box', [COL.body]: '<p>A box that tidies your shelf.</p>', [COL.vendor]: 'ZUVGO', [COL.type]: 'Storage',
  [COL.tags]: 'organisation', [COL.status]: 'draft', [COL.sku]: 'TB-1', [COL.grams]: '500', [COL.tracker]: 'shopify', [COL.qty]: '10', [COL.policy]: 'deny', [COL.price]: '9.99',
  [COL.image]: 'https://example.com/a.jpg', [COL.imageAlt]: 'A box', [META_COLS.benefit]: 'Keeps shelves tidy', ...over,
});
const run = (rows: Row[]) => validateProducts(groupProducts(rows), { checkFiles: false });
const fields = (rows: Row[]) => run(rows).filter((i) => i.severity === 'ERROR').map((i) => i.field);

describe('validateProducts', () => {
  it('accepts a good product (only image-count warnings)', () => {
    expect(summarise(run([base()])).errors).toBe(0);
  });
  it('flags duplicate SKUs across products', () => {
    const rows = [base(), base({ [COL.handle]: 'other-box', [COL.title]: 'Other box' })];
    expect(fields(rows)).toContain('Variant SKU');
  });
  it('requires a benefit line of 80 characters or fewer', () => {
    expect(fields([base({ [META_COLS.benefit]: '' })])).toContain(META_COLS.benefit);
    expect(fields([base({ [META_COLS.benefit]: 'x'.repeat(81) })])).toContain(META_COLS.benefit);
    expect(fields([base({ [META_COLS.benefit]: 'x'.repeat(80) })])).not.toContain(META_COLS.benefit);
  });
  it('requires weight', () => {
    expect(fields([base({ [COL.grams]: '' })])).toContain('Variant Grams');
  });
  it('requires compare-at price to be higher than price', () => {
    expect(fields([base({ [COL.compare]: '9.99' })])).toContain('Variant Compare At Price');
    expect(fields([base({ [COL.compare]: '5' })])).toContain('Variant Compare At Price');
    expect(fields([base({ [COL.compare]: '14.99' })])).not.toContain('Variant Compare At Price');
  });
  it('requires stock tracking on and overselling off', () => {
    expect(fields([base({ [COL.tracker]: '' })])).toContain('Variant Inventory Tracker');
    expect(fields([base({ [COL.policy]: 'continue' })])).toContain('Variant Inventory Policy');
  });
  it('requires safety info for electrical, battery, children and cosmetic items', () => {
    for (const title of ['USB rechargeable lamp', 'Battery powered fan', "Kids lunch box", 'Moisturiser pump']) {
      expect(fields([base({ [COL.title]: title })])).toContain(META_COLS.safety);
    }
    expect(fields([base({ [COL.title]: 'USB lamp', [META_COLS.safety]: '<p>Do not cover while on.</p>' })])).not.toContain(META_COLS.safety);
  });
  it('blocks unsubstantiated claims unless tagged substantiated', () => {
    expect(fields([base({ [COL.body]: '<p>The cheapest in the UK!</p>' })])).toContain('Description');
    expect(fields([base({ [COL.body]: '<p>Guaranteed to fit.</p>' })])).toContain('Description');
    expect(fields([base({ [COL.body]: '<p>Guaranteed to fit.</p>', [COL.tags]: 'organisation, substantiated' })])).not.toContain('Description');
  });
  it('reports missing image files when checking files', () => {
    const issues = validateProducts(groupProducts([base({ [COL.image]: 'nope/missing.jpg' })]), { csvDir: '.' });
    expect(issues.some((i) => i.field === 'Image Src' && i.severity === 'ERROR')).toBe(true);
  });
  it('rejects bad handles', () => {
    expect(fields([base({ [COL.handle]: 'Bad Handle' })])).toContain('Handle');
  });
  it('groups variant rows under one product', () => {
    const rows = [base(), { [COL.handle]: 'tidy-box', [COL.sku]: 'TB-2', [COL.price]: '12', [COL.grams]: '700', [COL.tracker]: 'shopify', [COL.policy]: 'deny' } as Row];
    const [p] = groupProducts(rows);
    expect(p.variants).toHaveLength(2);
  });
});

describe('needsSafetyInfo', () => {
  it('is false for plain items', () => expect(needsSafetyInfo('Wooden spoon set')).toBe(false));
});
