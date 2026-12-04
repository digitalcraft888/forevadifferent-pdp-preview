// Gallery: mobile counter + progress, desktop lightbox, keyboard support.
import { $, $$, t, tpl } from './util.js';
const track = $('.fd-gal__track'); const items = $$('.fd-gal__item', track || document);
if (track && items.length) {
  const dots = $$('.fd-gal__dots span'), count = $('[data-count]');
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting || e.intersectionRatio < 0.6) return;
    const i = items.indexOf(e.target);
    dots.forEach((d, k) => d.classList.toggle('is-on', k === i));
    if (count) count.textContent = tpl(t.product.gallery_counter, { index: i + 1, total: items.length });
  }), { root: track, threshold: [0.6] });
  items.forEach((it) => io.observe(it));
  track.addEventListener('keydown', (e) => {
    const dir = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!dir) return;
    track.scrollBy({ left: dir * track.clientWidth, behavior: 'smooth' }); e.preventDefault();
  });
  const go = (d) => track.scrollBy({ left: d * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  const prev = $('[data-gal-prev]'), next = $('[data-gal-next]');
  prev?.addEventListener('click', () => go(-1)); next?.addEventListener('click', () => go(1));
  dots.forEach((d, i) => d.addEventListener('click', () => track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' })));
  const edge = () => { const i = Math.round(track.scrollLeft / track.clientWidth); if (prev) prev.disabled = i <= 0; if (next) next.disabled = i >= items.length - 1; };
  track.addEventListener('scroll', edge, { passive: true }); edge();
  const lb = $('[data-lightbox]');
  if (lb) {
    items.forEach((it) => it.addEventListener('click', () => {
      if (innerWidth < 990) return;
      const im = $('img', it); const big = $('img', lb);
      big.src = im.currentSrc || im.src; big.alt = im.alt; lb.showModal();
    }));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('[data-close]')) lb.close(); });
  }
}
