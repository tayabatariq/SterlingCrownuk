document.addEventListener('DOMContentLoaded', () => {
  initSplitHeadings(); // before initScrollReveal, so split headings skip the plain fade
  initTicker();
  initStickyHeader();
  initMobileMenu();
  initHeroCarousel();
  initServicesDropdown();
  initThemeToggle();
  initScrollReveal();
  initCounters();
  initProcess();
  initFaq();
  initContactForm();
  initContactAnimations();
  initFaqAnimations();
  initFooter();
});

/* ---------- Footer: current year + back to top ---------- */
function initFooter() {
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
  document.getElementById('back-to-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });
}

/* ---------- Section headings rise in word by word ---------- */
function initSplitHeadings() {
  const gsap = window.gsap;
  if (!gsap || !window.ScrollTrigger || prefersReducedMotion) return;
  gsap.registerPlugin(window.ScrollTrigger);

  document.querySelectorAll('section h2[id$="-title"]').forEach((h) => {
    const text = h.textContent.trim().replace(/\s+/g, ' ');
    h.setAttribute('aria-label', text);
    h.removeAttribute('data-reveal');
    h.innerHTML = text
      .split(' ')
      .map((w) => `<span class="split-word" aria-hidden="true"><span>${w}</span></span>`)
      .join(' ');

    gsap.from(h.querySelectorAll('.split-word > span'), {
      yPercent: 100,
      duration: 0.6,
      stagger: 0.04,
      ease: 'power3.out',
      scrollTrigger: { trigger: h, start: 'top 85%', once: true },
    });
  });
}

/* ---------- FAQs: questions slide in once ---------- */
function initFaqAnimations() {
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  if (!gsap || !ST || prefersReducedMotion) return;
  const items = gsap.utils.toArray('#faq-list .faq-item');
  if (!items.length) return;

  items.forEach((i) => { i.removeAttribute('data-reveal'); i.classList.add('is-visible'); });
  gsap.set(items, { x: 24, opacity: 0 });
  ST.batch(items, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { x: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power2.out', clearProps: 'transform,opacity' }),
  });
}

/* ---------- FAQs: one-open accordion + category filters ---------- */
function initFaq() {
  const list = document.getElementById('faq-list');
  if (!list) return;
  const items = Array.from(list.querySelectorAll('.faq-item'));
  const gsap = window.gsap;
  const animate = !!gsap && !prefersReducedMotion;

  const setOpen = (item, open) => {
    item.dataset.open = String(open);
    item.querySelector('.faq-q').setAttribute('aria-expanded', String(open));
    item.querySelector('[role="region"]').inert = !open;
    if (open && animate) {
      gsap.fromTo(item.querySelector('.faq-a'), { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: 0.1, ease: 'power3.out' });
    }
  };

  items.forEach((item) => {
    setOpen(item, false);
    item.querySelector('.faq-q').addEventListener('click', () => {
      const willOpen = item.dataset.open !== 'true';
      items.forEach((other) => { if (other !== item && other.dataset.open === 'true') setOpen(other, false); });
      setOpen(item, willOpen);
    });
  });

  // Filters
  const filters = Array.from(document.querySelectorAll('#faq-filters [data-filter]'));
  filters.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter;
      filters.forEach((b) => {
        const on = b === btn;
        b.dataset.active = String(on);
        b.setAttribute('aria-pressed', String(on));
      });

      const show = items.filter((i) => cat === 'all' || i.dataset.cat === cat);
      items.forEach((i) => {
        if (!show.includes(i)) { setOpen(i, false); i.hidden = true; }
      });
      show.forEach((i) => { i.hidden = false; i.classList.add('is-visible'); });
      if (animate) {
        gsap.fromTo(show, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' });
      }
    });
  });
}

/* ---------- Contact form: validation, sending, success state ---------- */
function initContactForm() {
  const form = document.getElementById('consult-form');
  if (!form) return;
  const success = document.getElementById('cf-success');
  const submit = document.getElementById('cf-submit');
  const status = document.getElementById('cf-status');
  const gsap = window.gsap;
  const animate = !!gsap && !prefersReducedMotion;
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  const showError = (input, errEl, on) => {
    if (input) input.setAttribute('aria-invalid', String(on));
    if (errEl) errEl.classList.toggle('hidden', !on);
  };

  const shake = (el) => {
    if (animate && el) gsap.to(el, { keyframes: { x: [0, -8, 8, -6, 6, -3, 3, 0] }, duration: 0.5, ease: 'none' });
  };

  function validate() {
    const problems = [];
    const name = form.elements.name;
    const email = form.elements.email;
    const consent = form.elements.consent;
    const service = form.querySelector('input[name="service"]:checked');
    const serviceGroup = form.querySelector('[data-group="service"]');

    const nameBad = !name.value.trim();
    showError(name, document.getElementById('cf-name-err'), nameBad);
    if (nameBad) problems.push(name);

    const emailBad = !emailOk(email.value.trim());
    showError(email, document.getElementById('cf-email-err'), emailBad);
    if (emailBad) problems.push(email);

    const serviceBad = !service;
    showError(null, document.getElementById('cf-service-err'), serviceBad);
    if (serviceBad) problems.push(serviceGroup);

    const consentBad = !consent.checked;
    showError(consent, document.getElementById('cf-consent-err'), consentBad);
    if (consentBad) problems.push(consent);

    problems.forEach((el) => shake(el.closest('[data-field]') || el));
    return problems;
  }

  // Clear an error as soon as the visitor fixes it.
  form.addEventListener('input', (e) => {
    const field = e.target.closest('[data-field]') || e.target.closest('fieldset');
    if (!field) return;
    const err = field.querySelector('[data-error]');
    if (err) err.classList.add('hidden');
    if (e.target.hasAttribute('aria-invalid')) e.target.setAttribute('aria-invalid', 'false');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    const problems = validate();
    if (problems.length) {
      const first = problems[0].matches('fieldset') ? problems[0].querySelector('input') : problems[0];
      first.focus();
      return;
    }

    submit.disabled = true;
    submit.dataset.loading = 'true';

    try {
      const endpoint = form.dataset.endpoint;
      if (endpoint) {
        // Set data-endpoint on the form (e.g. a Formspree URL) to deliver enquiries.
        const res = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('Request failed');
      } else {
        console.warn('Contact form: no data-endpoint set, so this enquiry was not sent anywhere.');
        await new Promise((r) => setTimeout(r, 900));
      }
      showSuccess();
    } catch (err) {
      status.textContent = 'Sorry, something went wrong. Please try again or call us on 020 7946 0000.';
    } finally {
      submit.disabled = false;
      submit.dataset.loading = 'false';
    }
  });

  function showSuccess() {
    const reveal = () => {
      form.hidden = true;
      success.classList.remove('hidden');
      success.classList.add('flex');
      success.focus();
      if (animate) {
        gsap.timeline()
          .fromTo(success, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' })
          .fromTo('[data-success-ring]', { scale: 0 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1, 0.6)' }, 0.1)
          .to('[data-success-circle]', { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out' }, 0.2)
          .to('[data-success-check]', { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' }, 0.75);
      } else {
        success.querySelectorAll('[data-success-circle],[data-success-check]').forEach((p) => (p.style.strokeDashoffset = 0));
      }
    };
    if (animate) gsap.to(form, { opacity: 0, y: -20, duration: 0.4, ease: 'power2.in', onComplete: reveal });
    else reveal();
  }

  document.getElementById('cf-again')?.addEventListener('click', () => {
    form.reset();
    success.classList.add('hidden');
    success.classList.remove('flex');
    form.hidden = false;
    if (animate) {
      gsap.set(['[data-success-circle]'], { strokeDashoffset: 145 });
      gsap.set(['[data-success-check]'], { strokeDashoffset: 40 });
      gsap.fromTo(form, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
    }
    form.elements.name.focus();
  });
}

/* ---------- Contact section: steps and form fields fade in once ---------- */
function initContactAnimations() {
  const gsap = window.gsap;
  if (!gsap || !window.ScrollTrigger || prefersReducedMotion) return;
  if (!document.getElementById('consultation')) return;

  gsap.from('#consultation [data-contact-step]', {
    x: -16,
    opacity: 0,
    duration: 0.5,
    stagger: 0.06,
    ease: 'power2.out',
    clearProps: 'opacity,transform',
    scrollTrigger: { trigger: '#contact', start: 'top 70%', once: true },
  });

  // Form fields rise in. The submit button is left out on purpose so it is never hidden,
  // and clearProps removes the animation styles afterwards so nothing can stay invisible.
  gsap.from('#consult-form > *:not(#cf-submit):not(#cf-status)', {
    y: 16,
    opacity: 0,
    duration: 0.5,
    stagger: 0.04,
    ease: 'power2.out',
    clearProps: 'opacity,transform',
    scrollTrigger: { trigger: '#contact', start: 'top 85%', once: true },
  });
}

/* ---------- Process: expanding panels + GSAP / ScrollTrigger ---------- */
function initProcess() {
  const wrap = document.getElementById('process-accordion');
  if (!wrap) return;

  const panels = Array.from(wrap.querySelectorAll('.pp'));
  const gsap = window.gsap;
  const useGsap = !!gsap && !prefersReducedMotion;
  const timelines = panels.map((p) => (useGsap ? buildProcessGraphic(p) : null));
  let current = -1;

  function activate(index) {
    if (index === current) return;
    current = index;

    panels.forEach((panel, i) => {
      const on = i === index;
      panel.dataset.active = String(on);
      panel.querySelector('.pp-head').setAttribute('aria-expanded', String(on));
      panel.querySelector('.pp-body').inert = !on;
      const tl = timelines[i];
      // Each graphic plays once, the first time its panel opens, then stays finished.
      if (tl && on && !tl.progress()) tl.delay(0.3).play();
    });

    // Text inside the opened panel fades up, one line after another.
    if (useGsap) {
      gsap.fromTo(
        panels[index].querySelectorAll('[data-anim]'),
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, delay: 0.25, ease: 'power2.out', overwrite: true }
      );
    }
  }

  panels.forEach((panel, i) => {
    const head = panel.querySelector('.pp-head');
    head.addEventListener('click', () => activate(i));
    // Left / right arrows move between steps.
    head.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + panels.length) % panels.length;
      activate(next);
      panels[next].querySelector('.pp-head').focus();
    });
  });

  if (useGsap && window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);

    // Start closed; when the section scrolls into view the panels rise in, then Step 1 opens.
    panels.forEach((p) => (p.dataset.active = 'false'));
    gsap.set(panels, { y: 32, opacity: 0 });
    window.ScrollTrigger.create({
      trigger: wrap,
      start: 'top 80%',
      once: true,
      onEnter: () => {
        gsap.to(panels, {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          onComplete: () => { if (current === -1) activate(0); },
        });
      },
    });
  } else {
    activate(0);
  }
}

/* One-time animation for each step's graphic. It ends on its finished state (no loop). */
function buildProcessGraphic(panel) {
  const gsap = window.gsap;
  const g = panel.querySelector('[data-graphic]');
  if (!g) return null;
  const q = (name) => g.querySelectorAll(`[data-g="${name}"]`);
  const tl = gsap.timeline({ paused: true });

  switch (g.dataset.graphic) {
    case 'chat':
      tl.fromTo(q('bubble'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, stagger: 0.3, ease: 'power2.out' });
      break;
    case 'checklist':
      tl.fromTo(q('card'), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.06, ease: 'power2.out' })
        .fromTo(q('tick'), { scale: 0 }, { scale: 1, duration: 0.3, stagger: 0.12, ease: 'back.out(2)' });
      break;
    case 'document': {
      const pct = g.querySelector('[data-g="pct"]');
      const counter = { v: 0 };
      tl.fromTo(q('line'), { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, duration: 0.35, stagger: 0.12, ease: 'power2.out' })
        .fromTo(q('bar'), { width: '0%' }, { width: '100%', duration: 1.2, ease: 'power1.inOut' }, 0.1)
        .fromTo(counter, { v: 0 }, { v: 100, duration: 1.2, ease: 'power1.inOut', onUpdate: () => { pct.textContent = Math.round(counter.v) + '%'; } }, 0.1);
      break;
    }
    case 'submit': {
      const label = g.querySelector('[data-g="ring-pct"]');
      const counter = { v: 0 };
      tl.fromTo(q('ring'), { strokeDashoffset: 339.3 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' })
        .fromTo(counter, { v: 0 }, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: () => { label.textContent = Math.round(counter.v) + '%'; } }, 0)
        .fromTo(q('plane'), { x: -30, y: 20, opacity: 0 }, { x: 0, y: 0, opacity: 1, duration: 0.8, ease: 'power2.out' }, 0);
      break;
    }
    case 'decision':
      tl.fromTo(q('badge'), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.6)' })
        .fromTo(q('check'), { strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: 0.4, ease: 'power2.out' }, '-=0.1')
        .fromTo(q('ripple'), { scale: 1, opacity: 0.6 }, { scale: 1.6, opacity: 0, duration: 1, stagger: 0.3, ease: 'power2.out' }, '<')
        .fromTo(q('spark'), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, stagger: 0.06, ease: 'power2.out' }, '<');
      break;
  }
  return tl;
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Scroll reveal: elements with data-reveal animate in once ---------- */
function initScrollReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  if (!('IntersectionObserver' in window) || prefersReducedMotion) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
  );

  items.forEach((el) => observer.observe(el));
}

/* ---------- Number counters: data-count="41700" data-prefix="£" data-suffix=" months" ---------- */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const format = (el, value) => {
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    el.textContent = prefix + Math.round(value).toLocaleString('en-GB') + suffix;
  };

  // No animation possible or wanted: leave the final numbers as written in the HTML.
  if (!('IntersectionObserver' in window) || prefersReducedMotion) return;

  const animate = (el) => {
    const target = Number(el.dataset.count);
    const duration = 1800;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4); // ease-out
      format(el, target * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  counters.forEach((el) => {
    format(el, 0);
    observer.observe(el);
  });
}

/* ---------- Light / dark theme ---------- */
function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');

  const sync = () => {
    const dark = root.classList.contains('dark');
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.setAttribute('aria-pressed', String(dark));
  };

  btn.addEventListener('click', () => {
    const dark = root.classList.toggle('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    sync();
  });

  // Follow the device setting until the visitor picks a theme themselves.
  system.addEventListener('change', (e) => {
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) { root.classList.toggle('dark', e.matches); sync(); }
  });

  sync();
}

/* ---------- Services dropdown (desktop) + Services accordion (mobile) ---------- */
function initServicesDropdown() {
  const menu = document.getElementById('services-menu');
  const toggle = document.getElementById('services-toggle');
  const panel = document.getElementById('services-panel');

  if (menu && toggle && panel) {
    let closeTimer = null;

    const setOpen = (open) => {
      clearTimeout(closeTimer);
      toggle.dataset.open = String(open);
      panel.dataset.open = String(open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    const isOpen = () => panel.dataset.open === 'true';

    // Click / tap toggles.
    // (A mouse click keeps it open, because hovering has already opened it.)
    toggle.addEventListener('click', (e) => setOpen(e.pointerType === 'mouse' ? true : !isOpen()));

    // Hover opens with a mouse; a short delay before closing so it doesn't flicker.
    menu.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setOpen(true); });
    menu.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') closeTimer = setTimeout(() => setOpen(false), 150);
    });

    // Close after picking a service, clicking elsewhere, pressing Escape or tabbing away.
    panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) { setOpen(false); toggle.focus(); }
    });
    menu.addEventListener('focusout', (e) => { if (!menu.contains(e.relatedTarget)) setOpen(false); });
  }

  // Mobile accordion inside the drawer.
  const mToggle = document.getElementById('mobile-services-toggle');
  const mPanel = document.getElementById('mobile-services');
  if (mToggle && mPanel) {
    const setOpen = (open) => {
      mToggle.dataset.open = String(open);
      mPanel.dataset.open = String(open);
      mToggle.setAttribute('aria-expanded', String(open));
      mPanel.inert = !open;
    };
    setOpen(false);
    mToggle.addEventListener('click', () => setOpen(mPanel.dataset.open !== 'true'));
  }
}

/* ---------- Hero carousel: auto-play, arrows, dots, swipe, keyboard ---------- */
function initHeroCarousel() {
  const hero = document.getElementById('hero');
  if (!hero) return;

  const slides = Array.from(hero.querySelectorAll('[data-slide]'));
  const dots = Array.from(hero.querySelectorAll('[data-dot]'));
  const prev = document.getElementById('hero-prev');
  const next = document.getElementById('hero-next');
  const counter = document.getElementById('hero-current');
  if (slides.length < 2) return;

  const INTERVAL = 5000;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let timer = null;
  let paused = false;

  function goTo(index) {
    current = (index + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      const active = i === current;
      slide.dataset.active = String(active);
      slide.inert = !active; // hidden slides: not clickable or focusable
      slide.setAttribute('aria-hidden', String(!active));
    });

    dots.forEach((dot, i) => {
      const active = i === current;
      dot.dataset.active = String(active);
      if (active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });

    if (counter) counter.textContent = String(current + 1).padStart(2, '0');
  }

  function stop() {
    clearInterval(timer);
    timer = null;
  }

  function start() {
    stop();
    if (paused || reduceMotion || document.hidden) return;
    timer = setInterval(() => goTo(current + 1), INTERVAL);
  }

  // Manual navigation restarts the 5-second countdown.
  const navigate = (index) => {
    goTo(index);
    start();
  };

  prev?.addEventListener('click', () => navigate(current - 1));
  next?.addEventListener('click', () => navigate(current + 1));
  dots.forEach((dot) => dot.addEventListener('click', () => navigate(Number(dot.dataset.dot))));

  // Pause while the user is hovering or using the keyboard inside the hero.
  const pause = () => { paused = true; stop(); };
  const resume = () => { paused = false; start(); };
  // (Mouse only: on phones a tap would otherwise pause the carousel for good.)
  hero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pause(); });
  hero.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') resume(); });
  hero.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) pause(); });
  hero.addEventListener('focusout', (e) => {
    if (!hero.contains(e.relatedTarget)) resume();
  });
  document.addEventListener('visibilitychange', start);

  // Left / right arrow keys when focus is inside the carousel.
  hero.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') navigate(current - 1);
    if (e.key === 'ArrowRight') navigate(current + 1);
  });

  // Swipe on touch screens.
  let startX = 0;
  let startY = 0;
  hero.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      navigate(dx < 0 ? current + 1 : current - 1);
    }
  }, { passive: true });

  goTo(0);
  start();
}

/* ---------- Announcement ticker: rotates every 4 seconds ---------- */
function initTicker() {
  const ticker = document.getElementById('ticker');
  if (!ticker) return;

  const items = Array.from(ticker.querySelectorAll('[data-ticker-item]'));
  if (items.length < 2) return;

  const INTERVAL = 4000;
  const TRANSITION = 700; // matches duration-700 in the markup
  let current = 0;
  let timer = null;

  function show(next) {
    const outgoing = items[current];
    const incoming = items[next];

    // Park the incoming line below the bar (no animation), then slide it in.
    incoming.style.transition = 'none';
    incoming.dataset.state = '';
    void incoming.offsetHeight; // force reflow so the reset sticks
    incoming.style.transition = '';

    outgoing.dataset.state = 'leaving';
    outgoing.setAttribute('aria-hidden', 'true');
    incoming.dataset.state = 'active';
    incoming.removeAttribute('aria-hidden');

    setTimeout(() => {
      if (outgoing.dataset.state === 'leaving') outgoing.dataset.state = '';
    }, TRANSITION);

    current = next;
  }

  const start = () => {
    stop();
    timer = setInterval(() => show((current + 1) % items.length), INTERVAL);
  };
  const stop = () => clearInterval(timer);

  // Pause while hovered or while the tab is in the background.
  ticker.addEventListener('mouseenter', stop);
  ticker.addEventListener('mouseleave', start);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  start();
}

/* ---------- Sticky header: blur, shadow and shrink after scrolling ---------- */
function initStickyHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const THRESHOLD = 10;
  let ticking = false;

  const update = () => {
    header.dataset.scrolled = String(window.scrollY > THRESHOLD);
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );

  update();
}

/* ---------- Mobile / tablet drawer ---------- */
function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');
  if (!toggle || !menu) return;

  const header = document.getElementById('site-header');
  const desktop = window.matchMedia('(min-width: 1024px)'); // Tailwind `lg`

  const setOpen = (open) => {
    if (header) header.dataset.menu = open ? 'open' : 'closed'; // solid white bar while open
    toggle.dataset.open = String(open);
    menu.dataset.open = String(open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.inert = !open; // keep hidden links out of the tab order
  };

  setOpen(false);

  toggle.addEventListener('click', () => setOpen(menu.dataset.open !== 'true'));

  // Close after choosing a link.
  menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));

  // Close on Escape.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.dataset.open === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  // Close if the window grows to desktop width.
  desktop.addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
}
