// Flat, self-drawn mockups (no third-party mockup files). Pure HTML/CSS + the logo SVGs.
import { horizontalSvg as h1, stackedSvg as s1, iconSvg as i1, C } from './concepts.mjs';

// A logo adapter exposes h(mode, height), s(mode, width), i(mode, size). A string means a round-1 concept id.
const ad = (x) => (typeof x === 'string' ? { h: (m, ht) => h1(x, m, { height: ht }), s: (m, w) => s1(x, m, { width: w }), i: (m, sz) => i1(x, m, { size: sz }) } : x);


const bars = (n, seed = 7) => {
  let x = 0, s = '';
  let r = seed;
  for (let i = 0; i < n; i++) {
    r = (r * 9301 + 49297) % 233280;
    const w = 1 + (r % 4);
    s += `<i style="width:${w}px;margin-right:${1 + (r % 3)}px"></i>`;
    x += w;
  }
  return s;
};

export function mockWebDesktop(id) {
  const L = ad(id);
  return `<div class="m m-web">
    <div class="m-announce">Announcement bar · editable in theme settings</div>
    <div class="m-head">
      ${L.h('light', 38)}
      <div class="m-search"><span>Search for products, e.g. “kitchen storage”</span><b></b></div>
      <div class="m-ico"><u></u><u></u><u></u></div>
    </div>
    <div class="m-nav"><span>Shop by Category ▾</span><span>New Arrivals</span><span>Best Sellers</span><span>Special Offers</span><span>Help ▾</span></div>
  </div>`;
}

export function mockWebMobile(id) {
  const L = ad(id);
  return `<div class="m m-phone">
    <div class="m-phone-head"><span class="m-burger"></span>${L.h('light', 19)}<span class="m-ico m-ico-sm"><u></u><u></u></span></div>
    <div class="m-phone-search">Search</div>
    <div class="m-phone-hero">Smart solutions.<br>Better everyday living.<em>Shop Best Sellers</em></div>
  </div>`;
}

export function mockBox(id) {
  const L = ad(id);
  return `<div class="m m-box">
    <div class="m-tape"></div>
    <div class="m-box-logo">${L.s('rev', 150)}</div>
    <div class="m-box-foot"><span>THIS WAY UP ↑</span><span>Smart Solutions. Better Everyday Living.</span></div>
  </div>`;
}

export function mockLabel(id) {
  const L = ad(id);
  return `<div class="m m-label">
    <div class="m-label-top">${L.h('light', 34)}<span>UK DELIVERY</span></div>
    <div class="m-label-body">
      <div><small>FROM</small>Zuvari Limited<br>trading as ZUVGO Sales<br>United Kingdom</div>
      <div><small>TO</small>Mrs A. Customer<br>1 Example Street<br>Town, AB1 2CD</div>
    </div>
    <div class="m-bars">${bars(60)}</div>
    <div class="m-label-foot">ORDER #1001 · 1 of 1</div>
  </div>`;
}

export function mockAvatar(id) {
  const L = ad(id);
  return `<div class="m m-avatar-row">
    <div class="m-avatar">${L.i('rev', 84)}</div>
    <div class="m-avatar m-avatar-sq">${L.i('light', 84)}</div>
    <div class="m-profile"><b>@zuvgosales</b><span>Smart Solutions. Better Everyday Living.</span><em>Follow</em></div>
  </div>`;
}

export function mockShop(id) {
  const L = ad(id);
  return `<div class="m m-shop">
    <div class="m-fascia">${L.h('rev', 62)}</div>
    <div class="m-gold-line"></div>
    <div class="m-window"><div class="m-door"></div><div class="m-glass"><span>Everyday, made easier.</span></div></div>
  </div>`;
}

export const MOCK_CSS = `
.m{font-family:'Poppins',sans-serif;color:#222}
.m-web{width:640px;background:#fff;border:1px solid #E6E0D4;border-radius:10px;overflow:hidden}
.m-announce{background:#123D36;color:#F7F5EF;font-size:12px;text-align:center;padding:6px}
.m-head{display:flex;align-items:center;gap:18px;padding:12px 18px}
.m-head svg,.m-phone-head svg{flex:none}
.m-search{flex:1;border:1.5px solid #123D36;border-radius:24px;padding:9px 16px;font-size:12px;color:#5F6368;display:flex;justify-content:space-between;align-items:center}
.m-search b{width:22px;height:22px;border-radius:50%;background:#123D36;display:block}
.m-ico{display:flex;gap:10px}.m-ico u{width:22px;height:22px;border:2px solid #123D36;border-radius:50%;display:block}
.m-nav{display:flex;gap:24px;padding:9px 18px;background:#F7F5EF;font-size:12px;font-weight:500;color:#123D36;border-top:1px solid #E6E0D4}
.m-phone{width:230px;background:#fff;border:6px solid #222;border-radius:26px;overflow:hidden;height:330px}
.m-phone-head{display:flex;align-items:center;justify-content:space-between;padding:12px 12px 8px}
.m-burger{width:20px;height:14px;border-top:2.5px solid #123D36;border-bottom:2.5px solid #123D36;position:relative;display:block}
.m-burger:after{content:'';position:absolute;left:0;right:0;top:4px;border-top:2.5px solid #123D36}
.m-ico-sm u{width:16px;height:16px}
.m-phone-search{margin:2px 12px 10px;border:1.5px solid #123D36;border-radius:18px;padding:7px 12px;font-size:11px;color:#5F6368}
.m-phone-hero{background:#123D36;color:#fff;margin:0;padding:24px 16px;font-weight:700;font-size:18px;line-height:1.25;height:190px;font-family:'Montserrat',sans-serif}
.m-phone-hero em{display:block;margin-top:16px;font-style:normal;font-family:'Poppins';font-weight:500;font-size:12px;background:#F7F5EF;color:#123D36;width:max-content;padding:9px 14px;border-radius:6px}
.m-box{width:340px;height:230px;background:#123D36;border-radius:6px;position:relative;box-shadow:0 18px 30px -12px rgba(18,61,54,.45),inset 0 -14px 0 rgba(0,0,0,.12);overflow:hidden}
.m-tape{position:absolute;left:0;right:0;top:0;height:46px;background:#D5A34B;opacity:.95}
.m-tape:before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.10),transparent 30%,transparent 80%,rgba(0,0,0,.06))}
.m-box-logo{position:absolute;left:0;right:0;top:70px;display:flex;justify-content:center}
.m-box-foot{position:absolute;right:16px;bottom:12px;left:16px;color:#F7F5EF;font-size:9px;display:flex;justify-content:space-between;letter-spacing:.04em}
.m-label{width:330px;background:#fff;border:2px solid #222;padding:12px;box-shadow:0 10px 22px -12px rgba(0,0,0,.4)}
.m-label-top{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #222;padding-bottom:8px}
.m-label-top span{font-weight:700;font-size:11px;border:2px solid #222;padding:3px 6px}
.m-label-body{display:flex;gap:14px;font-size:11px;line-height:1.45;padding:10px 0}
.m-label-body div{flex:1}.m-label-body small{display:block;font-size:9px;color:#5F6368;font-weight:600}
.m-bars{display:flex;height:44px;overflow:hidden;align-items:stretch}.m-bars i{display:block;background:#222}
.m-label-foot{font-size:10px;font-weight:600;margin-top:6px;letter-spacing:.06em}
.m-avatar-row{display:flex;gap:16px;align-items:center}
.m-avatar{width:112px;height:112px;border-radius:50%;background:#123D36;display:flex;align-items:center;justify-content:center;overflow:hidden}
.m-avatar-sq{background:#F7F5EF;border-radius:22px;border:1px solid #E6E0D4}
.m-profile{display:flex;flex-direction:column;gap:4px;font-size:12px}.m-profile b{font-size:14px}.m-profile span{color:#5F6368;max-width:150px}
.m-profile em{font-style:normal;background:#123D36;color:#fff;padding:5px 14px;border-radius:6px;width:max-content;font-weight:500}
.m-shop{width:560px}
.m-fascia{background:#123D36;border-radius:6px 6px 0 0;padding:20px 28px;display:flex;justify-content:center}
.m-gold-line{height:5px;background:#D5A34B}
.m-window{height:130px;background:#F7F5EF;border:1px solid #E6E0D4;border-top:0;display:flex;gap:14px;padding:14px}
.m-door{width:90px;background:#fff;border:3px solid #123D36;border-radius:3px 3px 0 0;position:relative}
.m-door:after{content:'';position:absolute;right:8px;top:50%;width:5px;height:20px;background:#D5A34B;border-radius:3px}
.m-glass{flex:1;background:linear-gradient(135deg,#fff,#EDE8DA);border:3px solid #123D36;display:flex;align-items:center;justify-content:center;font-family:'Montserrat';font-weight:600;font-size:15px;color:#123D36}
`;
void C;
