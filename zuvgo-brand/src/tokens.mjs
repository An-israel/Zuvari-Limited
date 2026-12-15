// Colour maths + the two Stage 1 palette options. Ratios are computed, not typed.

export const hex2rgb = (h) => {
  let x = h.replace('#', '');
  if (x.length === 3) x = x.split('').map((c) => c + c).join('');
  const n = parseInt(x, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const rgb2hex = (r) => '#' + r.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
export const lum = (h) => { const [r, g, b] = hex2rgb(h); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
export const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };

// WCAG verdict for normal text, large text (>=24px or 18.66px bold) and UI components
export function verdict(r) {
  if (r >= 7) return { tag: 'AAA', cls: 'aaa' };
  if (r >= 4.5) return { tag: 'AA', cls: 'aa' };
  if (r >= 3) return { tag: 'Large only', cls: 'lg' };
  return { tag: 'Fail', cls: 'fail' };
}

// 50 to 900 scale: 500 is the core colour; lighter steps mix with white, darker with black.
export function scale(core) {
  const steps = { 50: 0.92, 100: 0.84, 200: 0.66, 300: 0.46, 400: 0.22 };
  const dark = { 600: 0.15, 700: 0.3, 800: 0.45, 900: 0.62 };
  const out = {};
  for (const [k, t] of Object.entries(steps)) out[k] = mix(core, '#FFFFFF', t);
  out[500] = core;
  for (const [k, t] of Object.entries(dark)) out[k] = mix(core, '#000000', t);
  return out;
}

// Naive RGB -> CMYK for orientation only. A print shop must profile on the real stock.
export function cmyk(h) {
  const [r, g, b] = hex2rgb(h).map((v) => v / 255);
  const k = 1 - Math.max(r, g, b);
  if (k >= 1) return [0, 0, 0, 100];
  return [(1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k].map((v) => Math.round(v * 100));
}

// find the lightest darkening of the gold that reaches `target` contrast on `bg`
function textSafeGold(gold, bg, target = 4.5) {
  for (let t = 0; t <= 1; t += 0.01) {
    const c = mix(gold, '#000000', t);
    if (ratio(c, bg) >= target) return c;
  }
  return '#000000';
}

export const OPTION1 = {
  id: 'option1',
  name: 'Option 1 · Owner’s palette',
  note: 'Exactly the five values the owner chose. Nothing changed.',
  colours: [
    { key: 'forest', name: 'Deep Forest Green', hex: '#123D36', role: 'Primary: header, buttons, links', pantone: '3435 C' },
    { key: 'cream', name: 'Warm Cream', hex: '#F7F5EF', role: 'Section backgrounds', pantone: '7499 C (lighter)' },
    { key: 'white', name: 'White', hex: '#FFFFFF', role: 'Main background, product cards', pantone: 'n/a (paper)' },
    { key: 'charcoal', name: 'Charcoal', hex: '#222222', role: 'Text, headings, descriptions', pantone: 'Black 7 C' },
    { key: 'gold', name: 'Muted Gold', hex: '#D5A34B', role: 'Decorative accent, logo on forest', pantone: '7407 C' },
  ],
  changes: [],
};

const cream2 = '#F6F2E8';
export const OPTION2 = {
  id: 'option2',
  name: 'Option 2 · Refined',
  note: 'The same five colours, nudged only where it helps print, warmth or contrast, plus one new text-safe gold.',
  colours: [
    { key: 'forest', name: 'Deep Forest Green', hex: '#123D36', role: 'Primary: header, buttons, links', pantone: '3435 C' },
    { key: 'cream', name: 'Warm Cream', hex: cream2, role: 'Section backgrounds', pantone: '7499 C (lighter)' },
    { key: 'white', name: 'White', hex: '#FFFFFF', role: 'Main background, product cards', pantone: 'n/a (paper)' },
    { key: 'charcoal', name: 'Green-black Charcoal', hex: '#1F2421', role: 'Text, headings, descriptions', pantone: 'Black 7 C' },
    { key: 'gold', name: 'Muted Gold', hex: '#D5A34B', role: 'Decorative accent, logo on forest', pantone: '7407 C' },
    { key: 'antique', name: 'Antique Gold (new)', hex: textSafeGold('#D5A34B', cream2), role: 'Gold-toned TEXT on cream or white', pantone: '7554 C' },
  ],
  changes: [
    ['Warm Cream', '#F7F5EF → ' + cream2, 'On uncoated packaging stock the original reads almost white. A touch more yellow keeps cream visibly different from white on boxes and tags.'],
    ['Charcoal', '#222222 → #1F2421', 'A faint green undertone so body text sits harmoniously beside forest green. Contrast on cream stays above 14:1.'],
    ['Antique Gold (new)', 'adds ' + textSafeGold('#D5A34B', cream2), 'Muted Gold fails as text on light backgrounds. This darker gold passes AA, so gold-toned headings or links become possible without breaking accessibility.'],
    ['Forest and Muted Gold', 'unchanged', 'Both already work. Gold on forest passes AA at 5.25:1.'],
  ],
};

export const FUNCTIONAL = [
  { name: 'Success', hex: '#1E7F4F' },
  { name: 'Warning', hex: '#8A5A00' },
  { name: 'Error', hex: '#B42318' },
  { name: 'Info', hex: '#1D5E8C' },
];

export const PROPORTIONS = [
  ['White / cream', 50, '#E9E3D3'],
  ['Forest', 30, '#123D36'],
  ['Charcoal', 12, '#222222'],
  ['Gold', 5, '#D5A34B'],
  ['Functional', 3, '#B42318'],
];

// Verify the figures quoted in the brief
if (import.meta.url === `file://${process.argv[1]}`) {
  const pairs = [
    ['gold/white', '#D5A34B', '#FFFFFF'], ['gold/cream', '#D5A34B', '#F7F5EF'], ['gold/forest', '#D5A34B', '#123D36'],
    ['cream/forest', '#F7F5EF', '#123D36'], ['white/forest', '#FFFFFF', '#123D36'], ['charcoal/cream', '#222222', '#F7F5EF'],
    ['muted/white', '#5F6368', '#FFFFFF'], ['antique/cream', OPTION2.colours[5].hex, cream2], ['antique/white', OPTION2.colours[5].hex, '#FFFFFF'],
  ];
  for (const [n, a, b] of pairs) console.log(n.padEnd(16), ratio(a, b).toFixed(2));
  console.log('antique gold', OPTION2.colours[5].hex);
  for (const f of FUNCTIONAL) console.log(f.name, f.hex, ratio(f.hex, '#FFFFFF').toFixed(2));
}
