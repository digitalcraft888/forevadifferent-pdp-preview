// "Complete the look" bundle: main product (selected size) + checked add-ons, one click.
import { $, $$, t, tpl, money, config } from './util.js';
import { cart } from './cart.js';
import { openDrawer } from './drawer.js';
import { state, requireSize } from './buybox.js';

const root = $('[data-bundle]'); if (!root) { /* no bundle */ }
const rows = root ? $$('[data-bi]', root) : [];
const price = (row) => Number(row.dataset.price);
const pick = () => rows.filter((r) => $('input', r).checked);

function update() {
  const main = (state.variant || { price: Number($('[data-bundle-main]', root).dataset.price) }).price;
  const chosen = pick(), items = chosen.length + 1;
  rows.forEach((r) => r.classList.toggle('is-off', !$('input', r).checked));
  const sub = main + chosen.reduce((s, r) => s + price(r), 0);
  const disc = items > 1 ? Math.round(sub * config.bundleDiscountPercent / 100) : 0;
  $('[data-b-main-price]', root).textContent = money(main);
  $('[data-b-total]', root).textContent = money(sub - disc);
  const was = $('[data-b-was]', root); was.hidden = !disc; was.textContent = disc ? money(sub) : '';
  $('[data-b-add] span', root).textContent = items > 1 ? tpl(t.product.bundle_add, { count: items }) : t.product.bundle_add_one;
  $('[data-b-ship]', root).hidden = sub - disc < config.freeShippingFrom;
}

if (root) {
  root.addEventListener('change', update);
  document.addEventListener('fd:selection', update);
  $('[data-b-add]', root).addEventListener('click', () => {
    if (!requireSize()) return;
    const skus = [state.variant.sku, ...pick().map((r) => r.dataset.sku)];
    cart.add(skus); openDrawer(true);
  });
  update();
}
