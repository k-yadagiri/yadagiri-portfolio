(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Theme toggle ---------- */
  var themeBtn = document.getElementById('theme-toggle');
  function syncTheme() {
    var dark = root.getAttribute('data-theme') !== 'light';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0b0b13' : '#f6f5fc');
    if (window.__netRefresh) window.__netRefresh();
  }
  themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
    syncTheme();
  });
  syncTheme();

  /* ---------- Mobile navigation ---------- */
  var nav = document.getElementById('site-nav');
  var navBtn = document.getElementById('nav-toggle');
  function setNav(open) {
    nav.classList.toggle('is-open', open);
    navBtn.setAttribute('aria-expanded', String(open));
    navBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  navBtn.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); navBtn.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !e.target.closest('.site-header')) setNav(false);
  });
  window.matchMedia('(min-width: 981px)').addEventListener('change', function (m) { if (m.matches) setNav(false); });

  /* ---------- Active navigation link ---------- */
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  function setCurrent(id) {
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-current', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) setCurrent(entry.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Project filters ---------- */
  var filters = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var projects = Array.prototype.slice.call(document.querySelectorAll('.project'));
  var status = document.getElementById('filter-status');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      var shown = 0;
      projects.forEach(function (p) {
        var match = f === 'all' || p.getAttribute('data-category') === f;
        p.hidden = !match;
        p.classList.remove('is-showing');
        if (match) {
          shown++;
          p.classList.remove('reveal', 'in'); /* never leave a card stuck invisible after filtering */
          void p.offsetWidth;                 /* restart the entrance animation */
          p.classList.add('is-showing');
        }
      });
      if (status) status.textContent = 'Showing ' + shown + ' project' + (shown === 1 ? '' : 's');
    });
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function settle(el) {
    /* After the entrance finishes, drop the reveal classes so hover transforms work normally. */
    var delay = parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0;
    setTimeout(function () { el.classList.remove('reveal', 'in'); }, 900 + delay * 1000);
  }
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        settle(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Scroll progress + back-to-top ---------- */
  var bar = document.getElementById('progress');
  var topBtn = document.getElementById('to-top');
  var ticking = false;
  function onScroll() {
    var y = window.pageYOffset || root.scrollTop;
    var max = root.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    if (topBtn) {
      if (y > 700) { topBtn.hidden = false; requestAnimationFrame(function () { topBtn.classList.add('is-visible'); }); }
      else { topBtn.classList.remove('is-visible'); if (!topBtn.hidden) setTimeout(function () { if (!topBtn.classList.contains('is-visible')) topBtn.hidden = true; }, 320); }
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (topBtn) {
    topBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Neural-network background ---------- */
  (function () {
    var canvas = document.getElementById('net');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var nodes = [], w = 0, h = 0, dpr = 1, raf = 0, prev = 0;
    var rgb = '167,139,250', rgb2 = '79,216,232';
    var mouse = { x: -9999, y: -9999, on: false };

    function readColor() {
      var light = root.getAttribute('data-theme') === 'light';
      var v = getComputedStyle(root).getPropertyValue('--net').trim();
      rgb = v ? v.replace(/\s+/g, '') : rgb;
      rgb2 = light ? '14,116,144' : '79,216,232';
    }
    function build() {
      var cap = w < 700 ? 44 : 84;
      var count = Math.round(Math.min(cap, Math.max(26, (w * h) / 21000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        var ang = Math.random() * 6.2832;
        var sp = 22 + Math.random() * 38;            /* pixels per second */
        nodes.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
          r: Math.random() * 1.6 + 1, accent: Math.random() < 0.22
        });
      }
    }
    function size(rebuild) {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (rebuild || !nodes.length) build();
    }
    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      var maxD = w < 600 ? 110 : 150, i, j, a, b, dx, dy, d, col;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (dt) {
          a.x += a.vx * dt; a.y += a.vy * dt;
          if (a.x < -12) a.x = w + 12; else if (a.x > w + 12) a.x = -12;
          if (a.y < -12) a.y = h + 12; else if (a.y > h + 12) a.y = -12;
        }
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < maxD) {
            ctx.strokeStyle = 'rgba(' + rgb + ',' + ((1 - d / maxD) * 0.45).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        if (mouse.on) { /* the pointer joins the network */
          dx = a.x - mouse.x; dy = a.y - mouse.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < 170) {
            ctx.strokeStyle = 'rgba(' + rgb2 + ',' + ((1 - d / 170) * 0.55).toFixed(3) + ')';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
          }
        }
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i]; col = a.accent ? rgb2 : rgb;
        ctx.fillStyle = 'rgba(' + col + ',0.14)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r * 3.4, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(' + col + ',0.85)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832); ctx.fill();
      }
    }
    function loop(t) {
      raf = requestAnimationFrame(loop);
      var dt = prev ? Math.min((t - prev) / 1000, 0.05) : 0.016; /* time-based, so speed is the same on 60 Hz and 120 Hz screens */
      prev = t; draw(dt);
    }
    function start() {
      cancelAnimationFrame(raf); prev = 0;
      if (reduceMotion.matches || document.hidden) { draw(0); return; }
      raf = requestAnimationFrame(loop);
    }

    var lastW = 0, resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        var widthChanged = Math.abs(window.innerWidth - lastW) > 40; /* ignore mobile address-bar height changes */
        lastW = window.innerWidth; size(widthChanged); if (reduceMotion.matches) draw(0);
      }, 150);
    });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true;
    }, { passive: true });
    document.addEventListener('pointerleave', function () { mouse.on = false; });
    document.addEventListener('visibilitychange', start);
    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', start);
    window.__netRefresh = function () { readColor(); if (reduceMotion.matches) draw(0); };

    lastW = window.innerWidth;
    readColor(); size(true); start();
  })();
})();
