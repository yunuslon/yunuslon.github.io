// Portfolio app — Theme toggle, language toggle, nav sync, scroll reveal, stat counter, Lucide icons
(function () {
  const storageKey = 'yunus-theme';
  const langStorageKey = 'yunus-lang';
  const root = document.documentElement;
  const toggleButton = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
  const langToggleButton = document.getElementById('lang-toggle');
  const langLabel = document.getElementById('lang-label');
  let currentLang = localStorage.getItem(langStorageKey) || 'id';
  const i18nDict = window.I18N?.en || {};
  const statValues = document.querySelectorAll('[data-count]');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('[data-nav-target]');
  const header = document.querySelector('.site-header');
  const revealItems = document.querySelectorAll('.reveal');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const applyTheme = (theme) => {
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    if (toggleButton) {
      const isDark = theme === 'dark';
      toggleButton.setAttribute('aria-pressed', String(isDark));
      // Use language-aware labels for theme
      if (currentLang === 'en') {
        themeLabel.textContent = isDark ? 'Light mode' : 'Dark mode';
      } else {
        themeLabel.textContent = isDark ? 'Mode terang' : 'Mode gelap';
      }
    }
  };

  // Language toggle logic — cache original ID text and swap to EN when needed
  const cachedTexts = new Map(); // Store original ID text for each element

  const applyLang = (lang) => {
    currentLang = lang;
    root.setAttribute('lang', lang === 'en' ? 'en' : 'id');
    
    if (langToggleButton) {
      langToggleButton.setAttribute('aria-pressed', String(lang === 'en'));
      langLabel.textContent = lang === 'en' ? 'ID' : 'EN'; // Show target language
    }

    // Update theme label for current language
    const currentTheme = root.classList.contains('dark') ? 'dark' : 'light';
    applyTheme(currentTheme);

    // Swap text content for all elements with data-i18n attribute
    const i18nElements = document.querySelectorAll('[data-i18n]');
    i18nElements.forEach((el) => {
      const key = el.getAttribute('data-i18n');
      
      // Cache original text first time
      if (!cachedTexts.has(key)) {
        cachedTexts.set(key, el.textContent);
      }
      
      // Swap text: EN from dict, ID from cache
      if (lang === 'en' && i18nDict[key]) {
        el.textContent = i18nDict[key];
      } else {
        el.textContent = cachedTexts.get(key) || el.textContent;
      }
    });

    // Persist language preference
    window.localStorage.setItem(langStorageKey, lang);
  };

  applyTheme(root.classList.contains('dark') ? 'dark' : 'light');

  if (toggleButton) {
    toggleButton.addEventListener('click', function () {
      const nextTheme = root.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(nextTheme);
      window.localStorage.setItem(storageKey, nextTheme);
    });
  }

  // Language toggle event listener
  if (langToggleButton) {
    langToggleButton.addEventListener('click', function () {
      const nextLang = currentLang === 'en' ? 'id' : 'en';
      applyLang(nextLang);
    });
  }

  // Apply saved language preference on load
  applyLang(currentLang);

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('data-nav-target') === id);
    });
  };

  if (sections.length) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveLink(entry.target.id);
        }
      });
    }, { threshold: 0.45, rootMargin: '-20% 0px -35% 0px' });

    sections.forEach((section) => sectionObserver.observe(section));
  }

  const syncHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 14);
  };

  syncHeaderState();
  window.addEventListener('scroll', syncHeaderState, { passive: true });

  if (!reducedMotion && statValues.length) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        const target = Number(el.getAttribute('data-count'));
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 900;
        const start = performance.now();

        const animate = (time) => {
          const progress = Math.min((time - start) / duration, 1);
          const value = Math.round(target * progress);
          el.textContent = value + suffix;
          if (progress < 1) {
            requestAnimationFrame(animate);
          } else {
            el.textContent = target + suffix;
          }
        };

        requestAnimationFrame(animate);
        observer.unobserve(el);
      });
    }, { threshold: 0.8 });

    statValues.forEach((item) => statsObserver.observe(item));
  } else {
    statValues.forEach((el) => {
      el.textContent = (el.getAttribute('data-count') || '0') + (el.getAttribute('data-suffix') || '');
    });
  }

  if (!reducedMotion && revealItems.length) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -12% 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }
}());
