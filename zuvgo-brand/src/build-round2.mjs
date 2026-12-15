// Round 2 approval board: every logo type explored, plus colour exploration.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { R2, PALETTES, logoSvg, symbolSvg, colours } from './round2.mjs';
import { ratio } from './tokens.mjs';
import * as M from './mockups.mjs';
import { MOCK_CSS } from './mockups.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'round2');
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
fs.mkdirSync(path.join(out, 'logos'), { recursive: true });

const fontFiles = [['Montserrat', 600, 'montserrat'], ['Montserrat', 700, 'montserrat'], ['Poppins', 400, 'poppins'], ['Poppins', 500, 'poppins'], ['Poppins', 600, 'poppins']];
let fontCss = '';
for (const [fam, w, pkg] of fontFiles) {
  const file = `${pkg}-latin-${w}-normal.woff2`;
  fs.copyFileSync(path.join(root, 'node_modules/@fontsource', pkg, 'files', file), path.join(out, 'fonts', file));
  fontCss += `@font-face{font-family:'${fam}';font-weight:${w};font-style:normal;font-display:block;src:url(fonts/${file}) format('woff2')}\n`;
}

const FOREST = PALETTES[0];
const cream = FOREST.cream;
const tag = 'Smart Solutions. Better Everyday Living.';

// ---------- standalone files: every concept x every palette ----------
for (const id of Object.keys(R2)) {
  for (const p of PALETTES) {
    const dir = path.join(out, 'logos', p.id);
    fs.mkdirSync(dir, { recursive: true });
    for (const mode of ['light', 'rev', 'mono']) {
      fs.writeFileSync(path.join(dir, `${id}-primary-${mode}.svg`), logoSvg(id, { palette: p, mode }));
      if (R2[id].symbol) fs.writeFileSync(path.join(dir, `${id}-symbol-${mode}.svg`), symbolSvg(id, { palette: p, mode, size: 100 }));
    }
  }
}

// ---------- helpers ----------
const slides = [];
const slide = (cls, title, body, sub = '') => slides.push({ cls, title, body, sub });
const tile = (bg, inner, cls = '') => `<div class="tile ${cls}" style="background:${bg}">${inner}</div>`;
const adapter = (id, palette = FOREST) => ({
  h: (m, ht) => logoSvg(id, { palette, mode: m, height: ht }),
  s: (m, w) => logoSvg(id, { layout: 'stacked', palette, mode: m, width: w }),
  i: (m, sz) => (R2[id].symbol ? symbolSvg(id, { palette, mode: m, size: sz }) : logoSvg(id, { palette, mode: m, height: sz })),
});
const chip = (t) => `<span class="chip">${t}</span>`;

// a gallery card for the symbol of a concept (icons / abstract marks)
const symbolCard = (id) => {
  const r = R2[id];
  return `<div class="gc"><div class="gh">${chip(r.type)}<h3>${id} · ${r.name}</h3></div><p>${r.blurb}</p>
  <div class="gpair">${tile(cream, symbolSvg(id, { size: 300, grid: false }), 'big')}${tile('#123D36', symbolSvg(id, { mode: 'rev', size: 300 }), 'big')}</div>
  <div class="gsizes">${tile('#fff', [16, 32, 64].map((s) => `<figure>${symbolSvg(id, { size: s })}<figcaption>${s}px</figcaption></figure>`).join(''), 'sz')}${tile(cream, `<div class="avs"><div class="av" style="background:#123D36">${symbolSvg(id, { mode: 'rev', size: 64 })}</div><div class="av sq" style="background:#fff">${symbolSvg(id, { size: 64 })}</div></div><small>Profile picture · app icon</small>`, 'sz')}</div></div>`;
};

const wordCard = (id) => {
  const r = R2[id];
  return `<div class="gc"><div class="gh">${chip(r.type)}<h3>${id} · ${r.name}</h3></div><p>${r.blurb}</p>
  ${tile(cream, logoSvg(id, { height: 120 }), 'wide')}${tile('#123D36', logoSvg(id, { mode: 'rev', height: 120 }) + `<div class="tg">${tag}</div>`, 'wide')}
  <div class="gsizes">${tile('#fff', [22, 34, 52].map((h) => `<figure>${logoSvg(id, { height: h })}<figcaption>${h}px high</figcaption></figure>`).join(''), 'sz row')}</div></div>`;
};

const comboCard = (id) => {
  const r = R2[id];
  return `<div class="gc cc"><div class="gh">${chip(r.type)}<h3>${id} · ${r.name}</h3></div><p>${r.blurb}</p>
  ${tile(cream, logoSvg(id, { height: 64 }), 'wide')}${tile('#123D36', logoSvg(id, { mode: 'rev', height: 64 }), 'wide')}
  <div class="two">${tile('#fff', logoSvg(id, { layout: 'stacked', width: 170 }), 'wide')}${tile('#fff', [16, 32, 48].map((s) => `<figure>${symbolSvg(id, { size: s })}</figure>`).join(''), 'sz')}</div></div>`;
};

const emblemCard = (id) => {
  const r = R2[id];
  return `<div class="gc"><div class="gh">${chip(r.type)}<h3>${id} · ${r.name}</h3></div><p>${r.blurb}</p>
  <div class="gpair">${tile(cream, logoSvg(id, { height: 330 }), 'big')}${tile('#123D36', logoSvg(id, { mode: 'rev', height: 330 }), 'big')}</div>
  <div class="gsizes">${tile('#fff', [48, 80, 120].map((s) => `<figure>${logoSvg(id, { height: s })}<figcaption>${s}px</figcaption></figure>`).join(''), 'sz')}${tile(cream, `<div class="stamp">${logoSvg(id, { height: 90 })}<span>Tape, stickers, swing tags, thank-you cards</span></div>`, 'sz')}</div></div>`;
};

// ---------- slide 1: what changed + the five logo types ----------
slide('intro', 'Round 2: every kind of logo, properly explored', `
<p class="lead">You said only A looks like a real logo, and that B, C and D didn’t make sense. Fair. Those were abstract Z experiments. A stays. Here is a new round that explores each of the five logo types, with real, recognisable marks and some new colours.</p>
<div class="types">
 <div class="ty"><div class="tyv">${logoSvg('W1', { height: 70 })}</div><h3>Wordmark</h3><p>Just the name, drawn as a logo. No symbol.</p><em>W1 · W2</em></div>
 <div class="ty"><div class="tyv">${symbolSvg('P1', { size: 110 })}</div><h3>Pictorial icon</h3><p>A simple picture of something real.</p><em>P1 · P2</em></div>
 <div class="ty"><div class="tyv">${symbolSvg('X2', { size: 110 })}</div><h3>Abstract mark</h3><p>Shapes that feel right but are not a literal thing.</p><em>X1 · X2</em></div>
 <div class="ty"><div class="tyv">${logoSvg('K2', { height: 70 })}</div><h3>Combination mark</h3><p>A symbol and the name side by side. The most flexible.</p><em>K1 to K4 · and A</em></div>
 <div class="ty"><div class="tyv">${logoSvg('E1', { height: 110 })}</div><h3>Emblem</h3><p>A badge or seal with the name inside it. Looks established.</p><em>E1 · E2</em></div>
</div>
<p class="tiny">Every mark here is original artwork. The only borrowed shapes are the letters in W2 and the badge text, which are outlined from open-licence fonts (SIL OFL) and can be used commercially. No carts, bags or swooshes.</p>`);

// ---------- slides 2-6: the types ----------
slide('gal', 'Wordmarks: the name is the logo', `<div class="g2">${wordCard('W1')}${wordCard('W2')}</div>`);
slide('gal', 'Pictorial icons: a simple picture of something real', `<div class="g2">${symbolCard('P1')}${symbolCard('P2')}</div>`);
slide('gal', 'Abstract marks: shapes that feel right', `<div class="g2">${symbolCard('X1')}${symbolCard('X2')}</div>`);
slide('gal combo', 'Combination marks: a symbol plus the name', `<div class="g4">${['A', 'K1', 'K2', 'K3'].map(comboCard).join('')}</div>`, 'A is your favourite from round 1. K1 to K3 pair the new symbols with the new wordmarks. K4 (Tidy Tiles + Tick) is in the colour slide.');
slide('gal', 'Emblems: a badge with the name in it', `<div class="g2">${emblemCard('E1')}${emblemCard('E2')}</div>`, 'Emblems look established and stamp well, but fine text gets unreadable when very small. So they work best as a secondary mark, not as the only logo.');

// ---------- colour exploration ----------
const palRow = (p) => {
  const pc = ratio(p.primary, p.cream), ap = ratio(p.accent, p.primary), ac = ratio(p.accent, p.cream);
  const v = (r) => (r >= 4.5 ? 'AA pass' : r >= 3 ? 'large text only' : 'decoration only');
  return `<div class="pr"><div class="pn"><b>${p.name}</b><span>${p.note}</span>
   <div class="sw3"><i style="background:${p.primary}"></i><i style="background:${p.accent}"></i><i style="background:${p.cream};border:1px solid #ddd"></i></div>
   <small>${p.primary} · ${p.accent}<br>Name on cream ${pc.toFixed(1)}:1 (${v(pc)})<br>Accent on primary ${ap.toFixed(1)}:1 (${v(ap)})<br>Accent on cream ${ac.toFixed(1)}:1 (${v(ac)})</small></div>
   ${tile(p.cream, logoSvg('K1', { palette: p, height: 56 }), 'pc')}${tile(p.cream, logoSvg('K2', { palette: p, height: 56 }), 'pc')}${tile(p.primary, logoSvg('K4', { palette: p, mode: 'rev', height: 56 }), 'pc')}${tile(p.cream, logoSvg('E1', { palette: p, height: 130 }), 'pc')}</div>`;
};
slide('cols', 'Colour exploration: the same marks in four palettes', `<div class="prs">${PALETTES.map(palRow).join('')}</div>`,
  'Your forest and gold is first. The three others are alternatives if you want something less like other UK home retailers that use green. Columns: K1 Shelf + Tick, K2 Arches + Tick, K4 Tiles + Tick (reversed), E1 Roundel.');

// ---------- in use ----------
const useSlide = (id, label) => slide('use', `${label}: in use`, `
 <div class="mk-grid">
  <div class="mk a"><h4>Website header, desktop</h4>${M.mockWebDesktop(adapter(id))}</div>
  <div class="mk b"><h4>Mobile</h4>${M.mockWebMobile(adapter(id))}</div>
  <div class="mk c"><h4>Shipping box with gold tape</h4>${M.mockBox(adapter(id))}</div>
  <div class="mk d"><h4>Delivery label</h4>${M.mockLabel(adapter(id))}</div>
  <div class="mk e"><h4>Social profile picture</h4>${M.mockAvatar(adapter(id))}</div>
  <div class="mk f"><h4>Future shopfront sign</h4>${M.mockShop(adapter(id))}</div>
 </div>`);
useSlide('K2', 'K2 · Arches + Tick');
useSlide('K1', 'K1 · Shelf + Tick');

// ---------- recommendation ----------
const crit = ['Originality', 'Memorability', 'Small sizes', 'Brand fit', 'Versatility', 'Craft'];
const scores = { K2: [8, 9, 9, 8, 9, 8], K1: [8, 8, 6, 9, 7, 8], K3: [7, 8, 9, 8, 8, 7], E1: [7, 7, 5, 8, 6, 8] };
const notes = {
  K2: 'Best all-rounder. The arches survive 16px and one colour, and the tick adds a quiet “sorted” idea.',
  K1: 'The most literal and easiest to love, but the jar, box and plant blur below about 40px. Best used large, or as a brand illustration.',
  K3: 'Looks the most established. The serif is an off-the-shelf font, so it is less ownable until we customise it.',
  E1: 'Gorgeous on tape, stickers and tags, but its small text fails below about 60px. A secondary mark, not the main logo.',
};
slide('rec', 'My recommendation, and what I need from you', `
<div class="rec-grid"><div>
 <table class="sc2"><tr><th>Shortlist</th>${crit.map((c) => `<th>${c}</th>`).join('')}</tr>${Object.keys(scores).map((id) => `<tr><th>${id} · ${R2[id].name}</th>${scores[id].map((s) => `<td class="${s < 8 ? 'low' : ''}">${s}</td>`).join('')}</tr>`).join('')}</table>
 <ul class="fixn">${Object.keys(scores).map((id) => `<li><b>${id}:</b> ${notes[id]}</li>`).join('')}</ul>
 <p class="tiny">Honest scores out of 10. Anything under 8 is a real weakness, not a rounding choice.</p></div>
 <div class="rec-box"><h3>Recommended system</h3>
  <ol><li><b>Main logo: K2, Arches + Tick</b> in forest and gold.</li>
   <li><b>Symbol alone:</b> the Open Arches, for the favicon, profile pictures and app icon.</li>
   <li><b>Secondary mark:</b> E1, the Roundel, for tape, stickers, swing tags and thank-you cards.</li>
   <li><b>The Tidy Shelf (P1)</b> as a brand illustration on the website and packaging, not as the logo.</li></ol>
  <h4>What I need from you</h4>
  <ul><li>Which logo to take forward (K2 is my pick; any of A, K1 to K4, W1 to E2 is possible)</li><li>Colours: stay with forest and gold, or switch to one of the three alternatives</li><li>Anything you want changed, in plain words (“bigger arch”, “less gold”)</li></ul>
  <p class="tiny">Then I finish the chosen logo (outlined, kerned, clear-space and minimum sizes), and the website theme uses it. No trademark clearance has been done; please run a UK IPO search for ZUVGO before printing.</p></div></div>`);

// ---------- compose ----------
const css = `
${fontCss}
*{box-sizing:border-box;margin:0}
body{background:#d9d6cc;font-family:'Poppins',sans-serif;color:#222}
.slide{display:flex;flex-direction:column;width:1920px;height:1080px;background:#fff;position:relative;overflow:hidden;padding:84px 80px 40px;page-break-after:always;break-after:page;margin:0 auto 24px}
.sh{position:absolute;left:80px;right:80px;top:30px;display:flex;justify-content:space-between;font-size:15px;color:#5F6368;letter-spacing:.04em;border-bottom:1px solid #E6E0D4;padding-bottom:10px}
.body{flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:20px}
h2{font-family:'Montserrat';font-weight:700;font-size:44px;color:#123D36;margin:8px 0 10px}
h3{font-family:'Montserrat';font-weight:600;font-size:24px;color:#123D36}
h4{font-family:'Montserrat';font-weight:600;font-size:18px;color:#123D36;margin:14px 0 8px}
p,li{font-size:18px;line-height:1.5}
.sub{color:#5F6368;margin:0 0 6px;font-size:17px}
.tiny{font-size:15px;color:#5F6368;line-height:1.45}
.lead{font-size:24px;line-height:1.5;max-width:1500px;margin-bottom:34px}
.types{display:grid;grid-template-columns:repeat(5,1fr);gap:22px;margin-bottom:26px}
.ty{border:1px solid #E6E0D4;border-radius:16px;background:#F7F5EF;padding:22px;text-align:center}
.tyv{height:150px;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:12px;margin-bottom:14px;overflow:hidden}
.tyv svg{max-width:100%}
.ty h3{margin-bottom:4px}.ty p{font-size:17px}.ty em{display:block;margin-top:8px;font-style:normal;font-weight:600;color:#123D36;font-size:15px}
.tile{border-radius:14px;display:flex;align-items:center;justify-content:center;gap:14px;flex-direction:column;position:relative}
.tile.big{padding:20px;height:340px}.tile.wide{padding:26px 20px;margin-bottom:12px;min-height:150px}
.tile.sz{padding:14px 18px;border:1px solid #E6E0D4;flex-direction:row;gap:22px;min-height:100px}
.tile.sz.row{gap:34px}
.tile.sz figure{display:flex;flex-direction:column;align-items:center;gap:6px}.tile.sz figcaption,.tile small{font-size:12px;color:#5F6368}
.tg{color:#F7F5EF;font-weight:500;font-size:18px;letter-spacing:.04em;text-align:center}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:48px}
.g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px}
.tile svg{max-width:100%;height:auto}
.g2>*{min-width:0}
.gc p{margin:6px 0 14px;font-size:17px;max-width:800px}
.gh{display:flex;align-items:center;gap:14px}
.chip{background:#123D36;color:#F7F5EF;font-size:12px;font-weight:600;letter-spacing:.06em;padding:4px 10px;border-radius:20px;text-transform:uppercase}
.gpair{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:12px}
.gsizes{display:grid;grid-template-columns:1fr 1fr;gap:14px}.gsizes:has(.row){grid-template-columns:1fr}
.avs{display:flex;gap:14px}.av{width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;overflow:hidden}.av.sq{border-radius:16px;border:1px solid #E6E0D4}
.stamp{display:flex;align-items:center;gap:16px;font-size:14px;color:#5F6368}.stamp span{max-width:130px}
.combo .gc h3{font-size:19px}.combo .gc p{font-size:15px}.cc .tile.wide{min-height:120px;padding:16px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.two .tile{min-height:150px;margin:0}
.prs{display:flex;flex-direction:column;gap:12px}
.pr{display:grid;grid-template-columns:330px repeat(4,1fr);gap:14px;align-items:stretch}
.pn b{font-family:'Montserrat';font-size:19px;color:#123D36;display:block}.pn span{font-size:14px;color:#5F6368}
.sw3{display:flex;gap:6px;margin:6px 0}.sw3 i{width:36px;height:22px;border-radius:5px;display:block}
.pn small{font-size:12.5px;line-height:1.35;color:#222;display:block}
.tile.pc{padding:12px;min-height:150px}
.rec-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:50px}
.sc2{border-collapse:collapse;width:100%;font-size:15px}.sc2 th{text-align:left;font-weight:500;padding:8px 6px;border-bottom:1px solid #E6E0D4}.sc2 td{text-align:center;padding:8px;border-bottom:1px solid #E6E0D4;font-weight:600}.sc2 td.low{color:#B42318;background:#FDECEA}
.fixn{margin:14px 0 8px 18px}.fixn li{font-size:15.5px;line-height:1.4;margin-bottom:6px}
.rec-box{background:#F7F5EF;border-radius:16px;padding:28px 32px;border:1px solid #E6E0D4}.rec-box ol{margin:6px 0 4px 22px}.rec-box li{font-size:17px;margin-bottom:8px}.rec-box ul{margin-left:22px}.rec-box ul li{font-size:17px;margin-bottom:2px}
.mk-grid{display:grid;grid-template-columns:660px 260px 360px 1fr;grid-template-rows:auto auto;gap:50px 34px;margin-top:10px}
.mk h4{margin:0 0 8px;font-size:16px}
.mk.a{grid-column:1;grid-row:1}.mk.b{grid-column:2;grid-row:1/3}.mk.c{grid-column:3;grid-row:1}.mk.d{grid-column:4;grid-row:1}
.mk.e{grid-column:1;grid-row:2}.mk.f{grid-column:3/5;grid-row:2}
.mk.e .m,.mk.f .m{zoom:1.3}
${MOCK_CSS}
@page{size:1920px 1080px;margin:0}
@media print{body{background:#fff}.slide{margin:0}}
`;
const N = slides.length;
const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>ZUVGO round 2 logo exploration</title><style>${css}</style></head><body>${slides
  .map((s, i) => `<section class="slide ${s.cls}"><header class="sh"><span>ZUVGO · Brand identity · Round 2 logo exploration</span><span>${i + 1} / ${N}</span></header><h2>${s.title}</h2>${s.sub ? `<p class="sub">${s.sub}</p>` : ''}<div class="body">${s.body}</div></section>`)
  .join('')}</body></html>`;
fs.writeFileSync(path.join(out, 'board.html'), html);
console.log('round2 slides:', N);
void colours;
