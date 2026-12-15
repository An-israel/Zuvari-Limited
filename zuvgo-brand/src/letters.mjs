// Custom geometric letterforms for the ZUVGO wordmark.
// Every letter is built from measured geometry on a cap-height grid (H = 100),
// so the wordmark is original artwork (not typed in a font) and can be owned outright.
//
// opts:
//   t      stroke weight (default 17)
//   round  true = rounded terminals/joins (friendly), false = crisp cut ends
//   track  extra space between letters, in grid units
//   kern   optional per-pair adjustments e.g. { 'ZU': -2 }

const H = 100;
const f = (n) => +n.toFixed(2);

// Solve the diagonal's horizontal width so its perpendicular thickness equals the bar weight t.
export function zGeom(W, Hh, t) {
  let d = t * 1.3;
  for (let i = 0; i < 30; i++) {
    const s = (W - d) / (Hh - 2 * t);
    d = t * Math.sqrt(1 + s * s);
  }
  return d;
}

export function zPolygon(W, Hh, t) {
  const d = zGeom(W, Hh, t);
  return {
    d,
    pts: [[0, 0], [W, 0], [W, t], [d, Hh - t], [W, Hh - t], [W, Hh], [0, Hh], [0, Hh - t], [W - d, t], [0, t]],
  };
}

function Z({ t, round }) {
  const W = 78;
  if (round) {
    const o = t / 2;
    return {
      w: W,
      d: `<path d="M${o} ${o}H${W - o}L${o} ${H - o}H${W - o}" fill="none" stroke="currentColor" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round"/>`,
    };
  }
  const { pts } = zPolygon(W, H, t);
  return { w: W, d: `<path d="M${pts.map((p) => p.map(f).join(' ')).join('L')}Z" fill="currentColor"/>` };
}

function U({ t, round }) {
  const W = 76;
  const R = (W - t) / 2;
  const cy = H - t / 2 - R;
  const cap = round ? 'round' : 'butt';
  const top = round ? t / 2 : 0;
  return {
    w: W,
    d: `<path d="M${t / 2} ${top}V${f(cy)}A${f(R)} ${f(R)} 0 0 0 ${f(W - t / 2)} ${f(cy)}V${top}" fill="none" stroke="currentColor" stroke-width="${t}" stroke-linecap="${cap}"/>`,
  };
}

function V({ t, round, tick }) {
  if (tick) {
    // The V as a tick: a short left arm, a long right arm that lifts above cap height.
    const W = 94, o = t / 2;
    return {
      w: W,
      d: `<path d="M${o} 40L${f(36)} ${H - o}L${f(W - o)} ${f(-8 + o)}" fill="none" stroke="var(--logo-accent, currentColor)" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round" id="wordmark/V-tick"/>`,
    };
  }
  const W = 88;
  if (round) {
    const o = t / 2;
    return {
      w: W,
      d: `<path d="M${o} ${o}L${W / 2} ${H - o}L${W - o} ${o}" fill="none" stroke="currentColor" stroke-width="${t}" stroke-linecap="round" stroke-linejoin="round"/>`,
    };
  }
  const a = t * 1.18; // horizontal thickness of each arm
  const c = t * 0.42; // half-width of the flat apex
  const innerY = H * (W / 2 - a) / (W / 2 - c);
  const pts = [[0, 0], [a, 0], [W / 2, innerY], [W - a, 0], [W, 0], [W / 2 + c, H], [W / 2 - c, H]];
  return { w: W, d: `<path d="M${pts.map((p) => p.map(f).join(' ')).join('L')}Z" fill="currentColor"/>` };
}

function O({ t }) {
  const D = 100;
  const r = (D - t) / 2;
  return { w: D, d: `<circle cx="${D / 2}" cy="${H / 2}" r="${f(r)}" fill="none" stroke="currentColor" stroke-width="${t}"/>` };
}

// G: open circle with a spur: a horizontal bar into the counter.
// `house` adds a small roof-peaked block in the counter (concept C).
function G({ t, round, house }) {
  const D = 100;
  const r = (D - t) / 2;
  const cx = D / 2, cy = H / 2;
  const a0 = (-38 * Math.PI) / 180;
  const sx = cx + r * Math.cos(a0), sy = cy + r * Math.sin(a0);
  const cap = round ? 'round' : 'butt';
  const join = round ? 'round' : 'miter';
  const barEnd = house ? cx - 17 : cx + 2;
  let d = `<path d="M${f(sx)} ${f(sy)}A${f(r)} ${f(r)} 0 1 0 ${f(cx + r)} ${f(cy)}H${f(barEnd)}" fill="none" stroke="currentColor" stroke-width="${t}" stroke-linecap="${cap}" stroke-linejoin="${join}"/>`;
  if (house) d += houseShape(cx - 6, cy - t / 2, t);
  return { w: D, d };
}

// Small gold house that sits on the G's bar, inside the counter.
export function houseShape(bx, baseY, t) {
  const hw = 24 - (t - 16) * 0.8, hh = 22 - (t - 16) * 1.2;
  const pts = [[bx - hw / 2, baseY], [bx - hw / 2, baseY - hh * 0.5], [bx, baseY - hh], [bx + hw / 2, baseY - hh * 0.5], [bx + hw / 2, baseY]];
  return `<path d="M${pts.map((p) => p.map(f).join(' ')).join('L')}Z" fill="var(--logo-accent, currentColor)" stroke="var(--logo-accent, currentColor)" stroke-width="2" stroke-linejoin="round" id="wordmark/G-house"/>`;
}

const builders = { Z, U, V, G, O };

// Default optical kerning (grid units, added to the gap after the first letter of each pair)
const DEFAULT_KERN = { ZU: 0, UV: 2, VG: -1, GO: 1 };

export function wordmark(opts = {}) {
  const { t = 17, round = false, track = 14, house = false, tick = false, kern = DEFAULT_KERN } = opts;
  const word = 'ZUVGO';
  let x = 0;
  const parts = [];
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    const g = builders[ch]({ t, round, house: house && ch === 'G', tick });
    parts.push(`<g id="wordmark/${ch}" transform="translate(${f(x)} 0)">${g.d}</g>`);
    x += g.w;
    if (i < word.length - 1) x += track + (kern[ch + word[i + 1]] || 0);
  }
  return { width: f(x), height: H, svg: `<g id="wordmark/letters">${parts.join('')}</g>` };
}

export const CAP = H;
