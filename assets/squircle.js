/*
 * Squircle — continuous-curvature corners, like iOS / macOS.
 *
 * A normal border-radius joins a straight edge to a circular arc, and the
 * curvature jumps from 0 to 1/r at the join. That jump is what makes plain
 * rounded rectangles look slightly "stamped". Apple's corners ease the
 * curvature in with Bézier segments on either side of a shorter arc, so the
 * edge flows into the corner (G2 continuity).
 *
 * This builds that path (same maths as Figma's "corner smoothing") and
 * applies it as a clip-path. Any element with class "sq" gets it:
 *   --r       corner radius in px (default 28)
 *   --smooth  0..1, 0.6 matches iOS (default 0.6)
 * Add "sq--line" to also draw a 1px hairline that follows the same curve.
 *
 * Without JS, or without clip-path: path() support, elements keep their
 * ordinary border-radius, so nothing breaks.
 */
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';
  var rad = function (deg) { return (deg * Math.PI) / 180; };
  var f = function (n) { return Math.round(n * 1000) / 1000; };

  function cornerParams(radius, smoothing, budget) {
    var R = Math.min(radius, budget);
    var s = smoothing;
    var p = (1 + s) * R;

    // Not enough room for full smoothing: reduce it rather than overlapping.
    if (p > budget) {
      s = Math.max(0, Math.min(s, budget / R - 1));
      p = Math.min(p, budget);
    }

    var arcMeasure = 90 * (1 - s);
    var arc = Math.sin(rad(arcMeasure / 2)) * R * Math.SQRT2;
    var alpha = (90 - arcMeasure) / 2;
    var p3ToP4 = R * Math.tan(rad(alpha / 2));
    var beta = 45 * s;
    var c = p3ToP4 * Math.cos(rad(beta));
    var d = c * Math.tan(rad(beta));
    var b = (p - arc - c - d) / 3;
    var a = 2 * b;

    return { a: a, b: b, c: c, d: d, p: p, arc: arc, R: R };
  }

  function squirclePath(w, h, radius, smoothing) {
    if (!(radius > 0)) return 'M0 0H' + w + 'V' + h + 'H0Z';

    var k = cornerParams(radius, smoothing, Math.min(w, h) / 2);
    var a = k.a, b = k.b, c = k.c, d = k.d, p = k.p, arc = k.arc, R = f(k.R);
    var ab = a + b, abc = a + b + c, bc = b + c;

    return [
      'M', f(w - p), 0,
      // top-right
      'c', f(a), 0, f(ab), 0, f(abc), f(d),
      'a', R, R, 0, 0, 1, f(arc), f(arc),
      'c', f(d), f(c), f(d), f(bc), f(d), f(abc),
      'L', w, f(h - p),
      // bottom-right
      'c', 0, f(a), 0, f(ab), f(-d), f(abc),
      'a', R, R, 0, 0, 1, f(-arc), f(arc),
      'c', f(-c), f(d), f(-bc), f(d), f(-abc), f(d),
      'L', f(p), h,
      // bottom-left
      'c', f(-a), 0, f(-ab), 0, f(-abc), f(-d),
      'a', R, R, 0, 0, 1, f(-arc), f(-arc),
      'c', f(-d), f(-c), f(-d), f(-bc), f(-d), f(-abc),
      'L', 0, f(p),
      // top-left
      'c', 0, f(-a), 0, f(-ab), f(d), f(-abc),
      'a', R, R, 0, 0, 1, f(arc), f(-arc),
      'c', f(c), f(-d), f(bc), f(-d), f(abc), f(-d),
      'Z'
    ].join(' ');
  }

  var supported =
    window.CSS && CSS.supports && CSS.supports('clip-path', "path('M0 0H1V1Z')");

  var tracked = new WeakSet();
  var ro = supported && 'ResizeObserver' in window
    ? new ResizeObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) apply(entries[i].target);
      })
    : null;

  function readNumber(cs, prop, fallback) {
    var v = parseFloat(cs.getPropertyValue(prop));
    return isNaN(v) ? fallback : v;
  }

  function apply(el) {
    // Layout size, unaffected by transforms (so scale animations don't distort it).
    var w = el.offsetWidth;
    var h = el.offsetHeight;
    if (!w || !h) return;

    var cs = getComputedStyle(el);
    var r = readNumber(cs, '--r', 28);
    var s = readNumber(cs, '--smooth', 0.6);
    var d = squirclePath(w, h, r, s);

    el.style.clipPath = "path('" + d + "')";
    el.style.webkitClipPath = "path('" + d + "')";
    el.classList.add('sq--on');

    var svg = el.__sqLine;
    if (svg) {
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      svg.firstChild.setAttribute('d', d);
    }
  }

  function init(root) {
    if (!supported) return;
    var els = (root || document).querySelectorAll('.sq');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (tracked.has(el)) continue;
      tracked.add(el);

      if (el.classList.contains('sq--line')) {
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('class', 'sq-line');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        svg.appendChild(document.createElementNS(NS, 'path'));
        el.appendChild(svg);
        el.__sqLine = svg;
      }

      apply(el);
      if (ro) ro.observe(el, { box: 'border-box' });
    }
  }

  function refresh() {
    if (!supported) return;
    var els = document.querySelectorAll('.sq.sq--on');
    for (var i = 0; i < els.length; i++) apply(els[i]);
  }

  window.Squircle = { init: init, refresh: refresh, path: squirclePath };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { init(); });
  } else {
    init();
  }
  // Fonts can change heights after first paint.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
})();
