/* ForevaDifferent PDP behaviour. No dependencies. All copy comes from data-* attributes (translated in Liquid). */
(function () {
  'use strict';
  var root = document.querySelector('[data-fd-pdp]');
  if (!root) return;

  var cfg = JSON.parse(root.querySelector('[data-fd-config]').textContent);
  var T = cfg.t; // translated strings
  var locale = cfg.locale || document.documentElement.lang || 'nl';
  var fmtMoney = function (cents) {
    try {
      return new Intl.NumberFormat(locale === 'nl' ? 'nl-NL' : 'en-IE', { style: 'currency', currency: cfg.currency }).format(cents / 100);
    } catch (e) { return (cents / 100).toFixed(2) + ' ' + cfg.currency; }
  };
  var tpl = function (str, map) { return String(str).replace(/\{\{\s*(\w+)\s*\}\}/g, function (_, k) { return map[k] != null ? map[k] : ''; }); };
  var $ = function (s, c) { return (c || root).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || root).querySelectorAll(s)); };

  /* ---------- state ---------- */
  var form = $('[data-fd-form]');
  var idInput = form && form.querySelector('input[name="id"]');
  var sizeInputs = $$('.fd-size input');
  var sizesBox = $('.fd-sizes');
  var msg = $('[data-fd-msg]');
  var btn = $('[data-fd-atc]');
  var btnLabel = $('[data-fd-atc-label]');
  var btnPrice = $('[data-fd-atc-price]');
  var priceNow = $('[data-fd-price]');
  var sizeBadge = $('[data-fd-size-badge]');
  var sizeLabel = $('[data-fd-size-label]');
  var hasSizes = sizeInputs.length > 0;
  var state = { variant: null, price: cfg.price, added: false };

  function currentSize() { var c = sizeInputs.filter(function (i) { return i.checked; })[0]; return c || null; }

  function setMsg(text, cls) {
    if (!msg) return;
    msg.className = 'fd-opt__msg' + (cls ? ' ' + cls : '');
    msg.innerHTML = text ? '<span class="fd-dot"></span><span></span>' : '';
    if (text) msg.lastChild.textContent = text;
  }

  function onSize() {
    var el = currentSize();
    if (!el) { updateCtas(); return; }
    var qty = parseInt(el.dataset.qty, 10);
    var size = el.value;
    if (idInput) idInput.value = el.dataset.variantId;
    state.price = parseInt(el.dataset.price, 10) || cfg.price;
    if (priceNow) priceNow.textContent = fmtMoney(state.price);
    if (sizeLabel) sizeLabel.textContent = size;
    if (sizeBadge) sizeBadge.textContent = size;
    sizesBox && sizesBox.classList.remove('is-error');
    if (!isNaN(qty) && qty > 0 && qty <= cfg.lowStock) setMsg(tpl(T.low_stock, { count: qty, size: size }), 'is-warn');
    else setMsg(T.in_stock, 'is-ok');
    try { var u = new URL(location.href); u.searchParams.set('variant', el.dataset.variantId); history.replaceState(null, '', u); } catch (e) {}
    updateCtas(); updateShipMeter(); updateBundle();
    sizeInputs.forEach(function () {});
  }
  sizeInputs.forEach(function (i) { i.addEventListener('change', onSize); });

  function updateCtas() {
    var el = currentSize();
    var label = (!hasSizes || el) ? T.add_to_cart : T.size_prompt;
    if (btnLabel) btnLabel.textContent = label;
    if (btnPrice) btnPrice.textContent = (!hasSizes || el) ? fmtMoney(state.price) : '';
    var sep = $('[data-fd-atc-sep]'); if (sep) sep.hidden = !(btnPrice && btnPrice.textContent);
    var sl = $('[data-fd-sticky-label]'); if (sl) sl.textContent = (!hasSizes || el) ? T.sticky_cta : T.sticky_pick;
    var sp = $('[data-fd-sticky-price]'); if (sp) sp.textContent = fmtMoney(state.price);
  }

  function requireSize() {
    if (!hasSizes || currentSize()) return true;
    sizesBox.classList.add('is-error', 'is-shake');
    setTimeout(function () { sizesBox.classList.remove('is-shake'); }, 400);
    setMsg(T.size_error, 'is-error');
    var top = sizesBox.getBoundingClientRect().top;
    if (top < 90 || top > innerHeight - 140) sizesBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return false;
  }

  // block submit until a size is chosen (capture so Dawn's product-form never fires)
  if (btn) btn.addEventListener('click', function (e) {
    if (!requireSize()) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  /* ---------- delivery estimate ---------- */
  (function delivery() {
    var el = $('[data-fd-delivery]'); if (!el) return;
    var cut = (el.dataset.cutoff || '16:00').split(':');
    var min = parseInt(el.dataset.min, 10) || 1, max = parseInt(el.dataset.max, 10) || 3;
    var now = new Date();
    var ams;
    try { ams = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Amsterdam' })); } catch (e) { ams = now; }
    var dow = ams.getDay();
    var before = (ams.getHours() * 60 + ams.getMinutes()) < (parseInt(cut[0], 10) * 60 + parseInt(cut[1] || 0, 10)) && dow > 0 && dow < 6;
    var start = new Date(ams); if (!before) start = addWork(start, 1); // ships next working day
    var from = addWork(start, min), to = addWork(start, max);
    function addWork(d, n) { var x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); var w = x.getDay(); if (w !== 0 && w !== 6) n--; } return x; }
    var f = new Intl.DateTimeFormat(locale === 'nl' ? 'nl-NL' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    $('[data-fd-delivery-range]').textContent = tpl(T.delivery_range, { from: f.format(from), to: f.format(to) });
    $('[data-fd-delivery-note]').textContent = tpl(before ? T.delivery_cutoff : T.delivery_cutoff_after, { time: el.dataset.cutoff });
  })();

  /* ---------- free shipping meter ---------- */
  var ship = $('[data-fd-ship]');
  var cartTotal = 0;
  function updateShipMeter() {
    if (!ship) return;
    var thr = cfg.freeShip;
    var el = currentSize();
    var add = state.added ? 0 : ((el || !hasSizes) ? state.price : cfg.price);
    var total = cartTotal + add;
    var rem = Math.max(0, thr - total);
    var pct = Math.min(100, Math.round(total / thr * 100));
    ship.classList.toggle('is-done', rem === 0);
    $('[data-fd-ship-text]').textContent = rem === 0 ? T.freeship_done : tpl(T.freeship_progress, { amount: fmtMoney(rem) });
    $('[data-fd-ship-sub]').textContent = rem === 0 ? '' : tpl(T.freeship_start, { amount: fmtMoney(thr) });
    $('[data-fd-ship-bar]').style.width = pct + '%';
  }
  function loadCart() {
    return fetch((window.routes && routes.cart_url ? routes.cart_url : '/cart') + '.js', { headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); }).then(function (c) { cartTotal = c.items_subtotal_price != null ? c.items_subtotal_price : c.total_price; updateShipMeter(); }).catch(function () {});
  }

  /* ---------- gallery (mobile counter + dots, desktop lightbox) ---------- */
  (function gallery() {
    var track = $('.fd-gal__track'); if (!track) return;
    var items = $$('.fd-gal__item', track), dots = $$('.fd-gal__dots span'), count = $('[data-fd-count]');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio > 0.6) {
          var i = items.indexOf(e.target);
          dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
          if (count) count.textContent = tpl(T.gallery_counter, { index: i + 1, total: items.length });
        }
      });
    }, { root: track, threshold: [0.6] });
    items.forEach(function (it) { io.observe(it); });
    var lb = $('[data-fd-lightbox]');
    if (lb) {
      items.forEach(function (it) {
        it.addEventListener('click', function () {
          if (innerWidth < 990) return;
          var img = it.querySelector('img');
          lb.querySelector('img').src = img.currentSrc || img.src; lb.querySelector('img').alt = img.alt; lb.showModal();
        });
      });
      lb.addEventListener('click', function (e) { if (e.target === lb || e.target.closest('[data-fd-close]')) lb.close(); });
    }
  })();

  /* ---------- size guide + fit finder ---------- */
  (function sizeGuide() {
    var dlg = $('[data-fd-sg]'); if (!dlg) return;
    $$('[data-fd-open-sg]').forEach(function (b) { b.addEventListener('click', function () { dlg.showModal(); }); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-fd-close]')) dlg.close(); });
    var out = $('[data-fd-finder-out]', dlg);
    $('[data-fd-find]', dlg).addEventListener('click', function () {
      var h = parseFloat($('[name=fd_h]', dlg).value), w = parseFloat($('[name=fd_w]', dlg).value);
      out.className = 'fd-finder__out';
      if (!(h >= 140 && h <= 220 && w >= 40 && w <= 160)) { out.classList.add('is-error'); out.textContent = T.sg_invalid; return; }
      var sizes = cfg.sizes; // ordered small -> large
      var idx = h <= 172 ? 0 : h <= 178 ? 1 : h <= 185 ? 2 : h <= 191 ? 3 : 4;
      if (w > 88) idx++; if (w > 104) idx++;
      idx = Math.max(0, Math.min(sizes.length - 1, idx));
      var s = sizes[idx];
      out.innerHTML = '<strong></strong><small></small><button type="button" class="fd-btn fd-btn--sm"></button>';
      out.querySelector('strong').textContent = tpl(T.sg_result, { size: s });
      out.querySelector('small').textContent = T.sg_result_note;
      var use = out.querySelector('button'); use.textContent = T.sg_use;
      $$('.fd-tbl tr', dlg).forEach(function (tr) { tr.classList.toggle('is-hit', tr.dataset.size === s); });
      use.addEventListener('click', function () {
        var inp = sizeInputs.filter(function (i) { return i.value === s && !i.disabled; })[0];
        if (inp) { inp.checked = true; onSize(); }
        dlg.close();
      });
    });
  })();

  /* ---------- sticky bar ---------- */
  (function sticky() {
    var bar = $('[data-fd-sticky]'); if (!bar || !btn) return;
    var io = new IntersectionObserver(function (es) {
      var e = es[0]; bar.classList.toggle('is-on', !e.isIntersecting && e.boundingClientRect.top < 0);
    }, { threshold: 0 });
    io.observe(btn);
    $('[data-fd-sticky-btn]', bar).addEventListener('click', function () {
      if (!hasSizes || currentSize()) { btn.click(); } else { sizesBox.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(requireSize, 450); }
    });
  })();

  /* ---------- bundle ---------- */
  var bundle = $('[data-fd-bundle]');
  var pct = bundle ? parseFloat(bundle.dataset.percent || '0') : 0;
  function bundleRows() { return bundle ? $$('[data-fd-bi]', bundle) : []; }
  function bundleSelectedTotal() {
    return bundleRows().reduce(function (sum, row) {
      var cb = row.querySelector('input[type=checkbox]'); if (!cb.checked) return sum;
      var sel = row.querySelector('select');
      var price = sel ? parseInt(sel.selectedOptions[0].dataset.price || row.dataset.price, 10) : parseInt(row.dataset.price, 10);
      return sum + (price || 0);
    }, 0);
  }
  function updateBundle() {
    if (!bundle) return;
    var rows = bundleRows(), n = 0, sub = 0;
    rows.forEach(function (row) {
      var cb = row.querySelector('input[type=checkbox]');
      row.classList.toggle('is-off', !cb.checked);
      var sel = row.querySelector('select'); if (sel) sel.disabled = !cb.checked;
      if (cb.checked) { n++; var sp = sel ? parseInt(sel.selectedOptions[0].dataset.price || row.dataset.price, 10) : parseInt(row.dataset.price, 10); sub += sp || 0; }
    });
    var el = currentSize(); var main = (el || !hasSizes) ? state.price : cfg.price;
    var items = n + 1, total = sub + main;
    var disc = (items >= 2 && pct > 0) ? Math.round(total * pct / 100) : 0;
    $('[data-fd-b-total]').textContent = fmtMoney(total - disc);
    var was = $('[data-fd-b-was]'); was.textContent = disc ? fmtMoney(total) : ''; was.hidden = !disc;
    var addBtn = $('[data-fd-b-add]');
    addBtn.querySelector('span').textContent = items > 1 ? tpl(T.bundle_add, { count: items }) : T.bundle_add_one;
    $('[data-fd-b-err]').textContent = '';
    var bs = $('[data-fd-b-ship]'); if (bs) bs.hidden = (total - disc) < cfg.freeShip;
    updateShipMeter();
  }
  if (bundle) {
    bundle.addEventListener('change', updateBundle);
    var addBtn = $('[data-fd-b-add]');
    addBtn.addEventListener('click', function () {
      if (!requireSize()) return;
      var items = [{ id: parseInt(idInput.value, 10), quantity: 1 }], bad = false;
      bundleRows().forEach(function (row) {
        var cb = row.querySelector('input[type=checkbox]'); if (!cb.checked) return;
        var sel = row.querySelector('select'), id = sel ? sel.value : row.dataset.variantId;
        if (!id) { bad = true; sel.classList.add('is-error'); return; }
        items.push({ id: parseInt(id, 10), quantity: 1 });
      });
      if (bad) { $('[data-fd-b-err]').textContent = T.bundle_select_all; return; }
      addBtn.setAttribute('aria-disabled', 'true');
      var cart = document.querySelector('cart-drawer') || document.querySelector('cart-notification');
      var body = { items: items };
      if (cart && cart.getSectionsToRender) { body.sections = cart.getSectionsToRender().map(function (s) { return s.id; }).join(','); body.sections_url = location.pathname; }
      fetch((window.routes ? routes.cart_add_url : '/cart/add') + '.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (res.status) { $('[data-fd-b-err]').textContent = res.description || res.message; return; }
          state.added = true;
          if (cart && cart.renderContents) cart.renderContents(res); else location.href = (window.routes ? routes.cart_url : '/cart');
          return loadCart();
        })
        .finally(function () { addBtn.removeAttribute('aria-disabled'); });
    });
  }

  // main ATC success -> refresh meter (Dawn publishes cartUpdate)
  if (typeof subscribe === 'function' && window.PUB_SUB_EVENTS) {
    subscribe(PUB_SUB_EVENTS.cartUpdate, function () { state.added = true; loadCart(); });
  } else {
    document.addEventListener('fd:cart-updated', function () { state.added = true; loadCart(); });
  }

  /* ---------- init ---------- */
  var preselected = sizeInputs.filter(function (i) { return i.checked; })[0];
  if (preselected) onSize(); else { updateCtas(); }
  updateBundle(); updateShipMeter(); loadCart();
})();
