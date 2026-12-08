/* Zoofruit mobile menu: top-level items become horizontal pills,
   the children of the selected pill are shown as a tile grid. */
(function () {
  'use strict';

  function build(nav) {
    if (nav.querySelector('.zf-pills')) return;
    var list = nav.querySelector('ul.menu-drawer__menu');
    if (!list) return;
    var items = Array.prototype.filter.call(list.children, function (el) {
      return el.tagName === 'LI';
    });
    if (items.length < 2) return;

    var bar = document.createElement('div');
    bar.className = 'zf-pills';
    bar.setAttribute('role', 'tablist');

    var pills = [];
    var firstWithChildren = -1;

    items.forEach(function (li, index) {
      var main = li.querySelector('.menu-drawer__menu-item--mainlist');
      if (!main) return;
      var label = (main.textContent || '').trim();
      var children = li.querySelector('ul.menu-drawer__menu--childlist');
      var pill;

      if (children) {
        if (firstWithChildren === -1) firstWithChildren = index;
        var allItem = document.createElement('li');
        allItem.className = 'menu-drawer__list-item zf-all';
        var allLink = document.createElement('a');
        allLink.className = 'menu-drawer__menu-item menu-drawer__menu-item--child';
        allLink.href = main.getAttribute('href') || '#';
        allLink.textContent = 'View all';
        allItem.appendChild(allLink);
        children.insertBefore(allItem, children.firstChild);

        pill = document.createElement('button');
        pill.type = 'button';
        pill.setAttribute('role', 'tab');
        pill.addEventListener('click', function () { select(index); });
      } else {
        pill = document.createElement('a');
        pill.href = main.getAttribute('href') || '#';
      }
      pill.className = 'zf-pill';
      pill.textContent = label;
      pills[index] = pill;
      bar.appendChild(pill);
    });

    function select(active) {
      items.forEach(function (li, index) {
        li.classList.toggle('zf-active', index === active);
        if (pills[index] && pills[index].tagName === 'BUTTON') {
          pills[index].classList.toggle('is-active', index === active);
          pills[index].setAttribute('aria-selected', index === active ? 'true' : 'false');
        }
      });
      var current = pills[active];
      if (current && current.scrollIntoView) {
        try { current.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
      }
    }

    nav.classList.add('zf-nav');
    nav.insertBefore(bar, list);
    if (firstWithChildren !== -1) select(firstWithChildren);
  }

  function init() {
    document.querySelectorAll('.menu-drawer__navigation').forEach(build);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  document.addEventListener('shopify:section:load', init);
  document.addEventListener('shopify:block:select', init);
})();
