// ZUVGO logo exploration, round 2.
// Explores every logo type: wordmark, pictorial icon, abstract mark, combination mark, emblem.
// Every mark is hand-built SVG (or outlined from an open-licence font), palette-switchable.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';
import { wordmark } from './letters.mjs';
import { iconInner as iconInnerA } from './concepts.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fontFile = (pkg, w) => path.join(root, 'node_modules/@fontsource', pkg, 'files', `${pkg}-latin-${w}-normal.woff`);
const load = (pkg, w) => { const b = fs.readFileSync(fontFile(pkg, w)); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const FRAUNCES = load('fraunces', 600);
const MONT = load('montserrat', 700);
const MONT6 = load('montserrat', 600);

export const PALETTES = [
  { id: 'forest', name: 'Forest & Gold', note: 'Your palette', primary: '#123D36', accent: '#D5A34B', cream: '#F7F5EF' },
  { id: 'navy', name: 'Ink Navy & Saffron', note: 'Confident, trustworthy', primary: '#1B2A41', accent: '#F0A63A', cream: '#F8F5EE' },
  { id: 'teal', name: 'Deep Teal & Coral', note: 'Modern and friendly', primary: '#0F5257', accent: '#EF7A5C', cream: '#FAF6EF' },
  { id: 'terra', name: 'Terracotta & Sage', note: 'Warm and homely', primary: '#9C432B', accent: '#9DB89A', cream: '#F8F3EA' },
];

// colour roles for one palette in one display mode
export function colours(p, mode = 'light') {
  if (mode === 'rev') return { main: p.cream, acc: p.accent, word: '#FFFFFF', bg: p.primary, onMain: p.primary };
  if (mode === 'mono') return { main: '#222222', acc: '#222222', word: '#222222', bg: '#FFFFFF', onMain: '#FFFFFF' };
  if (mode === 'cream') return { main: p.cream, acc: p.cream, word: p.cream, bg: p.primary, onMain: p.primary };
  return { main: p.primary, acc: p.accent, word: p.primary, bg: p.cream, onMain: p.cream };
}

const f2 = (n) => +n.toFixed(2);

// ---------- font helpers ----------
function textPath(font, str, size, track = 0) {
  let x = 0;
  const d = [];
  for (const ch of str) {
    const g = font.charToGlyph(ch);
    d.push(g.getPath(x, 0, size).toPathData(2));
    x += (g.advanceWidth * size) / font.unitsPerEm + track;
  }
  const cap = (font.tables.os2.sCapHeight * size) / font.unitsPerEm;
  return { d: d.join(''), width: x - track, cap };
}

// text bent round a circle. where 'top': baseline radius r, glyphs grow outward.
// where 'bottom': baseline radius r (outer), glyphs grow inward, reading left to right.
function ringText(font, str, cx, cy, r, size, track, where, fill) {
  const glyphs = [...str].map((ch) => {
    const g = font.charToGlyph(ch);
    return { d: g.getPath(0, 0, size).toPathData(2), a: (g.advanceWidth * size) / font.unitsPerEm };
  });
  const L = glyphs.reduce((s, g) => s + g.a, 0) + track * (glyphs.length - 1);
  let acc = -L / 2;
  const out = glyphs.map((g) => {
    const mid = acc + g.a / 2;
    acc += g.a + track;
    const phi = mid / r;
    const deg = (phi * 180) / Math.PI;
    if (where === 'top') {
      const x = cx + r * Math.sin(phi), y = cy - r * Math.cos(phi);
      return `<path transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(deg)}) translate(${f2(-g.a / 2)} 0)" d="${g.d}" fill="${fill}"/>`;
    }
    const x = cx + r * Math.sin(phi), y = cy + r * Math.cos(phi);
    return `<path transform="translate(${f2(x)} ${f2(y)}) rotate(${f2(-deg)}) translate(${f2(-g.a / 2)} 0)" d="${g.d}" fill="${fill}"/>`;
  });
  return out.join('');
}

// ---------- symbols (100 x 100 grid) ----------
const SYM = {};

// P1 The Tidy Shelf: a jar, a box and a little plant, neatly on a shelf
SYM.P1 = (c) => `
<g id="icon/shelf"><rect x="5" y="76" width="90" height="9" rx="4.5" fill="${c.main}"/></g>
<g id="icon/jar"><rect x="12" y="36" width="25" height="40" rx="7" fill="${c.main}"/><rect x="15.5" y="27" width="18" height="9" rx="3" fill="${c.acc}"/></g>
<g id="icon/box"><rect x="43" y="50" width="27" height="26" rx="5" fill="${c.acc}"/></g>
<g id="icon/plant"><path d="M76 76 L78.5 63 H90.5 L93 76 Z" fill="${c.acc}" stroke="${c.acc}" stroke-width="1.5" stroke-linejoin="round"/><path d="M84.5 64 C75 54 75 42 84.5 30 C94 42 94 54 84.5 64 Z" fill="${c.main}"/></g>`;

// P2 The Lamp: warm light, clever idea
SYM.P2 = (c) => `
<g id="icon/lamp-shade"><path d="M36 14 H64 L79 52 H21 Z" fill="${c.acc}" stroke="${c.acc}" stroke-width="6" stroke-linejoin="round"/></g>
<g id="icon/lamp-stem"><rect x="45" y="56" width="10" height="26" fill="${c.main}"/><path d="M26 90 C26 76 74 76 74 90 Z" fill="${c.main}"/></g>
<g id="icon/table"><rect x="8" y="89" width="84" height="7" rx="3.5" fill="${c.main}"/></g>`;

// X1 Tidy Tiles: four tiles, four shapes, one tidy grid
SYM.X1 = (c) => {
  const s = 41, a = 6, b = 53;
  return `
<g id="icon/tile-tl"><path d="M${a + s} ${a + s}H${a}A${s} ${s} 0 0 1 ${a + s} ${a}Z" fill="${c.main}"/></g>
<g id="icon/tile-tr"><circle cx="${b + s / 2}" cy="${a + s / 2}" r="${s / 2}" fill="${c.acc}"/></g>
<g id="icon/tile-bl"><rect x="${a}" y="${b}" width="${s}" height="${s}" rx="5" fill="${c.main}"/></g>
<g id="icon/tile-br"><path d="M${b} ${b}H${b + s}A${s} ${s} 0 0 1 ${b} ${b + s}Z" fill="${c.main}"/></g>`;
};

// X2 Arches: a welcoming doorway, three nested arches
SYM.X2 = (c) => {
  const arch = (cx, r, base, top, w, col, id) => `<path id="${id}" d="M${cx - r} ${base}V${top + r}A${r} ${r} 0 0 1 ${cx + r} ${top + r}V${base}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
  return `<g id="icon/arches">${arch(50, 40, 92, 8, 9, c.main, 'arch-outer')}${arch(50, 27, 92, 21, 9, c.acc, 'arch-middle')}<path id="arch-inner" d="M${50 - 14} 92V${35 + 14 - 0}A14 14 0 0 1 ${50 + 14} ${49}V92Z" fill="${c.main}"/></g>`;
};

// A (kept from round 1)
SYM.A = (c) => iconInnerA('A', { a: c.main, b: c.acc === c.main ? c.main : c.acc });

// ---------- wordmarks ----------
const wmInner = (opts, c) => {
  const w = wordmark(opts);
  return { width: w.width, inner: w.svg.replace(/currentColor/g, c.word).replace(/var\(--logo-accent, [^)]*\)/g, c.acc) };
};

// W1 "Tick": bold round letters, the V is a tick (sorted, done, trusted)
const W1_OPTS = { t: 15, round: true, track: 15, tick: true };
function W1(c) {
  const w = wmInner(W1_OPTS, c);
  return { w: w.width, h: 120, vb: [0, -14, w.width, 120], inner: w.inner };
}

// W2 "Serif": Fraunces caps, outlined, with a small gold rule
function W2(c, { tagline = false } = {}) {
  const size = 100;
  const t = textPath(FRAUNCES, 'ZUVGO', size, 9);
  const dy = t.cap;
  const rule = `<rect x="${f2(t.width / 2 - 22)}" y="${f2(dy + 26)}" width="44" height="3.5" rx="1.75" fill="${c.acc}"/>`;
  return {
    w: t.width, h: dy + 40, vb: [0, -4, t.width, dy + 40],
    inner: `<g id="wordmark/letters" transform="translate(0 ${f2(dy)})"><path d="${t.d}" fill="${c.word}"/></g>${rule}`,
    cap: dy,
  };
}

// ---------- assemble lockups ----------
const wrap = (w, h, vb, inner, label = 'ZUVGO') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f2).join(' ')}" width="${f2(w)}" height="${f2(h)}" role="img" aria-label="${label}">${inner}</svg>`;

function horizontal(symKey, wordFn, c, { gap = 28, capScale = 0.62 } = {}) {
  const w = wordFn(c);
  const wordCap = w.cap || 100;
  const s = (100 * capScale) / wordCap;
  const wordW = w.w * s;
  const symH = 100;
  const top = w.vb[1] * s;
  const wy = (symH - wordCap * s) / 2;
  const total = symH + gap + wordW;
  return {
    w: total, h: symH, vb: [0, Math.min(0, wy + top), total, symH + Math.max(0, -(wy + top))],
    inner: `<g id="icon">${SYM[symKey](c)}</g><g id="wordmark" transform="translate(${symH + gap} ${f2(wy)}) scale(${f2(s)})">${w.inner}</g>`,
  };
}

function stacked(symKey, wordFn, c, { gap = 18, wordW = 230, symSize = 96 } = {}) {
  const w = wordFn(c);
  const wordCap = w.cap || 100;
  const s = wordW / w.w;
  const capH = wordCap * s;
  const W = Math.max(wordW, symSize);
  const H = symSize + gap + capH + (w.cap ? 14 * s : 0);
  return {
    w: W, h: H, vb: [0, 0, W, H],
    inner: `<g id="icon" transform="translate(${f2((W - symSize) / 2)} 0) scale(${symSize / 100})">${SYM[symKey](c)}</g><g id="wordmark" transform="translate(${f2((W - wordW) / 2)} ${f2(symSize + gap + (w.cap ? 0 : 0))}) scale(${f2(s)})">${w.inner}</g>`,
  };
}

// E1 Roundel emblem: A's Z at the centre, text on the ring
function E1(c) {
  const rim = c.main;
  const txt = c.onMain;
  const top = ringText(MONT, 'ZUVGO SALES', 100, 100, 62, 17, 5.2, 'top', txt);
  const bot = ringText(MONT6, 'EVERYDAY, MADE EASIER', 100, 100, 79, 10.5, 3.1, 'bottom', txt);
  const zCol = { a: c.acc, b: c.acc };
  const a = iconInnerA('A', { a: zCol.a, b: zCol.b });
  return {
    w: 200, h: 200, vb: [0, 0, 200, 200],
    inner: `<g id="emblem"><circle cx="100" cy="100" r="98" fill="${rim}"/><circle cx="100" cy="100" r="91" fill="none" stroke="${c.acc}" stroke-width="1.6"/><circle cx="100" cy="100" r="50" fill="none" stroke="${c.acc}" stroke-width="1.2"/>` +
      `<g id="emblem/text-top">${top}</g><g id="emblem/text-bottom">${bot}</g>` +
      `<path d="M30 100 l3 -3.5 l3 3.5 l-3 3.5z M164 100 l3 -3.5 l3 3.5 l-3 3.5z" fill="${c.acc}"/>` +
      `<g id="emblem/mark" transform="translate(66 66) scale(.68)">${a}</g></g>`,
  };
}

// E2 Crest: a shield with the arches above the name
function E2(c) {
  const shield = 'M10 8 H90 V58 C90 82 70 96 50 104 C30 96 10 82 10 58 Z';
  const t = textPath(MONT, 'ZUVGO', 12, 3);
  return {
    w: 100, h: 112, vb: [0, 0, 100, 112],
    inner: `<g id="crest"><path d="${shield}" fill="${c.main}"/><path d="${shield}" transform="translate(50 56) scale(.88) translate(-50 -56)" fill="none" stroke="${c.acc}" stroke-width="1.4"/>` +
      `<g transform="translate(28 20) scale(.44)">${SYM.X2({ main: c.onMain, acc: c.acc })}</g>` +
      `<g id="crest/name" transform="translate(${f2(50 - t.width / 2)} ${f2(77)})"><path d="${t.d}" fill="${c.onMain}"/></g></g>`,
  };
}

// ---------- concept registry ----------
export const R2 = {
  A: { type: 'Combination (kept)', name: 'The Organised Z', blurb: 'Your favourite from round 1: two offset shelf pieces that click into a Z, beside a bold wordmark.',
    symbol: 'A', primary: (c) => horizontal('A', (cc) => { const w = wmInner({ t: 19, round: false, track: 10 }, cc); return { w: w.width, h: 100, vb: [0, 0, w.width, 100], inner: w.inner }; }, c, { gap: 26 }),
    stacked: (c) => stacked('A', (cc) => { const w = wmInner({ t: 19, round: false, track: 10 }, cc); return { w: w.width, h: 100, vb: [0, 0, w.width, 100], inner: w.inner }; }, c, { wordW: 220 }) },
  W1: { type: 'Wordmark', name: 'ZU✓GO', blurb: 'Just the name, drawn from scratch. The V is a tick: sorted, done, trusted. It still reads as a V.',
    primary: (c) => W1(c), stacked: (c) => W1(c), symbol: null },
  W2: { type: 'Wordmark', name: 'Classic Serif', blurb: 'Warm, soft serif capitals with a small gold rule. Reads like an established British retailer.',
    primary: (c) => W2(c), stacked: (c) => W2(c), symbol: null },
  P1: { type: 'Pictorial icon', name: 'The Tidy Shelf', blurb: 'A jar, a box and a little plant, neatly on a shelf. You can see what ZUVGO does: it tidies home life.',
    symbol: 'P1', primary: (c) => horizontal('P1', W1, c, { gap: 26, capScale: 0.6 }), stacked: (c) => stacked('P1', W1, c, { wordW: 250 }) },
  P2: { type: 'Pictorial icon', name: 'The Lamp', blurb: 'A warm table lamp: a bright idea, a calm home. Friendly and instantly recognisable.',
    symbol: 'P2', primary: (c) => horizontal('P2', W2, c, { gap: 30, capScale: 0.62 }), stacked: (c) => stacked('P2', W2, c, { wordW: 250 }) },
  X1: { type: 'Abstract mark', name: 'Tidy Tiles', blurb: 'Four simple shapes on a perfect grid. It stands for nothing literal; it just feels ordered, modern and friendly.',
    symbol: 'X1', primary: (c) => horizontal('X1', W1, c, { gap: 26, capScale: 0.6 }), stacked: (c) => stacked('X1', W1, c, { wordW: 250 }) },
  X2: { type: 'Abstract mark', name: 'Open Arches', blurb: 'Three nested arches: a welcoming doorway into a calmer home. Simple enough to stamp on a box.',
    symbol: 'X2', primary: (c) => horizontal('X2', W2, c, { gap: 30, capScale: 0.62 }), stacked: (c) => stacked('X2', W2, c, { wordW: 250 }) },
  K1: { type: 'Combination', name: 'Shelf + Tick', blurb: 'The Tidy Shelf beside the tick wordmark. The most literal: a tidy home, sorted.', symbol: 'P1',
    primary: (c) => horizontal('P1', W1, c, { gap: 26, capScale: 0.6 }), stacked: (c) => stacked('P1', W1, c, { wordW: 250 }) },
  K2: { type: 'Combination', name: 'Arches + Tick', blurb: 'The Open Arches beside the tick wordmark. Simple, warm, very stampable.', symbol: 'X2',
    primary: (c) => horizontal('X2', W1, c, { gap: 26, capScale: 0.6 }), stacked: (c) => stacked('X2', W1, c, { wordW: 250 }) },
  K3: { type: 'Combination', name: 'Arches + Serif', blurb: 'The Open Arches with the classic serif name. The most established-retailer feel.', symbol: 'X2',
    primary: (c) => horizontal('X2', W2, c, { gap: 30, capScale: 0.62 }), stacked: (c) => stacked('X2', W2, c, { wordW: 250 }) },
  K4: { type: 'Combination', name: 'Tiles + Tick', blurb: 'The Tidy Tiles with the tick wordmark. The most modern.', symbol: 'X1',
    primary: (c) => horizontal('X1', W1, c, { gap: 26, capScale: 0.6 }), stacked: (c) => stacked('X1', W1, c, { wordW: 250 }) },
  E1: { type: 'Emblem', name: 'The Roundel', blurb: 'A badge with the name around the edge and your Z in the middle. Looks established; ideal for tape, stickers and swing tags.',
    symbol: null, primary: (c) => E1(c), stacked: (c) => E1(c) },
  E2: { type: 'Emblem', name: 'The Crest', blurb: 'A shield with the arches above the name. Heritage feel without being old-fashioned.',
    symbol: null, primary: (c) => E2(c), stacked: (c) => E2(c) },
};

export function logoSvg(id, { layout = 'primary', palette = PALETTES[0], mode = 'light', width, height } = {}) {
  const c = colours(palette, mode);
  const L = R2[id][layout](c);
  const w = width ?? (height ? (L.w / L.h) * height : L.w);
  const h = height ?? (width ? (L.h / L.w) * width : L.h);
  return wrap(w, h, L.vb, L.inner);
}

export function symbolSvg(id, { palette = PALETTES[0], mode = 'light', size = 100, grid = false } = {}) {
  const c = colours(palette, mode);
  const key = R2[id].symbol;
  if (!key) return logoSvg(id, { palette, mode, height: size });
  const g = grid
    ? '<g stroke="#12806A" stroke-opacity=".25" stroke-width=".4" fill="none">' + Array.from({ length: 11 }, (_, i) => `<path d="M${i * 10} 0V100M0 ${i * 10}H100"/>`).join('') + '</g>'
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="ZUVGO symbol">${g}${SYM[key](c)}</svg>`;
}

export { SYM };
