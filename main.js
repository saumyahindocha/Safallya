(function () {
  'use strict';

  /* ---------- Year ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Header on scroll ---------- */
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  /* ---------- Results tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    var panel = document.getElementById(tab.getAttribute('aria-controls'));
    if (window.gsap && !reduce) {
      gsap.fromTo(panel.querySelectorAll('.result'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out' });
      countUp(panel.querySelectorAll('.r-pct'));
    }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* ---------- Hero photo carousel ---------- */
  (function () {
    var root = document.getElementById('carousel');
    if (!root) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll('.slide'));
    var dotsBox = document.getElementById('cDots');
    var playBtn = document.getElementById('cPlay');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var i = 0, timer = null, userPaused = still, DELAY = 4500;
    var dots = slides.map(function () { var d = document.createElement('span'); d.className = 'c-dot'; dotsBox.appendChild(d); return d; });
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) {
        s.classList.toggle('is-active', k === i);
        if (k === i) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
        dots[k].classList.toggle('on', k === i);
      });
    }
    function stop() { clearInterval(timer); timer = null; }
    function start() { stop(); if (!userPaused) timer = setInterval(function () { show(i + 1); }, DELAY); }
    function setPaused(p) {
      userPaused = p;
      root.classList.toggle('paused', p);
      playBtn.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow');
      if (p) stop(); else start();
    }
    document.getElementById('cPrev').addEventListener('click', function () { show(i - 1); start(); });
    document.getElementById('cNext').addEventListener('click', function () { show(i + 1); start(); });
    playBtn.addEventListener('click', function () { setPaused(!userPaused); });
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', start);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    // swipe
    var x0 = null;
    root.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { show(i + (dx < 0 ? 1 : -1)); start(); }
    }, { passive: true });
    show(0);
    setPaused(still);
  })();

  /* ---------- Motion ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!window.gsap || !window.ScrollTrigger || reduce) return; // content is fully visible without JS motion

  gsap.registerPlugin(ScrollTrigger);

  // Split short headings into words for a rising reveal
  document.querySelectorAll('[data-anim="words"]').forEach(function (el) {
    var nodes = Array.prototype.slice.call(el.childNodes);
    el.textContent = '';
    nodes.forEach(function (node) {
      var isEl = node.nodeType === 1;
      var text = isEl ? node.textContent : node.textContent;
      text.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(' ')); return; }
        var w = document.createElement('span');
        w.className = 'word';
        if (isEl) { var inner = node.cloneNode(false); inner.textContent = part; w.appendChild(inner); }
        else w.textContent = part;
        el.appendChild(w);
      });
    });
    el.setAttribute('aria-label', el.textContent);
    gsap.from(el.querySelectorAll('.word'), {
      yPercent: 60, opacity: 0, rotateX: -30, duration: 0.8, stagger: 0.06, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 88%' }
    });
  });

  // Hero entrance (on load, not scroll)
  var heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  heroTl.from('.hero [data-anim="fade"]', { y: 24, opacity: 0, duration: 0.9, stagger: 0.12 }, 0.3)
        .from('.carousel', { clipPath: 'inset(10% 10% 10% 10% round 22px)', y: 30, opacity: 0, duration: 1.4 }, 0.2);

  // Hero photo drifts slower than the page
  gsap.to('.hero-watermark', { yPercent: 25, rotate: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // Generic fades (outside hero)
  gsap.utils.toArray('[data-anim="fade"]').forEach(function (el) {
    if (el.closest('.hero')) return;
    gsap.from(el, { y: 24, opacity: 0, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  // Staggered groups
  gsap.utils.toArray('[data-anim="stagger"]').forEach(function (el) {
    gsap.from(el.children, { y: 36, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });

  // Image reveals
  gsap.utils.toArray('[data-anim="reveal"]').forEach(function (el) {
    if (el.closest('.hero')) return;
    gsap.from(el, { clipPath: 'inset(0 0 100% 0 round 22px)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 80%' } });
    var img = el.querySelector('img');
    if (img) gsap.from(img, { scale: 1.2, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 80%' } });
  });

  // Owner portrait parallax + frame slide
  gsap.to('[data-parallax]', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.owner', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.owner-frame', { x: -28, y: -28, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.owner', start: 'top 70%' } });
  gsap.from('.owner-badge', { scale: 0.6, opacity: 0, duration: 0.9, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.owner', start: 'top 60%' } });

  // Big मराठी word drifts sideways
  gsap.fromTo('[data-drift]', { xPercent: -8 }, { xPercent: 10, ease: 'none', scrollTrigger: { trigger: '.marathi', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Count-up numbers
  function countUp(els) {
    Array.prototype.forEach.call(els, function (el) {
      var raw = el.dataset.final || el.textContent.trim();
      el.dataset.final = raw;
      var target = parseFloat(raw);
      if (isNaN(target)) return;
      var decimals = (raw.split('.')[1] || '').replace(/\D/g, '').length;
      var suffix = raw.replace(/[\d.]/g, '');
      var o = { v: Math.max(0, target - (target > 50 ? 12 : target)) };
      gsap.to(o, { v: target, duration: 1.4, ease: 'power3.out', onUpdate: function () { el.textContent = o.v.toFixed(decimals) + suffix; } });
    });
  }
  ScrollTrigger.create({ trigger: '.stats', start: 'top 80%', once: true, onEnter: function () { countUp(document.querySelectorAll('.stat-num')); } });
  ScrollTrigger.create({ trigger: '#results .result-grid', start: 'top 80%', once: true, onEnter: function () {
    var panel = document.querySelector('#results .panel:not([hidden])');
    countUp(panel.querySelectorAll('.r-pct'));
    gsap.from(panel.querySelectorAll('.result'), { y: 40, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out' });
  } });

  // Gold reading-progress bar
  gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
