// Created by Edriane Mina, MIS Staff - Le Monet Hotel

(function () {
  'use strict';

  var html = document.documentElement;
  var stage = document.getElementById('stage');
  var book = document.getElementById('book');
  var pages = Array.prototype.slice.call(book.querySelectorAll('.page'));
  var jump = document.getElementById('jump');
  var count = document.getElementById('count');
  var prevBtn = document.getElementById('prev');
  var nextBtn = document.getElementById('next');
  var hint = document.getElementById('hint');
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll('.modes button'));

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var index = 0;
  var lock = false;      // ignore scroll tracking while a jump-scroll is running
  var hashTimer = null;

  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function save(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }
  function mode() { return html.getAttribute('data-mode') === 'scroll' ? 'scroll' : 'flip'; }

  /* Section dropdown, built from each page's data-title */
  pages.forEach(function (p, i) {
    var o = document.createElement('option');
    o.value = i;
    o.textContent = p.getAttribute('data-title');
    jump.appendChild(o);
  });

  /* Flip mode: mark the current page, the one beneath it, and the one just turned */
  function renderFlip() {
    pages.forEach(function (p, i) {
      p.classList.toggle('p-cur', i === index);
      p.classList.toggle('p-next', i === index + 1);
      p.classList.toggle('p-prev', i === index - 1);
    });
    // Warm the cache for the page after next so turning stays smooth
    var ahead = pages[index + 2];
    if (ahead) { new Image().src = ahead.querySelector('img').src; }
  }

  function updateUI() {
    jump.value = String(index);
    count.textContent = (index + 1) + ' / ' + pages.length;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === pages.length - 1;
    clearTimeout(hashTimer);
    hashTimer = setTimeout(function () {
      try { history.replaceState(null, '', '#' + (index + 1)); } catch (e) {}
    }, 300);
  }

  function hideHint() {
    if (hint.hidden) return;
    hint.classList.add('is-fading');
    setTimeout(function () { hint.hidden = true; }, 500);
    save('lmh-hint', '1');
  }

  function go(i) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    index = i;
    if (mode() === 'flip') {
      renderFlip();
    } else {
      lock = true;
      pages[i].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { lock = false; }, 800);
    }
    updateUI();
    hideHint();
  }

  function setMode(m) {
    html.setAttribute('data-mode', m);
    save('lmh-mode', m);
    modeBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === m));
    });
    if (m === 'flip') {
      window.scrollTo(0, 0);
      renderFlip();
    } else {
      requestAnimationFrame(function () {
        pages[index].scrollIntoView({ block: 'start' });
      });
    }
    updateUI();
  }

  /* Controls */
  prevBtn.addEventListener('click', function () { go(index - 1); });
  nextBtn.addEventListener('click', function () { go(index + 1); });
  jump.addEventListener('change', function () { go(parseInt(jump.value, 10)); });
  modeBtns.forEach(function (b) {
    b.addEventListener('click', function () { setMode(b.getAttribute('data-view')); });
  });

  /* Swipe to turn pages (flip mode). Ignored while the page is pinch-zoomed in. */
  var sx = 0, sy = 0, tracking = false;
  stage.addEventListener('touchstart', function (e) {
    tracking = e.touches.length === 1;
    if (tracking) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
  }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (!tracking || mode() !== 'flip') return;
    tracking = false;
    if (window.visualViewport && window.visualViewport.scale > 1.05) return;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      go(dx < 0 ? index + 1 : index - 1);
    }
  }, { passive: true });

  /* Arrow keys (flip mode) */
  document.addEventListener('keydown', function (e) {
    if (mode() !== 'flip' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.target && e.target.tagName === 'SELECT') return;
    if (e.key === 'ArrowRight') { go(index + 1); }
    else if (e.key === 'ArrowLeft') { go(index - 1); }
  });

  /* Scroll mode: keep the page counter in step with what is on screen */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      if (mode() !== 'scroll' || lock) return;
      entries.forEach(function (en) {
        if (en.isIntersecting) { index = pages.indexOf(en.target); updateUI(); }
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    pages.forEach(function (p) { io.observe(p); });
  }

  /* Deep link: menu page #5 opens on page 5 */
  function fromHash() {
    var n = parseInt(location.hash.replace('#', ''), 10);
    return n >= 1 && n <= pages.length ? n - 1 : null;
  }
  window.addEventListener('hashchange', function () {
    var i = fromHash();
    if (i !== null && i !== index) go(i);
  });

  /* Start up */
  var start = fromHash();
  if (start !== null) index = start;
  setMode(mode());
  if (mode() === 'flip' && !load('lmh-hint')) {
    hint.hidden = false;
    setTimeout(hideHint, 5000);
  }
})();
