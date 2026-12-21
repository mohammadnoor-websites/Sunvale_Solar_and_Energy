/* Sunvale Solar and Energy: project gallery filter */
(function () {
  'use strict';

  var filters = document.querySelectorAll('[data-filter]');
  var cards = document.querySelectorAll('[data-project]');
  var count = document.querySelector('[data-project-count]');
  if (!filters.length) return;

  var SELECTED = ['bg-navy-900', 'text-white', 'shadow-md'];
  var UNSELECTED = ['border', 'border-navy-200', 'bg-white', 'text-navy-600', 'hover:border-navy-400', 'hover:text-navy-900'];

  function matches(card, key) {
    var battery = card.getAttribute('data-battery') === 'true';
    return key === 'all' ? true : key === 'battery' ? battery : !battery;
  }

  function apply(key) {
    filters.forEach(function (button) {
      var selected = button.getAttribute('data-filter') === key;
      SELECTED.forEach(function (c) { button.classList.toggle(c, selected); });
      UNSELECTED.forEach(function (c) { button.classList.toggle(c, !selected); });
      button.setAttribute('aria-pressed', String(selected));
    });

    var shown = 0;
    cards.forEach(function (card) {
      var wrapper = card.closest('.reveal');
      var show = matches(card, key);
      if (show) {
        // Cards entering the grid fade in again and stagger by their position in the visible list.
        if (wrapper.hasAttribute('hidden')) {
          wrapper.removeAttribute('hidden');
          wrapper.classList.remove('reveal-visible');
          window.Sunvale.observeReveal(wrapper);
        }
        wrapper.style.transitionDelay = (shown % 3) * 80 + 'ms';
        shown++;
      } else {
        wrapper.setAttribute('hidden', '');
      }
    });
    count.textContent = shown;
  }

  filters.forEach(function (button) {
    button.addEventListener('click', function () { apply(button.getAttribute('data-filter')); });
  });
})();
