import { parse } from 'csv-parse/sync';
import { stringify } from 'csv-stringify/sync';
import { readFileSync, writeFileSync } from 'node:fs';

export type Row = Record<string, string>;

export function readCsv(file: string): Row[] {
  const text = readFileSync(file, 'utf8').replace(/^﻿/, '');
  return parse(text, { columns: true, skip_empty_lines: true, trim: true, relax_column_count: true }) as Row[];
}

export function writeCsv(file: string, rows: Row[], columns?: string[]): void {
  writeFileSync(file, stringify(rows, { header: true, columns: columns ?? (rows[0] ? Object.keys(rows[0]) : []) }));
}

/** Column names follow Shopify's product CSV; metafield columns use Shopify's "Label (product.metafields.ns.key)" form. */
export const COL = {
  handle: 'Handle',
  title: 'Title',
  body: 'Body (HTML)',
  vendor: 'Vendor',
  type: 'Type',
  tags: 'Tags',
  published: 'Published',
  status: 'Status',
  opt1Name: 'Option1 Name',
  opt1Value: 'Option1 Value',
  sku: 'Variant SKU',
  grams: 'Variant Grams',
  tracker: 'Variant Inventory Tracker',
  qty: 'Variant Inventory Qty',
  policy: 'Variant Inventory Policy',
  price: 'Variant Price',
  compare: 'Variant Compare At Price',
  barcode: 'Variant Barcode',
  cost: 'Cost per item',
  image: 'Image Src',
  imagePos: 'Image Position',
  imageAlt: 'Image Alt Text',
  seoTitle: 'SEO Title',
  seoDesc: 'SEO Description',
} as const;

export const META_COLS = {
  benefit: 'Benefit line (product.metafields.custom.benefit)',
  solves: 'What it solves (product.metafields.custom.solves)',
  dimensions: 'Dimensions (product.metafields.custom.dimensions)',
  materials: 'Materials (product.metafields.custom.materials)',
  inTheBox: "What's in the box (product.metafields.custom.in_the_box)",
  care: 'Care (product.metafields.custom.care)',
  safety: 'Safety info (product.metafields.custom.safety_info)',
  manufacturer: 'Manufacturer or importer (product.metafields.custom.manufacturer)',
  ageRestricted: 'Age restricted (product.metafields.custom.age_restricted)',
} as const;
