import { COL, META_COLS, type Row } from './csv.js';

export interface VariantDraft {
  sku: string;
  optionValues: string[];
  grams: number;
  price: string;
  compareAt: string;
  barcode: string;
  cost: string;
  qty: number;
  tracked: boolean;
  allowOversell: boolean;
  row: number;
}
export interface ImageDraft { src: string; alt: string; position: number; row: number }
export interface ProductDraft {
  handle: string;
  title: string;
  bodyHtml: string;
  vendor: string;
  type: string;
  tags: string[];
  status: 'ACTIVE' | 'DRAFT';
  seoTitle: string;
  seoDescription: string;
  optionNames: string[];
  variants: VariantDraft[];
  images: ImageDraft[];
  meta: Record<keyof typeof META_COLS, string>;
  firstRow: number;
}

const num = (v: string | undefined): number => {
  const n = Number((v ?? '').replace(/,/g, ''));
  return Number.isFinite(n) ? n : NaN;
};
export const isTrue = (v: string | undefined): boolean => /^(true|yes|y|1)$/i.test((v ?? '').trim());

/** Group CSV rows into products by Handle. Row numbers are CSV line numbers (header = 1). */
export function groupProducts(rows: Row[]): ProductDraft[] {
  const map = new Map<string, ProductDraft>();
  rows.forEach((r, i) => {
    const line = i + 2;
    const handle = (r[COL.handle] ?? '').trim();
    if (!handle) return;
    let p = map.get(handle);
    if (!p) {
      p = {
        handle, title: '', bodyHtml: '', vendor: '', type: '', tags: [], status: 'DRAFT', seoTitle: '', seoDescription: '',
        optionNames: [], variants: [], images: [], firstRow: line,
        meta: Object.fromEntries(Object.keys(META_COLS).map((k) => [k, ''])) as ProductDraft['meta'],
      };
      map.set(handle, p);
    }
    if (r[COL.title]) {
      p.title = r[COL.title];
      p.bodyHtml = r[COL.body] ?? '';
      p.vendor = r[COL.vendor] ?? '';
      p.type = r[COL.type] ?? '';
      p.tags = (r[COL.tags] ?? '').split(',').map((t) => t.trim()).filter(Boolean);
      p.status = /^active$/i.test(r[COL.status] ?? '') ? 'ACTIVE' : 'DRAFT';
      p.seoTitle = r[COL.seoTitle] ?? '';
      p.seoDescription = r[COL.seoDesc] ?? '';
      p.optionNames = [1, 2, 3].map((n) => r[`Option${n} Name`] ?? '').filter(Boolean);
      for (const k of Object.keys(META_COLS) as (keyof typeof META_COLS)[]) p.meta[k] = r[META_COLS[k]] ?? '';
    }
    if (r[COL.sku]) {
      p.variants.push({
        sku: r[COL.sku].trim(),
        optionValues: [1, 2, 3].map((n) => r[`Option${n} Value`] ?? '').filter(Boolean),
        grams: num(r[COL.grams]),
        price: r[COL.price] ?? '',
        compareAt: r[COL.compare] ?? '',
        barcode: r[COL.barcode] ?? '',
        cost: r[COL.cost] ?? '',
        qty: Number.isFinite(num(r[COL.qty])) ? num(r[COL.qty]) : 0,
        tracked: /^shopify$/i.test(r[COL.tracker] ?? ''),
        allowOversell: /^continue$/i.test(r[COL.policy] ?? ''),
        row: line,
      });
    }
    if (r[COL.image]) {
      p.images.push({ src: r[COL.image], alt: r[COL.imageAlt] ?? '', position: num(r[COL.imagePos]) || p.images.length + 1, row: line });
    }
  });
  return [...map.values()];
}
