// Size guide dialog + height/weight fit finder.
import { $, $$, t, tpl, data } from './util.js';
import { select } from './buybox.js';
const dlg = $('[data-sg]'); const sizes = data.product.variants.map((v) => v.size);
if (dlg) {
  $$('[data-open-sg]').forEach((b) => b.addEventListener('click', () => dlg.showModal()));
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  const out = $('[data-finder-out]', dlg);
  $('[data-find]', dlg).addEventListener('click', () => {
    const h = parseFloat($('[name=h]', dlg).value), w = parseFloat($('[name=w]', dlg).value);
    out.className = 'fd-finder__out';
    if (!(h >= 140 && h <= 220 && w >= 40 && w <= 160)) { out.classList.add('is-error'); out.textContent = t.product.sg_invalid; return; }
    let i = h <= 172 ? 0 : h <= 178 ? 1 : h <= 185 ? 2 : h <= 191 ? 3 : 4;
    if (w > 88) i++; if (w > 104) i++;
    const s = sizes[Math.min(sizes.length - 1, i)];
    out.innerHTML = '<strong></strong><small></small><button type="button" class="fd-btn fd-btn--sm"></button>';
    $('strong', out).textContent = tpl(t.product.sg_result, { size: s });
    $('small', out).textContent = t.product.sg_result_note;
    const use = $('button', out); use.textContent = t.product.sg_use;
    $$('.fd-tbl tr', dlg).forEach((tr) => tr.classList.toggle('is-hit', tr.dataset.size === s));
    use.addEventListener('click', () => { select(s); dlg.close(); });
  });
}
