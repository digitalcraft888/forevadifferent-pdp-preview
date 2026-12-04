// Below-the-fold behaviour: sticky bar, section nav highlight, reviews filter, accordions (one open on desktop not enforced).
import { $, $$, t, money } from './util.js';
import { state, requireSize } from './buybox.js';

// sticky add-to-cart bar (mobile)
const bar = $('[data-sticky]'), atc = $('[data-atc]');
if (bar && atc) {
  let past = false, atFooter = false;
  const sync = () => bar.classList.toggle('is-on', past && !atFooter);
  new IntersectionObserver((es) => { const e = es[es.length - 1]; past = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(atc);
  new IntersectionObserver((es) => { const e = es[es.length - 1]; atFooter = e.isIntersecting; sync(); }).observe($('.fd-foot'));
  document.addEventListener('fd:selection', (e) => {
    $('[data-sticky-label]', bar).textContent = e.detail.size ? t.product.sticky_cta : t.product.sticky_pick;
    $('[data-sticky-price]', bar).textContent = money(e.detail.price);
  });
  $('[data-sticky-btn]', bar).addEventListener('click', () => {
    if (state.size) $('[data-form]').requestSubmit();
    else { $('.fd-sizes').scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(requireSize, 450); }
  });
}

// section nav active state
const nav = $('[data-anchors]');
if (nav) {
  const links = $$('a', nav), map = new Map(links.map((a) => [document.querySelector(a.getAttribute('href')), a]));
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((l) => l.removeAttribute('aria-current')); map.get(e.target)?.setAttribute('aria-current', 'true');
  }), { rootMargin: '-30% 0px -60% 0px' });
  map.forEach((_, sec) => sec && io.observe(sec));
}

// open size guide from the fit-guide section
$$('[data-open-sg-global]').forEach((b) => b.addEventListener('click', () => $('[data-sg]')?.showModal()));

// reviews: filter + show more
const rv = $('[data-reviews]');
if (rv) {
  const items = $$('.fd-rv', rv), chips = $$('[data-rf]', rv), more = $('[data-rmore]', rv), none = $('.fd-rv-none', rv);
  const PAGE = 4; let shown = PAGE, filter = 'all';
  const draw = () => {
    const match = items.filter((i) => filter === 'all' || i.dataset.rating === filter);
    items.forEach((i) => (i.hidden = true)); match.forEach((i, k) => (i.hidden = k >= shown));
    more.hidden = match.length <= shown; none.hidden = match.length > 0;
  };
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
    c.classList.add('is-on'); c.setAttribute('aria-pressed', 'true'); filter = c.dataset.rf; shown = PAGE; draw();
  }));
  more.addEventListener('click', () => { shown += PAGE; draw(); });
  draw();
}

// feature hotspots: pins on the photo <-> list items
const hot = $('[data-hot]');
if (hot) {
  const pins = $$('.fd-pin', hot), its = $$('.fd-hot__it', hot);
  const set = (n) => {
    pins.forEach((p) => p.classList.toggle('is-on', p.dataset.pin === n));
    its.forEach((i) => { const on = i.dataset.feat === n; i.classList.toggle('is-on', on); $('.fd-hot__btn', i).setAttribute('aria-expanded', on); });
  };
  pins.forEach((p) => { p.addEventListener('click', () => set(p.dataset.pin)); p.addEventListener('mouseenter', () => set(p.dataset.pin)); });
  its.forEach((i) => { const b = $('.fd-hot__btn', i); b.addEventListener('click', () => set(i.dataset.feat)); b.addEventListener('mouseenter', () => set(i.dataset.feat)); });
}
