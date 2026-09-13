/* ============================================================
   Swastik Plywood & Veneers
   Procedural surface engine + interaction
   Every visual on this site is generated — no image files,
   nothing to break, nothing to load.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- seeded RNG (deterministic grain) ---------- */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a += 0x6D2B79F5;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var uid = 0;
  function id(p) { return p + '-' + (++uid); }

  function hex2rgb(h) {
    h = h.replace('#', '');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function mix(a, b, t) {
    var A = hex2rgb(a), B = hex2rgb(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * t) + ',' +
      Math.round(A[1] + (B[1] - A[1]) * t) + ',' +
      Math.round(A[2] + (B[2] - A[2]) * t) + ')';
  }

  /* ---------- grain stops: thin bands of early/late wood ---------- */
  function grainStops(sp, r, density) {
    density = density || 1;
    var out = [], p = 0;

    function at(off, col) {
      out.push('<stop offset="' + Math.min(off, 100).toFixed(3) + '%" stop-color="' + col + '"/>');
    }

    while (p < 100) {
      // growth ring: mostly broad earlywood, occasionally a wide calm run
      var band = (r() < 0.18 ? 6 + r() * 7 : 1.8 + r() * 4.2) / density;
      var t = r();
      var col = t < 0.46 ? mix(sp.mid, sp.light, 0.25 + r() * 0.6)
        : t < 0.86 ? mix(sp.dark, sp.mid, 0.35 + r() * 0.6)
          : mix(sp.light, '#ffffff', r() * 0.14);

      // soften the ring edges so bands blend instead of banding hard
      at(p, col);
      p += band;
      at(p, col);

      if (r() < 0.55) {                                  // latewood / pore line
        var pore = (0.12 + r() * 0.35) / density;
        var pc = mix(sp.dark, '#000000', 0.15 + r() * 0.45);
        at(p, mix(col, pc, 0.5));
        p += pore;
        at(p, pc);
        at(p + pore * 0.6, mix(pc, col, 0.55));
        p += pore * 0.6;
      }
    }
    return out.join('');
  }

  /* ---------- one leaf of veneer ---------- */
  function veneer(o) {
    var sp = o.species, r = rng(o.seed || 7);
    var w = o.w || 400, h = o.h || 520;
    var gid = id('g'), fid = id('f'), sid = id('s');
    var fx = o.fx != null ? o.fx : 0.005;
    var fy = o.fy != null ? o.fy : 0.018;
    var sc = o.scale != null ? o.scale : 34;
    var oct = o.octaves || 2;

    // cathedral figure — arcs that the displacement map turns into grain arches
    var arcs = '';
    if (o.cathedral !== false) {
      var cx = w * (0.24 + r() * 0.52), cy = h * (1.05 + r() * 0.35);
      for (var i = 0; i < 7; i++) {
        var rx = w * (0.07 + i * 0.105), ry = h * (0.34 + i * 0.20);
        arcs += '<ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="' + rx.toFixed(1) +
          '" ry="' + ry.toFixed(1) + '" fill="none" stroke="' + mix(sp.dark, '#000000', 0.35) +
          '" stroke-opacity="' + (0.08 + r() * 0.16).toFixed(2) +
          '" stroke-width="' + (1.6 + r() * 3.4).toFixed(2) + '"/>';
      }
    }

    var grad = o.horizontal
      ? '<linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">'
      : '<linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="0">';

    return '' +
      '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice" role="presentation">' +
      '<defs>' +
      grad + grainStops(sp, r, o.density) + '</linearGradient>' +
      '<filter id="' + fid + '" x="-12%" y="-12%" width="124%" height="124%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="' + (o.horizontal ? fy + ' ' + fx : fx + ' ' + fy) +
      '" numOctaves="' + oct + '" seed="' + ((o.seed || 7) * 3 % 97) + '" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="' + sc + '" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter>' +
      '<radialGradient id="' + sid + '" cx="' + (0.2 + r() * 0.6).toFixed(2) + '" cy="' + (0.2 + r() * 0.5).toFixed(2) + '" r="0.85">' +
      '<stop offset="0%" stop-color="#ffffff" stop-opacity=".13"/>' +
      '<stop offset="100%" stop-color="#000000" stop-opacity=".30"/>' +
      '</radialGradient>' +
      '</defs>' +
      '<g filter="url(#' + fid + ')">' +
      '<rect x="' + (-w * 0.2) + '" y="' + (-h * 0.2) + '" width="' + w * 1.4 + '" height="' + h * 1.4 + '" fill="url(#' + gid + ')"/>' +
      arcs +
      '</g>' +
      '<rect width="' + w + '" height="' + h + '" fill="url(#' + sid + ')"/>' +
      '</svg>';
  }

  /* ---------- burl: swirling figure, no straight grain ---------- */
  function burl(o) {
    var sp = o.species, r = rng(o.seed || 3);
    var w = o.w || 400, h = o.h || 520;
    var gid = id('bg'), fid = id('bf');
    var rings = '';
    for (var k = 0; k < 22; k++) {
      var cx = r() * w, cy = r() * h;
      var eye = mix(sp.dark, '#000000', 0.4);
      rings += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (2 + r() * 3).toFixed(1) +
        '" fill="' + eye + '" fill-opacity="' + (0.3 + r() * 0.4).toFixed(2) + '"/>';
      for (var j = 1; j < 7; j++) {
        rings += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (3 + j * (4 + r() * 8)).toFixed(1) +
          '" fill="none" stroke="' + eye + '" stroke-opacity="' + (0.22 + r() * 0.38).toFixed(2) +
          '" stroke-width="' + (1.4 + r() * 2.8).toFixed(2) + '"/>';
      }
    }
    return '' +
      '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice" role="presentation">' +
      '<defs>' +
      '<linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="' + sp.mid + '"/>' +
      '<stop offset="42%" stop-color="' + sp.light + '"/>' +
      '<stop offset="72%" stop-color="' + sp.mid + '"/>' +
      '<stop offset="100%" stop-color="' + sp.dark + '"/>' +
      '</linearGradient>' +
      '<filter id="' + fid + '" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.014 0.016" numOctaves="5" seed="' + ((o.seed || 3) * 7 % 83) + '" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="42" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter>' +
      '</defs>' +
      '<g filter="url(#' + fid + ')">' +
      '<rect x="' + (-w * 0.2) + '" y="' + (-h * 0.2) + '" width="' + w * 1.4 + '" height="' + h * 1.4 + '" fill="url(#' + gid + ')"/>' +
      rings +
      '</g>' +
      '</svg>';
  }

  /* ---------- plywood: the stacked edge of a board ---------- */
  function plies(o) {
    var sp = o.species, r = rng(o.seed || 5);
    var w = 400, h = 520, out = '', y = 0;
    while (y < h) {
      var t = 12 + r() * 26;
      var core = r() < 0.5;
      var col = core ? mix(sp.dark, sp.mid, 0.15 + r() * 0.3) : mix(sp.mid, sp.light, 0.25 + r() * 0.55);
      out += '<rect x="-20" y="' + y.toFixed(1) + '" width="' + (w + 40) + '" height="' + t.toFixed(1) + '" fill="' + col + '"/>';
      out += '<rect x="-20" y="' + (y + t - 1).toFixed(1) + '" width="' + (w + 40) + '" height="1.4" fill="' + mix(sp.dark, '#000000', 0.45) + '" fill-opacity=".55"/>';
      y += t;
    }
    var fid = id('pf');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice" role="presentation">' +
      '<defs><filter id="' + fid + '" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.09 0.008" numOctaves="3" seed="19" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter></defs>' +
      '<g filter="url(#' + fid + ')">' + out + '</g>' +
      '</svg>';
  }

  /* ---------- flooring: laid planks ---------- */
  function planks(o) {
    var sp = o.species, r = rng(o.seed || 9);
    var w = o.w || 400, h = o.h || 520, rowH = o.rowH || 62, out = '';
    for (var y = -rowH, row = 0; y < h + rowH; y += rowH, row++) {
      var x = -((row * 97) % 190) - 40;
      while (x < w + 60) {
        var pw = 120 + r() * 130;
        var gid = id('pk');
        var tone = 0.2 + r() * 0.6;
        out += '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + mix(sp.mid, sp.light, tone) + '"/>' +
          '<stop offset="38%" stop-color="' + mix(sp.dark, sp.mid, 0.5 + r() * 0.4) + '"/>' +
          '<stop offset="64%" stop-color="' + mix(sp.mid, sp.light, tone * 0.7) + '"/>' +
          '<stop offset="100%" stop-color="' + mix(sp.dark, sp.mid, 0.3) + '"/>' +
          '</linearGradient></defs>' +
          '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (pw - 3).toFixed(1) + '" height="' + (rowH - 3) + '" fill="url(#' + gid + ')" rx="1"/>';
        x += pw;
      }
    }
    var fid = id('kf');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMidYMid slice" role="presentation">' +
      '<defs><filter id="' + fid + '" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.004 0.13" numOctaves="3" seed="31" result="n"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/>' +
      '</filter></defs>' +
      '<rect width="' + w + '" height="' + h + '" fill="' + sp.dark + '"/>' +
      '<g filter="url(#' + fid + ')">' + out + '</g>' +
      '</svg>';
  }

  /* ---------- wallpaper: a brass damask ---------- */
  function damask() {
    var pid = id('dm');
    return '<svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" role="presentation">' +
      '<defs><pattern id="' + pid + '" width="120" height="150" patternUnits="userSpaceOnUse">' +
      '<g fill="none" stroke="#C9A227" stroke-opacity=".55" stroke-width="1.1">' +
      '<path d="M60 8 C 88 34, 88 58, 60 78 C 32 58, 32 34, 60 8 Z"/>' +
      '<path d="M60 78 C 92 96, 100 126, 60 146 C 20 126, 28 96, 60 78 Z"/>' +
      '<path d="M60 34 C 74 46, 74 58, 60 66 C 46 58, 46 46, 60 34 Z" stroke-opacity=".85"/>' +
      '<circle cx="60" cy="112" r="9"/>' +
      '<path d="M0 75 C 16 62, 32 88, 0 75 Z"/><path d="M120 75 C 104 62, 88 88, 120 75 Z"/>' +
      '</g>' +
      '<g fill="#C9A227" fill-opacity=".3"><circle cx="60" cy="50" r="2.4"/><circle cx="60" cy="112" r="2.4"/></g>' +
      '</pattern>' +
      '<linearGradient id="' + pid + '-bg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#241B14"/><stop offset="55%" stop-color="#16110D"/><stop offset="100%" stop-color="#2A1F16"/>' +
      '</linearGradient></defs>' +
      '<rect width="400" height="520" fill="url(#' + pid + '-bg)"/>' +
      '<rect width="400" height="520" fill="url(#' + pid + ')"/>' +
      '</svg>';
  }

  /* ---------- the library ---------- */
  var SPECIES = {
    teak: { dark: '#4E2E12', mid: '#8A5A22', light: '#C79552' },
    walnut: { dark: '#2B1A11', mid: '#5A3722', light: '#97684A' },
    oak: { dark: '#7A5730', mid: '#B98F5C', light: '#E3C795' },
    rosewood: { dark: '#240C09', mid: '#52201A', light: '#7E3A2A' },
    ebony: { dark: '#0F0B09', mid: '#241C17', light: '#43372D' },
    maple: { dark: '#9A7548', mid: '#D4B384', light: '#F2E0C4' },
    zebrano: { dark: '#33200F', mid: '#A8783C', light: '#E6CB99' },
    burlwood: { dark: '#331D0F', mid: '#6B421F', light: '#BE8544' }
  };

  var LIBRARY = [
    { name: 'Burmese Teak', sub: 'Golden · straight grain', sp: 'teak', seed: 11 },
    { name: 'American Walnut', sub: 'Cocoa · cathedral', sp: 'walnut', seed: 23 },
    { name: 'Natural Oak', sub: 'Honey · open pore', sp: 'oak', seed: 37 },
    { name: 'Indian Rosewood', sub: 'Oxblood · dense', sp: 'rosewood', seed: 41 },
    { name: 'Smoked Ebony', sub: 'Midnight · fine', sp: 'ebony', seed: 53, density: 1.5, scale: 22 },
    { name: 'Canadian Maple', sub: 'Ivory · silk', sp: 'maple', seed: 67, density: 1.35, scale: 20 },
    { name: 'Zebrano', sub: 'Striped · statement', sp: 'zebrano', seed: 71, density: 0.5, scale: 40 },
    { name: 'Walnut Burl', sub: 'Figured · rare', sp: 'walnut', seed: 83, burl: true }
  ];

  /* ---------- paint the fixed panels ---------- */
  var PANELS = {
    hero: function () { return veneer({ species: SPECIES.walnut, seed: 101, w: 1200, h: 760, fx: 0.004, fy: 0.019, scale: 40, density: 1.25 }); },
    legacy: function () { return veneer({ species: SPECIES.teak, seed: 202, scale: 36 }); },
    visit: function () { return veneer({ species: SPECIES.rosewood, seed: 303, scale: 32 }); },
    c1: function () { return plies({ species: SPECIES.oak, seed: 404 }); },
    c2: function () { return burl({ species: SPECIES.burlwood, seed: 505 }); },
    c3: function () { return veneer({ species: SPECIES.ebony, seed: 606, scale: 24, density: 1.6 }); },
    c4: function () { return damask(); },
    c5: function () { return planks({ species: SPECIES.teak, seed: 707, w: 1280, h: 440, rowH: 54 }); }
  };

  function paint() {
    document.querySelectorAll('[data-veneer]').forEach(function (el) {
      var key = el.getAttribute('data-veneer');
      var fn = PANELS[key];
      if (!fn) return;
      var host = el.classList.contains('card') ? el.querySelector('.card__art') : el;
      if (host) host.innerHTML = fn();
    });

    var grid = document.getElementById('swatches');
    if (!grid) return;
    grid.innerHTML = LIBRARY.map(function (v) {
      var sp = SPECIES[v.sp];
      var art = v.burl
        ? burl({ species: sp, seed: v.seed, w: 300, h: 400 })
        : veneer({
          species: sp, seed: v.seed, w: 300, h: 400,
          fx: v.fx, scale: v.scale, density: v.density
        });
      return '<figure class="sw reveal">' +
        '<div class="sw__chip" style="background:' + sp.mid + '">' + art + '</div>' +
        '<figcaption class="sw__meta"><span class="sw__name">' + v.name + '</span>' +
        '<span class="sw__sub">' + v.sub + '</span></figcaption>' +
        '</figure>';
    }).join('');
  }

  /* ---------- scroll reveal ---------- */
  function reveals() {
    var els = document.querySelectorAll('.reveal, .steps li');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var sibs = Array.prototype.slice.call(en.target.parentNode.children);
        en.target.style.transitionDelay = Math.min(sibs.indexOf(en.target), 6) * 90 + 'ms';
        en.target.classList.add('in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- nav ---------- */
  function nav() {
    var bar = document.getElementById('nav');
    var burger = document.getElementById('burger');
    var menu = document.getElementById('menu');

    var onScroll = function () { bar.classList.toggle('is-stuck', window.scrollY > 40); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName !== 'A') return;
      menu.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  }

  /* ---------- go ---------- */
  function init() {
    var y = document.getElementById('yr');
    if (y) y.textContent = new Date().getFullYear();
    paint();
    reveals();
    nav();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
