/* Shabir Ahmad: portfolio behaviour. Plain JavaScript, no dependencies.
   Everything here is progressive enhancement: the page is fully readable without it. */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- Theme toggle (dark by default, choice is remembered) ---------- */
  var themeBtn = document.getElementById('theme-toggle');
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var THEME_COLOR = { dark: '#0e1430', light: '#eef0f5' };

  function applyTheme(theme, save) {
    root.setAttribute('data-theme', theme);
    if (metaTheme) { metaTheme.setAttribute('content', THEME_COLOR[theme]); }
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (save) {
      try { localStorage.setItem('theme', theme); } catch (e) { /* storage unavailable */ }
    }
  }

  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark', false);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true);
    });
  }

  /* ---------- Header: shadow on scroll + mobile menu ---------- */
  var header = document.querySelector('.site-header');
  var menuBtn = document.getElementById('menu-toggle');
  var nav = document.getElementById('primary-nav');

  function onScroll() {
    if (header) { header.classList.toggle('scrolled', window.scrollY > 8); }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  function setMenu(open) {
    if (!nav || !menuBtn) { return; }
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      setMenu(!nav.classList.contains('open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) { setMenu(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && header && !header.contains(e.target)) { setMenu(false); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 920) { setMenu(false); }
    });
  }

  /* ---------- Highlight the nav link of the section in view ---------- */
  var links = [].slice.call(document.querySelectorAll('.primary-nav a[href^="#"]'));
  var linkById = {};
  links.forEach(function (a) { linkById[a.getAttribute('href').slice(1)] = a; });

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        links.forEach(function (a) {
          a.classList.remove('active');
          a.removeAttribute('aria-current');
        });
        var current = linkById[entry.target.id];
        if (current) {
          current.classList.add('active');
          current.setAttribute('aria-current', 'location');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    Object.keys(linkById).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) { spy.observe(section); }
    });
  }

  /* ---------- Pause the orbit animation while it is off-screen ---------- */
  var solar = document.getElementById('solar');
  if (solar && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      solar.classList.toggle('is-paused', !entries[0].isIntersecting);
    }).observe(solar);
  }

  /* ---------- Bumble: running and coming closer, drawn together on one canvas ---------- */
  var bumble = document.getElementById('bumble-run');
  if (bumble && bumble.getContext) {
    var FRAMES = 19, COLS = 5, FW = 303, FH = 520;
    var LOOP = 633, APPROACH = 6000;               /* milliseconds */
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var ctx = bumble.getContext('2d');
    var sprite = new Image();
    var started = null, request = null, visible = true;

    var draw = function (time) {
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round(bumble.clientWidth * ratio) || FW;
      var h = Math.round(bumble.clientHeight * ratio) || FH;
      if (bumble.width !== w || bumble.height !== h) { bumble.width = w; bumble.height = h; }

      if (started === null) { started = time; }
      var elapsed = time - started;
      var p = still ? 1 : Math.min(elapsed / APPROACH, 1);
      var size = 0.14 + 0.86 * (0.35 * p + 0.65 * p * p);   /* slow at first, like distance */
      var frame = still ? 0 : Math.floor((elapsed % LOOP) / LOOP * FRAMES) % FRAMES;
      var dw = w * size, dh = h * size;
      var x = (w - dw) / 2;
      var y = 0.95 * h - 0.95 * dh - 0.3 * h * (1 - p);

      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = still ? 1 : Math.min(p / 0.05, 1);
      ctx.drawImage(sprite, (frame % COLS) * FW, Math.floor(frame / COLS) * FH, FW, FH, x, y, dw, dh);
    };
    var tick = function (time) {
      draw(time);
      request = visible && !still ? window.requestAnimationFrame(tick) : null;
    };
    var run = function () {
      if (request === null && sprite.complete && sprite.naturalWidth) { request = window.requestAnimationFrame(tick); }
    };

    sprite.onload = run;
    sprite.src = 'assets/bumble-sprite.webp?v=8';
    window.addEventListener('resize', run);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) { run(); }
      }).observe(bumble);
    }
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) { year.textContent = String(new Date().getFullYear()); }
})();
