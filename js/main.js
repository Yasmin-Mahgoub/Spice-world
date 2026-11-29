// Spice World – small helpers (Bootstrap handles the mobile menu itself)
document.addEventListener('DOMContentLoaded', () => {

  // Footer year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Navbar shadow/shrink + back-to-top button
  const nav = document.getElementById('mainNav');
  const toTop = document.getElementById('toTop');
  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 30);
    toTop.classList.toggle('show', window.scrollY > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Close the mobile menu after tapping a link
  const menu = document.getElementById('navMenu');
  document.querySelectorAll('#navMenu .nav-link, #navMenu .btn').forEach(link => {
    link.addEventListener('click', () => {
      if (menu.classList.contains('show')) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  });

  // Highlight the active menu item while scrolling
  const links = [...document.querySelectorAll('#navMenu .nav-link')].filter(l => l.getAttribute('href').startsWith('#'));
  const sections = links
    .map(l => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => spy.observe(s));
  }

  // Animated counters
  const counters = document.querySelectorAll('.counter');
  const animate = el => {
    const target = +el.dataset.target;
    const start = performance.now();
    const duration = 1400;
    const step = now => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(p * target);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => { if (e.isIntersecting) { animate(e.target); obs.unobserve(e.target); } });
    }, { threshold: .5 });
    counters.forEach(c => io.observe(c));
  } else {
    counters.forEach(c => c.textContent = c.dataset.target);
  }


  // ---------- Scroll animations ----------
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // [selector, animation, stagger step in ms]
  const revealMap = [
    ['.highlight-box',            'zoom-in',    100],
    ['#about .col-lg-6:first-child', 'fade-left', 0],
    ['#about .col-lg-6:last-child',  'fade-right', 0],
    ['.stats .col-6',             'fade-up',    120],
    ['.section-head',             'fade-up',    0],
    ['.service-card',             'fade-up',    90],
    ['#quality .col-lg-5',        'fade-left',  0],
    ['.quality-item',             'fade-up',    100],
    ['.cert-box',                 'zoom-in',    80],
    ['.product-card',             'fade-up',    70],
    ['#gallery .img-placeholder', 'zoom-in',    90],
    ['.news-card',                'fade-up',    120],
    ['.contact-list li',          'fade-left',  120],
    ['.contact-form',             'fade-right', 0],
    ['.site-footer .col-12, .site-footer .col-6', 'fade-up', 100]
  ];

  const targets = [];
  revealMap.forEach(([sel, type, step]) => {
    document.querySelectorAll(sel).forEach((el, i) => {
      // stagger only within the same row (max 4 per row), so late items don't wait too long
      el.classList.add('reveal', type);
      el.style.setProperty('--delay', (step ? (i % 4) * step : 0) + 'ms');
      targets.push(el);
    });
  });

  // Inner pages: any element with data-reveal="fade-up|fade-left|fade-right|zoom-in" (+ optional data-delay in ms)
  document.querySelectorAll('[data-reveal]').forEach(el => {
    el.classList.add('reveal', el.dataset.reveal);
    el.style.setProperty('--delay', (el.dataset.delay || 0) + 'ms');
    targets.push(el);
  });

  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('in-view'));
  } else {
    const revealObs = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);          // animate once
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(el => revealObs.observe(el));
  }

  // Scroll progress bar + gentle hero parallax
  const bar = document.getElementById('scrollProgress');
  let ticking = false;
  const onScrollFx = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(onScrollFx); ticking = true; }
  }, { passive: true });
  onScrollFx();

  // Hero slider: no auto-play for people who prefer reduced motion
  const heroEl = document.getElementById('heroCarousel');
  if (heroEl) {
    const hero = bootstrap.Carousel.getOrCreateInstance(heroEl);
    if (reduceMotion) hero.pause();
    // pause auto-play while the tab is hidden
    document.addEventListener('visibilitychange', () => {
      document.hidden ? hero.pause() : (!reduceMotion && hero.cycle());
    });
  }

  // ---------- Filters (products + gallery) ----------
  document.querySelectorAll('.filter-bar').forEach(bar => {
    const grid = document.querySelector(bar.dataset.target);
    if (!grid) return;
    const items = [...grid.querySelectorAll('.filter-item')];
    bar.addEventListener('click', e => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      bar.querySelectorAll('[data-filter]').forEach(b => b.classList.toggle('active', b === btn));
      const f = btn.dataset.filter;
      items.forEach(it => {
        const show = f === 'all' || it.dataset.cat === f;
        it.classList.toggle('d-none', !show);
        if (show) {
          it.classList.add('in-view');          // make sure it is visible even if it never scrolled into view
          it.classList.remove('filter-in');
          void it.offsetWidth;                  // restart the animation
          it.classList.add('filter-in');
        }
      });
    });
  });

  // ---------- Gallery lightbox ----------
  const lb = document.getElementById('lightbox');
  if (lb) {
    const lbImg = lb.querySelector('.lightbox-img');
    const lbCap = lb.querySelector('.lightbox-caption');
    const thumbs = [...document.querySelectorAll('[data-lightbox]')];
    const visible = () => thumbs.filter(t => !t.closest('.filter-item').classList.contains('d-none'));
    let cur = 0;
    const show = i => {
      const list = visible();
      if (!list.length) return;
      cur = (i + list.length) % list.length;
      const t = list[cur];
      lbImg.style.backgroundImage = "url('" + t.dataset.img + "'), linear-gradient(135deg,#e7eedf,#f3e7cd)";
      lbCap.textContent = t.dataset.caption || '';
    };
    thumbs.forEach(t => t.addEventListener('click', () => {
      show(visible().indexOf(t));
      bootstrap.Modal.getOrCreateInstance(lb).show();
    }));
    document.getElementById('lbPrev').addEventListener('click', () => show(cur - 1));
    document.getElementById('lbNext').addEventListener('click', () => show(cur + 1));
    lb.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  }

  // ---------- Contact page: prefill from product links (contact.html?product=Marjoram&cat=Herbs) ----------
  const params = new URLSearchParams(window.location.search);
  const msgBox = document.getElementById('message');
  if (msgBox && params.get('product')) {
    msgBox.value = "Hello, I am interested in " + params.get('product') + ". Please send me a quotation and samples.";
  }
  const subjectSel = document.getElementById('subject');
  if (subjectSel && params.get('cat')) {
    [...subjectSel.options].forEach(o => { if (o.text === params.get('cat')) subjectSel.value = o.text; });
  }

  // Bootstrap form validation
  const form = document.getElementById('contactForm');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) {
      e.stopPropagation();
    } else {
      // TODO: send the data to your backend / Formspree / EmailJS here
      document.getElementById('formSuccess').classList.remove('d-none');
      form.reset();
      form.classList.remove('was-validated');
      return;
    }
    form.classList.add('was-validated');
  });
});
