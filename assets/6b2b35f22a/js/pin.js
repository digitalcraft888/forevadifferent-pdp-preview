// Desktop: the shorter of gallery / buy box stays pinned while the taller one scrolls (no inner scrollbars).
// If the pinned column is taller than the viewport, it pins by its bottom edge so all of it is reachable.
import { $, $$ } from './util.js';
const grid = $('.fd-top'); const cols = grid ? Array.from(grid.children) : [];
if (cols.length === 2) {
  const mq = matchMedia('(min-width:990px)');
  const GAP = 96;
  const update = () => {
    cols.forEach((c) => { c.style.position = ''; c.style.top = ''; });
    if (!mq.matches) return;
    const [a, b] = cols, ha = a.offsetHeight, hb = b.offsetHeight;
    const short = ha <= hb ? a : b, h = Math.min(ha, hb);
    if (Math.abs(ha - hb) < 40) return;
    short.style.position = 'sticky';
    short.style.top = Math.min(GAP, innerHeight - h - 24) + 'px';
  };
  const ro = new ResizeObserver(update); cols.forEach((c) => ro.observe(c));
  mq.addEventListener('change', update); addEventListener('resize', update); update();
}
