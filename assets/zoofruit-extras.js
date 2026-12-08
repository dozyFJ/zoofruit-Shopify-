/* Zoofruit extras: sticky add-to-cart on mobile and "Recently viewed". */
(function () {
  'use strict';
  var KEY = 'zf_recent';
  var MAX = 10;

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function write(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }
  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s == null ? '' : String(s);
    return d.innerHTML;
  }

  /* ---------- Recently viewed ---------- */
  function currentProduct() {
    var el = document.getElementById('zf-product');
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) { return null; }
  }

  function saveCurrent(p) {
    if (!p || !p.handle) return;
    var list = read().filter(function (x) { return x.handle !== p.handle; });
    list.unshift(p);
    write(list.slice(0, MAX));
  }

  function renderRecent(p) {
    var main = document.getElementById('MainContent');
    if (!main || document.getElementById('zf-recent')) return;
    var isHome = document.body.classList.contains('template-index') ||
      location.pathname === '/' || /^\/[a-z]{2}(-[A-Za-z]{2})?\/?$/.test(location.pathname);
    if (!p && !isHome) return;
    var items = read().filter(function (x) { return !p || x.handle !== p.handle; }).slice(0, 8);
    if (!items.length) return;

    var section = document.createElement('section');
    section.id = 'zf-recent';
    section.className = 'zf-recent';
    var html = '<h2 class="zf-recent__title">Recently viewed</h2><ul class="zf-recent__grid">';
    items.forEach(function (it) {
      html += '<li class="zf-recent__item"><a href="' + esc(it.url) + '" class="zf-recent__link">' +
        (it.image ? '<img src="' + esc(it.image) + '" alt="" loading="lazy" class="zf-recent__img">' : '') +
        '<span class="zf-recent__name">' + esc(it.title) + '</span>' +
        '<span class="zf-recent__price">' + esc(it.price) + '</span></a></li>';
    });
    html += '</ul>';
    section.innerHTML = html;
    main.appendChild(section);
  }

  /* ---------- Sticky add to cart (mobile) ---------- */
  function setupSticky(p) {
    if (!p) return;
    var bar = document.createElement('div');
    bar.className = 'zf-sticky-atc';
    bar.innerHTML = '<span class="zf-sticky-atc__title">' + esc(p.title) + '</span>' +
      '<button type="button" class="zf-sticky-atc__btn">Add to cart</button>';
    document.body.appendChild(bar);

    function realButton() {
      return document.querySelector('product-form-component .add-to-cart-button, .add-to-cart-button');
    }
    bar.querySelector('button').addEventListener('click', function () {
      var btn = realButton();
      if (btn) btn.click();
    });

    var ticking = false;
    function update() {
      ticking = false;
      var btn = realButton();
      var show = false;
      if (btn && window.innerWidth < 750) {
        var r = btn.getBoundingClientRect();
        show = r.bottom < 0;
      }
      bar.classList.toggle('is-visible', show);
    }
    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  function init() {
    var p = currentProduct();
    if (p) saveCurrent(p);
    renderRecent(p);
    setupSticky(p);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
