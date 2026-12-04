// Header: cart button + count, mobile menu, hide-on-scroll-down, announcement rotation.
import { $, $$, config } from './util.js';
import { cart } from './cart.js';
import { openDrawer } from './drawer.js';

const count = $('[data-cart-count]');
const sync = () => { count.textContent = cart.count; count.hidden = cart.count === 0; };
cart.addEventListener('change', sync); sync();
$$('[data-open-cart]').forEach((b) => b.addEventListener('click', () => openDrawer(false)));

const menu = $('[data-menu]');
$$('[data-open-menu]').forEach((b) => b.addEventListener('click', () => menu.showModal()));
menu?.addEventListener('click', (e) => { if (e.target === menu || e.target.closest('[data-close]') || e.target.closest('a')) menu.close(); });

const head = $('.fd-head'); let y = scrollY;
addEventListener('scroll', () => { const n = scrollY; head.classList.toggle('is-hidden', n > y && n > 320); y = n; }, { passive: true });

const ann = $('[data-ann]');
if (ann) {
  const msgs = JSON.parse(ann.dataset.ann); let i = 0;
  if (msgs.length > 1 && !matchMedia('(prefers-reduced-motion:reduce)').matches) setInterval(() => { i = (i + 1) % msgs.length; ann.textContent = msgs[i]; }, 5000);
}
