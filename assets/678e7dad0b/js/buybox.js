// Buy box: size selection, stock messaging, CTA states, delivery estimate, free-shipping meter.
import { $, $$, t, tpl, money, lang, config, data, track } from './util.js';
import { cart } from './cart.js';
import { openDrawer } from './drawer.js';

const root = $('[data-buybox]');
const form = $('[data-form]', root);
const sizes = $$('.fd-size input', root);
const box = $('.fd-sizes', root), msg = $('[data-msg]', root);
const btn = $('[data-atc]', root);
const variants = Object.fromEntries(data.product.variants.map((v) => [v.size, v]));

export const state = { get size() { return sizes.find((i) => i.checked)?.value || null; }, get variant() { return variants[this.size] || null; } };

function setMsg(text, cls = '') {
  msg.className = 'fd-opt__msg' + (cls ? ' ' + cls : '');
  msg.replaceChildren();
  if (!text) return;
  const dot = document.createElement('span'); dot.className = 'fd-dot';
  const s = document.createElement('span'); s.textContent = text;
  msg.append(dot, s);
}

export function select(size) {
  const inp = sizes.find((i) => i.value === size && !i.disabled); if (!inp) return false;
  inp.checked = true; onSize(); return true;
}

function onSize() {
  const v = state.variant; if (!v) return;
  box.classList.remove('is-error');
  $('[data-size-label]', root).textContent = v.size;
  if (v.stock > 0 && v.stock <= config.lowStockAt) setMsg(tpl(t.product.low_stock, { count: v.stock, size: v.size }), 'is-warn');
  else setMsg(t.product.in_stock, 'is-ok');
  const u = new URL(location.href); u.searchParams.set('size', v.size); history.replaceState(null, '', u);
  render(); track('select_item', { item_id: v.sku, item_variant: v.size });
}

export function requireSize() {
  if (state.size) return true;
  box.classList.add('is-error', 'is-shake'); setTimeout(() => box.classList.remove('is-shake'), 400);
  setMsg(t.product.size_error, 'is-error');
  const r = box.getBoundingClientRect();
  if (r.top < 90 || r.bottom > innerHeight - 140) box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  return false;
}

/** Updates CTA labels/prices (also read by the sticky bar and bundle). */
export function render() {
  const v = state.variant, price = (v || data.product.variants[0]).price;
  $('[data-atc-label]', root).textContent = v ? t.product.add_to_cart : t.product.size_prompt;
  $('[data-atc-price]', root).textContent = v ? money(price) : '';
  $('[data-atc-sep]', root).hidden = !v;
  $('[data-price]', root).textContent = money(price);
  document.dispatchEvent(new CustomEvent('fd:selection', { detail: { size: state.size, price } }));
  meter();
}

function meter() {
  const ship = $('[data-ship]'); if (!ship) return;
  const price = (state.variant || data.product.variants[0]).price;
  const alreadyInCart = cart.lines.some((l) => l.kind === 'main');
  const total = cart.totals().total + (alreadyInCart ? 0 : price);
  const rem = Math.max(0, config.freeShippingFrom - total);
  ship.classList.toggle('is-done', rem === 0);
  $('[data-ship-text]', ship).textContent = rem === 0 ? t.product.freeship_done : tpl(t.product.freeship_progress, { amount: money(rem) });
  $('[data-ship-sub]', ship).textContent = rem === 0 ? '' : tpl(t.product.freeship_start, { amount: money(config.freeShippingFrom).replace(/[,.]00$/, '') });
  $('[data-ship-bar]', ship).style.width = Math.min(100, Math.round(total / config.freeShippingFrom * 100)) + '%';
}

function delivery() {
  const el = $('[data-delivery]'); if (!el) return;
  const [min, max] = config.deliveryWorkdays, [h, m] = config.cutoff.split(':').map(Number);
  let now; try { now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Amsterdam' })); } catch { now = new Date(); }
  const dow = now.getDay(), before = dow > 0 && dow < 6 && now.getHours() * 60 + now.getMinutes() < h * 60 + m;
  const add = (d, n) => { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return x; };
  const start = before ? now : add(now, 1), f = new Intl.DateTimeFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  $('[data-delivery-range]', el).textContent = tpl(t.product.delivery_range, { from: f.format(add(start, min)), to: f.format(add(start, max)) });
  $('[data-delivery-note]', el).textContent = tpl(before ? t.product.delivery_cutoff : t.product.delivery_cutoff_after, { time: config.cutoff });
}

export function init() {
  sizes.forEach((i) => i.addEventListener('change', onSize));
  // block the submit until a size is chosen; otherwise add to cart
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!requireSize()) return;
    const v = state.variant;
    const { capped } = cart.add(v.sku);
    if (capped.length) { setMsg(tpl(t.cart.max, { max: v.stock }), 'is-warn'); }
    btn.classList.add('is-added'); setTimeout(() => btn.classList.remove('is-added'), 1600);
    openDrawer(!capped.length);
  });
  cart.addEventListener('change', meter);
  const wanted = new URL(location.href).searchParams.get('size');
  if (wanted) select(wanted.toUpperCase());
  delivery(); render();
}
