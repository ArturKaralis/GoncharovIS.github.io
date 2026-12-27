(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var STORAGE_KEY = 'site-lang';

  function readSavedLang() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (error) {
      // Хранилище недоступно: язык просто не запомнится.
    }
  }

  function applyLang(lang) {
    if (lang !== 'ru' && lang !== 'en') {
      lang = 'ru';
    }

    document.documentElement.lang = lang;

    document.querySelectorAll('[data-ru]').forEach(function (el) {
      var text = el.getAttribute('data-' + lang);
      if (text) {
        el.textContent = text;
      }
    });

    document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-lang-btn') === lang));
    });

    saveLang(lang);
  }

  document.querySelectorAll('[data-lang-btn]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyLang(btn.getAttribute('data-lang-btn'));
    });
  });

  // Мобильное меню
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Появление блоков при прокрутке
  var revealEls = document.querySelectorAll('.reveal');

  if (revealEls.length && 'IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  // Активный раздел в шапке
  var navLinks = document.querySelectorAll('.site-nav a[href^="#"]');
  var activeSection = null;

  if (navLinks.length && 'IntersectionObserver' in window) {
    var navSections = [];

    navLinks.forEach(function (link) {
      var section = document.querySelector(link.getAttribute('href'));
      if (section) {
        navSections.push(section);
      }
    });

    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          activeSection = entry.target.id;
        } else if (entry.target.id === activeSection) {
          activeSection = null;
        }
      });

      navLinks.forEach(function (link) {
        var isActive = link.getAttribute('href') === '#' + activeSection;
        if (isActive) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    navSections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  // Полоса прогресса и тень шапки при прокрутке
  var header = document.querySelector('.site-header');
  var progressBar = document.querySelector('.scroll-progress span');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (header && progressBar && !reduceMotion) {
    var ticking = false;

    var updateScroll = function () {
      var y = window.scrollY || 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;

      header.classList.toggle('is-scrolled', y > 8);

      if (max > 0) {
        progressBar.style.transform = 'scaleX(' + Math.min(y / max, 1).toFixed(4) + ')';
      }
      ticking = false;
    };

    var onScroll = function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScroll);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateScroll();
  }

  // Переключение темы
  var themeToggle = document.querySelector('.theme-toggle');
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(document.documentElement.dataset.theme === 'dark'));
    themeToggle.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      themeToggle.setAttribute('aria-pressed', String(next === 'dark'));
      try {
        localStorage.setItem('site-theme', next);
      } catch (error) {
        // Хранилище недоступно: тема не запомнится.
      }
    });
  }

  // Год в подвале
  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  var saved = readSavedLang();
  var initial = saved || (document.documentElement.lang === 'en' ? 'en' : 'ru');
  applyLang(initial);
})();
