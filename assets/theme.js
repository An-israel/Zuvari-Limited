/* ZUVGO theme JavaScript. No dependencies, no third-party scripts. */
(() => {
  'use strict';
  const cfg = window.zuvgo || { routes: {} };
  const routes = cfg.routes || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Screen-reader announcements */
  let live = $('[data-live]');
  if (!live) {
    live = document.createElement('div');
    live.className = 'visually-hidden';
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('data-live', '');
    document.body.appendChild(live);
  }
  const announce = (msg) => { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 50); };

  /* Dialog drawers (menu, basket) */
  const openDialog = (d) => {
    if (!d || d.open) return;
    d.showModal();
    document.documentElement.style.overflow = 'hidden';
  };
  const closeDialog = (d) => {
    if (d && d.open) d.close();
  };
  document.addEventListener('close', (e) => {
    if (e.target instanceof HTMLDialogElement) document.documentElement.style.overflow = '';
  }, true);
  document.addEventListener('click', (e) => {
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (t.closest('[data-menu-open]')) openDialog($('[data-menu-dialog]'));
    if (t.closest('[data-dialog-close]')) closeDialog(t.closest('dialog'));
    if (t instanceof HTMLDialogElement) closeDialog(t); // click on backdrop
    const cartOpen = t.closest('[data-cart-open]');
    if (cartOpen && cfg.cartBehaviour !== 'page' && $('[data-cart-dialog]') && !document.body.classList.contains('template-cart')) {
      e.preventDefault();
      openDialog($('[data-cart-dialog]'));
    }
    const wa = t.closest('[data-whatsapp]');
    if (wa) {
      document.dispatchEvent(new CustomEvent('zuvgo:whatsapp_click', { detail: { page: location.pathname } }));
      try { window.Shopify && Shopify.analytics && Shopify.analytics.publish && Shopify.analytics.publish('whatsapp_click', { page: location.pathname }); } catch (_) { /* analytics is optional */ }
    }
    const lineBtn = t.closest('[data-line-qty]');
    if (lineBtn) changeLine(Number(lineBtn.dataset.lineQty), Number(lineBtn.dataset.qty), lineBtn);
  });

  /* Close the desktop mega menu on Escape or outside click */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') $$('[data-mega][open]').forEach((d) => { d.open = false; });
  });
  document.addEventListener('click', (e) => {
    $$('[data-mega][open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  });

  /* Cart */
  const fmt = (cents) => {
    try { return new Intl.NumberFormat('en-GB', { style: 'currency', currency: cfg.currency || 'GBP' }).format(cents / 100); }
    catch (_) { return '£' + (cents / 100).toFixed(2); }
  };
  const swapCart = async () => {
    const res = await fetch(`${routes.cart || '/cart'}?sections=cart-drawer`, { headers: { Accept: 'application/json' } });
    const data = await res.json();
    const html = data['cart-drawer'];
    if (html) {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const next = $('dialog', doc);
      const cur = $('[data-cart-dialog]');
      if (next && cur) cur.innerHTML = next.innerHTML;
    }
    const c = await (await fetch(`${routes.cart || '/cart'}.js`)).json();
    $$('[data-cart-count]').forEach((el) => { el.textContent = c.item_count; el.hidden = c.item_count === 0; });
    return c;
  };
  const refreshCartPage = async () => {
    const el = $('[data-cart-page]');
    if (!el) return;
    const res = await fetch(`${routes.cart || '/cart'}?section_id=main-cart`);
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const next = $('[data-cart-page]', doc);
    if (next) el.innerHTML = next.innerHTML;
  };
  const showCartError = (scope, msg) => {
    let box = $('[data-cart-error]', scope || document);
    if (!box) {
      box = document.createElement('p');
      box.className = 'form-message form-message--error';
      box.setAttribute('role', 'alert');
      box.setAttribute('data-cart-error', '');
      (scope || document.body).prepend(box);
    }
    box.textContent = msg;
  };
  async function changeLine(line, quantity, btn) {
    if (btn) btn.disabled = true;
    try {
      const res = await fetch(`${routes.cartChange || '/cart/change.js'}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line, quantity }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.description || data.message || 'Sorry, we could not update your basket.');
      await swapCart();
      await refreshCartPage();
      announce(quantity === 0 ? 'Item removed from your basket.' : 'Basket updated.');
    } catch (err) {
      showCartError($('[data-cart-drawer-body]') || $('[data-cart-page]'), err.message);
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  /* Ajax add to basket (product cards and product page) */
  document.addEventListener('submit', async (e) => {
    const form = e.target;
    if (!(form instanceof HTMLFormElement) || !form.matches('[data-ajax-cart]')) return;
    e.preventDefault();
    const btn = $('[type="submit"]', form);
    if (btn && btn.getAttribute('aria-disabled') === 'true') return;
    btn && btn.classList.add('is-loading');
    try {
      const res = await fetch(routes.cartAdd || '/cart/add.js', { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.description || data.message || 'Sorry, we could not add that to your basket.');
      await swapCart();
      announce('Added to your basket.');
      const err = $('[data-form-error]', form);
      if (err) err.hidden = true;
      if (cfg.cartBehaviour === 'page') { location.href = routes.cart || '/cart'; return; }
      openDialog($('[data-cart-dialog]'));
    } catch (err) {
      let box = $('[data-form-error]', form);
      if (!box) {
        box = document.createElement('p');
        box.className = 'form-message form-message--error';
        box.setAttribute('role', 'alert');
        box.setAttribute('data-form-error', '');
        form.appendChild(box);
      }
      box.hidden = false;
      box.textContent = err.message;
    } finally {
      btn && btn.classList.remove('is-loading');
    }
  });

  /* Predictive search */
  $$('[data-predictive-search]').forEach((form) => {
    const input = $('input[type="search"]', form);
    const box = $('[data-predictive-results]', form);
    if (!input || !box) return;
    let timer; let controller; let active = -1;
    const close = () => { box.hidden = true; input.setAttribute('aria-expanded', 'false'); active = -1; };
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
    const render = (r) => {
      box.replaceChildren();
      const res = (r && r.resources && r.resources.results) || {};
      const products = res.products || []; const collections = res.collections || []; const queries = res.queries || [];
      if (!products.length && !collections.length && !queries.length) {
        box.appendChild(el('p', 'predictive__empty', `No matches for "${input.value}". Try a different word.`));
      }
      const group = (title) => box.appendChild(el('p', 'predictive__group', title));
      if (queries.length) { group('Suggestions'); queries.slice(0, 4).forEach((q) => { const a = el('a', '', q.text); a.href = q.url; a.setAttribute('role', 'option'); box.appendChild(a); }); }
      if (collections.length) { group('Categories'); collections.slice(0, 3).forEach((c) => { const a = el('a', '', c.title); a.href = c.url; a.setAttribute('role', 'option'); box.appendChild(a); }); }
      if (products.length) {
        group('Products');
        products.forEach((p) => {
          const a = el('a'); a.href = p.url; a.setAttribute('role', 'option');
          const src = p.featured_image && p.featured_image.url;
          if (src) { const im = document.createElement('img'); im.src = src; im.alt = ''; im.width = 48; im.height = 48; im.loading = 'lazy'; a.appendChild(im); }
          a.appendChild(el('span', '', p.title));
          if (p.price) a.appendChild(el('span', 'predictive__price', fmt(Math.round(parseFloat(p.price) * 100))));
          box.appendChild(a);
        });
      }
      const all = el('a', '', `See all results for "${input.value}"`); all.href = `${routes.search || '/search'}?q=${encodeURIComponent(input.value)}`;
      box.appendChild(all);
      box.hidden = false; input.setAttribute('aria-expanded', 'true');
      const n = products.length + collections.length + queries.length;
      announce(`${n} suggestions available.`);
    };
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (q.length < 2) { close(); return; }
      timer = setTimeout(async () => {
        controller && controller.abort();
        controller = new AbortController();
        try {
          const u = `${routes.predictive || '/search/suggest.json'}?q=${encodeURIComponent(q)}&resources[type]=product,collection,query&resources[limit]=5&resources[options][unavailable_products]=last`;
          const res = await fetch(u, { signal: controller.signal });
          if (res.ok) render(await res.json());
        } catch (err) { /* aborted or offline: leave results as they are */ }
      }, 220);
    });
    input.addEventListener('keydown', (e) => {
      const items = $$('a', box);
      if (e.key === 'Escape') { close(); return; }
      if (!items.length || box.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        active = e.key === 'ArrowDown' ? (active + 1) % items.length : (active - 1 + items.length) % items.length;
        items.forEach((a, i) => a.setAttribute('aria-selected', String(i === active)));
        items[active].focus();
      }
    });
    box.addEventListener('keydown', (e) => {
      const items = $$('a', box); const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || items[0]).focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (i <= 0 ? input : items[i - 1]).focus(); }
      if (e.key === 'Escape') { close(); input.focus(); }
    });
    document.addEventListener('click', (e) => { if (!form.contains(e.target)) close(); });
  });

  /* Product page: variants, gallery, sticky buy bar */
  const productRoot = $('[data-product]');
  if (productRoot) {
    const json = $('[data-product-json]', productRoot);
    const product = json ? JSON.parse(json.textContent) : null;
    const form = $('[data-product-form]', productRoot);
    if (product && form) {
      const idInput = $('input[name="id"]', form);
      const btn = $('[data-add-btn]', form);
      const stock = $('[data-stock-note]', productRoot);
      const priceEl = $('[data-price-current]', productRoot);
      const sticky = $('[data-sticky-buy]');
      const showMedia = (id) => {
        $$('[data-media]', productRoot).forEach((f) => { f.hidden = String(f.dataset.media) !== String(id); });
        $$('[data-thumb]', productRoot).forEach((b) => b.setAttribute('aria-current', String(String(b.dataset.thumb) === String(id))));
      };
      $$('[data-thumb]', productRoot).forEach((b) => b.addEventListener('click', () => showMedia(b.dataset.thumb)));
      const current = () => {
        const chosen = $$('[data-option-group]', form).map((g) => { const c = $('input:checked', g); return c ? c.value : null; });
        return product.variants.find((v) => v.options.every((o, i) => o === chosen[i]));
      };
      const update = () => {
        const v = current();
        if (!v) {
          btn.setAttribute('aria-disabled', 'true'); btn.textContent = 'Unavailable'; return;
        }
        idInput.value = v.id;
        if (priceEl) priceEl.textContent = fmt(v.price);
        if (v.available) {
          btn.removeAttribute('aria-disabled'); btn.textContent = 'Add to basket';
        } else {
          btn.setAttribute('aria-disabled', 'true'); btn.textContent = 'Sold out';
        }
        if (stock) {
          const low = Number(cfg.lowStock) || 0;
          const qty = v.inventory_quantity;
          if (v.available && low > 0 && typeof qty === 'number' && qty > 0 && qty <= low && v.inventory_management) {
            stock.textContent = `Only ${qty} left in stock`; stock.hidden = false;
          } else { stock.hidden = true; }
        }
        if (v.featured_media && v.featured_media.id) showMedia(v.featured_media.id);
        const url = new URL(location.href); url.searchParams.set('variant', v.id); history.replaceState({}, '', url);
        if (sticky) { const sb = $('[data-sticky-btn]', sticky); if (sb) { sb.textContent = btn.textContent; sb.toggleAttribute('aria-disabled', !v.available); } }
        announce(v.available ? 'Option selected.' : 'Option selected. This option is sold out.');
      };
      $$('[data-option-group] input', form).forEach((i) => i.addEventListener('change', update));
      if (sticky && 'IntersectionObserver' in window) {
        const sb = $('[data-sticky-btn]', sticky);
        sb && sb.addEventListener('click', () => { btn.click(); });
        new IntersectionObserver(([en]) => sticky.classList.toggle('is-visible', !en.isIntersecting && en.boundingClientRect.top < 0)).observe(btn);
      }
      const qtyIn = $('[data-qty-input]', form);
      $$('[data-qty-step]', form).forEach((b) => b.addEventListener('click', () => {
        const n = Math.max(1, (Number(qtyIn.value) || 1) + Number(b.dataset.qtyStep)); qtyIn.value = n;
      }));
    }
  }

  /* Collection: auto-apply filters and sort, mobile filter toggle */
  const filterForm = $('[data-filter-form]');
  if (filterForm) {
    const submit = () => filterForm.requestSubmit();
    $$('input[type="checkbox"]', filterForm).forEach((i) => i.addEventListener('change', submit));
  }
  $$('[data-sort-select]').forEach((s) => s.addEventListener('change', () => {
    const url = new URL(location.href); url.searchParams.set('sort_by', s.value); url.searchParams.delete('page'); location.href = url;
  }));
  const ft = $('[data-filter-toggle]');
  if (ft) ft.addEventListener('click', () => {
    const w = $('[data-filters-wrap]'); const open = w.classList.toggle('is-open'); ft.setAttribute('aria-expanded', String(open));
  });

  /* Related products (Shopify recommendations, loaded after the page) */
  $$('[data-recommendations]').forEach(async (sec) => {
    try {
      const res = await fetch(sec.dataset.url);
      if (!res.ok) return;
      const doc = new DOMParser().parseFromString(await res.text(), 'text/html');
      const next = $('[data-recommendations]', doc);
      if (next && next.children.length) sec.innerHTML = next.innerHTML;
    } catch (_) { /* optional section: ignore failures */ }
  });

  /* Gentle reveal on scroll (off for reduced motion; content visible without JS) */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach((n) => io.observe(n));
  } else {
    $$('.reveal').forEach((n) => n.classList.add('is-in'));
  }
})();
