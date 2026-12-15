// Renders stage1/board.html to one PNG per slide (1920x1080) and one PDF.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire('/opt/node-tools/node_modules/'); // preinstalled Playwright
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stage = process.argv[2] || 'stage1';
const dir = path.join(root, stage);
const pngDir = path.join(dir, 'png');
fs.mkdirSync(pngDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto('file://' + path.join(dir, 'board.html'));
await page.evaluate(() => document.fonts.ready);
const slides = await page.$$('section.slide');
for (let i = 0; i < slides.length; i++) {
  await slides[i].screenshot({ path: path.join(pngDir, `slide-${String(i + 1).padStart(2, '0')}.png`) });
}
await page.pdf({ path: path.join(dir, `ZUVGO_${stage}_board.pdf`), width: '1920px', height: '1080px', printBackground: true });
await browser.close();
console.log(`rendered ${slides.length} slides`);
