// Four ZUVGO logo concepts. Every icon is drawn on a 100 x 100 construction grid.
// logo(id, mode) returns resolved-colour SVG strings: icon, word, horizontal, stacked.
import { wordmark, zPolygon } from './letters.mjs';

export const C = {
  forest: '#123D36', forest800: '#0D2E29', forest500: '#3F7A6C', cream: '#F7F5EF', white: '#FFFFFF',
  charcoal: '#222222', gold: '#D5A34B', line: '#E6E0D4', muted: '#5F6368',
};

export const CONCEPTS = {
  A: { name: 'The Organised Z', short: 'Two offset “shelf” pieces that click into a Z', word: { t: 19, round: false, track: 10 } },
  B: { name: 'Go Forward', short: 'One continuous stroke that flows into a forward chevron', word: { t: 15, round: true, track: 16 } },
  C: { name: 'Home Mark', short: 'A G whose counter holds a tiny house', word: { t: 19, round: true, track: 12, house: true } },
  D: { name: 'The Gold Z, refined', short: 'The owner’s Z, rebuilt as a folded ribbon', word: { t: 15, round: false, track: 34 } },
};

// colour roles per display mode
function pal(id, mode) {
  if (mode === 'mono') return { a: C.charcoal, b: C.charcoal, word: C.charcoal };
  if (mode === 'forest') return { a: C.forest, b: C.forest, word: C.forest };
  if (mode === 'cream') return { a: C.cream, b: C.cream, word: C.cream };
  if (mode === 'rev') {
    if (id === 'D') return { a: C.gold, b: '#B98830', word: C.white };
    if (id === 'A') return { a: C.cream, b: C.gold, word: C.white };
    if (id === 'B') return { a: C.cream, b: C.gold, word: C.white };
    return { a: C.cream, b: C.gold, word: C.white };
  }
  // 'light' = full colour on white / cream
  if (id === 'D') return { a: C.forest, b: C.gold, word: C.forest };
  if (id === 'A') return { a: C.forest, b: C.forest500, word: C.forest };
  if (id === 'B') return { a: C.forest, b: C.gold, word: C.forest };
  return { a: C.forest, b: C.gold, word: C.forest };
}

const poly = (pts, tx = 0, ty = 0) => pts.map((p) => `${(p[0] + tx).toFixed(2)} ${(p[1] + ty).toFixed(2)}`).join('L');

export function iconInner(id, p) {
  if (id === 'D') {
    // Z as a folded ribbon: crisp geometry, two small crease facets in the accent colour.
    const W = 70, Hh = 70, t = 15, ox = 15, oy = 15;
    const { pts, d } = zPolygon(W, Hh, t);
    const crease1 = [[W, 0], [W, t], [W - d, t]]; // top-right fold
    const crease2 = [[0, Hh], [0, Hh - t], [d, Hh - t]]; // bottom-left fold
    return `<g id="icon/z-shape"><path d="M${poly(pts, ox, oy)}Z" fill="${p.a}"/></g>` +
      `<g id="icon/fold"><path d="M${poly(crease1, ox, oy)}Z" fill="${p.b}"/><path d="M${poly(crease2, ox, oy)}Z" fill="${p.b}"/></g>`;
  }
  if (id === 'A') {
    // Two rounded pieces, offset left/right, with a visible seam: boxes being folded neatly.
    const W = 66, Hh = 66, t = 15, ox = 17, oy = 17;
    const { pts, d } = zPolygon(W, Hh, t);
    const mid = Hh / 2; // seam height
    const gap = 5, shift = 4;
    const sl = (W - d) / (Hh - 2 * t); // diagonal slope dx per dy (negative direction)
    const xr = (y) => W - sl * (y - t); // right edge of the diagonal at y
    const xl = (y) => W - d - sl * (y - t);
    const top = [[0, 0], [W, 0], [W, t], [xr(mid - gap / 2), mid - gap / 2], [xl(mid - gap / 2), mid - gap / 2], [W - d, t], [0, t]];
    const bot = [[xr(mid + gap / 2), mid + gap / 2], [d, Hh - t], [W, Hh - t], [W, Hh], [0, Hh], [0, Hh - t], [xl(mid + gap / 2), mid + gap / 2]];
    // stroke-linejoin round adds ~3 units on every side, so inset-free coordinates stay balanced
    return `<g id="icon/shelf-top"><path d="M${poly(top, ox + shift, oy)}Z" fill="${p.a}" stroke="${p.a}" stroke-width="6" stroke-linejoin="round"/></g>` +
      `<g id="icon/shelf-bottom"><path d="M${poly(bot, ox - shift, oy)}Z" fill="${p.b}" stroke="${p.b}" stroke-width="6" stroke-linejoin="round"/></g>`;
  }
  if (id === 'B') {
    // One continuous stroke Z, bottom bar flowing into a forward chevron.
    return `<g id="icon/z-stroke"><path d="M22 24H72L24 74H66" fill="none" stroke="${p.a}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g>` +
      `<g id="icon/go-chevron"><path d="M64 60L80 74L64 88" fill="none" stroke="${p.b}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  // C: a monogram G whose bar is a shelf with a small house standing on it
  const t = 16, D = 100, r = (D - t) / 2, cx = 50, cy = 50, a0 = (-38 * Math.PI) / 180;
  const sx = cx + r * Math.cos(a0), sy = cy + r * Math.sin(a0);
  const hw = 25, hh = 23, bx = cx - 4, by = cy - t / 2;
  const house = [[bx - hw / 2, by], [bx - hw / 2, by - hh * 0.5], [bx, by - hh], [bx + hw / 2, by - hh * 0.5], [bx + hw / 2, by]];
  return `<g id="icon/g-shape" transform="translate(6 6) scale(.88)"><path d="M${sx.toFixed(2)} ${sy.toFixed(2)}A${r} ${r} 0 1 0 ${cx + r} ${cy}H${cx - 18}" fill="none" stroke="${p.a}" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<g id="icon/house"><path d="M${poly(house)}Z" fill="${p.b}" stroke="${p.b}" stroke-width="2" stroke-linejoin="round"/></g></g>`;
}

export function iconSvg(id, mode = 'light', { size = 100, bg = null, grid = false } = {}) {
  const p = pal(id, mode);
  const gridSvg = grid ? gridLines() : '';
  const bgSvg = bg ? `<rect width="100" height="100" fill="${bg}"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="ZUVGO icon">${bgSvg}${gridSvg}${iconInner(id, p)}</svg>`;
}

function gridLines() {
  let s = '<g id="construction-grid" stroke="#12806A" stroke-opacity=".28" stroke-width=".4" fill="none">';
  for (let i = 0; i <= 100; i += 10) s += `<path d="M${i} 0V100M0 ${i}H100"/>`;
  s += '<path d="M0 0L100 100M100 0L0 100" stroke-opacity=".35"/><circle cx="50" cy="50" r="36" stroke-opacity=".5"/><rect x="14" y="14" width="72" height="72" stroke-opacity=".5"/></g>';
  return s;
}

export function wordSvg(id, mode = 'light') {
  const p = pal(id, mode);
  const w = wordmark(CONCEPTS[id].word);
  const accent = p.b;
  return {
    width: w.width,
    height: w.height,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.width} ${w.height}" role="img" aria-label="ZUVGO" style="color:${p.word};--logo-accent:${accent}">${w.svg.replace(/currentColor/g, p.word)}</svg>`,
    inner: w.svg.replace(/currentColor/g, p.word).replace(/var\(--logo-accent, [^)]*\)/g, accent),
  };
}

// Horizontal lockup: icon + wordmark, as one self-contained SVG.
export function horizontalSvg(id, mode = 'light', { height = 120 } = {}) {
  const p = pal(id, mode);
  const w = wordSvg(id, mode);
  const sw = 0.6; // word scale: cap height 60
  const iconH = 100; // icon box height
  const gap = id === 'D' ? 34 : 26;
  const wordW = w.width * sw;
  const total = iconH + gap + wordW;
  const vb = `0 0 ${total.toFixed(1)} ${iconH}`;
  const wy = (iconH - 100 * sw) / 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" height="${height}" role="img" aria-label="ZUVGO"><g id="icon">${iconInner(id, p)}</g><g id="wordmark" transform="translate(${iconH + gap} ${wy}) scale(${sw})">${w.inner}</g></svg>`;
  void p;
  return svg;
}

export function stackedSvg(id, mode = 'light', { width = 300 } = {}) {
  const p = pal(id, mode);
  const w = wordSvg(id, mode);
  const sw = 0.62;
  const wordW = w.width * sw;
  const iconSize = Math.max(104, wordW * 0.36);
  const gap = 16;
  const W = Math.max(wordW, iconSize);
  const H = iconSize + gap + 100 * sw;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(1)} ${H.toFixed(1)}" width="${width}" role="img" aria-label="ZUVGO"><g id="icon" transform="translate(${((W - iconSize) / 2).toFixed(1)} 0) scale(${iconSize / 100})">${iconInner(id, p)}</g><g id="wordmark" transform="translate(${((W - wordW) / 2).toFixed(1)} ${iconSize + gap}) scale(${sw})">${w.inner}</g></svg>`;
  return svg;
}

export function palette(id, mode) {
  return pal(id, mode);
}
