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

  /* ---------- Floating bottom dock (mobile) ---------- */
  function setupDock() {
    var dock = document.querySelector('.zf-dock');
    if (!dock) return;

    var path = location.pathname.replace(/\/+$/, '') || '/';
    var root = (dock.querySelector('[data-zf-dock="home"]').getAttribute('href') || '/').replace(/\/+$/, '') || '/';
    var map = {
      home: path === root,
      sale: /\/collections\/sale$/.test(path),
      search: /\/search$/.test(path),
      catalog: /\/collections(\/all)?$/.test(path),
      cart: /\/cart$/.test(path)
    };
    Object.keys(map).forEach(function (k) {
      var el = dock.querySelector('[data-zf-dock="' + k + '"]');
      if (el && map[k]) el.classList.add('is-active');
    });

    dock.addEventListener('click', function (e) {
      var item = e.target.closest ? e.target.closest('[data-zf-dock]') : null;
      if (!item) return;
      var kind = item.getAttribute('data-zf-dock');
      if (kind === 'search') {
        var modal = document.getElementById('search-modal');
        if (modal && typeof modal.showDialog === 'function') { e.preventDefault(); modal.showDialog(); }
      } else if (kind === 'catalog') {
        var summary = document.querySelector('#Details-menu-drawer-container > summary');
        if (summary) { e.preventDefault(); summary.click(); }
      } else if (kind === 'cart') {
        var icon = document.querySelector('cart-icon');
        var trigger = icon && icon.closest ? icon.closest('a, button') : null;
        if (trigger) { e.preventDefault(); trigger.click(); }
      }
    });

    var countEl = dock.querySelector('.zf-dock__count');
    function syncCount() {
      var bubble = document.querySelector('cart-icon .cart-bubble__text, cart-icon .cart-bubble__text-count');
      if (!bubble || !countEl) return;
      var n = parseInt((bubble.textContent || '').replace(/\D/g, ''), 10) || 0;
      countEl.textContent = n > 99 ? '99+' : String(n);
      countEl.hidden = n === 0;
    }
    var icon = document.querySelector('cart-icon');
    if (icon && window.MutationObserver) {
      new MutationObserver(syncCount).observe(icon, { childList: true, subtree: true, characterData: true });
    }
    syncCount();
  }

  function init() {
    setupDock();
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
