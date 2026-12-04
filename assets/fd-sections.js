/* ForevaDifferent PDP – below-the-fold sections (anchors, review filter, size-guide opener). No dependencies. */
(function () {
  'use strict';
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* section nav: active state while scrolling */
  var nav = document.querySelector('[data-fd-anchors]');
  if (nav && 'IntersectionObserver' in window) {
    var links = $$('a', nav);
    var map = {};
    links.forEach(function (a) { var t = document.querySelector(a.getAttribute('href')); if (t) map[a.getAttribute('href')] = { a: a, t: t }; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (l) { l.removeAttribute('aria-current'); });
        var hit = Object.keys(map).filter(function (k) { return map[k].t === e.target; })[0];
        if (hit) map[hit].a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    Object.keys(map).forEach(function (k) { io.observe(map[k].t); });
  }

  /* open the size guide dialog that lives in the main product section */
  $$('[data-fd-open-sg-global]').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = document.querySelector('[data-fd-sg]'); if (d && d.showModal) d.showModal();
    });
  });

  /* reviews: filter by rating + show more */
  var rv = document.querySelector('[data-fd-reviews]');
  if (rv) {
    var items = $$('.fd-rv', rv), chips = $$('[data-fd-rf]', rv), more = rv.querySelector('[data-fd-rmore]'), none = rv.querySelector('.fd-rv-none');
    var PAGE = 4, shown = PAGE, filter = 'all';
    var render = function () {
      var matching = items.filter(function (i) { return filter === 'all' || i.dataset.rating === filter; });
      items.forEach(function (i) { i.hidden = true; });
      matching.forEach(function (i, k) { i.hidden = k >= shown; });
      if (more) more.hidden = matching.length <= shown;
      if (none) none.hidden = matching.length > 0;
    };
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        chips.forEach(function (x) { x.classList.remove('is-on'); x.removeAttribute('aria-pressed'); });
        c.classList.add('is-on'); c.setAttribute('aria-pressed', 'true');
        filter = c.dataset.fdRf; shown = PAGE; render();
      });
    });
    if (more) more.addEventListener('click', function () { shown += PAGE; render(); });
    render();
  }
})();
