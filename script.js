document.addEventListener('DOMContentLoaded', () => {
  initSmoothScroll(); // first, so every ScrollTrigger below follows the smooth scroll
  initSplitHeadings(); // before initScrollReveal, so split headings skip the plain fade
  initTicker();
  initStickyHeader();
  initGlobeHero();
  initCountryCards();
  initSchengenMap();
  initHeroParallax();
  initHeroGlobe();
  initMobileMenu();
  initServicesDropdown();
  initThemeToggle();
  initScrollReveal();
  initCounters();
  initProcess();
  initServices();
  initHowItWorks();
  initBlogFilters();
  initReviews();
  initContactPage();
  initLegalToc();
  initFaq();
  initSmoothFaq();
  initContactForm();
  initContactAnimations();
  initFaqAnimations();
  initFooter();
});

/* ---------- How it works ----------
   Desktop: a plane flies along the dashed route as you scroll, the route draws in behind it,
   and each card rises up when the plane reaches its step (cards stay once shown).
   Mobile: each card rises up as it scrolls into view. */
function initHowItWorks() {
  const section = document.getElementById('how-it-works');
  if (!section) return;
  const track = section.querySelector('.hiw-track');
  const plane = section.querySelector('.hiw-plane');
  const steps = Array.from(section.querySelectorAll('.hiw-step'));
  const showAll = () => { section.classList.add('is-in'); steps.forEach((s) => s.classList.add('is-on')); };
  if (!('IntersectionObserver' in window) || prefersReducedMotion) return showAll();

  // Mobile (and fallback): reveal each step on its own, plus the vertical line once.
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add(e.target === track ? 'is-in-track' : 'is-on');
      if (e.target === track) section.classList.add('is-in');
      reveal.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  const useObserver = () => { reveal.observe(track); steps.forEach((s) => reveal.observe(s)); };

  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  if (!gsap || !ST || !plane) return useObserver();
  gsap.registerPlugin(ST);

  // The route is the SVG path "M -125 60 Q 0 -20 125 60 T 375 60 T 625 60 T 875 60 T 1125 60"
  // (viewBox 1000 x 120, stretched to the track width). Each 250-unit piece is a quadratic curve
  // whose control point sits in the middle, so x moves evenly and y = 60 ± 160·t·(1 − t).
  const place = (p) => {
    const w = track.clientWidth;
    const h = track.clientHeight;
    const xv = p * 1000;
    const k = Math.floor((xv + 125) / 250);
    const t = (xv + 125 - k * 250) / 250;
    const sign = k % 2 === 0 ? -1 : 1; // pieces alternate: up, down, up …
    const yv = 60 + sign * 160 * t * (1 - t);
    const angle = Math.atan2(sign * 160 * (1 - 2 * t), 250 * (w / 1000));
    const x = (xv / 1000) * w;
    const y = h / 2 - 60 + yv; // the 120px-high route is centred in the track
    plane.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${angle.toFixed(3)}rad)`;
    section.style.setProperty('--p', p.toFixed(4));
    steps.forEach((s, i) => { if (p >= (125 + 250 * i) / 1000 - 0.05) s.classList.add('is-on'); });
  };

  gsap.matchMedia().add({ desktop: '(min-width: 1024px)', mobile: '(max-width: 1023px)' }, (ctx) => {
    if (ctx.conditions.mobile) { useObserver(); return; }
    const state = { p: 0 };
    place(0);
    gsap.to(state, {
      p: 1,
      ease: 'none',
      onUpdate: () => place(state.p),
      scrollTrigger: { trigger: track, start: 'top 75%', end: 'bottom 45%', scrub: 0.6, invalidateOnRefresh: true },
    });
    const onResize = () => place(state.p);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  });
}

/* ---------- Privacy / Terms: highlight the section you are reading in the contents list ---------- */
function initLegalToc() {
  const links = document.querySelectorAll('.lgx-toc a[href^="#"]');
  if (!links.length || !('IntersectionObserver' in window)) return;
  const map = new Map();
  links.forEach((a) => { const sec = document.querySelector(a.getAttribute('href')); if (sec) map.set(sec, a); });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.remove('is-active'));
      map.get(e.target).classList.add('is-active');
    });
  }, { rootMargin: '-30% 0px -60% 0px' });
  map.forEach((_, sec) => io.observe(sec));
}
/* ---------- Contact page: office picker swaps the Calendly calendar; map tabs ---------- */
function initContactPage() {
  const offices = document.querySelectorAll('.ctp-office');
  const cal = document.getElementById('ctp-office-cal');
  const label = document.querySelector('[data-office-label]');
  offices.forEach((btn) => btn.addEventListener('click', () => {
    if (btn.classList.contains('is-active')) return;
    offices.forEach((b) => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', String(b === btn)); });
    const name = btn.querySelector('strong').textContent.replace(' office', '');
    if (label) label.textContent = 'Office meeting \u00B7 ' + name;
    if (!cal) return;
    const url = btn.dataset.cal;
    cal.dataset.url = url;
    if (window.Calendly && window.Calendly.initInlineWidget) {
      cal.classList.add('is-swapping');
      cal.innerHTML = '';
      window.Calendly.initInlineWidget({ url, parentElement: cal });
      setTimeout(() => cal.classList.remove('is-swapping'), 400);
    }
  }));

  const tabs = document.querySelectorAll('[data-map]');
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    const key = tab.dataset.map;
    tabs.forEach((t) => { t.classList.toggle('is-active', t === tab); t.setAttribute('aria-selected', String(t === tab)); });
    document.querySelectorAll('[data-map-pane]').forEach((el) => { el.hidden = el.dataset.mapPane !== key; });
    document.querySelectorAll('[data-map-info]').forEach((el) => { el.hidden = el.dataset.mapInfo !== key; });
  }));
}

/* ---------- Blog: filter articles by category ---------- */
function initBlogFilters() {
  const chips = Array.from(document.querySelectorAll('[data-blx-filter]'));
  if (!chips.length) return;
  const cards = Array.from(document.querySelectorAll('.blx-card'));
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const cat = chip.dataset.blxFilter;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      cards.forEach((card) => {
        const show = cat === 'all' || card.dataset.cat.split(' ').includes(cat);
        card.hidden = !show;
        if (show) card.classList.add('is-visible'); // already revealed, no fade needed
      });
    });
  });
}

/* ---------- Footer: current year + back to top ---------- */
function initFooter() {
  document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
  document.getElementById('back-to-top')?.addEventListener('click', () => {
    smoothScrollTo(0);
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
    // Keep the italic accent words (<span class="accent">) styled after splitting.
    const words = [];
    h.childNodes.forEach((n) => {
      const accent = n.nodeType === 1 && n.classList.contains('accent');
      n.textContent.split(/\s+/).filter(Boolean).forEach((w) => words.push({ w, accent }));
    });
    h.innerHTML = words
      .map(({ w, accent }) => `<span class="split-word" aria-hidden="true"><span${accent ? ' class="accent"' : ''}>${w}</span></span>`)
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
  gsap.set(items, { y: 40, opacity: 0 });
  ST.batch(items, {
    start: 'top 92%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: 'power3.out', clearProps: 'transform,opacity' }),
  });
}

/* ---------- Country pages: <details> FAQs open and close smoothly, one at a time ---------- */
function initSmoothFaq() {
  const items = [...document.querySelectorAll('[data-smooth-faq] details')];
  if (!items.length) return;
  const running = new Map();

  const toggle = (item, open) => {
    if (prefersReducedMotion || !item.animate) { item.open = open; return; }
    const from = item.offsetHeight;
    running.get(item)?.cancel();
    if (open) item.open = true;
    item.classList.toggle('is-closing', !open);
    const line = item.offsetHeight - item.clientHeight; // border
    const to = open ? item.scrollHeight + line : item.querySelector('summary').offsetHeight + line;
    item.style.overflow = 'hidden';
    const anim = item.animate({ height: [from + 'px', to + 'px'] }, { duration: 350, easing: 'cubic-bezier(.2,.7,.2,1)' });
    running.set(item, anim);
    anim.onfinish = () => {
      running.delete(item);
      if (!open) item.open = false;
      item.classList.remove('is-closing');
      item.style.overflow = '';
    };
  };

  items.forEach((item) => item.querySelector('summary').addEventListener('click', (e) => {
    e.preventDefault();
    const open = !item.open || item.classList.contains('is-closing');
    if (open) items.forEach((other) => { if (other !== item && other.open) toggle(other, false); });
    toggle(item, open);
  }));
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

/* ---------- Contact page: pre-fill from the link, e.g. contact.html?service=Schengen%20Visa&country=France ---------- */
function prefillContactForm(form) {
  const params = new URLSearchParams(window.location.search);
  const service = params.get('service');
  const country = params.get('country');
  if (service) {
    const radio = [...form.querySelectorAll('input[name="service"]')].find((r) => r.value === service);
    if (radio) radio.checked = true;
  }
  const msg = document.getElementById('cf-message');
  if (country && msg && !msg.value.trim()) {
    msg.value = `I would like to apply for a Schengen visa for ${country}.`;
  }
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
  prefillContactForm(form);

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
      status.textContent = 'Sorry, something went wrong. Please try again or call us on 07518 186070.';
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
  // Navbar icon on desktop, "Dark mode" row inside the menu on phones and tablets.
  const btns = [...document.querySelectorAll('#theme-toggle, [data-theme-toggle]')];
  if (!btns.length) return;
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');

  const sync = () => {
    const dark = root.classList.contains('dark');
    btns.forEach((btn) => btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode'));
  };

  btns.forEach((btn) => btn.addEventListener('click', () => {
    const dark = root.classList.toggle('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    sync();
  }));

  // Follow the device setting until the visitor picks a theme themselves.
  system.addEventListener('change', (e) => {
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (err) {}
    if (!saved) { root.classList.toggle('dark', e.matches); sync(); }
  });

  sync();
}

/* ---------- Navbar dropdowns (desktop) + accordions (mobile drawer) ---------- */
function initServicesDropdown() {
  const menus = [...document.querySelectorAll('[data-dd]')];

  menus.forEach((menu) => {
    const toggle = menu.querySelector('[data-dd-toggle]');
    const panel = menu.querySelector('[data-dd-panel]');
    if (!toggle || !panel) return;
    let closeTimer = null;

    const setOpen = (open) => {
      clearTimeout(closeTimer);
      if (open) menus.forEach((m) => m !== menu && m.close && m.close()); // one open at a time
      toggle.dataset.open = String(open);
      panel.dataset.open = String(open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    const isOpen = () => panel.dataset.open === 'true';
    menu.close = () => setOpen(false);

    // Click / tap toggles. (A mouse click keeps it open, because hovering has already opened it.)
    toggle.addEventListener('click', (e) => setOpen(e.pointerType === 'mouse' ? true : !isOpen()));

    // Hover opens with a mouse; a short delay before closing so it doesn't flicker.
    menu.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setOpen(true); });
    menu.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') closeTimer = setTimeout(() => setOpen(false), 150);
    });

    // Close after picking an item, clicking elsewhere, pressing Escape or tabbing away.
    panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) { setOpen(false); toggle.focus(); }
    });
    menu.addEventListener('focusout', (e) => { if (!menu.contains(e.relatedTarget)) setOpen(false); });
  });

  // Mobile accordions inside the drawer.
  document.querySelectorAll('[data-mdd-toggle]').forEach((mToggle) => {
    const mPanel = document.getElementById(mToggle.getAttribute('aria-controls'));
    if (!mPanel) return;
    const setOpen = (open) => {
      mToggle.dataset.open = String(open);
      mPanel.dataset.open = String(open);
      mToggle.setAttribute('aria-expanded', String(open));
      mPanel.inert = !open;
    };
    setOpen(false);
    mToggle.addEventListener('click', () => setOpen(mPanel.dataset.open !== 'true'));
  });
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
  const desktop = window.matchMedia('(min-width: 1280px)'); // Tailwind `xl` (desktop nav)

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

/* ---------- Schengen countries: popular-country chips, search, "view all" and Apply ---------- */
function initCountryCards() {
  const grid = document.getElementById('sc-grid');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.sc-card')];
  const chips = [...document.querySelectorAll('.sc-chip')];
  const search = document.getElementById('sc-search');
  const count = document.getElementById('sc-count');
  const empty = document.getElementById('sc-empty');
  const emptyQ = document.getElementById('sc-empty-q');
  const more = document.getElementById('sc-more');
  const moreWrap = more && more.closest('.sc-more');
  const total = cards.length;
  let filter = 'all';
  let expanded = false;

  // Ignore accents and case, so "reykjavik" finds "Reykjavík".
  const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

  const render = () => {
    const q = norm(search ? search.value : '');
    let shown = 0;
    cards.forEach((card) => {
      const match = (filter === 'all' || card.dataset.country === filter)
        && (!q || norm(card.dataset.search).includes(q));
      card.hidden = !match;
      if (match) shown++;
    });

    // Only the full, unfiltered list is shortened behind "View all".
    const full = filter === 'all' && !q;
    grid.classList.toggle('is-collapsed', full && !expanded);
    if (moreWrap) moreWrap.hidden = !full;

    empty.hidden = shown > 0;
    if (emptyQ) emptyQ.textContent = search ? search.value.trim() : '';
    count.textContent = full
      ? `Showing ${expanded ? 'all ' + total : '8 of ' + total} Schengen countries`
      : `${shown} ${shown === 1 ? 'country' : 'countries'} found`;
  };

  const setFilter = (value) => {
    filter = value;
    chips.forEach((c) => {
      const on = c.dataset.filter === value;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-pressed', String(on));
    });
  };

  chips.forEach((chip) => chip.addEventListener('click', () => {
    setFilter(chip.dataset.filter);
    if (search) search.value = '';
    render();
  }));

  if (search) search.addEventListener('input', () => {
    // Searching always looks through all 29, so drop the chip filter.
    setFilter('all');
    render();
  });

  if (more) more.addEventListener('click', () => {
    expanded = !expanded;
    more.setAttribute('aria-expanded', String(expanded));
    more.firstChild.textContent = expanded ? 'Show fewer countries ' : 'View all 29 countries ';
    render();
    if (!expanded) grid.closest('section').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  document.getElementById('sc-reset')?.addEventListener('click', () => {
    setFilter('all');
    if (search) { search.value = ''; search.focus(); }
    render();
  });

  // Apply links open contact.html?service=…&country=…, which pre-fills the form (see prefillContactForm).
  render();
}

/* ---------- Hero 2: Vanta globe in the site colours, follows light / dark theme ---------- */
function initGlobeHero() {
  const bgEl = document.getElementById('gx-globe');       // desktop: full-section background
  const mobileEl = document.getElementById('gx-globe-m'); // mobile / tablet: inside the route map, under the content
  if (!bgEl || !window.VANTA || !window.VANTA.GLOBE || prefersReducedMotion) return;

  const desktop = window.matchMedia('(min-width: 1024px)');
  const target = () => (desktop.matches || !mobileEl ? bgEl : mobileEl);
  let inView = false;

  const root = document.documentElement;
  const palette = () => root.classList.contains('dark')
    ? { color: 0x8cc0eb, color2: 0x2e6a9e, backgroundColor: 0x0b0f14 }   // dark theme
    : { color: 0x2e6a9e, color2: 0x8cc0eb, backgroundColor: 0xf4f8fc };  // light theme

  let effect = null;
  const create = () => {
    if (effect) return;
    const el = target();
    effect = window.VANTA.GLOBE({
      el,
      backgroundAlpha: el === mobileEl ? 0 : 1,
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200.0,
      minWidth: 200.0,
      scale: 1.0,
      scaleMobile: 1.0,
      size: 1.1,
      ...palette(),
    });
  };
  const destroy = () => {
    if (!effect) return;
    effect.destroy();
    effect = null;
  };

  // Only run the WebGL animation while the section is on screen (saves battery on laptops / phones).
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    inView ? create() : destroy();
  }, { rootMargin: '200px' })
    .observe(bgEl.closest('section') || bgEl);

  // Move the globe between the background (desktop) and the map box (mobile) when the screen size changes.
  desktop.addEventListener('change', () => {
    destroy();
    if (inView) create();
  });

  // Re-colour when the light / dark toggle is used.
  // (Globe colours are baked in when it is built, so rebuild it with the new palette.)
  let wasDark = root.classList.contains('dark');
  new MutationObserver(() => {
    const isDark = root.classList.contains('dark');
    if (isDark === wasDark) return;
    wasDark = isDark;
    if (effect) { destroy(); create(); }
  })
    .observe(root, { attributes: true, attributeFilter: ['class'] });
}

/* ---------- Hero 1: flock of small airplanes (Vanta "birds" style, drawn as planes) ---------- */
function initHeroPlanes() {
  const canvas = document.getElementById('hx-planes');
  const section = canvas && canvas.closest('section');
  if (!canvas || !section) return;

  const ctx = canvas.getContext('2d');
  const root = document.documentElement;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, planes = [], running = false, onScreen = true, frame = 0;
  const mouse = { x: -9999, y: -9999 };

  const colours = () => root.classList.contains('dark')
    ? ['rgba(140,192,235,.75)', 'rgba(255,255,255,.55)']   // dark theme
    : ['rgba(46,106,158,.6)', 'rgba(140,192,235,.85)'];     // light theme

  function resize() {
    w = section.clientWidth;
    h = section.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = w < 640 ? 18 : w < 1024 ? 28 : 40;
    while (planes.length < count) {
      const a = Math.random() * Math.PI * 2;
      planes.push({
        x: Math.random() * w, y: Math.random() * h,
        vx: Math.cos(a) * 1.2, vy: Math.sin(a) * 1.2,
        size: 6 + Math.random() * 6, tone: Math.random() < 0.5 ? 0 : 1,
      });
    }
    planes.length = count;
  }

  // Classic boids: keep apart, fly the same way, stay together, dodge the mouse.
  function step() {
    const MAX = 1.6, MIN = 0.7, VIEW = 70, SEP = 26;
    for (const p of planes) {
      let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, n = 0;
      for (const q of planes) {
        if (q === p) continue;
        const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
        if (d < VIEW) {
          ax += q.vx; ay += q.vy; cx += q.x; cy += q.y; n++;
          if (d < SEP && d > 0) { sx -= dx / d; sy -= dy / d; }
        }
      }
      if (n) {
        p.vx += (ax / n - p.vx) * 0.04 + (cx / n - p.x) * 0.0006;
        p.vy += (ay / n - p.vy) * 0.04 + (cy / n - p.y) * 0.0006;
      }
      p.vx += sx * 0.05;
      p.vy += sy * 0.05;

      const mdx = p.x - mouse.x, mdy = p.y - mouse.y, md = Math.hypot(mdx, mdy);
      if (md < 120 && md > 0) { p.vx += (mdx / md) * 0.35; p.vy += (mdy / md) * 0.35; }

      const sp = Math.hypot(p.vx, p.vy);
      if (sp > MAX) { p.vx = (p.vx / sp) * MAX; p.vy = (p.vy / sp) * MAX; }
      if (sp < MIN) { p.vx = (p.vx / sp) * MIN; p.vy = (p.vy / sp) * MIN; }

      p.x += p.vx; p.y += p.vy;
      const m = 20; // wrap around the edges
      if (p.x < -m) p.x = w + m; else if (p.x > w + m) p.x = -m;
      if (p.y < -m) p.y = h + m; else if (p.y > h + m) p.y = -m;
    }
  }

  // Small airplane silhouette pointing along +x.
  function drawPlane(p, fill) {
    const s = p.size / 10;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.atan2(p.vy, p.vx));
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(4, -1.4); ctx.lineTo(-1, -9); ctx.lineTo(-3.5, -9); ctx.lineTo(-0.5, -1.6);
    ctx.lineTo(-7, -1.4); ctx.lineTo(-9, -4.5); ctx.lineTo(-10.5, -4.5); ctx.lineTo(-9.2, 0);
    ctx.lineTo(-10.5, 4.5); ctx.lineTo(-9, 4.5); ctx.lineTo(-7, 1.4); ctx.lineTo(-0.5, 1.6);
    ctx.lineTo(-3.5, 9); ctx.lineTo(-1, 9); ctx.lineTo(4, 1.4);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    const c = colours();
    ctx.clearRect(0, 0, w, h);
    for (const p of planes) drawPlane(p, c[p.tone]);
  }

  function loop() {
    if (!running) return;
    step();
    draw();
    frame = requestAnimationFrame(loop);
  }
  const start = () => {
    if (running || prefersReducedMotion || !onScreen || document.hidden) return;
    running = true;
    frame = requestAnimationFrame(loop);
  };
  const stop = () => { running = false; cancelAnimationFrame(frame); };

  section.addEventListener('pointermove', (e) => {
    const r = section.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  section.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

  new ResizeObserver(() => { resize(); draw(); }).observe(section);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; onScreen ? start() : stop(); })
    .observe(section);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  // Redraw in the new colours when the theme changes (also covers reduced-motion, where nothing moves).
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['class'] });

  resize();
  draw(); // reduced motion: a still picture of the planes
  start();
}

/* ---------- Our Services: pinned on desktop, cards switch as you scroll ---------- */
function initServices() {
  const stage = document.getElementById('svx-stage');
  if (!stage) return;
  const cards = Array.from(stage.querySelectorAll('.svx-card'));
  const panels = Array.from(stage.querySelectorAll('.svx-panel'));
  const bars = cards.map((c) => c.querySelector('.svx-bar > span'));
  const gsap = window.gsap;
  const ST = window.ScrollTrigger;
  const useGsap = !!gsap && !!ST && !prefersReducedMotion;
  const n = cards.length;
  let current = 0;
  let pinTrigger = null;

  function activate(index) {
    if (index === current) return;
    current = index;
    cards.forEach((card, i) => {
      const on = i === index;
      card.classList.toggle('is-active', on);
      card.setAttribute('aria-selected', String(on));
      card.tabIndex = on ? 0 : -1;
      if (!pinTrigger && bars[i]) bars[i].style.transform = 'scaleX(0)';
    });
    panels.forEach((p, i) => p.classList.toggle('is-active', i === index));
    // Keep the active tab visible in the horizontal list on small screens.
    // Scroll only the tab row (not the page) so the screen doesn't jump.
    if (!pinTrigger) {
      const list = cards[index].parentElement;
      const card = cards[index];
      const left = card.offsetLeft - (list.clientWidth - card.offsetWidth) / 2;
      list.scrollTo({ left: Math.max(0, left), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }

    if (useGsap) {
      gsap.fromTo(
        panels[index].querySelectorAll('[data-svx]'),
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, delay: 0.1, ease: 'power3.out', overwrite: true }
      );
    }
  }

  cards.forEach((card, i) => {
    card.addEventListener('click', () => {
      if (pinTrigger) {
        // While pinned, clicking scrolls to that card's part of the section.
        const top = pinTrigger.start + (pinTrigger.end - pinTrigger.start) * ((i + 0.08) / n);
        smoothScrollTo(top);
      } else {
        activate(i);
      }
    });
    card.addEventListener('keydown', (e) => {
      const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'];
      if (!keys.includes(e.key)) return;
      e.preventDefault();
      const next = (i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1) + n) % n;
      cards[next].focus();
      cards[next].click();
    });
  });

  if (!useGsap) return;
  gsap.registerPlugin(ST);

  // Entrance: cards slide in from the left, the detail card from the right.
  gsap.from(cards, {
    x: -40, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out',
    scrollTrigger: { trigger: stage, start: 'top 80%', once: true },
  });
  gsap.from(stage.querySelector('.svx-detail'), {
    x: 40, opacity: 0, duration: 0.8, ease: 'power3.out',
    scrollTrigger: { trigger: stage, start: 'top 80%', once: true },
  });

  // Desktop only: pin the stage and step through the services while scrolling.
  gsap.matchMedia().add('(min-width: 1024px)', () => {
    pinTrigger = ST.create({
      trigger: stage,
      // Centre the stage in the space below the 80px sticky header.
      start: () => `top ${Math.round(Math.max(84, (window.innerHeight + 80 - stage.offsetHeight) / 2))}px`,
      // About half a screen of scrolling per service (4 services ≈ 2 screens).
      end: () => '+=' + Math.round(window.innerHeight * 0.5 * n),
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const pos = self.progress * n;
        const index = Math.min(n - 1, Math.floor(pos));
        activate(index);
        bars.forEach((bar, i) => {
          const fill = i < index ? 1 : i > index ? 0 : Math.min(1, pos - index);
          if (bar) bar.style.transform = `scaleX(${i === index ? fill : 0})`;
        });
      },
    });
    return () => {
      pinTrigger = null;
      bars.forEach((bar) => bar && (bar.style.transform = 'scaleX(0)'));
    };
  });
}

/* ---------- Hero: London photo moves slower than the page (parallax) ---------- */
function initHeroParallax() {
  const hero = document.querySelector('.ukx');
  const gsap = window.gsap;
  if (!hero || !gsap || !window.ScrollTrigger || prefersReducedMotion) return;
  gsap.registerPlugin(window.ScrollTrigger);

  const scrub = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
  gsap.to(hero.querySelector('.ukx-bg'), { yPercent: 14, ease: 'none', scrollTrigger: scrub });
  gsap.to(hero.querySelector('.ukx-copy'), { y: -70, opacity: 0.15, ease: 'none', scrollTrigger: { ...scrub } });
  gsap.to(hero.querySelector('.ukx-gcard'), { y: -110, ease: 'none', scrollTrigger: { ...scrub } });
  gsap.to(hero.querySelector('.ukx-overlay'), { opacity: 1.0, backgroundColor: 'rgba(8,20,40,.35)', ease: 'none', scrollTrigger: { ...scrub } });
}

/* ---------- Hero: rotating night-side earth (globe.gl), routes from world cities to London ---------- */
function initHeroGlobe() {
  const el = document.getElementById('ukx-globe');
  if (!el || typeof window.Globe !== 'function') return;

  const LONDON = { lat: 51.5074, lng: -0.1278 };
  const FROM = [
    [40.71, -74.0], [43.65, -79.38], [6.52, 3.38], [-26.2, 28.05], [25.2, 55.27],
    [24.86, 67.0], [31.55, 74.34], [19.08, 72.88], [14.6, 120.98], [22.32, 114.17], [-33.87, 151.2],
  ];
  const arcs = FROM.map(([lat, lng]) => ({ startLat: lat, startLng: lng, endLat: LONDON.lat, endLng: LONDON.lng }));

  let globe = null;
  let visible = true;

  function build(places) {
    const isLondon = (d) => d.properties.name === 'London';
    globe = new window.Globe(el, { animateIn: !prefersReducedMotion })
      .width(el.clientWidth)
      .height(el.clientHeight)
      .backgroundColor('rgba(0,0,0,0)')
      .globeImageUrl('assests/globe/earth-night.jpg')
      .showAtmosphere(true)
      .atmosphereColor('#8CC0EB')
      .atmosphereAltitude(0.18)
      // city labels (like the globe.gl world-cities example), London highlighted
      .labelsData(places)
      .labelLat((d) => d.properties.latitude)
      .labelLng((d) => d.properties.longitude)
      .labelText((d) => d.properties.name)
      .labelSize((d) => (isLondon(d) ? 1.4 : Math.sqrt(d.properties.pop_max) * 4e-4))
      .labelDotRadius((d) => (isLondon(d) ? 0.7 : Math.sqrt(d.properties.pop_max) * 4e-4))
      .labelColor((d) => (isLondon(d) ? '#ffffff' : 'rgba(255, 165, 0, 0.75)'))
      .labelResolution(2)
      // routes to London
      .arcsData(arcs)
      .arcColor(() => ['rgba(255,179,71,0.15)', 'rgba(169,209,242,0.95)'])
      .arcStroke(0.45)
      .arcAltitudeAutoScale(0.45)
      .arcDashLength(0.4)
      .arcDashGap(0.8)
      .arcDashInitialGap(() => Math.random())
      .arcDashAnimateTime(prefersReducedMotion ? 0 : 3200)
      // pulse around London
      .ringsData([LONDON])
      .ringColor(() => (t) => `rgba(169,209,242,${1 - t})`)
      .ringMaxRadius(4)
      .ringPropagationSpeed(2)
      .ringRepeatPeriod(1400);

    const controls = globe.controls();
    controls.autoRotate = !prefersReducedMotion;
    controls.autoRotateSpeed = 0.6;
    controls.enableZoom = false;
    controls.enableRotate = true;
    controls.rotateSpeed = 0.5;
    globe.renderer().setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    // Let vertical swipes scroll the page on phones (drag sideways to spin the globe).
    globe.renderer().domElement.style.touchAction = "pan-y";
    globe.pointOfView({ lat: 30, lng: 15, altitude: 2.25 }, 0);

    // Keep the canvas sized to its box.
    new ResizeObserver(() => globe.width(el.clientWidth).height(el.clientHeight)).observe(el);
    if (!visible) globe.pauseAnimation();
  }

  // Only animate while the hero is on screen.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!globe) return;
    visible ? globe.resumeAnimation() : globe.pauseAnimation();
  }).observe(el);

  fetch('assests/globe/places.geojson')
    .then((r) => r.json())
    .then((geo) => build(geo.features.filter((d) => d.properties.name === 'London' || d.properties.pop_max >= 1500000)))
    .catch(() => build([]));
}

/* ---------- Smooth scrolling (Lenis), kept in step with GSAP ScrollTrigger ---------- */
let lenis = null;
function initSmoothScroll() {
  if (!window.Lenis || prefersReducedMotion) return;
  lenis = new window.Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    anchors: { offset: -88 }, // menu links like #services land just below the 80px header
  });
  const gsap = window.gsap;
  if (gsap && window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
    lenis.on('scroll', window.ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  } else {
    const loop = (time) => { lenis.raf(time); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
}

function smoothScrollTo(top) {
  if (lenis) lenis.scrollTo(top);
  else window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}

/* ---------- Globe card: dragging spins the globe, a plain click opens About ---------- */
(() => {
  document.addEventListener('DOMContentLoaded', () => {
    const card = document.querySelector('.ukx-gcard');
    if (!card) return;
    let x = 0, y = 0, dragged = false;
    card.addEventListener('pointerdown', (e) => { x = e.clientX; y = e.clientY; dragged = false; });
    card.addEventListener('pointermove', (e) => {
      if (e.buttons && Math.hypot(e.clientX - x, e.clientY - y) > 6) dragged = true;
    });
    card.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); dragged = false; } });
  });
})();

/* ---------- Schengen page: map shows a country's name on hover; click finds it in the list ---------- */
function initSchengenMap() {
  const wrap = document.getElementById('smap');
  const tip = document.getElementById('smap-tip');
  if (!wrap || !tip) return;
  let current = null;

  const show = (el, e) => {
    if (current && current !== el) current.classList.remove('is-hover');
    current = el;
    el.classList.add('is-hover');
    tip.textContent = el.dataset.name;
    const box = wrap.getBoundingClientRect();
    tip.style.left = `${e.clientX - box.left}px`;
    tip.style.top = `${e.clientY - box.top}px`;
    tip.classList.add('is-on');
  };
  const hide = () => {
    if (current) current.classList.remove('is-hover');
    current = null;
    tip.classList.remove('is-on');
  };

  // Only Schengen countries carry data-name, so only they show a label.
  wrap.addEventListener('pointermove', (e) => {
    const el = e.target.closest('[data-name]');
    if (el) show(el, e); else hide();
  });
  wrap.addEventListener('pointerleave', hide);

  wrap.addEventListener('click', (e) => {
    const el = e.target.closest('[data-name]');
    if (!el) return;
    // Touch screens have no hover: the first tap shows the name, the second finds the country.
    if (e.pointerType !== 'mouse' && window.matchMedia('(hover: none)').matches && !el.dataset.tapped) {
      wrap.querySelectorAll('[data-tapped]').forEach((n) => delete n.dataset.tapped);
      el.dataset.tapped = '1';
      show(el, e);
      return;
    }
    delete el.dataset.tapped;
    const search = document.getElementById('sc-search');
    const section = document.getElementById('countries');
    if (search) {
      search.value = el.dataset.name;
      search.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (section) smoothScrollTo(section.getBoundingClientRect().top + window.scrollY - 90);
  });

  initSchengenTour(wrap);
}

/* A plane flies from country to country; where it lands, that country's flag and name pop up.
   It pauses while the visitor hovers the map, and when the map is off screen. */
function initSchengenTour(wrap) {
  const svg = wrap.querySelector('.smap-svg');
  const plane = document.getElementById('smap-plane');
  const flag = document.getElementById('smap-flag');
  const trail = document.getElementById('smap-trail');
  if (!svg || !plane || !flag || prefersReducedMotion) return;

  const order = ['Portugal', 'Spain', 'France', 'Belgium', 'Luxembourg', 'Netherlands', 'Germany', 'Denmark',
    'Norway', 'Iceland', 'Sweden', 'Finland', 'Estonia', 'Latvia', 'Lithuania', 'Poland', 'Czechia', 'Slovakia',
    'Hungary', 'Romania', 'Bulgaria', 'Greece', 'Malta', 'Italy', 'Slovenia', 'Croatia', 'Austria',
    'Liechtenstein', 'Switzerland'];
  const stops = order
    .map((name) => wrap.querySelector(`path[data-name="${name}"]`))
    .filter(Boolean)
    .map((el) => ({ el, name: el.dataset.name, iso: el.dataset.iso, x: +el.dataset.x, y: +el.dataset.y }));
  if (stops.length < 2) return;

  const vb = svg.viewBox.baseVal;
  const flagImg = flag.querySelector('img');
  const flagName = flag.querySelector('span');
  // Map coordinates -> pixels inside the figure (the legend sits under the map, so use the SVG's own box).
  const place = (node, x, y) => {
    const box = wrap.getBoundingClientRect();
    const map = svg.getBoundingClientRect();
    node.style.left = `${map.left - box.left + (x / vb.width) * map.width}px`;
    node.style.top = `${map.top - box.top + (y / vb.height) * map.height}px`;
  };
  // Preload the flags so each one appears the moment the plane lands.
  stops.forEach((s) => { new Image().src = `https://flagcdn.com/w80/${s.iso}.png`; });

  let paused = false;
  let visible = true;
  wrap.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') paused = true; });
  wrap.addEventListener('pointerleave', () => { paused = false; });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(wrap);
  }

  // Wait that also counts paused time as "not passed".
  const wait = (ms) => new Promise((resolve) => {
    let left = ms;
    let last = null;
    const tick = (now) => {
      if (last !== null && !paused && visible) left -= Math.max(0, Math.min(100, now - last));
      last = now;
      if (left <= 0) resolve(); else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  // Fly along a gentle curve from a to b.
  const fly = (a, b) => new Promise((resolve) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    const bend = Math.min(80, dist * 0.25);
    const cx = (a.x + b.x) / 2 - (dy / dist) * bend;
    const cy = (a.y + b.y) / 2 + (dx / dist) * bend;
    const duration = Math.min(2600, Math.max(1000, dist * 5));
    if (trail) trail.setAttribute('d', `M${a.x},${a.y} Q${cx},${cy} ${b.x},${b.y}`);
    let t = 0;
    let last = null;
    const step = (now) => {
      if (last !== null && !paused && visible) t = Math.min(1, t + Math.max(0, Math.min(100, now - last)) / duration);
      last = now;
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease in-out
      const u = 1 - e;
      const x = u * u * a.x + 2 * u * e * cx + e * e * b.x;
      const y = u * u * a.y + 2 * u * e * cy + e * e * b.y;
      // Heading = direction of the curve at this point (the icon points up, hence +90deg).
      const tx = 2 * u * (cx - a.x) + 2 * e * (b.x - cx);
      const ty = 2 * u * (cy - a.y) + 2 * e * (b.y - cy);
      const angle = (Math.atan2(ty, tx) * 180) / Math.PI + 90;
      place(plane, x, y);
      plane.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
      if (t < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  });

  const land = (s) => {
    s.el.classList.add('is-tour');
    flagImg.src = `https://flagcdn.com/w80/${s.iso}.png`;
    flagName.textContent = s.name;
    place(flag, s.x, s.y);
    flag.classList.add('is-on');
  };
  const takeOff = (s) => {
    s.el.classList.remove('is-tour');
    flag.classList.remove('is-on');
  };

  (async () => {
    let i = 0;
    place(plane, stops[0].x, stops[0].y);
    await wait(600);
    plane.classList.add('is-on');
    land(stops[0]);
    for (;;) {
      await wait(1800);
      const from = stops[i];
      const to = stops[(i + 1) % stops.length];
      takeOff(from);
      await fly(from, to);
      land(to);
      i = (i + 1) % stops.length;
    }
  })();
}

/* ---------- Reviews: endless sliding rows (about page) ---------- */
function initReviews() {
  const section = document.querySelector('.rvx');
  if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Copy each row's cards once, so the row can slide forever without a gap.
  section.querySelectorAll('.rvx-track').forEach((track) => {
    [...track.children].forEach((card) => {
      const copy = card.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.inert = true;
      track.appendChild(copy);
    });
  });
  section.classList.add('is-animated');
}
