/*
 * Motion for the portfolio.
 *
 * Principles (so it never feels finicky):
 *  - Native scrolling. Nothing hijacks the wheel or touch; "pinned" stages
 *    are plain CSS position: sticky, and GSAP only reads scroll progress.
 *  - Only transform and opacity are animated.
 *  - Everything is visible by default. Motion is layered on only when the
 *    page has the .js class (set in <head>, skipped for reduced motion).
 */
(function () {
  'use strict';

  window.__motion = true;

  var root = document.documentElement;
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;

  placeCrossover();
  spotlight();

  var motion = root.classList.contains('js') && gsap && ST;
  if (!motion) {
    root.classList.remove('js');
    return;
  }

  gsap.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  gsap.defaults({ ease: 'expo.out', duration: 1.1 });

  hero();
  statement();
  headings();
  reveals();
  counters();
  timeline();
  flight();
  question();
  vizzes();
  nav();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ST.refresh(); });
  }
  window.addEventListener('load', function () { ST.refresh(); });

  /* ------------------------------------------------------------------ */

  /**
   * Split an element's text into word spans while keeping inline markup
   * (like .grad) intact. Screen readers get one clean copy of the text.
   * mode "mask"  -> <span.w><span.w__i>word</span></span> (slide up from a mask)
   * mode "light" -> <span.lw>word</span>                  (dim -> lit on scroll)
   */
  function split(el, mode) {
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    var visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    while (el.firstChild) visual.appendChild(el.firstChild);

    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = text;
    el.appendChild(sr);
    el.appendChild(visual);

    var walker = document.createTreeWalker(visual, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    var out = [];
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(' '));
          return;
        }
        if (mode === 'mask') {
          var w = document.createElement('span');
          var i = document.createElement('span');
          w.className = 'w';
          i.className = 'w__i';
          i.textContent = part;
          w.appendChild(i);
          frag.appendChild(w);
          out.push(i);
        } else {
          var s = document.createElement('span');
          s.className = 'lw';
          s.textContent = part;
          frag.appendChild(s);
          out.push(s);
        }
      });
      node.parentNode.replaceChild(frag, node);
    });
    return out;
  }

  function hero() {
    var inner = document.querySelector('.hero__inner');
    var title = document.querySelector('.hero__title');
    if (!inner || !title) return;

    var words = split(title, 'mask');
    var rest = ['.hero__eyebrow', '.hero__lede', '.hero__cta'];

    gsap.set(words, { yPercent: 115 });
    gsap.set(rest, { opacity: 0, y: 24 });
    gsap.set(inner, { opacity: 1 });

    gsap.timeline({ delay: 0.15 })
      .to('.hero__eyebrow', { opacity: 1, y: 0, duration: 1 }, 0)
      .to(words, { yPercent: 0, duration: 1.5, stagger: 0.1 }, 0.1)
      .to('.hero__lede', { opacity: 1, y: 0, duration: 1.3 }, 0.6)
      .to('.hero__cta', { opacity: 1, y: 0, duration: 1.3 }, 0.75);

    // As the story begins, the hero gently recedes.
    gsap.fromTo(inner,
      { yPercent: 0, scale: 1, opacity: 1 },
      {
        yPercent: -12, scale: 0.94, opacity: 0, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 15%', scrub: 0.4 }
      });
    gsap.to('.scroll-cue', {
      opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '15% top', scrub: true }
    });
  }

  function statement() {
    var p = document.querySelector('.statement__text');
    if (!p) return;
    var words = split(p, 'light');
    gsap.set(words, { opacity: 0.16 });
    gsap.to(words, {
      opacity: 1, ease: 'none', duration: 0.6, stagger: 0.1,
      scrollTrigger: { trigger: '.statement', start: 'top 35%', end: 'bottom 115%', scrub: 0.5 }
    });
  }

  function headings() {
    gsap.utils.toArray('[data-words]').forEach(function (el) {
      if (el.classList.contains('hero__title')) return;
      var words = split(el, 'mask');
      gsap.set(words, { yPercent: 115 });
      ST.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: function () {
          gsap.to(words, { yPercent: 0, duration: 1.3, stagger: 0.06 });
        }
      });
    });
  }

  function reveals() {
    var els = gsap.utils.toArray('[data-reveal], .section-head .eyebrow, .card, .contact__inner > .eyebrow, .contact__text, .contact__cta');
    gsap.set(els, { opacity: 0, y: 48 });
    ST.batch(els, {
      start: 'top 90%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, { opacity: 1, y: 0, duration: 1.2, stagger: 0.1, overwrite: true });
      }
    });
  }

  function counters() {
    gsap.utils.toArray('[data-count]').forEach(function (el) {
      var end = parseFloat(el.getAttribute('data-count'));
      var pre = el.getAttribute('data-prefix') || '';
      var suf = el.getAttribute('data-suffix') || '';
      var fmt = function (n) { return pre + Math.round(n).toLocaleString('en-US') + suf; };
      var state = { v: 0 };
      el.textContent = fmt(0);
      ST.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: function () {
          gsap.to(state, {
            v: end, duration: 2, delay: 0.2, ease: 'power3.out',
            onUpdate: function () { el.textContent = fmt(state.v); }
          });
        }
      });
    });
  }

  function timeline() {
    var chapters = gsap.utils.toArray('.chapter');
    if (!chapters.length) return;

    var strips = document.querySelectorAll('[data-odo] .odo__s');
    var place = document.querySelector('.timeline__place');
    for (var i = 0; i < strips.length; i++) strips[i].style.setProperty('--k', i);

    var current = '';
    function setYear(year, where) {
      if (year === current) return;
      current = year;
      for (var j = 0; j < strips.length; j++) strips[j].style.setProperty('--d', year.charAt(j));
      if (place && where && place.textContent !== where) {
        place.classList.add('is-swapping');
        clearTimeout(place._t);
        place._t = setTimeout(function () {
          place.textContent = where;
          place.classList.remove('is-swapping');
        }, 260);
      }
    }
    setYear(chapters[0].dataset.year, chapters[0].dataset.place);

    chapters.forEach(function (ch) {
      ST.create({
        trigger: ch,
        start: 'top 60%',
        end: 'bottom 60%',
        onToggle: function (self) {
          ch.classList.toggle('is-active', self.isActive);
          if (self.isActive) setYear(ch.dataset.year, ch.dataset.place);
        }
      });
    });

    gsap.fromTo('.timeline__fill', { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: '.timeline__list', start: 'top 60%', end: 'bottom 60%', scrub: 0.4 }
    });
  }

  // The Mumbai to Phoenix flight. The plane rolls, climbs, cruises and lands
  // as you scroll; it is parked at BOM before the 2025 chapter and at PHX
  // once the Arizona chapter takes over.
  //
  // The route is sampled with plain maths (it mirrors the path's "d" in the
  // HTML) rather than SVG measuring APIs, which some browsers refuse on
  // hidden elements. Any failure here is contained so it can never stop the
  // rest of the page's motion.
  function flight() {
    try {
      var route = buildRoute([
        [[16, 96], [44, 96]],
        [[44, 96], [84, 96], [92, 24], [140, 24]],
        [[140, 24], [188, 24], [196, 96], [236, 96]],
        [[236, 96], [264, 96]]
      ]);
      var from = document.querySelector('.chapter[data-year="2025"]');
      var to = document.querySelector('.chapter[data-year="2026"]');
      var mm = gsap.matchMedia();

      mm.add('(min-width: 900px)', function () {
        var el = document.querySelector('[data-flight="rail"]');
        if (!el || !from || !to) return;
        fly(el, { trigger: from, start: 'top 45%', endTrigger: to, end: 'top 60%' });
      });
      mm.add('(max-width: 899.98px)', function () {
        var el = document.querySelector('[data-flight="inline"]');
        if (!el) return;
        fly(el, { trigger: el, start: 'top 85%', end: 'top 30%' });
      });

      function fly(el, st) {
        var trail = el.querySelector('[data-flight-trail]');
        var plane = el.querySelector('[data-flight-plane]');
        if (!trail || !plane) return;
        trail.style.strokeDasharray = route.len + ' ' + route.len;

        function draw(p) {
          // Slow on the runway, quick at altitude, slow again on landing.
          var e = 0.5 - Math.cos(Math.PI * p) / 2;
          var pt = route.at(e);
          // Lift the plane off the line along its normal so the wheels touch it.
          var nx = Math.sin(pt.a) * 4, ny = -Math.cos(pt.a) * 4;
          plane.setAttribute('transform', 'translate(' + (pt.x + nx).toFixed(2) + ' ' +
            (pt.y + ny).toFixed(2) + ') rotate(' + (pt.a * 180 / Math.PI).toFixed(2) + ')');
          trail.style.strokeDashoffset = (route.len * (1 - e)).toFixed(2);
        }

        var state = { p: 0 };
        draw(0);
        st.scrub = 0.8;
        st.invalidateOnRefresh = true;
        gsap.to(state, {
          p: 1, ease: 'none', scrollTrigger: st,
          onUpdate: function () { draw(state.p); }
        });
      }
    } catch (err) {
      if (window.console) console.warn('flight animation skipped:', err);
    }
  }

  // Sample straight lines and cubic Béziers into an arc-length lookup table.
  function buildRoute(segs) {
    var pts = [];
    segs.forEach(function (s, i) {
      var n = s.length === 2 ? 8 : 80;
      for (var k = i === 0 ? 0 : 1; k <= n; k++) {
        var t = k / n, u = 1 - t, x, y;
        if (s.length === 2) {
          x = s[0][0] + (s[1][0] - s[0][0]) * t;
          y = s[0][1] + (s[1][1] - s[0][1]) * t;
        } else {
          x = u * u * u * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t * t * t * s[3][0];
          y = u * u * u * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t * t * t * s[3][1];
        }
        pts.push({ x: x, y: y });
      }
    });
    var cum = [0];
    for (var i = 1; i < pts.length; i++) {
      cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    }
    var len = cum[cum.length - 1];
    return {
      len: len,
      at: function (f) {
        var d = Math.max(0, Math.min(1, f)) * len;
        var lo = 0, hi = cum.length - 1;
        while (hi - lo > 1) {
          var mid = (lo + hi) >> 1;
          if (cum[mid] < d) lo = mid; else hi = mid;
        }
        var a = pts[lo], b = pts[hi];
        var t = (d - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, a: Math.atan2(b.y - a.y, b.x - a.x) };
      }
    };
  }

  function question() {
    var title = document.querySelector('.question__title');
    var classical = document.querySelector('[data-curve="classical"]');
    var deep = document.querySelector('[data-curve="deep"]');
    var dot = document.querySelector('[data-marker] .marker__dot');
    var label = document.querySelector('[data-marker] .marker__lbl');
    if (!title || !classical || !deep) return;

    var words = split(title, 'light');
    [classical, deep].forEach(function (p) {
      var len = p.getTotalLength();
      p.style.strokeDasharray = len + ' ' + len;
      p.style.strokeDashoffset = len;
    });
    gsap.set(words, { opacity: 0.16 });
    gsap.set([dot, label], { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' });

    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.question', start: 'top 55%', end: 'bottom bottom', scrub: 0.6 }
    })
      .to(words, { opacity: 1, duration: 0.3, stagger: 0.05 }, 0)
      .fromTo('.chart-panel', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, 0.2)
      .to(classical, { strokeDashoffset: 0, duration: 1.1 }, 0.7)
      .to(deep, { strokeDashoffset: 0, duration: 1.3 }, 1.0)
      .to([dot, label], { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2.2)' }, 2.3)
      .to({}, { duration: 0.5 }); // a moment to sit with it before the page moves on
  }

  function vizzes() {
    gsap.utils.toArray('.viz').forEach(function (v) {
      ST.create({
        trigger: v,
        start: 'top 82%',
        once: true,
        onEnter: function () { v.classList.add('in'); }
      });
    });
  }

  function nav() {
    gsap.to('.nav__progress', {
      scaleX: 1, ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 }
    });
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var section = document.getElementById(a.getAttribute('data-nav'));
      if (!section) return;
      ST.create({
        trigger: section,
        start: 'top 45%',
        end: 'bottom 45%',
        onToggle: function (self) {
          a.classList.toggle('is-active', self.isActive);
          if (self.isActive) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        }
      });
    });
  }

  /* ---------- Always on (no motion involved) ---------- */

  // Put the "crossover?" marker exactly where the two sketch curves meet,
  // so the curves can be reshaped without hand-placing the marker.
  function placeCrossover() {
    var c = document.querySelector('[data-curve="classical"]');
    var d = document.querySelector('[data-curve="deep"]');
    var m = document.querySelector('[data-marker]');
    if (!c || !d || !m || !c.getTotalLength) return;

    var N = 240;
    var lc = c.getTotalLength();
    var ld = d.getTotalLength();
    var cs = [];
    for (var i = 0; i <= N; i++) cs.push(c.getPointAtLength((lc * i) / N));

    function yOnClassical(x) {
      for (var j = 1; j < cs.length; j++) {
        if (cs[j].x >= x) {
          var a = cs[j - 1], b = cs[j];
          var t = (x - a.x) / ((b.x - a.x) || 1);
          return a.y + t * (b.y - a.y);
        }
      }
      return cs[cs.length - 1].y;
    }

    var prev = null;
    for (var k = 0; k <= N * 2; k++) {
      var pt = d.getPointAtLength((ld * k) / (N * 2));
      if (pt.x < cs[0].x) continue;
      var diff = pt.y - yOnClassical(pt.x);
      if (prev !== null && (diff >= 0) !== (prev >= 0)) {
        m.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')');
        return;
      }
      prev = diff;
    }
  }

  // A soft light that follows the pointer across cards (mouse/trackpad only).
  function spotlight() {
    if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.querySelectorAll('.card').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }
})();
