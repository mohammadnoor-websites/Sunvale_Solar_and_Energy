/* Sunvale Solar and Energy: site-wide behaviour (header, reveal-on-scroll, accordions, payment cards) */
(function () {
  'use strict';

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Header: scrolled style + mobile menu ---------- */
  var header = document.querySelector('[data-header]');
  if (header) {
    var scrolledClasses = ['bg-white/95', 'shadow-md', 'shadow-navy-900/5', 'backdrop-blur'];
    var onScroll = function () {
      var scrolled = window.scrollY > 8;
      header.classList.toggle('bg-white', !scrolled);
      scrolledClasses.forEach(function (c) {
        header.classList.toggle(c, scrolled);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var toggle = header.querySelector('[data-menu-toggle]');
    var mobileNav = header.querySelector('[data-mobile-nav]');
    var iconOpen = header.querySelector('[data-icon-open]');
    var iconClose = header.querySelector('[data-icon-close]');
    if (toggle && mobileNav) {
      toggle.addEventListener('click', function () {
        var opening = mobileNav.hasAttribute('hidden');
        mobileNav.toggleAttribute('hidden', !opening);
        iconOpen.toggleAttribute('hidden', opening);
        iconClose.toggleAttribute('hidden', !opening);
        toggle.setAttribute('aria-expanded', String(opening));
        toggle.setAttribute('aria-label', opening ? 'Close menu' : 'Open menu');
      });
    }
  }

  /* ---------- Reveal on scroll ---------- */
  var observer = null;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
  }
  function observeReveal(el) {
    if (observer) observer.observe(el);
    else el.classList.add('reveal-visible');
  }
  document.querySelectorAll('.reveal').forEach(observeReveal);
  // Shared with other scripts (e.g. the project filter)
  window.Sunvale = window.Sunvale || {};
  window.Sunvale.observeReveal = observeReveal;

  /* ---------- FAQ accordions (one open at a time) ---------- */
  document.querySelectorAll('[data-accordion]').forEach(function (accordion) {
    var items = accordion.querySelectorAll('[data-accordion-item]');

    function setOpen(openIndex) {
      items.forEach(function (item, i) {
        var open = i === openIndex;
        var panel = item.querySelector('[data-accordion-panel]');
        item.querySelector('[data-accordion-button]').setAttribute('aria-expanded', String(open));
        item.querySelector('[data-accordion-icon]').classList.toggle('rotate-180', open);
        panel.classList.toggle('grid-rows-[1fr]', open);
        panel.classList.toggle('opacity-100', open);
        panel.classList.toggle('grid-rows-[0fr]', !open);
        panel.classList.toggle('opacity-0', !open);
      });
    }

    items.forEach(function (item, i) {
      item.querySelector('[data-accordion-button]').addEventListener('click', function () {
        var isOpen = this.getAttribute('aria-expanded') === 'true';
        setOpen(isOpen ? -1 : i);
      });
    });
  });

  /* ---------- "Ways to pay" cards (one open at a time) ---------- */
  var payCards = document.querySelectorAll('[data-pay-card]');
  payCards.forEach(function (card, index) {
    card.querySelector('[data-pay-toggle]').addEventListener('click', function () {
      var wasOpen = this.getAttribute('aria-expanded') === 'true';
      payCards.forEach(function (c, i) {
        var open = i === index && !wasOpen;
        var panel = c.querySelector('[data-pay-panel]');
        c.querySelector('[data-pay-toggle]').setAttribute('aria-expanded', String(open));
        c.querySelector('[data-pay-text]').textContent = open ? 'Show less' : 'More detail';
        c.querySelector('[data-pay-icon]').classList.toggle('rotate-180', open);
        ['shadow-lg', 'shadow-navy-900/10', 'border-amber-300'].forEach(function (cls) {
          c.classList.toggle(cls, open);
        });
        panel.classList.toggle('grid-rows-[1fr]', open);
        panel.classList.toggle('opacity-100', open);
        panel.classList.toggle('grid-rows-[0fr]', !open);
        panel.classList.toggle('opacity-0', !open);
      });
    });
  });
})();
