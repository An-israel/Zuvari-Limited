/**
 * Check a products CSV before it is imported.
 *   npm run products:validate -- --file catalogue/my-products.csv
 * Writes reports/validation-<time>.csv that the owner can open in Excel and fix row by row.
 */
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseArgs } from './lib/config.js';
import { createLogger } from './lib/logger.js';
import { readCsv, writeCsv } from './lib/csv.js';
import { groupProducts } from './lib/products.js';
import { summarise, validateProducts } from './lib/validate.js';

const log = createLogger('validate-products');
const { values } = parseArgs();
const file = values.file ?? 'catalogue/zuvgo_products_template.csv';
const rows = readCsv(file);
const products = groupProducts(rows);
const issues = validateProducts(products, { csvDir: resolve(dirname(file)) });
const { errors, warnings } = summarise(issues);

mkdirSync('reports', { recursive: true });
const report = `reports/validation-${new Date().toISOString().replace(/[:.]/g, '-')}.csv`;
writeCsv(report, issues.map((i) => ({ Severity: i.severity, Product: i.handle, SKU: i.sku, 'CSV row': String(i.row), Column: i.field, Problem: i.message, 'How to fix': i.fix })), ['Severity', 'Product', 'SKU', 'CSV row', 'Column', 'Problem', 'How to fix']);

log.info(`Checked ${products.length} product(s) from ${file}.`);
log.info(`${errors} error(s), ${warnings} warning(s). Report: ${report}`);
for (const i of issues.filter((x) => x.severity === 'ERROR').slice(0, 20)) log.error(`row ${i.row} ${i.handle}: ${i.message}`);
process.exit(errors > 0 ? 1 : 0);
