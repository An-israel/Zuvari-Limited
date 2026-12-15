// Builds the Stage 1 approval board (HTML) plus standalone concept SVGs and palette tokens.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONCEPTS, iconSvg, horizontalSvg, stackedSvg, wordSvg, C } from './concepts.mjs';
import { OPTION1, OPTION2, FUNCTIONAL, PROPORTIONS, ratio, verdict, scale, cmyk, hex2rgb } from './tokens.mjs';
import * as M from './mockups.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'stage1');
fs.mkdirSync(path.join(out, 'fonts'), { recursive: true });
fs.mkdirSync(path.join(out, 'logos'), { recursive: true });

// ---------- fonts (self-hosted, all SIL OFL 1.1) ----------
const fontFiles = [
  ['Montserrat', 600, 'montserrat'], ['Montserrat', 700, 'montserrat'],
  ['Poppins', 400, 'poppins'], ['Poppins', 500, 'poppins'], ['Poppins', 600, 'poppins'],
  ['Fraunces', 600, 'fraunces'], ['Fraunces', 700, 'fraunces'],
  ['DM Sans', 400, 'dm-sans'], ['DM Sans', 500, 'dm-sans'], ['DM Sans', 700, 'dm-sans'],
];
let fontCss = '';
for (const [fam, w, pkg] of fontFiles) {
  const file = `${pkg}-latin-${w}-normal.woff2`;
  fs.copyFileSync(path.join(root, 'node_modules/@fontsource', pkg, 'files', file), path.join(out, 'fonts', file));
  fontCss += `@font-face{font-family:'${fam}';font-weight:${w};font-style:normal;font-display:block;src:url(fonts/${file}) format('woff2')}\n`;
}

// ---------- standalone logo files ----------
for (const id of Object.keys(CONCEPTS)) {
  const dir = path.join(out, 'logos', id);
  fs.mkdirSync(dir, { recursive: true });
  for (const mode of ['light', 'rev', 'mono']) {
    fs.writeFileSync(path.join(dir, `icon-${mode}.svg`), iconSvg(id, mode));
    fs.writeFileSync(path.join(dir, `horizontal-${mode}.svg`), horizontalSvg(id, mode));
    fs.writeFileSync(path.join(dir, `stacked-${mode}.svg`), stackedSvg(id, mode));
  }
}
fs.writeFileSync(path.join(out, 'palettes.json'), JSON.stringify({ option1: OPTION1, option2: OPTION2, functional: FUNCTIONAL }, null, 2));

// ---------- helpers ----------
const ids = Object.keys(CONCEPTS);
const tag = 'Smart Solutions. Better Everyday Living.';
let n = 0;
const TOTAL = 16;
const slide = (cls, title, body, sub = '') => `<section class="slide ${cls}"><header class="sh"><span>ZUVGO · Brand identity · Stage 1 approval board</span><span>${++n} / ${TOTAL}</span></header>${title ? `<h2>${title}</h2>` : ''}${sub ? `<p class="sub">${sub}</p>` : ''}<div class="body">${body}</div></section>`;
const tile = (bg, inner, cls = '') => `<div class="tile ${cls}" style="background:${bg}">${inner}</div>`;
const rgbStr = (h) => hex2rgb(h).join(' ');

// ---------- slide 1 cover ----------
const cover = `<section class="slide cover"><div class="cv-top">ZUVGO · Zuvari Limited</div>
<h1>Brand identity<br>Stage 1</h1>
<p class="cv-sub">Logo concepts, colour system and typography. Ready for your decision.</p>
<ol class="cv-list"><li><b>Choose a logo concept</b><span>A, B, C or D, and any changes</span></li><li><b>Choose a colour palette</b><span>Option 1 (yours, unchanged) or Option 2 (refined)</span></li><li><b>Choose a type pairing</b><span>Pairing 1 (your choice) or Pairing 2 (recommended)</span></li></ol>
<div class="cv-foot">Slide ${++n} of ${TOTAL} · Every logo here is original artwork drawn for Zuvari Limited. No carts, bags or swooshes.</div></section>`;

// ---------- slide 2 audit ----------
const audit = [
  ['Home Bargains', 'Value / discount', ['Bold, high-contrast wordmark', 'Promotion-led, price bursts', 'Busy, shouty energy']],
  ['Lakeland', 'Kitchen & home specialist', ['Wordmark-led', 'Friendly, helpful tone', 'Product storytelling']],
  ['Dunelm', 'Mainstream home', ['Clean lowercase-style wordmark', 'Calm, organised layouts', 'Category-first navigation']],
  ['The Range', 'Big-box home & garden', ['Bold type, bright colour', 'Wide range, lots of offers', 'Retail-warehouse feel']],
  ['B&M', 'Value retail', ['Strong capitals', 'Saturated colour', 'Price-first messaging']],
  ['Robert Dyas', 'Household & DIY', ['Traditional, heritage feel', 'Practical, trade-like tone', 'Product-dense pages']],
];
const auditSlide = slide('audit', 'Brand audit: what the category looks like', `
<div class="aud-grid">${audit.map(([nm, pos, pts]) => `<div class="aud"><h3>${nm}</h3><em>${pos}</em><ul>${pts.map((p) => `<li>${p}</li>`).join('')}</ul></div>`).join('')}</div>
<div class="aud-sum">
 <div><h4>Common in the category</h4><ul><li>Saturated primaries and bold capitals at the value end</li><li>Lower-case friendly sans wordmarks at the home end</li><li>Generic icons: houses, leaves, swooshes, bags and carts</li><li>Price bursts, banners and countdown-style urgency</li></ul></div>
 <div><h4>How ZUVGO deliberately differs</h4><ul><li><b>A symbol-led Z</b> (ownable geometry) rather than a generic icon</li><li><b>Forest + cream + a little gold</b>: warm and calm, not primary-bright</li><li><b>Wide, even capitals</b> that read “established” rather than “discount”</li><li>No swoosh, cart or bag. No urgency graphics.</li></ul></div>
 <div class="caveat"><b>Honesty note.</b> These are written descriptions from general knowledge, not reproductions, and I could not browse the live sites from this environment. Green is used by some UK home retailers, so I will do a side-by-side visual check against live sites before Stage 2 locks the logo. This is not a legal clearance search.</div>
</div>`);

// ---------- slide 3 owner's exploration ----------
const cliche = `
<div class="cl"><svg viewBox="0 0 120 120"><path d="M32 52h56l6 54H26z" fill="none" stroke="#B42318" stroke-width="5" stroke-linejoin="round"/><path d="M45 52c0-22 30-22 30 0" fill="none" stroke="#B42318" stroke-width="5"/></svg><b>Shopping-bag handle</b><span>Used by thousands of shops</span></div>
<div class="cl"><svg viewBox="0 0 120 120"><path d="M12 28h16l12 52h54l10-38H36" fill="none" stroke="#B42318" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="46" cy="98" r="7" fill="#B42318"/><circle cx="88" cy="98" r="7" fill="#B42318"/></svg><b>Shopping cart</b><span>Says “online shop”, not “ZUVGO”</span></div>
<div class="cl"><svg viewBox="0 0 120 120"><path d="M10 84C40 40 84 36 112 52C80 50 46 66 10 84Z" fill="#B42318"/></svg><b>Gold swoosh</b><span>The classic “generic logo” flourish</span></div>`;
const owner = slide('owner', 'Starting point: your exploration, improved', `
<div class="own-row">
 <div class="own-col"><h3>Your exploration</h3><div class="crop"></div><ul class="keep"><li class="k">Kept: forest, cream, gold palette</li><li class="k">Kept: gold Z above wide white ZUVGO on forest</li><li class="k">Kept: Montserrat and Poppins (as Pairing 1)</li><li class="k">Kept: your five trust messages and icon themes</li></ul></div>
 <div class="own-mid"><h3>What made it look generic</h3><div class="cl-row">${cliche}</div><p class="note">The brief you gave says you want “a strong, recognisable brand identity rather than a generic online store”. Bag, cart and swoosh are the three most common e-commerce logo clichés, so they work against that. The ™ is fine before registration, but never use ® until the trademark is registered. The black-and-orange version is dropped, because you moved to forest and gold.</p></div>
 <div class="own-col"><h3>Concept D: the same idea, done properly</h3>${tile('#123D36', stackedSvg('D', 'rev', { width: 330 }) + `<div class="tg">${tag}</div>`, 'tall')}<p class="note">A custom geometric Z with a fold (two gold creases), and wide, evenly spaced capitals. One-colour safe, and it holds up at 16px.</p></div>
</div>`);

// ---------- concept slides ----------
const rationale = {
  A: 'A Z built from two offset, rounded “shelf” pieces with a visible seam. It suggests a box neatly folded, order and storage. Calm, structured, ownable. The seam is the signature: pieces that click into place, which also becomes the motion idea later.',
  B: 'One unbroken stroke traces the Z and runs on into a forward chevron. “Go”, ease and momentum, sorted in a single gesture. Modern and friendly with round ends. The chevron is the only gold element.',
  C: 'A G (for “GO”) whose bar becomes a shelf with a small house standing on it: home, storage, warmth. Wordmark-led and friendly. The house is repeated, subtly, inside the G of the wordmark.',
  D: 'Your gold Z, rebuilt on a grid with equal stroke weight everywhere, and folded: two crease facets at the bends make it read as one ribbon turning back on itself. Paired with a wide-tracked custom wordmark, on deep forest, with the tagline.',
};
const conceptSlides = ids.map((id) => {
  const c = CONCEPTS[id];
  const sys = slide(`concept c-${id}`, `${id} · ${c.name}`, `
  <div class="cc-grid">
   <div class="cc-left"><div class="gridbox">${iconSvg(id, 'light', { size: 400, grid: true })}</div><p class="rat">${rationale[id]}</p><p class="tiny">Icon on its 10 × 10 construction grid, with a 72-unit safe box and optical circle.</p></div>
   <div class="cc-mid">
     ${tile('#fff', horizontalSvg(id, 'light', { height: 110 }), 'card')}
     <div class="two">${tile('#F7F5EF', stackedSvg(id, 'light', { width: 250 }), 'card')}${tile('#123D36', stackedSvg(id, 'rev', { width: 250 }) + `<div class="tg">Smart Solutions.<br>Better Everyday Living.</div>`, 'card')}</div>
   </div>
   <div class="cc-right">
     <h4>Colourways</h4>
     <div class="cw">${tile('#fff', horizontalSvg(id, 'mono', { height: 48 }) + '<small>One-colour charcoal</small>', 'b')}${tile('#fff', horizontalSvg(id, 'light', { height: 48 }) + '<small>Full colour</small>', 'b')}${tile('#123D36', horizontalSvg(id, 'rev', { height: 48 }) + '<small class="l">Reversed on forest</small>', 'b')}${tile('#123D36', horizontalSvg(id, 'cream', { height: 48 }) + '<small class="l">Cream on forest</small>', 'b')}</div>
     <h4>Small-size test</h4>
     <div class="sizes">${tile('#fff', [16, 32, 64].map((s) => `<figure>${iconSvg(id, 'light', { size: s })}<figcaption>${s}px</figcaption></figure>`).join(''), 'sz')}${tile('#123D36', [16, 32, 64].map((s) => `<figure>${iconSvg(id, 'rev', { size: s })}<figcaption>${s}px</figcaption></figure>`).join(''), 'sz dk')}</div>
     <h4>Wordmark legibility</h4>
     <div class="wm">${tile('#fff', wordSvg(id, 'light').svg.replace('<svg ', '<svg height="34" '), 'b')}<p class="tiny">Custom letters: U is round-bottomed and V is pointed, so they never blur. G has a bar and spur so it is never read as C or 6.</p></div>
   </div>
  </div>`);
  const use = slide(`concept c-${id}`, `${id} · ${c.name}: in use`, `
  <div class="mk-grid">
    <div class="mk a"><h4>Website header, desktop</h4>${M.mockWebDesktop(id)}</div>
    <div class="mk b"><h4>Mobile</h4>${M.mockWebMobile(id)}</div>
    <div class="mk c"><h4>Shipping box with gold tape</h4>${M.mockBox(id)}</div>
    <div class="mk d"><h4>Delivery label</h4>${M.mockLabel(id)}</div>
    <div class="mk e"><h4>Social profile picture</h4>${M.mockAvatar(id)}</div>
    <div class="mk f"><h4>Future shopfront sign</h4>${M.mockShop(id)}</div>
  </div>`);
  return sys + use;
}).join('');

// ---------- palette slides ----------
const swRow = (c) => `<div class="sw"><i style="background:${c.hex}"></i><div><b>${c.name}</b><span>${c.hex} · RGB ${rgbStr(c.hex)} · CMYK ${cmyk(c.hex).join('/')}</span><span class="sm">${c.role} · Pantone ~${c.pantone} (approx.)</span></div></div>`;
const palSlide = slide('pal', 'Colour: two palette options', `
<div class="pal-cols">
 <div class="pal"><h3>${OPTION1.name}</h3><p>${OPTION1.note}</p>${OPTION1.colours.map(swRow).join('')}<p class="tiny" style="margin-top:16px"><b>Choose this</b> if you want your exact values untouched. Everything still works. The one rule to remember: Muted Gold is for the logo on forest and decoration only, never for text on white or cream.</p></div>
 <div class="pal"><h3>${OPTION2.name}</h3><p>${OPTION2.note}</p>${OPTION2.colours.map(swRow).join('')}
  <table class="chg"><tr><th>Change</th><th>What</th><th>Why</th></tr>${OPTION2.changes.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table></div>
</div>
<p class="tiny">CMYK is a simple conversion for orientation only. A printer must proof on the real stock. Pantone numbers are approximate references, to confirm against a physical swatch book.</p>`);

const fg = [['Forest', '#123D36'], ['Charcoal', '#222222'], ['Muted text', '#5F6368'], ['Muted Gold', '#D5A34B'], ['Antique Gold (Opt 2)', OPTION2.colours[5].hex], ['White', '#FFFFFF']];
const bgs = [['on White', '#FFFFFF'], ['on Cream', '#F7F5EF'], ['on Forest', '#123D36'], ['on Charcoal', '#222222']];
const matrix = `<table class="mx"><tr><th></th>${bgs.map((b) => `<th>${b[0]}</th>`).join('')}</tr>${fg.map(([nm, f]) => `<tr><th><i style="background:${f}"></i>${nm}</th>${bgs.map(([, b]) => { const r = ratio(f, b); const v = f === b ? { tag: '', cls: 'na' } : verdict(r); return f === b ? '<td class="na">–</td>' : `<td class="${v.cls}" style="background:${b};color:${f}"><b>${r.toFixed(2)}</b><span>${v.tag}</span></td>`; }).join('')}</tr>`).join('')}</table>`;
const scales = [['Forest', '#123D36'], ['Gold', '#D5A34B'], ['Charcoal', '#222222'], ['Cream', '#F7F5EF']].map(([nm, c]) => `<div class="sc"><b>${nm}</b>${Object.entries(scale(c)).map(([k, v]) => `<i style="background:${v}" title="${k} ${v}"><u style="color:${ratio(v, '#fff') > 3 ? '#fff' : '#222'}">${k}</u></i>`).join('')}</div>`).join('');
const contrastSlide = slide('mat', 'Colour: contrast, scales and proportions', `
<div class="mat-grid">
 <div><h4>Contrast matrix (WCAG 2.2). Text needs 4.5:1 (AA); large text and buttons need 3:1. A red outline means: never use this pair for text.</h4>${matrix}
  <p class="tiny">Gold is never used for text or icons on white or cream (2.29:1 and 2.10:1). On forest it passes AA (5.25:1). Option 2’s Antique Gold passes AA on both white and cream.</p></div>
 <div>
  <h4>Tints and shades (50 to 900, 500 = core)</h4>${scales}
  <h4>Functional colours (all pass AA on white)</h4><div class="fn">${FUNCTIONAL.map((f) => `<div style="background:${f.hex}"><b>${f.name}</b><span>${f.hex} · ${ratio(f.hex, '#fff').toFixed(1)}:1</span></div>`).join('')}</div>
  <h4>Usage proportions</h4><div class="prop">${PROPORTIONS.map(([nm, p, c]) => `<div style="flex:${p};background:${c};color:${p > 8 && c !== '#E9E3D3' ? '#fff' : '#222'}"><b>${p}%</b><span>${nm}</span></div>`).join('')}</div>
 </div>
</div>`);

const appRow = (opt) => {
  const col = Object.fromEntries(opt.colours.map((c) => [c.key, c.hex]));
  return `<div class="app-row"><h4>${opt.name}</h4><div class="app-grid">
   <div class="ap web" style="background:${col.cream}"><div style="background:${col.forest};color:#fff"><b>Smart solutions. Better everyday living.</b><em style="background:${col.cream};color:${col.forest}">Shop Best Sellers</em></div><p style="color:${col.charcoal}">Everyday essentials for your home.</p></div>
   <div class="ap card" style="background:#fff"><div class="ph" style="background:${col.cream}"></div><b style="color:${col.charcoal}">Under-desk cable tidy</b><span style="color:${col.charcoal}">Keeps cables tidy under your desk</span><strong style="color:${col.forest}">£12.99</strong><em style="background:${col.forest};color:#fff">Add to basket</em></div>
   <div class="ap box" style="background:${col.forest}"><i style="background:${col.gold}"></i><span style="color:${col.cream}">ZUVGO</span></div>
   <div class="ap post" style="background:${col.cream}"><b style="color:${col.forest}">Tidy cupboards in minutes.</b><span style="color:${col.charcoal}">Everyday, made easier.</span><i style="background:${col.gold}"></i></div>
  </div></div>`;
};
const appSlide = slide('appsl', 'Colour in use', appRow(OPTION1) + appRow(OPTION2), 'The same five colours applied to a web page, a product card, a box and a social post. Option 2 differs only slightly; look at the cream and the text colour.');

// ---------- type slide ----------
const pairing = (nm, head, body, headW, note, lic, big) => `<div class="tp" style="--h:'${head}';--b:'${body}';--hw:${headW}">
 <h3>${nm}</h3><p class="tiny">${note}</p>
 <div class="spec"><div class="t-h">Everyday, made easier.</div><div class="t-s">Practical solutions for a calmer home</div><div class="t-ben">Keeps cables tidy under your desk</div>
 <p class="t-b">ZUVGO finds the small, smart things that make home life run smoothly: practical, quality products at prices that make sense. Delivered across the UK.</p>
 <div class="t-row"><span class="t-price">£12.99</span><span class="t-btn">Add to basket</span></div><p class="t-legal">ZUVGO is a trading name of Zuvari Limited. Prices include VAT where applicable.</p></div>
 <p class="lic"><b>${head}</b> + <b>${body}</b>: SIL Open Font Licence 1.1, free for web, print, packaging and signage. ${lic}</p></div>`;
const typeSlide = slide('type', 'Typography: two pairings, same real copy', `
<div class="tp-cols">
 ${pairing('Pairing 1 · Montserrat + Poppins (your choice)', 'Montserrat', 'Poppins', 700, 'Both are extremely common, so the wordmark must stay custom (it is). Poppins body is comfortable at 17 to 18px.', '')}
 ${pairing('Pairing 2 · Fraunces + DM Sans (recommended)', 'Fraunces', 'DM Sans', 600, 'A warm, slightly “soft” serif for headings gives an established-retailer feel that few UK discount sites have. DM Sans is very clear at 17 to 18px.', 'Fraunces is a variable font; the site loads only the weights it needs.')}
 <div class="scale"><h3>Type scale</h3><table>
  <tr><th>Role</th><th>Mobile</th><th>Desktop</th></tr>
  <tr><td>Display / hero</td><td>34 / 40</td><td>56 / 64</td></tr>
  <tr><td>H1</td><td>30 / 36</td><td>44 / 52</td></tr>
  <tr><td>H2</td><td>24 / 30</td><td>32 / 40</td></tr>
  <tr><td>Benefit line</td><td>18 / 26</td><td>20 / 28</td></tr>
  <tr><td>Body</td><td><b>17</b> / 27</td><td><b>18</b> / 29</td></tr>
  <tr><td>Price</td><td>22 semibold</td><td>26 semibold</td></tr>
  <tr><td>Button</td><td>17 · 48px tall</td><td>18 · 48px tall</td></tr>
  <tr><td>Small legal</td><td>14</td><td>14</td></tr>
  <tr><td colspan="3"><b>Minimums:</b> never below 14px on screen, 7pt on packaging, no light weights for text, no all-caps paragraphs.</td></tr></table></div>
</div>`);

// ---------- recommendation ----------
const scores = {
  A: [7, 7, 8, 8, 7, 7], B: [6, 7, 7, 8, 7, 7], C: [7, 8, 6, 8, 6, 7], D: [7, 8, 8, 9, 9, 8],
};
const crit = ['Originality', 'Memorability', 'Small sizes', 'Brand fit', 'Versatility', 'Craft'];
const fixNotes = {
  A: 'Round joins are drawn with strokes; Stage 2 converts to clean Bézier outlines. Needs a stronger original angle.',
  B: 'Arrow-in-letter ideas are common; chevron needs a more unique cut. Gold chevron is small at 16px.',
  C: 'The house disappears below 32px and the mark is a G, not a Z, so it is the weakest link to the ZUVGO name.',
  D: 'Fold creases vanish at 16px (still a clean Z). Wide tracking needs a tighter variant for narrow spaces.',
};
const recSlide = slide('rec', 'Recommendation and your three decisions', `
<div class="rec-grid">
 <div><h4>My self-review (honest scores out of 10)</h4>
  <table class="sc2"><tr><th></th>${crit.map((c) => `<th>${c}</th>`).join('')}</tr>${ids.map((id) => `<tr><th>${id} · ${CONCEPTS[id].name}</th>${scores[id].map((s) => `<td class="${s < 8 ? 'low' : ''}">${s}</td>`).join('')}</tr>`).join('')}</table>
  <ul class="fixn">${ids.map((id) => `<li><b>${id}:</b> ${fixNotes[id]}</li>`).join('')}</ul>
  <p class="tiny">Scores under 8 are first-round weaknesses, listed so we fix the chosen concept in the revision round. I did not inflate them.</p></div>
 <div class="rec-box">
  <h3>My recommendation</h3>
  <ol>
   <li><b>Logo: D, the refined gold Z.</b> It is your favourite direction, now original and ownable. It is the most versatile, holds up at small sizes, is one-colour safe and keeps your forest-and-gold look.</li>
   <li><b>Palette: Option 2.</b> It keeps all five of your colours and adds one text-safe gold, plus two print-friendly nudges. Choose Option 1 if you want your exact values untouched; nothing breaks either way.</li>
   <li><b>Type: Pairing 2.</b> Fraunces + DM Sans looks more established and less like the average online shop. Pairing 1 is fully workable and is already your choice, and the website switches between them with a single font token.</li>
  </ol>
  <h4>What I need from you</h4>
  <ul><li>Your pick of logo concept (A, B, C or D), plus any changes</li><li>Palette: Option 1 or Option 2</li><li>Type pairing: 1 or 2</li></ul>
  <p class="tiny">Up to 2 revision rounds, each shown before and after. Trademark: I have not done any clearance search. Please run a UK IPO search for “ZUVGO” before you commit to printing.</p>
 </div>
</div>`);

const css = `
${fontCss}
*{box-sizing:border-box;margin:0}
body{background:#d9d6cc;font-family:'Poppins',sans-serif;color:#222}
.slide{display:flex;flex-direction:column;width:1920px;height:1080px;background:#fff;position:relative;overflow:hidden;padding:84px 80px 40px;page-break-after:always;break-after:page;margin:0 auto 24px}
.sh{position:absolute;left:80px;right:80px;top:30px;display:flex;justify-content:space-between;font-size:15px;color:#5F6368;letter-spacing:.04em;border-bottom:1px solid #E6E0D4;padding-bottom:10px}
.body{flex:1;display:flex;flex-direction:column;justify-content:center;padding-bottom:24px}
h2{font-family:'Montserrat';font-weight:700;font-size:44px;color:#123D36;margin:8px 0 10px}
h3{font-family:'Montserrat';font-weight:600;font-size:24px;color:#123D36;margin-bottom:8px}
h4{font-family:'Montserrat';font-weight:600;font-size:18px;color:#123D36;margin:16px 0 8px}
p,li{font-size:18px;line-height:1.55}
.sub{color:#5F6368;margin:-8px 0 14px}
.tiny{font-size:15px;color:#5F6368;line-height:1.45}
.note{font-size:17px;color:#222}
.cover{background:#123D36;color:#F7F5EF;padding:90px 120px}
.cover .sh{display:none}
.cv-top{font-family:'Montserrat';letter-spacing:.4em;font-weight:600;color:#D5A34B;font-size:20px;margin-bottom:60px}
.cover h1{font-family:'Montserrat';font-weight:700;font-size:112px;line-height:1.05;margin-bottom:30px}
.cv-sub{font-size:28px;max-width:900px;color:#F7F5EF;margin-bottom:70px}
.cv-list{list-style:none;padding:0;display:flex;gap:30px}
.cv-list li{flex:1;border-top:3px solid #D5A34B;padding-top:18px;counter-increment:n}
.cv-list b{display:block;font-family:'Montserrat';font-size:26px;margin-bottom:6px}
.cv-list span{font-size:19px;color:#E6E0D4}
.cv-foot{position:absolute;bottom:50px;left:120px;font-size:16px;color:#cfd8d4}
.aud-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:16px}
.aud{border:1px solid #E6E0D4;border-radius:12px;padding:22px;background:#F7F5EF;min-height:300px}
.aud h3{font-size:21px}.aud em{display:block;color:#5F6368;font-style:normal;font-size:15px;margin-bottom:8px}.aud li{font-size:17px;line-height:1.4;margin-left:16px;margin-bottom:4px}
.aud-sum{display:grid;grid-template-columns:1fr 1fr;gap:30px;margin-top:20px}.aud-sum li{margin-left:20px;font-size:19px}
.caveat{grid-column:1/3;background:#FFF8E7;border-left:5px solid #D5A34B;padding:12px 18px;font-size:16px}
.own-row{display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:36px}
.crop{width:100%;aspect-ratio:720/385;background:url(../../reference/client/2.jpg) 0 0/213% auto no-repeat;border-radius:10px;border:1px solid #E6E0D4}
.keep{list-style:none;padding:0;margin-top:14px}.keep li{font-size:17px;padding-left:28px;position:relative;margin-bottom:5px}.keep li:before{content:'✓';position:absolute;left:0;color:#1E7F4F;font-weight:700}
.cl-row{display:flex;gap:14px;margin:6px 0 14px}.cl{flex:1;border:1px solid #E6E0D4;border-radius:12px;padding:12px;text-align:center;background:#fff}.cl svg{width:90px;height:90px}.cl b{display:block;font-size:16px;color:#B42318;margin-top:4px}.cl span{font-size:14px;color:#5F6368}
.tile{border-radius:14px;display:flex;align-items:center;justify-content:center;gap:14px;flex-direction:column;position:relative}
.tile.tall{padding:90px 20px;margin-bottom:12px}.tile.card{border:1px solid #E6E0D4;padding:30px 20px}
.tile.b{border:1px solid #E6E0D4;padding:16px}
.tg{white-space:nowrap;color:#F7F5EF;font-family:'Poppins';font-weight:500;font-size:18px;letter-spacing:.04em;margin-top:10px;text-align:center}
.cc-grid{display:grid;grid-template-columns:420px minmax(0,1fr) 520px;gap:36px;margin-top:6px}
.gridbox{border:1px solid #E6E0D4;border-radius:12px;overflow:hidden;background:#fff;width:400px}
.rat{margin-top:16px;font-size:18px}
.cc-mid{display:flex;flex-direction:column;gap:20px}.two{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.cc-mid .card{min-height:260px}.cc-mid .two .card{min-height:440px}
.cw{display:grid;grid-template-columns:1fr 1fr;gap:12px}.cw small{font-size:13px;color:#5F6368;margin-top:6px}.cw small.l{color:#cfd8d4}
.sizes{display:grid;grid-template-columns:1fr 1fr;gap:12px}.sz{flex-direction:row;gap:24px;padding:16px;border:1px solid #E6E0D4}
.sz figure{display:flex;flex-direction:column;align-items:center;gap:6px}.sz figcaption{font-size:12px;color:#5F6368}.dk figcaption{color:#cfd8d4}
.wm .tile{margin-bottom:6px}
.mk-grid{display:grid;grid-template-columns:660px 260px 360px 1fr;grid-template-rows:auto auto;gap:50px 34px;margin-top:10px}
.mk.e .m,.mk.f .m{zoom:1.3}.mk.a .m{zoom:1.0}
.mk h4{margin:0 0 8px;font-size:16px}
.mk.a{grid-column:1;grid-row:1}.mk.b{grid-column:2;grid-row:1/3}.mk.c{grid-column:3;grid-row:1}.mk.d{grid-column:4;grid-row:1}
.mk.e{grid-column:1;grid-row:2}.mk.f{grid-column:3/5;grid-row:2}
.pal-cols{display:grid;grid-template-columns:1fr 1fr;gap:50px}
.pal p{margin-bottom:10px;font-size:17px}
.sw{display:flex;gap:16px;align-items:center;margin-bottom:10px}.sw i{width:78px;height:58px;border-radius:10px;border:1px solid rgba(0,0,0,.12);flex:none}
.sw b{display:block;font-size:18px;font-family:'Montserrat';font-weight:600}.sw span{display:block;font-size:14px;color:#222}.sw .sm{color:#5F6368}
.chg{border-collapse:collapse;margin-top:12px;font-size:14px}.chg th,.chg td{border-top:1px solid #E6E0D4;padding:6px 8px;text-align:left;vertical-align:top;line-height:1.35}
.mat-grid{display:grid;grid-template-columns:1.05fr 1fr;gap:44px}
.mx{border-collapse:separate;border-spacing:6px;width:100%}.mx th{font-size:14px;text-align:left;font-weight:600}.mx th i{display:inline-block;width:14px;height:14px;border-radius:3px;margin-right:6px;vertical-align:-2px;border:1px solid #ccc}
.mx td{text-align:center;padding:10px 4px;border-radius:8px;border:1px solid #E6E0D4}.mx td b{display:block;font-size:20px}.mx td span{font-size:12px;font-weight:600;display:block}
.mx td.fail{outline:3px solid #B42318}.mx td.na{background:#f2f2f2!important;color:#999!important}
.sc{display:flex;align-items:center;margin-bottom:6px}.sc b{width:90px;font-size:14px}.sc i{flex:1;height:44px;display:flex;align-items:flex-end;justify-content:center;font-style:normal}.sc u{text-decoration:none;font-size:10px;padding-bottom:3px}
.fn{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.fn div{color:#fff;padding:10px;border-radius:8px}.fn b{display:block;font-size:15px}.fn span{font-size:12px}
.prop{display:flex;height:70px;border-radius:10px;overflow:hidden;border:1px solid #E6E0D4}.prop div{padding:8px;font-size:13px;display:flex;flex-direction:column;justify-content:center}.prop b{font-size:17px}
.app-row{margin-bottom:6px}.app-grid{display:grid;grid-template-columns:2fr 1.1fr 1fr 1fr;gap:20px;height:330px}
.ap{border-radius:14px;overflow:hidden;position:relative;border:1px solid #E6E0D4}
.ap.web>div{padding:36px 30px;height:200px;font-family:'Montserrat'}.ap.web b{font-size:30px;display:block;line-height:1.2;max-width:400px}.ap.web em{display:inline-block;margin-top:18px;font-style:normal;font-family:'Poppins';font-weight:500;padding:11px 18px;border-radius:7px;font-size:16px}.ap.web p{padding:18px 30px;font-size:19px}
.ap.card{padding:18px;display:flex;flex-direction:column;gap:6px}.ap.card .ph{height:150px;border-radius:10px}.ap.card b{font-size:17px}.ap.card span{font-size:14px}.ap.card strong{font-size:22px}.ap.card em{font-style:normal;text-align:center;padding:10px;border-radius:7px;font-weight:500;font-size:15px}
.ap.box{display:flex;align-items:center;justify-content:center;font-family:'Montserrat';font-weight:700;letter-spacing:.3em;font-size:28px}.ap.box i{position:absolute;left:50%;top:0;bottom:0;width:46px;margin-left:-23px;opacity:.9}.ap.box span{position:absolute;left:14px;bottom:14px;font-size:20px;letter-spacing:.2em}
.ap.post{padding:26px;display:flex;flex-direction:column;gap:12px;justify-content:center}.ap.post b{font-family:'Montserrat';font-size:28px;line-height:1.2}.ap.post span{font-size:17px}.ap.post i{height:6px;width:70px}
.tp-cols{display:grid;grid-template-columns:1fr 1fr 360px;gap:36px}
.tp .spec{border:1px solid #E6E0D4;border-radius:14px;padding:34px;background:#fff;margin:12px 0}
.tp .t-h{font-family:var(--h);font-weight:var(--hw);font-size:52px;line-height:1.1;color:#123D36}
.tp .t-s{font-family:var(--h);font-weight:600;font-size:24px;margin:8px 0;color:#222}
.tp .t-ben{font-family:var(--b);font-weight:500;font-size:19px;color:#123D36;margin:6px 0 10px}
.tp .t-b{font-family:var(--b);font-size:18px;line-height:1.6;color:#222}
.tp .t-row{display:flex;align-items:center;gap:22px;margin-top:14px}.tp .t-price{font-family:var(--b);font-weight:700;font-size:28px}
.tp .t-btn{font-family:var(--b);font-weight:500;font-size:18px;background:#123D36;color:#fff;padding:12px 26px;border-radius:8px}
.tp .t-legal{font-family:var(--b);font-size:14px;color:#5F6368;margin-top:14px}.tp .lic{font-size:14px;color:#5F6368;line-height:1.4}
.scale table{border-collapse:collapse;font-size:15px;width:100%}.scale td,.scale th{border-top:1px solid #E6E0D4;padding:7px 4px;text-align:left}
.rec-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:50px}
.sc2{border-collapse:collapse;width:100%;font-size:15px}.sc2 th{text-align:left;font-weight:500;padding:8px 6px;border-bottom:1px solid #E6E0D4}.sc2 td{text-align:center;padding:8px;border-bottom:1px solid #E6E0D4;font-weight:600}.sc2 td.low{color:#B42318;background:#FDECEA}
.fixn{margin:14px 0 8px 18px}.fixn li{font-size:15px;line-height:1.4;margin-bottom:5px}
.rec-box{background:#F7F5EF;border-radius:16px;padding:28px 32px;border:1px solid #E6E0D4}.rec-box ol{margin:6px 0 4px 22px}.rec-box li{font-size:17px;margin-bottom:10px}.rec-box ul{margin-left:22px}.rec-box ul li{font-size:17px;margin-bottom:2px}
${M.MOCK_CSS}
@page{size:1920px 1080px;margin:0}
@media print{body{background:#fff}.slide{margin:0}}
`;

const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><title>ZUVGO Stage 1 approval board</title><style>${css}</style></head><body>
${cover}${auditSlide}${owner}${conceptSlides}${palSlide}${contrastSlide}${appSlide}${typeSlide}${recSlide}
</body></html>`;
fs.writeFileSync(path.join(out, 'board.html'), html);
console.log('slides built:', n, 'of', TOTAL);
void C;
