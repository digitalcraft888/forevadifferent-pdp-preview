// Cart drawer (native <dialog>: focus trap, Esc, inert page). Re-renders on every cart change.
import { cart } from './cart.js';
import { $, money, t, tpl, config } from './util.js';
import { pictureHTML } from './picture.js';

const dlg = $('#fd-cart');
const body = $('[data-cart-body]', dlg), foot = $('[data-cart-foot]', dlg), meter = $('[data-cart-meter]', dlg), title = $('.fd-cart__top h2', dlg);
const baseTitle = title.textContent;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function render(flash) {
  const lines = cart.lines;
  if (!lines.length) {
    body.innerHTML = `<div class="fd-cart__empty"><p>${esc(t.a11y.cart_empty)}</p><button type="button" class="fd-btn fd-btn--sm" data-cart-close>${esc(t.cart.continue)}</button></div>`;
    foot.hidden = true; meter.hidden = true; title.textContent = baseTitle; return;
  }
  foot.hidden = false;
  body.innerHTML = (flash ? `<div class="fd-cart__added" role="status">${esc(t.product.added)}</div>` : '') + lines.map((l) => `
    <div class="fd-line" data-sku="${l.sku}">
      ${pictureHTML(l.image, { sizes: '72px', alt: '' })}
      <div>
        <h3>${esc(l.title)}</h3>${l.size ? `<small>${esc(t.product.size)}: ${esc(l.size)}</small>` : ''}
        <div class="fd-line__act">
          <div class="fd-qty" role="group" aria-label="${esc(t.a11y.qty)}">
            <button type="button" data-dec aria-label="${esc(t.a11y.qty_dec)}">−</button><output aria-live="polite">${l.qty}</output>
            <button type="button" data-inc aria-label="${esc(t.a11y.qty_inc)}" ${l.qty >= l.stock ? 'disabled' : ''}>+</button>
          </div>
          <button type="button" class="fd-line__rm" data-rm>${esc(t.a11y.remove)}</button>
        </div>
        ${l.qty >= l.stock ? `<p class="fd-line__warn">${esc(tpl(t.cart.max, { max: l.stock }))}</p>` : ''}
      </div>
      <div class="fd-line__p">${money(l.price * l.qty)}</div>
    </div>`).join('');
  const tot = cart.totals();
  const url = cart.checkoutUrl();
  meter.hidden = false;
  meter.innerHTML = `<div class="fd-ship ${tot.remaining === 0 ? 'is-done' : ''}"><div class="fd-ship__txt"><span>${esc(tot.remaining === 0 ? t.product.freeship_done : tpl(t.product.freeship_progress, { amount: money(tot.remaining) }))}</span></div><div class="fd-ship__bar"><i style="width:${tot.progress}%"></i></div></div>`;
  title.textContent = `${t.cart.title} (${cart.count})`;
  foot.innerHTML = `
    <div class="fd-sum"><span>${esc(t.cart.subtotal)}</span><span>${money(tot.subtotal)}</span></div>
    ${tot.discount ? `<div class="fd-sum fd-sum--disc"><span>${esc(tpl(t.product.bundle_save, { percent: config.bundleDiscountPercent }))}</span><span>−${money(tot.discount)}</span></div>` : ''}
    <div class="fd-sum fd-sum--total"><span>${esc(t.cart.total)}</span><span>${money(tot.total)}</span></div>
    <p class="fd-cart__note">${esc(t.cart.ship_note)}</p>
    ${url ? `<a class="fd-btn fd-cart__go" href="${url}">${esc(t.cart.checkout)}</a>` : `<button type="button" class="fd-btn fd-cart__go" data-demo-checkout>${esc(t.cart.checkout)}</button>`}
    ${!url && config.demoMode ? `<p class="fd-cart__demo" data-demo-note hidden role="status">${esc(t.cart.demo)}</p>` : ''}`;
}

dlg.addEventListener('click', (e) => {
  if (e.target === dlg || e.target.closest('[data-cart-close]')) { dlg.close(); return; }
  if (e.target.closest('[data-demo-checkout]')) { $('[data-demo-note]', dlg).hidden = false; return; }
  const row = e.target.closest('.fd-line'); if (!row) return;
  const sku = row.dataset.sku, cur = cart.items.find((i) => i.sku === sku)?.qty || 0;
  if (e.target.closest('[data-inc]')) cart.setQty(sku, cur + 1);
  else if (e.target.closest('[data-dec]')) cart.setQty(sku, cur - 1);
  else if (e.target.closest('[data-rm]')) cart.remove(sku);
});

export function openDrawer(flash = false) { render(flash); if (!dlg.open) dlg.showModal(); }
cart.addEventListener('change', () => { if (dlg.open) render(false); });
render(false);
