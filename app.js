/* ═══════════════════════════════════════════
   FLOWLY — APP.JS
   Nav · Theme · Reveal · Counters · Marquee
   Pricing Toggle · FAQ · Contact Form · Onboarding
═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initThemeToggle();
  initMobileMenu();
  initRevealAnimations();
  initCounters();
  initPricingToggle();
  initFAQ();
  initContactForm();
  initOnboarding();
  initSmoothAnchorLinks();
});

/* ─────────────────────────────────────────
   NAV — background on scroll
───────────────────────────────────────── */
function initNav() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  const updateNav = () => {
    if (window.scrollY > 8) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  };

  updateNav();
  window.addEventListener('scroll', updateNav, { passive: true });
}

/* ─────────────────────────────────────────
   THEME TOGGLE — dark/light, persisted
───────────────────────────────────────── */
function initThemeToggle() {
  const toggle = document.getElementById('themeToggle');
  const root = document.documentElement;
  if (!toggle) return;

  const STORAGE_KEY = 'flowly-theme';
  const saved = getStoredTheme(STORAGE_KEY);

  if (saved) {
    root.setAttribute('data-theme', saved);
  } else {
    // Respect system preference if nothing saved yet
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    root.setAttribute('data-theme', prefersLight ? 'light' : 'dark');
  }

  toggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    setStoredTheme(STORAGE_KEY, next);
  });
}

function getStoredTheme(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function setStoredTheme(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    /* storage unavailable — fail silently, theme just won't persist */
  }
}

/* ─────────────────────────────────────────
   MOBILE MENU — burger toggle
───────────────────────────────────────── */
function initMobileMenu() {
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!burger || !mobileMenu) return;

  const closeMenu = () => {
    mobileMenu.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  };

  burger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu whenever a link inside it is clicked
  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });
}

/* ─────────────────────────────────────────
   REVEAL ON SCROLL — IntersectionObserver
───────────────────────────────────────── */
function initRevealAnimations() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* ─────────────────────────────────────────
   ANIMATED COUNTERS — [data-count]
───────────────────────────────────────── */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const duration = 1600;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(eased * target);
      el.textContent = value.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = target.toLocaleString();
      }
    };

    requestAnimationFrame(tick);
  };

  if (!('IntersectionObserver' in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((el) => observer.observe(el));
}

/* ─────────────────────────────────────────
   PRICING TOGGLE — monthly / annual
───────────────────────────────────────── */
function initPricingToggle() {
  const billingToggle = document.getElementById('billingToggle');
  const priceNums = document.querySelectorAll('.price-num');
  if (!billingToggle || !priceNums.length) return;

  const updatePrices = (isAnnual) => {
    priceNums.forEach((el) => {
      const monthly = el.getAttribute('data-monthly');
      const annual = el.getAttribute('data-annual');

      // "Custom" tier has no data-monthly/data-annual — leave it untouched
      if (!monthly || !annual) return;

      const value = isAnnual ? annual : monthly;
      el.textContent = `$${value}`;
    });

    document.querySelectorAll('.price-per').forEach((el) => {
      el.textContent = isAnnual ? '/ mo, billed yearly' : '/ mo';
    });
  };

  billingToggle.addEventListener('change', () => {
    updatePrices(billingToggle.checked);
  });

  // Initialize on load (in case checkbox state persists across refresh)
  updatePrices(billingToggle.checked);
}

/* ─────────────────────────────────────────
   FAQ — accordion
───────────────────────────────────────── */
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (!faqItems.length) return;

  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-q');
    const answer = item.querySelector('.faq-a');
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all other items (single-open accordion behavior)
      faqItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove('open');
          other.querySelector('.faq-q')?.setAttribute('aria-expanded', 'false');
          const otherAnswer = other.querySelector('.faq-a');
          if (otherAnswer) otherAnswer.style.maxHeight = null;
        }
      });

      if (isOpen) {
        item.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
        answer.style.maxHeight = null;
      } else {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });

  // Keep open FAQ's max-height correct if window resizes (text reflow)
  window.addEventListener('resize', () => {
    document.querySelectorAll('.faq-item.open .faq-a').forEach((answer) => {
      answer.style.maxHeight = `${answer.scrollHeight}px`;
    });
  });
}

/* ─────────────────────────────────────────
   CONTACT FORM — validation + fake submit
───────────────────────────────────────── */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const nameInput = document.getElementById('c-name');
  const emailInput = document.getElementById('c-email');
  const msgInput = document.getElementById('c-msg');

  const errName = document.getElementById('err-name');
  const errEmail = document.getElementById('err-email');
  const errMsg = document.getElementById('err-msg');

  const successEl = document.getElementById('contactSuccess');

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setError = (input, errorEl, message) => {
    if (errorEl) errorEl.textContent = message;
    if (input) input.style.borderColor = message ? 'var(--red)' : '';
  };

  const validate = () => {
    let valid = true;

    if (!nameInput.value.trim()) {
      setError(nameInput, errName, 'Please enter your name.');
      valid = false;
    } else {
      setError(nameInput, errName, '');
    }

    if (!emailInput.value.trim()) {
      setError(emailInput, errEmail, 'Please enter your email.');
      valid = false;
    } else if (!EMAIL_RE.test(emailInput.value.trim())) {
      setError(emailInput, errEmail, 'Please enter a valid email address.');
      valid = false;
    } else {
      setError(emailInput, errEmail, '');
    }

    if (!msgInput.value.trim()) {
      setError(msgInput, errMsg, 'Please tell us a little about your use case.');
      valid = false;
    } else {
      setError(msgInput, errMsg, '');
    }

    return valid;
  };

  // Clear individual field errors as the user types
  [nameInput, emailInput, msgInput].forEach((input) => {
    input?.addEventListener('input', () => {
      const errorEl = input.parentElement.querySelector('.field-error');
      setError(input, errorEl, '');
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validate()) {
      successEl?.classList.remove('show');
      return;
    }

    // Simulate a successful submission (no backend in this task)
    successEl?.classList.add('show');
    form.reset();

    [nameInput, emailInput, msgInput].forEach((input) => {
      const errorEl = input.parentElement.querySelector('.field-error');
      setError(input, errorEl, '');
    });

    // Hide success message after a while
    setTimeout(() => successEl?.classList.remove('show'), 6000);
  });
}

/* ─────────────────────────────────────────
   ONBOARDING — multi-step wizard
───────────────────────────────────────── */
function initOnboarding() {
  const shell = document.querySelector('.onb-shell');
  if (!shell) return;

  const steps = Array.from(shell.querySelectorAll('.onb-step'));
  const connectors = Array.from(shell.querySelectorAll('.onb-connector'));
  const panels = {
    1: document.getElementById('onb-panel-1'),
    2: document.getElementById('onb-panel-2'),
    3: document.getElementById('onb-panel-3'),
  };
  const successPanel = document.getElementById('onb-panel-success');

  let currentStep = 1;

  const goToStep = (stepNumber) => {
    currentStep = stepNumber;

    // Panels
    Object.entries(panels).forEach(([num, panel]) => {
      if (!panel) return;
      panel.classList.toggle('active', Number(num) === stepNumber);
    });
    successPanel?.classList.remove('active');

    // Progress indicator
    steps.forEach((stepEl) => {
      const num = Number(stepEl.getAttribute('data-step'));
      stepEl.classList.remove('active', 'done');
      if (num < stepNumber) stepEl.classList.add('done');
      if (num === stepNumber) stepEl.classList.add('active');
    });

    connectors.forEach((connector, index) => {
      // connector[0] sits between step 1 & 2, connector[1] between step 2 & 3
      connector.classList.toggle('done', index + 1 < stepNumber);
    });

    shell.setAttribute('aria-valuenow', stepNumber);

    // Scroll the onboarding section into view nicely on step change
    document.getElementById('onboarding')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const setError = (input, errorEl, message) => {
    if (errorEl) errorEl.textContent = message;
    if (input) input.style.borderColor = message ? 'var(--red)' : '';
  };

  /* ---- Step 1 validation ---- */
  const validateStep1 = () => {
    let valid = true;
    const fname = document.getElementById('onb-fname');
    const email = document.getElementById('onb-email');
    const pass = document.getElementById('onb-pass');

    const errFname = document.getElementById('onb-err-fname');
    const errEmail = document.getElementById('onb-err-email');
    const errPass = document.getElementById('onb-err-pass');

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fname.value.trim()) {
      setError(fname, errFname, 'First name is required.');
      valid = false;
    } else {
      setError(fname, errFname, '');
    }

    if (!email.value.trim()) {
      setError(email, errEmail, 'Work email is required.');
      valid = false;
    } else if (!EMAIL_RE.test(email.value.trim())) {
      setError(email, errEmail, 'Enter a valid email address.');
      valid = false;
    } else {
      setError(email, errEmail, '');
    }

    if (!pass.value || pass.value.length < 8) {
      setError(pass, errPass, 'Password must be at least 8 characters.');
      valid = false;
    } else {
      setError(pass, errPass, '');
    }

    return valid;
  };

  /* ---- Step 2 validation ---- */
  const validateStep2 = () => {
    let valid = true;
    const company = document.getElementById('onb-company');
    const errCompany = document.getElementById('onb-err-company');

    if (!company.value.trim()) {
      setError(company, errCompany, 'Company name is required.');
      valid = false;
    } else {
      setError(company, errCompany, '');
    }

    return valid;
  };

  /* ---- Next / Back buttons ---- */
  shell.querySelectorAll('.onb-next').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Number(btn.getAttribute('data-next'));

      if (currentStep === 1 && !validateStep1()) return;
      if (currentStep === 2 && !validateStep2()) return;

      goToStep(next);
    });
  });

  shell.querySelectorAll('.onb-back').forEach((btn) => {
    btn.addEventListener('click', () => {
      const back = Number(btn.getAttribute('data-back'));
      goToStep(back);
    });
  });

  /* ---- Final submit ---- */
  const submitBtn = document.getElementById('onb-submit');
  submitBtn?.addEventListener('click', () => {
    // Template selection is optional — "Build from scratch" included as a valid choice
    panels[3]?.classList.remove('active');
    successPanel?.classList.add('active');

    steps.forEach((stepEl) => stepEl.classList.add('done'));
    connectors.forEach((connector) => connector.classList.add('done'));

    document.getElementById('onboarding')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // Clear field-level errors as user types (step 1 & 2)
  ['onb-fname', 'onb-email', 'onb-pass', 'onb-company'].forEach((id) => {
    const input = document.getElementById(id);
    input?.addEventListener('input', () => {
      const errorEl = input.parentElement.querySelector('.field-error');
      setError(input, errorEl, '');
    });
  });

  // Initialize at step 1
  goToStep(1);
}

/* ─────────────────────────────────────────
   SMOOTH SCROLL for in-page nav links
───────────────────────────────────────── */
function initSmoothAnchorLinks() {
  const links = document.querySelectorAll('a[href^="#"]');

  links.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}