import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ProductDraft } from './products.js';
import { META_COLS } from './csv.js';

export type Severity = 'ERROR' | 'WARNING';
export interface Issue { severity: Severity; handle: string; sku: string; row: number; field: string; message: string; fix: string }

/** Claims we will not publish unless substantiated (tag the product "substantiated" once evidence is on file). */
export const BANNED_PHRASES = [
  'cheapest in the uk', 'cheapest', 'lowest price', 'best price', 'guaranteed', 'guarantee', '100% safe', 'number one',
  '#1', 'miracle', 'clinically proven', 'doctor recommended', 'risk free', 'risk-free',
];

const SAFETY_TRIGGERS: { label: string; words: RegExp }[] = [
  { label: 'an electrical item', words: /\b(electric|electrical|plug|mains|charger|usb|powered|appliance|heater|lamp|led)\b/i },
  { label: 'a battery item', words: /\b(batter(y|ies)|rechargeable|lithium|power ?bank)\b/i },
  { label: "a children's item", words: /\b(kid|kids|child|children|baby|babies|toddler|infant|toy|nursery)\b/i },
  { label: 'a cosmetic or care item', words: /\b(cosmetic|beauty|skincare|skin care|makeup|make-up|moisturi[sz]er|shampoo|lotion|perfume|fragrance)\b/i },
];

const stripHtml = (s: string): string => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

export interface ValidateOptions { csvDir?: string; checkFiles?: boolean }

export function validateProducts(products: ProductDraft[], opts: ValidateOptions = {}): Issue[] {
  const issues: Issue[] = [];
  const add = (severity: Severity, p: ProductDraft, row: number, field: string, message: string, fix: string, sku = ''): void => {
    issues.push({ severity, handle: p.handle, sku, row, field, message, fix });
  };

  const skuOwner = new Map<string, string>();
  const handleSeen = new Set<string>();

  for (const p of products) {
    handleSeen.add(p.handle);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.handle)) {
      add('ERROR', p, p.firstRow, 'Handle', `Handle "${p.handle}" must be lowercase words joined by dashes.`, 'Use only a-z, 0-9 and single dashes, for example "stackable-storage-box".');
    }
    if (!p.title) add('ERROR', p, p.firstRow, 'Title', 'Title is missing.', 'Write a clear product title on the first row for this product.');
    if (!stripHtml(p.bodyHtml)) add('ERROR', p, p.firstRow, 'Body (HTML)', 'Description is missing.', 'Write the description: the problem, the solution, the features, the specifications. Use your own words, not the supplier\'s.');
    if (!p.type) add('ERROR', p, p.firstRow, 'Type', 'Product type is missing.', 'Fill in the product type, for example "Storage".');
    if (!p.tags.length) add('WARNING', p, p.firstRow, 'Tags', 'No tags. The product will not appear in tag-based collections.', 'Add tags such as "kitchen" or "new-arrival".');
    if (!p.variants.length) add('ERROR', p, p.firstRow, 'Variant SKU', 'No SKU found for this product.', 'Give every product a unique SKU.');

    const benefit = p.meta.benefit.trim();
    if (!benefit) add('ERROR', p, p.firstRow, META_COLS.benefit, 'Benefit line is missing.', 'Write one short line saying what the product does for the customer (80 characters or fewer).');
    else if (benefit.length > 80) add('ERROR', p, p.firstRow, META_COLS.benefit, `Benefit line is ${benefit.length} characters (maximum 80).`, 'Shorten it.');

    for (const v of p.variants) {
      const where = (m: string): string => m;
      if (/\s/.test(v.sku)) add('ERROR', p, v.row, 'Variant SKU', where(`SKU "${v.sku}" contains spaces.`), 'Remove the spaces.', v.sku);
      const owner = skuOwner.get(v.sku.toLowerCase());
      if (owner !== undefined) add('ERROR', p, v.row, 'Variant SKU', `SKU "${v.sku}" is used more than once (also on "${owner}").`, 'Every variant needs its own unique SKU.', v.sku);
      else skuOwner.set(v.sku.toLowerCase(), `${p.handle} row ${v.row}`);

      const price = Number(v.price);
      if (!v.price || !Number.isFinite(price) || price <= 0) add('ERROR', p, v.row, 'Variant Price', `Price "${v.price}" is not a valid price.`, 'Enter the price in pounds, for example 12.99.', v.sku);
      if (!Number.isFinite(v.grams) || v.grams <= 0) add('ERROR', p, v.row, 'Variant Grams', 'Weight is missing.', 'Enter the weight in grams (needed for delivery rates).', v.sku);
      if (v.compareAt) {
        const c = Number(v.compareAt);
        if (!Number.isFinite(c) || c <= price) add('ERROR', p, v.row, 'Variant Compare At Price', `Compare-at price ${v.compareAt} must be higher than the price ${v.price}.`, 'Leave it empty unless there is a genuine, substantiated earlier price.', v.sku);
        else add('WARNING', p, v.row, 'Variant Compare At Price', 'Compare-at price set. It shows as a "was" price.', 'Only keep it if you genuinely sold at that price recently, and keep the evidence.', v.sku);
      }
      if (!v.tracked) add('ERROR', p, v.row, 'Variant Inventory Tracker', 'Stock is not tracked.', 'Set to "shopify" so stock is counted.', v.sku);
      if (v.allowOversell) add('ERROR', p, v.row, 'Variant Inventory Policy', 'Selling past zero stock is switched on.', 'Set to "deny".', v.sku);
      if (v.barcode && !/^\d{8,14}$/.test(v.barcode)) add('WARNING', p, v.row, 'Variant Barcode', `Barcode "${v.barcode}" is not 8 to 14 digits.`, 'Check the barcode or leave it empty.', v.sku);
      if (p.optionNames.length && v.optionValues.length !== p.optionNames.length) add('ERROR', p, v.row, 'Option values', 'This variant is missing an option value.', 'Fill in every Option Value column for each variant.', v.sku);
    }

    // images
    if (p.images.length < 3) add('WARNING', p, p.firstRow, 'Image Src', `Only ${p.images.length} image(s). We recommend 3 to 6, including an in-use shot and a scale shot.`, 'Add more photos.');
    if (p.images.length > 6) add('WARNING', p, p.firstRow, 'Image Src', `${p.images.length} images. More than 6 is hard to browse.`, 'Keep the best 3 to 6.');
    for (const img of p.images) {
      if (!img.alt.trim()) add('WARNING', p, img.row, 'Image Alt Text', 'Image has no alt text.', 'Describe what the photo shows, for people who cannot see it.');
      if (!/^https?:\/\//i.test(img.src) && opts.checkFiles !== false) {
        const path = resolve(opts.csvDir ?? '.', img.src);
        if (!existsSync(path)) add('ERROR', p, img.row, 'Image Src', `Image file not found: ${img.src}`, 'Put the file in the images folder or fix the name.');
      }
    }

    // safety info
    const haystack = `${p.title} ${p.type} ${p.tags.join(' ')} ${stripHtml(p.bodyHtml)}`;
    const trig = SAFETY_TRIGGERS.find((t) => t.words.test(haystack));
    if (trig && !stripHtml(p.meta.safety)) {
      add('ERROR', p, p.firstRow, META_COLS.safety, `This looks like ${trig.label} but has no safety information.`, 'Add warnings, age limits, and battery or electrical notes. Ask the supplier if unsure.');
    }
    if (p.meta.ageRestricted && !/^(true|false|yes|no|y|n|1|0)$/i.test(p.meta.ageRestricted)) {
      add('ERROR', p, p.firstRow, META_COLS.ageRestricted, 'Age restricted must be TRUE or FALSE.', 'Type TRUE or FALSE.');
    }

    // banned claims (unless the owner has tagged the product "substantiated")
    if (!p.tags.map((t) => t.toLowerCase()).includes('substantiated')) {
      const text = `${p.title} ${stripHtml(p.bodyHtml)} ${p.meta.benefit} ${p.seoTitle} ${p.seoDescription}`.toLowerCase();
      for (const phrase of BANNED_PHRASES) {
        if (text.includes(phrase)) add('ERROR', p, p.firstRow, 'Description', `Contains the claim "${phrase}", which we cannot publish unless proven.`, 'Remove it, or keep evidence and add the tag "substantiated".');
      }
    }
    if (p.seoDescription && p.seoDescription.length > 160) add('WARNING', p, p.firstRow, 'SEO Description', 'SEO description is longer than 160 characters.', 'Shorten it so search engines do not cut it off.');
  }
  return issues;
}

export function summarise(issues: Issue[]): { errors: number; warnings: number } {
  return { errors: issues.filter((i) => i.severity === 'ERROR').length, warnings: issues.filter((i) => i.severity === 'WARNING').length };
}

/** Shared with the weekly report: does this product text suggest safety information is required? */
export function needsSafetyInfo(text: string): boolean {
  return SAFETY_TRIGGERS.some((t) => t.words.test(text));
}
