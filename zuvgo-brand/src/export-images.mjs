// Renders each round-2 logo to a PNG: full colour on cream (left), reversed on forest (right).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { R2, PALETTES, logoSvg } from './round2.mjs';
const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'round2/images');
const p = PALETTES[0];
const emblem = (id) => R2[id].type === 'Emblem';
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1600, height: 700 }, deviceScaleFactor: 1 });
const order = ['A', 'W1', 'W2', 'P1', 'P2', 'X1', 'X2', 'K1', 'K2', 'K3', 'K4', 'E1', 'E2'];
for (const id of order) {
  const h = emblem(id) ? 440 : 170;
  const hasSym = !!R2[id].symbol && !id.startsWith('K') && id !== 'A';
  const mk = (mode) => (hasSym ? `<svg></svg>` : logoSvg(id, { palette: p, mode, height: h }));
  let left, right;
  if (hasSym) { // icon-only concepts (P1, P2, X1, X2): show the symbol large
    const { symbolSvg } = await import('./round2.mjs');
    left = symbolSvg(id, { palette: p, mode: 'light', size: 400 });
    right = symbolSvg(id, { palette: p, mode: 'rev', size: 400 });
  } else { left = mk('light'); right = mk('rev'); }
  const html = `<body style="margin:0;font-family:sans-serif"><div style="display:grid;grid-template-columns:1fr 1fr;height:700px">
   <div style="background:#F7F5EF;display:flex;align-items:center;justify-content:center;padding:40px">${left}</div>
   <div style="background:#123D36;display:flex;align-items:center;justify-content:center;padding:40px">${right}</div></div>
   <div style="position:absolute;left:24px;top:18px;font:600 22px sans-serif;color:#123D36">${id} · ${R2[id].name}</div></body>`;
  await page.setContent(html);
  await page.screenshot({ path: path.join(dir, `${id}_${R2[id].name.replace(/[^A-Za-z0-9]+/g, '-')}.png`) });
}
await b.close();
console.log(fs.readdirSync(dir).join('\n'));
