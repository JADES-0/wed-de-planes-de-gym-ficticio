/* ============================================================
   APEX FITNESS — main.js
   Handles: nav scroll, hamburger, scroll reveal,
            FAQ accordion, pricing toggle, counters
   Sin inline scripts ni estilos en el HTML.
   ============================================================ */

(function () {
  'use strict';

  /* ────────────────────────────────────────
     NAV — scroll state
  ──────────────────────────────────────── */
  function initNav() {
    const nav = document.getElementById('nav');
    if (!nav) return;

    function onScroll() {
      nav.classList.toggle('scrolled', window.scrollY > 30);
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ────────────────────────────────────────
     HAMBURGER / MOBILE MENU
  ──────────────────────────────────────── */
  function initMobileMenu() {
    const btn   = document.getElementById('hamburger');
    const menu  = document.getElementById('mobileMenu');
    if (!btn || !menu) return;

    let open = false;

    function toggle() {
      open = !open;
      btn.classList.toggle('open', open);
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    }

    function close() {
      if (!open) return;
      open = false;
      btn.classList.remove('open');
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    btn.addEventListener('click', toggle);

    // Close when a menu link is clicked
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', close));

    // Close on Escape
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* ────────────────────────────────────────
     SCROLL REVEAL — IntersectionObserver
  ──────────────────────────────────────── */
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            // Don't unobserve so items stay visible
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    items.forEach(el => observer.observe(el));
  }

  /* ────────────────────────────────────────
     FAQ ACCORDION
  ──────────────────────────────────────── */
  function initFAQ() {
    const items = document.querySelectorAll('[data-faq]');
    if (!items.length) return;

    items.forEach(item => {
      const btn    = item.querySelector('.faq-item__question');
      const answer = item.querySelector('.faq-item__answer');
      if (!btn || !answer) return;

      btn.addEventListener('click', () => {
        const isOpen = item.classList.contains('open');

        // Close all others
        items.forEach(other => {
          if (other !== item) {
            other.classList.remove('open');
            const otherBtn = other.querySelector('.faq-item__question');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          }
        });

        // Toggle current
        item.classList.toggle('open', !isOpen);
        btn.setAttribute('aria-expanded', String(!isOpen));
      });
    });
  }

  /* ────────────────────────────────────────
     PRICING TOGGLE — monthly / annual
  ──────────────────────────────────────── */
  function initPricingToggle() {
    const btnMonthly = document.getElementById('toggleMonthly');
    const btnAnnual  = document.getElementById('toggleAnnual');
    const proPrice   = document.getElementById('proPrice');
    const proPeriod  = document.getElementById('proPeriod');
    if (!btnMonthly || !btnAnnual || !proPrice || !proPeriod) return;

    const prices = {
      monthly: { amount: '$9',  period: '/ mes' },
      annual:  { amount: '$5',  period: '/ mes · facturado anual' },
    };

    function setActive(mode) {
      const isMonthly = mode === 'monthly';

      btnMonthly.classList.toggle('toggle-btn--active', isMonthly);
      btnAnnual.classList.toggle('toggle-btn--active', !isMonthly);

      // Animate price change
      proPrice.style.opacity  = '0';
      proPrice.style.transform = 'translateY(-6px)';
      proPeriod.style.opacity = '0';

      setTimeout(() => {
        proPrice.textContent   = prices[mode].amount;
        proPeriod.textContent  = prices[mode].period;
        proPrice.style.opacity  = '1';
        proPrice.style.transform = 'translateY(0)';
        proPeriod.style.opacity = '1';
      }, 200);
    }

    // Apply price element transition from CSS
    proPrice.style.transition  = 'opacity 200ms, transform 200ms';
    proPeriod.style.transition = 'opacity 200ms';

    btnMonthly.addEventListener('click', () => setActive('monthly'));
    btnAnnual.addEventListener('click',  () => setActive('annual'));
  }

  /* ────────────────────────────────────────
     ANIMATED COUNTERS
  ──────────────────────────────────────── */
  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          const el     = entry.target;
          const target = parseFloat(el.dataset.count);
          const suffix = el.dataset.suffix || '';
          const isFloat = target % 1 !== 0;
          const duration = 1400; // ms
          const steps    = 60;
          const stepTime = duration / steps;
          let current    = 0;
          let frame      = 0;

          // Easing function: ease-out cubic
          function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

          const timer = setInterval(() => {
            frame++;
            const progress = easeOut(frame / steps);
            current = target * progress;

            if (isFloat) {
              el.textContent = current.toFixed(1) + suffix;
            } else {
              el.textContent = Math.floor(current) + suffix;
            }

            if (frame >= steps) {
              clearInterval(timer);
              // Ensure final value is exact
              if (isFloat) {
                el.textContent = target.toFixed(1) + suffix;
              } else {
                el.textContent = target + suffix;
              }
            }
          }, stepTime);

          observer.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach(el => observer.observe(el));
  }

  /* ────────────────────────────────────────
     SMOOTH ANCHOR SCROLL
     (nav links → section offset for fixed header)
  ──────────────────────────────────────── */
  function initSmoothScroll() {
    const NAV_HEIGHT = 64;

    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const targetId = link.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* ────────────────────────────────────────
     ACTIVE NAV LINK — highlight on scroll
  ──────────────────────────────────────── */
  function initActiveNavOnScroll() {
    const sections = document.querySelectorAll('section[id], div[id]');
    const navLinks = document.querySelectorAll('.nav__link');
    if (!sections.length || !navLinks.length) return;

    const NAV_HEIGHT = 80;

    function update() {
      let current = '';
      sections.forEach(section => {
        const top = section.getBoundingClientRect().top;
        if (top <= NAV_HEIGHT + 20) current = section.id;
      });

      navLinks.forEach(link => {
        const href = link.getAttribute('href');
        link.classList.toggle('active', href === '#' + current);
      });
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ────────────────────────────────────────
     PHONE RING ANIMATION
     Animate SVG rings when phone enters viewport
  ──────────────────────────────────────── */
  function initRingAnimation() {
    const fills = document.querySelectorAll('.ring-fill');
    if (!fills.length) return;

    // Initially set stroke-dashoffset to show empty rings
    fills.forEach(fill => {
      const circumference = 2 * Math.PI * 28;
      fill.style.strokeDashoffset = circumference;
    });

    const hero = document.querySelector('.hero__mockup');
    if (!hero) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            // Trigger CSS transitions by letting the inline style take effect
            fills.forEach(fill => {
              const pct = parseFloat(fill.style.getPropertyValue('--pct') || '0');
              const circumference = 2 * Math.PI * 28;
              fill.style.strokeDashoffset = circumference * (1 - pct);
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(hero);
  }

  /* ────────────────────────────────────────
     STORE BUTTONS — micro interaction
  ──────────────────────────────────────── */
  function initStoreButtons() {
    document.querySelectorAll('.store-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        // Pulse animation feedback
        btn.style.transform = 'scale(0.96)';
        setTimeout(() => {
          btn.style.transform = '';
        }, 150);
      });
    });
  }

  /* ────────────────────────────────────────
     INIT ALL on DOMContentLoaded
  ──────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    initNav();
    initMobileMenu();
    initScrollReveal();
    initFAQ();
    initPricingToggle();
    initCounters();
    initSmoothScroll();
    initActiveNavOnScroll();
    initRingAnimation();
    initStoreButtons();
  });

})();
