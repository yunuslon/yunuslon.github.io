// Portfolio app — Theme toggle, nav sync, scroll reveal, stat counter, Lucide icons
(function () {
  const storageKey = 'yunus-theme';
  const root = document.documentElement;
  const toggleButton = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');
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
      themeLabel.textContent = isDark ? 'Mode terang' : 'Mode gelap';
    }
  };

  applyTheme(root.classList.contains('dark') ? 'dark' : 'light');

  if (toggleButton) {
    toggleButton.addEventListener('click', function () {
      const nextTheme = root.classList.contains('dark') ? 'light' : 'dark';
      applyTheme(nextTheme);
      window.localStorage.setItem(storageKey, nextTheme);
    });
  }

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
