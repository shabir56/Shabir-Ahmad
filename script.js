/* Shabir Ahmad: portfolio behaviour. Plain JavaScript, no dependencies.
   Everything here is progressive enhancement: the page is fully readable without it. */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- Theme toggle (light by default, choice is remembered) ---------- */
  var themeBtn = document.getElementById('theme-toggle');
  var metaTheme = document.querySelector('meta[name="theme-color"]');
  var THEME_COLOR = { dark: '#10163a', light: '#10163a' };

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

  applyTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
      window.dispatchEvent(new Event('themechange'));
    });
  }

  /* ---------- Motion switch: stops every animation on the page, choice is remembered ---------- */
  var motionBtn = document.getElementById('motion-toggle');
  function moving() { return root.getAttribute('data-motion') !== 'off'; }
  function applyMotion(on, save) {
    root.setAttribute('data-motion', on ? 'on' : 'off');
    if (motionBtn) { motionBtn.setAttribute('aria-checked', String(on)); }
    if (save) {
      try { localStorage.setItem('motion', on ? 'on' : 'off'); } catch (e) { /* storage unavailable */ }
      window.dispatchEvent(new Event('motionchange'));
    }
  }
  applyMotion(moving(), false);
  if (motionBtn) { motionBtn.addEventListener('click', function () { applyMotion(!moving(), true); }); }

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

  /* ---------- The menu is a timeline: the playhead shows how far down the page you are ---------- */
  var playhead = document.getElementById('playhead');
  var heads = [].slice.call(document.querySelectorAll('main h2')), due = false;

  function mark() {
    due = false;
    var h = window.innerHeight, line = window.scrollY + h * .5, ids = Object.keys(linkById);
    if (playhead && nav && window.innerWidth > 920) {
      var x = 0, box = nav.getBoundingClientRect();
      ids.forEach(function (id, i) {
        var s = document.getElementById(id), r = linkById[id].getBoundingClientRect();
        var top = s.getBoundingClientRect().top + window.scrollY, f = (line - top) / s.offsetHeight;
        if (i === 0 && f < 0) { x = 0; }
        if (f >= 0) { x = r.left - box.left + Math.min(1, f) * r.width; }
      });
      if (window.scrollY + h > root.scrollHeight - 4) { x = box.width; }
      playhead.style.transform = 'translateX(' + x.toFixed(1) + 'px)';
    }
    /* headings start as code letters and become cartoon letters as they rise */
    heads.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > h + 200) { return; }
      var p = !moving() ? 1 : Math.max(0, Math.min(1, (h * .97 - r.top) / (h * .5)));
      p = p * p * (3 - 2 * p);
      el.style.setProperty('--mono', (1 - p).toFixed(3)); el.style.setProperty('--casl', p.toFixed(3)); el.style.setProperty('--wght', Math.round(300 + 700 * p));
    });
  }
  function ask() { if (!due) { due = true; window.requestAnimationFrame(mark); } }
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', ask);
  window.addEventListener('motionchange', ask);
  mark();

  /* ---------- Bubbly: bubbles float behind the game and pop when touched ---------- */
  var tank = document.getElementById('bubbles');
  if (tank && tank.getContext && 'IntersectionObserver' in window) {
    var pane = tank.parentNode, words = [].slice.call(pane.querySelectorAll('.work-text, .work-head h3')), pen = tank.getContext('2d'), bubbles = [], bits = [], near = false, loop = null, before = 0;
    var PAINT = [['#ff6b81', '#d92e50'], ['#ffd23c', '#e09a00'], ['#4fd18b', '#159457'], ['#5aa9ff', '#2467d6'], ['#a77bff', '#6a39d9']];

    var blow = function (anywhere) {
      var w = tank.clientWidth, h = tank.clientHeight, r = 16 + Math.random() * Math.min(34, w * .05);
      return { x: Math.random() * w, y: anywhere ? Math.random() * h : h + r, r: r, up: 16 + Math.random() * 26, sway: Math.random() * 6.3, look: PAINT[Math.floor(Math.random() * PAINT.length)] };
    };
    var ball = function (b) {
      var g = pen.createRadialGradient(b.x - b.r * .35, b.y - b.r * .4, b.r * .1, b.x, b.y, b.r);
      g.addColorStop(0, '#ffffff'); g.addColorStop(.28, b.look[0]); g.addColorStop(1, b.look[1]);
      pen.fillStyle = g; pen.beginPath(); pen.arc(b.x, b.y, b.r, 0, 6.29); pen.fill();
      pen.fillStyle = pen.strokeStyle = '#3a0a48'; pen.lineWidth = b.r * .08; pen.lineCap = 'round';
      [-1, 1].forEach(function (d) { pen.beginPath(); pen.arc(b.x + d * b.r * .3, b.y - b.r * .02, b.r * .09, 0, 6.29); pen.fill(); });
      pen.beginPath(); pen.arc(b.x, b.y + b.r * .12, b.r * .24, .3, 2.84); pen.stroke();
    };
    var paint = function (now) {
      loop = null;
      var on = moving(), dt = on ? Math.min(.05, (now - before) / 1000) : 0, k = Math.min(window.devicePixelRatio || 1, 2), w = tank.clientWidth, h = tank.clientHeight;
      before = now;
      if (tank.width !== Math.round(w * k) || tank.height !== Math.round(h * k)) { tank.width = Math.round(w * k); tank.height = Math.round(h * k); }
      while (bubbles.length < Math.max(9, Math.min(20, w / 75))) { bubbles.push(blow(true)); }
      pen.setTransform(k, 0, 0, k, 0, 0); pen.clearRect(0, 0, w, h);
      var o = tank.getBoundingClientRect(), text = words.map(function (el) { var r = document.createRange(); r.selectNodeContents(el); r = r.getBoundingClientRect(); return [r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top]; });
      bubbles = bubbles.map(function (b) { b.y -= b.up * dt; b.x += Math.sin(b.y / 46 + b.sway) * 14 * dt; if (b.y < -b.r) { b = blow(false); }
        /* fade where there is something to read */
        var gap = Math.min.apply(null, text.map(function (t) { return Math.max(t[0] - b.x, b.x - t[2], t[1] - b.y, b.y - t[3]); })) - b.r; pen.globalAlpha = Math.max(.1, Math.min(1, gap / 40)); ball(b); pen.globalAlpha = 1; return b; });
      bits = bits.filter(function (p) {
        p.age += dt * 2.4; if (p.age >= 1) { return false; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 340 * dt; pen.globalAlpha = 1 - p.age; pen.fillStyle = p.c;
        pen.beginPath(); pen.arc(p.x, p.y, p.r * (1 - p.age * .5), 0, 6.29); pen.fill(); pen.globalAlpha = 1; return true;
      });
      if (near && on && !document.hidden) { loop = window.requestAnimationFrame(paint); }
    };
    var start = function () { if (loop === null) { before = window.performance.now(); loop = window.requestAnimationFrame(paint); } };
    var pop = function (e) {
      if (!moving()) { return; }
      var box = tank.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
      bubbles = bubbles.map(function (b) {
        if (Math.hypot(b.x - x, b.y - y) > b.r + 6) { return b; }
        for (var i = 0; i < 12; i++) { var a = i / 12 * 6.28; bits.push({ x: b.x + Math.cos(a) * b.r * .6, y: b.y + Math.sin(a) * b.r * .6, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170 - 60, r: b.r * .2, c: b.look[i % 2], age: 0 }); }
        return blow(false);
      });
    };
    pane.addEventListener('pointermove', pop, { passive: true });
    pane.addEventListener('pointerdown', pop, { passive: true });
    window.addEventListener('motionchange', start);
    window.addEventListener('resize', start);
    document.addEventListener('visibilitychange', start);
    new IntersectionObserver(function (en) { near = en[0].isIntersecting; if (near) { start(); } }).observe(tank);
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) { year.textContent = String(new Date().getFullYear()); }
})();
