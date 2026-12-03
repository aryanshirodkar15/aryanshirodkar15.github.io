/*
 * The journey: a Mumbai to Phoenix flight told by scroll.
 *
 *  - Takeoff: as the years begin, a top-down airliner flies in over moonlit
 *    clouds with contrails and wind streaks, then climbs away into the cloud.
 *  - Landing: after the 2025 chapter it descends through the clouds, Phoenix's
 *    lights and the runway appear, the camera swings from overhead to behind
 *    the plane, and it touches down.
 *
 * Both scenes are fixed, full-screen stages driven by tall spacer elements in
 * the page, so scrolling stays native. Only transform and opacity animate.
 * Any failure here hides the scenes and leaves the rest of the page alone.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  if (!root.classList.contains('js') || !gsap || !ST) return;

  var CLOUD = '200, 212, 235';
  var uid = 0;

  try {
    var takeoffSpacer = document.querySelector('[data-scene="takeoff"]');
    var landingSpacer = document.querySelector('[data-scene="landing"]');
    if (takeoffSpacer) takeoff(takeoffSpacer);
    if (landingSpacer) landing(landingSpacer);
    ST.refresh();
  } catch (err) {
    root.classList.add('no-journey');
    document.querySelectorAll('.scene').forEach(function (s) { s.remove(); });
    if (window.console) console.warn('journey skipped:', err);
    try { ST.refresh(); } catch (e) { /* nothing else to do */ }
  }

  /* ------------------------------------------------------------------ */

  function takeoff(spacer) {
    var scene = stage('scene--takeoff',
      '<div class="sc-sky"></div>' +
      clouds('sc-clouds sc-clouds--far', 16, 11, 0.28, true) +
      '<div class="sc-craft sc-craft--shadow">' + plane(true) + '</div>' +
      clouds('sc-clouds sc-clouds--mid', 12, 23, 0.36, true) +
      '<div class="sc-craft">' + plane(false) + '</div>' +
      wind(22, 5) +
      clouds('sc-clouds sc-clouds--near', 8, 37, 0.3, true) +
      '<div class="sc-vignette"></div>' +
      caption('BOM → PHX', 'Seven years, one long flight.', 'It starts in Mumbai.')
    );

    var q = scene.querySelector.bind(scene);
    var craft = q('.sc-craft:not(.sc-craft--shadow)');
    var shadow = q('.sc-craft--shadow');
    var cap = scene.querySelectorAll('.sc-caption > *');
    var H = function () { return window.innerHeight; };
    gsap.set(cap, { autoAlpha: 0, y: 24 });

    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: spacer, start: 'top 85%', end: 'bottom 60%',
        scrub: 1, invalidateOnRefresh: true
      }
    })
      .fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0)
      .fromTo(q('.sc-clouds--far'), { yPercent: 0 }, { yPercent: 20, duration: 1 }, 0)
      .fromTo(q('.sc-clouds--mid'), { yPercent: 0 }, { yPercent: 38, duration: 1 }, 0)
      .fromTo(q('.sc-clouds--near'), { yPercent: 0, opacity: 0.5 }, { yPercent: 60, duration: 1 }, 0)
      .fromTo(q('.sc-wind'), { yPercent: 0 }, { yPercent: 70, duration: 1 }, 0)
      // The plane flies in from below and settles at the centre.
      .fromTo([craft, shadow],
        { y: function () { return H() * 0.8; }, rotation: -7, scale: 0.92 },
        { y: 0, rotation: 0, scale: 1, duration: 0.3, ease: 'power2.out' }, 0.05)
      .to([craft, shadow], { y: function () { return -H() * 0.03; }, rotation: 2, duration: 0.25, ease: 'sine.inOut' }, 0.35)
      .to(cap, { autoAlpha: 1, y: 0, duration: 0.1, stagger: 0.03, ease: 'power2.out' }, 0.28)
      .to(cap, { autoAlpha: 0, y: -16, duration: 0.08, ease: 'power1.in' }, 0.6)
      // Then it climbs away into the cloud.
      .to([craft, shadow], { y: function () { return -H() * 0.22; }, scale: 0.55, rotation: 0, duration: 0.28, ease: 'power1.in' }, 0.6)
      .to(q('.sc-clouds--near'), { opacity: 1, duration: 0.25 }, 0.6)
      .to(shadow, { autoAlpha: 0, duration: 0.1 }, 0.7)
      .to(craft, { autoAlpha: 0, duration: 0.08 }, 0.8)
      .to(scene, { autoAlpha: 0, duration: 0.1 }, 0.9);
  }

  /* ------------------------------------------------------------------ */

  function landing(spacer) {
    var scene = stage('scene--landing',
      '<div class="sc-sky sc-sky--land"></div>' +
      '<div class="ld-cam"><div class="ld-world">' +
        '<div class="ld-ground">' +
          '<div class="ld-field"></div>' +
          '<div class="ld-approach"></div>' +
          '<div class="ld-runway">' +
            '<span class="ld-lights ld-lights--l"></span><span class="ld-lights ld-lights--r"></span>' +
            '<span class="ld-center"></span>' +
            '<span class="ld-keys ld-keys--l"></span><span class="ld-keys ld-keys--r"></span>' +
            '<span class="ld-num">25L</span>' +
          '</div>' +
        '</div>' +
        '<div class="ld-beam"></div>' +
        '<div class="ld-shadow">' + plane(true) + '</div>' +
        '<div class="ld-puff ld-puff--l"></div><div class="ld-puff ld-puff--r"></div>' +
        '<div class="ld-plane">' + plane(false) + '</div>' +
      '</div></div>' +
      '<div class="ld-fog"></div>' +
      '<div class="ld-glow"></div>' +
      clouds('sc-clouds sc-clouds--far', 16, 51, 0.3, true) +
      clouds('sc-clouds sc-clouds--mid', 12, 67, 0.4, true) +
      wind(22, 71) +
      clouds('sc-clouds sc-clouds--punch', 7, 89, 0.85, false) +
      '<div class="sc-vignette"></div>' +
      caption('PHX · Phoenix, Arizona', 'Landed.', 'Fall 2025. Next stop: Arizona State.')
    );

    var q = scene.querySelector.bind(scene);
    var cam = q('.ld-cam');
    var world = q('.ld-world');
    var ground = q('.ld-ground');
    var craft = q('.ld-plane');
    var trails = craft.querySelector('.pl-trails');
    var shadow = q('.ld-shadow');
    var puffs = scene.querySelectorAll('.ld-puff');
    var cap = scene.querySelectorAll('.sc-caption > *');

    // The 3D world is drawn at a fixed reference size; scale it so the plane
    // starts the same size as in the takeoff scene on any screen.
    var s = 1;
    function fit() {
      var pw = Math.min(window.innerWidth * 0.76, 440, window.innerHeight * 0.52);
      s = pw / 517; // 300px plane seen from 420px up through a 1000px lens
      cam.style.transform = 'scale(' + s.toFixed(4) + ')';
    }
    fit();
    ST.addEventListener('refreshInit', fit);

    gsap.set([craft, shadow], { xPercent: -50, yPercent: -50 });
    gsap.set(cap, { autoAlpha: 0, y: 24 });
    // Keep things off the ground plane so nothing z-fights with it.
    gsap.set([shadow, q('.ld-beam')], { z: 1 });
    gsap.set(puffs, { z: 2 });

    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: spacer, start: 'top 85%', end: 'bottom 60%',
        scrub: 1, invalidateOnRefresh: true
      }
    })
      .fromTo(scene, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0)

      // Cruising, then down through the cloud deck.
      .fromTo(q('.sc-clouds--far'), { yPercent: 0 }, { yPercent: 10, duration: 0.4 }, 0)
      .fromTo(q('.sc-clouds--mid'), { yPercent: 0 }, { yPercent: 18, duration: 0.4 }, 0)
      .fromTo(q('.sc-wind'), { yPercent: 0 }, { yPercent: 40, duration: 0.45 }, 0)
      .to([q('.sc-clouds--far'), q('.sc-clouds--mid')], { opacity: 0, scale: 1.5, duration: 0.24, ease: 'power1.in' }, 0.1)
      .to(q('.sc-wind'), { opacity: 0, duration: 0.15 }, 0.25)
      .fromTo(q('.sc-clouds--punch'), { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1.6, duration: 0.1, ease: 'power1.in' }, 0.12)
      .to(q('.sc-clouds--punch'), { opacity: 0, scale: 2.8, duration: 0.12, ease: 'power1.out' }, 0.22)
      .to(trails, { opacity: 0, duration: 0.2 }, 0.06)

      // The city and the runway come up; the ground slides beneath the plane.
      .fromTo(ground, { opacity: 0 }, { opacity: 1, duration: 0.18 }, 0.17)
      .fromTo(ground, { y: 0 }, { y: 1150, duration: 0.64 }, 0.08)
      .to(ground, { y: 1450, duration: 0.18, ease: 'power2.out' }, 0.72)

      // Descent: altitude falls to zero as the shadow slides in to meet the plane.
      .fromTo(craft, { z: 420 }, { z: 4, duration: 0.62, ease: 'sine.out' }, 0.1)
      .fromTo(shadow, { x: 126, y: 189, opacity: 0 }, { x: 0, y: 0, opacity: 0.6, duration: 0.62, ease: 'sine.out' }, 0.1)
      .fromTo(q('.ld-beam'), { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.45)
      .to(q('.ld-beam'), { opacity: 0.35, duration: 0.1 }, 0.8)

      // The camera swings from overhead to behind the plane: the runway
      // narrows toward the horizon.
      .fromTo(world, { rotationX: 0, y: 0 }, {
        rotationX: 62,
        y: function () { return (window.innerHeight * 0.2) / s; },
        duration: 0.38, ease: 'power2.inOut'
      }, 0.3)
      .fromTo([q('.ld-fog'), q('.ld-glow')], { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.36)

      // Touchdown.
      .fromTo(puffs, { opacity: 0, scale: 0.3, y: 0 }, { opacity: 0.85, scale: 1.4, duration: 0.03, ease: 'power2.out' }, 0.715)
      .to(puffs, { opacity: 0, scale: 2.6, y: 140, duration: 0.12, ease: 'power1.out' }, 0.745)

      .to(cap, { autoAlpha: 1, y: 0, duration: 0.08, stagger: 0.025, ease: 'power2.out' }, 0.78)
      .to(scene, { autoAlpha: 0, duration: 0.08 }, 0.92);
  }

  /* ---------- Building blocks ---------- */

  function stage(cls, html) {
    var el = document.createElement('div');
    el.className = 'scene ' + cls;
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = html;
    document.body.appendChild(el);
    return el;
  }

  function caption(eyebrow, title, sub) {
    return '<div class="sc-caption">' +
      '<p class="eyebrow">' + eyebrow + '</p>' +
      '<p class="sc-title">' + title + '</p>' +
      '<p class="sc-sub">' + sub + '</p>' +
    '</div>';
  }

  // Soft cumulus made of a few overlapping radial gradients, laid out with a
  // seeded random so the sky looks the same on every visit.
  function clouds(cls, n, seed, alpha, tall) {
    var r = rng(seed);
    var out = '<div class="' + cls + (tall ? '' : ' sc-clouds--flat') + '">';
    for (var i = 0; i < n; i++) {
      var w = tall ? 22 + r() * 34 : 70 + r() * 60;
      var puffs = [];
      for (var k = 0; k < 5; k++) {
        var a = alpha * (0.7 + r() * 0.3);
        puffs.push('radial-gradient(closest-side, rgba(' + CLOUD + ',' + a.toFixed(2) + ') 0%, rgba(' +
          CLOUD + ',' + (a * 0.55).toFixed(2) + ') 50%, rgba(' + CLOUD + ',0) 100%) ' +
          (10 + r() * 60).toFixed(0) + '% ' + (20 + r() * 50).toFixed(0) + '% / ' +
          (40 + r() * 35).toFixed(0) + '% ' + (45 + r() * 40).toFixed(0) + '% no-repeat');
      }
      out += '<span class="sc-cloud" style="left:' + (r() * 120 - 20).toFixed(1) + '%;top:' +
        (tall ? r() * 100 : 10 + r() * 70).toFixed(1) + '%;width:' + w.toFixed(1) + 'vmax;height:' +
        (w * 0.55).toFixed(1) + 'vmax;background:' + puffs.join(',') + '"></span>';
    }
    return out + '</div>';
  }

  function wind(n, seed) {
    var r = rng(seed);
    var out = '<div class="sc-wind">';
    for (var i = 0; i < n; i++) {
      out += '<span style="left:' + (r() * 100).toFixed(1) + '%;top:' + (r() * 100).toFixed(1) +
        '%;height:' + (6 + r() * 14).toFixed(1) + 'vh;opacity:' + (0.15 + r() * 0.35).toFixed(2) + '"></span>';
    }
    return out + '</div>';
  }

  // A top-down airliner, nose up. The shadow version is a plain silhouette.
  function plane(isShadow) {
    var id = 'pl' + (++uid);
    if (isShadow) {
      return '<svg class="pl" viewBox="0 0 200 200"><g fill="#000">' + hull() + '</g></svg>';
    }
    return '<svg class="pl" viewBox="0 0 200 200" overflow="visible">' +
      '<defs>' +
        '<linearGradient id="' + id + 'b" x1="0" x2="1"><stop offset="0" stop-color="#bfc1c8"/><stop offset=".45" stop-color="#fbfbfd"/><stop offset=".62" stop-color="#eeeef2"/><stop offset="1" stop-color="#aeb0b8"/></linearGradient>' +
        '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f7"/><stop offset="1" stop-color="#c4c6cd"/></linearGradient>' +
        '<linearGradient id="' + id + 't" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<g class="pl-trails" fill="url(#' + id + 't)">' +
        '<path d="M54.5 110 L59.5 110 L71 840 L43 840 Z"/>' +
        '<path d="M140.5 110 L145.5 110 L157 840 L129 840 Z"/>' +
        '<path opacity=".35" d="M13 124 L15 124 L19 540 L9 540 Z"/>' +
        '<path opacity=".35" d="M185 124 L187 124 L191 540 L181 540 Z"/>' +
      '</g>' +
      '<g fill="url(#' + id + 'w)">' +
        '<path d="M93 74 L16 113 Q12 116 13 121 L14 124 L93 104 Z"/>' +
        '<path d="M107 74 L184 113 Q188 116 187 121 L186 124 L107 104 Z"/>' +
        '<path d="M94 158 L66 177 Q63 180 64 183 L94 176 Z"/>' +
        '<path d="M106 158 L134 177 Q137 180 136 183 L106 176 Z"/>' +
      '</g>' +
      '<path fill="none" stroke="rgba(0,0,0,.14)" stroke-width=".8" d="M92 100 L22 119 M108 100 L178 119"/>' +
      '<rect x="52" y="82" width="10" height="26" rx="5" fill="#b4b7bf"/>' +
      '<rect x="138" y="82" width="10" height="26" rx="5" fill="#b4b7bf"/>' +
      '<ellipse cx="57" cy="83.6" rx="3.6" ry="1.4" fill="#2a2c33"/>' +
      '<ellipse cx="143" cy="83.6" rx="3.6" ry="1.4" fill="#2a2c33"/>' +
      '<path fill="url(#' + id + 'b)" d="M100 6 C106.5 6 109 20 109 38 L109 168 C109 180 104.5 192 100 196 C95.5 192 91 180 91 168 L91 38 C91 20 93.5 6 100 6 Z"/>' +
      '<path fill="#ff8a3d" d="M98.8 160 L101.2 160 L101 197 L99 197 Z"/>' +
      '<path fill="#1b1e26" d="M95.2 19 Q100 14.5 104.8 19 L104.6 22.5 Q100 20.5 95.4 22.5 Z"/>' +
      '<circle class="pl-glow pl-nav" cx="14" cy="121" r="6" fill="#ff3b30"/>' +
      '<circle class="pl-glow pl-nav" cx="186" cy="121" r="6" fill="#30d158"/>' +
      '<circle cx="14" cy="121" r="1.8" fill="#ff6961"/>' +
      '<circle cx="186" cy="121" r="1.8" fill="#5be37d"/>' +
      '<circle class="pl-glow pl-strobe" cx="100" cy="196" r="7" fill="#fff"/>' +
    '</svg>';
  }

  function hull() {
    return '<path d="M93 74 L16 113 Q12 116 13 121 L14 124 L93 104 Z"/>' +
      '<path d="M107 74 L184 113 Q188 116 187 121 L186 124 L107 104 Z"/>' +
      '<path d="M94 158 L66 177 Q63 180 64 183 L94 176 Z"/>' +
      '<path d="M106 158 L134 177 Q137 180 136 183 L106 176 Z"/>' +
      '<rect x="52" y="82" width="10" height="26" rx="5"/><rect x="138" y="82" width="10" height="26" rx="5"/>' +
      '<path d="M100 6 C106.5 6 109 20 109 38 L109 168 C109 180 104.5 192 100 196 C95.5 192 91 180 91 168 L91 38 C91 20 93.5 6 100 6 Z"/>';
  }

  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
})();
