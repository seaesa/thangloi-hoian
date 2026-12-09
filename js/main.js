document.documentElement.classList.add('js');

// Products: the 12 dresses (DR01–DR12) from the original site
const products = [
  { img: 'p1', name: 'Chambray shirt dress', tag: 'day' },
  { img: 'p2', name: 'Floral wrap midi', tag: 'print' },
  { img: 'p3', name: 'Belted skater dress', tag: 'evening' },
  { img: 'p4', name: 'Marble print set', tag: 'print' },
  { img: 'p5', name: 'Navy floral midi', tag: 'print' },
  { img: 'p6', name: 'Flute sleeve shift', tag: 'day' },
  { img: 'p7', name: 'Blush flutter dress', tag: 'day' },
  { img: 'p8', name: 'Halter high-low gown', tag: 'evening' },
  { img: 'p9', name: 'Glen check wrap', tag: 'day' },
  { img: 'p10', name: 'Rose print tea dress', tag: 'print' },
  { img: 'p11', name: 'Polka dot shift', tag: 'print' },
  { img: 'p12', name: 'Emerald sheath', tag: 'evening' },
];

const grid = document.getElementById('productGrid');
grid.innerHTML = products.map((p, i) => {
  const code = 'DR' + String(i + 1).padStart(2, '0');
  return `<li class="card reveal" data-tag="${p.tag}">
    <button type="button" data-index="${i}" aria-label="Quick view: ${p.name}, ${code}">
      <div class="card__img"><img src="assets/img/${p.img}.jpg" alt="${p.name}" loading="lazy" width="458" height="654"></div>
      <div class="card__meta"><span class="card__name">${p.name}</span><span class="card__code">${code}</span></div>
    </button>
  </li>`;
}).join('');

// Filters
document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(c => {
      c.classList.toggle('is-active', c === chip);
      c.setAttribute('aria-selected', c === chip);
    });
    const f = chip.dataset.filter;
    grid.querySelectorAll('.card').forEach(card => {
      card.classList.toggle('is-hidden', f !== 'all' && card.dataset.tag !== f);
    });
  });
});

// Lightbox
const lb = document.getElementById('lightbox');
const message = document.getElementById('message');
grid.addEventListener('click', e => {
  const btn = e.target.closest('button[data-index]');
  if (!btn) return;
  const i = +btn.dataset.index;
  const p = products[i];
  const code = 'DR' + String(i + 1).padStart(2, '0');
  document.getElementById('lightboxImg').src = `assets/img/${p.img}.jpg`;
  document.getElementById('lightboxImg').alt = p.name;
  document.getElementById('lightboxCode').textContent = `Style ${code}`;
  document.getElementById('lightboxName').textContent = p.name;
  lb.dataset.code = code;
  lb.dataset.name = p.name;
  lb.showModal();
});
document.getElementById('lightboxClose').addEventListener('click', () => lb.close());
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
document.getElementById('lightboxOrder').addEventListener('click', () => {
  message.value = `I would like to order style ${lb.dataset.code} (${lb.dataset.name}).\nMy measurements / fabric preference: `;
  lb.close();
});

// Header shadow + mobile menu
const header = document.querySelector('.header');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

const toggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
const setMenu = open => {
  nav.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Highlight current section in nav
const links = [...nav.querySelectorAll('a:not(.btn)')];
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    links.forEach(l => l.classList.toggle('is-current', l.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach(l => { const s = document.querySelector(l.getAttribute('href')); if (s) spy.observe(s); });

// Reveal on scroll (staggered within siblings)
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target;
    const sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.transitionDelay = Math.min(sibs.indexOf(el), 6) * 70 + 'ms';
    el.classList.add('is-in');
    io.unobserve(el);
  });
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Count-up stats
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const counter = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target;
    counter.unobserve(el);
    const end = +el.dataset.count;
    if (reduce) return;
    const start = end > 1000 ? end - 30 : 0;
    const t0 = performance.now();
    const tick = now => {
      const k = Math.min((now - t0) / 1400, 1);
      el.textContent = Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}, { threshold: .6 });
document.querySelectorAll('[data-count]').forEach(el => counter.observe(el));

// Contact form: validate, then open the visitor's mail app (static site, no backend)
const form = document.getElementById('contactForm');
const status = document.getElementById('formStatus');
form.addEventListener('submit', e => {
  e.preventDefault();
  let firstBad = null;
  form.querySelectorAll('[required]').forEach(input => {
    const bad = !input.value.trim() || (input.type === 'email' && !input.checkValidity());
    input.closest('.field').classList.toggle('has-error', bad);
    input.setAttribute('aria-invalid', bad);
    if (bad && !firstBad) firstBad = input;
  });
  if (firstBad) {
    status.className = 'form__status is-error';
    status.textContent = 'Please fill in your name, a valid email and your request.';
    firstBad.focus();
    return;
  }
  const d = new FormData(form);
  const body = `Name: ${d.get('name')}\nEmail: ${d.get('email')}\nPhone: ${d.get('tel')}\nAddress: ${d.get('address')}\n\n${d.get('message')}`;
  window.location.href = `mailto:thangloi@thangloi-hoian.com?subject=${encodeURIComponent('Request from website: ' + d.get('name'))}&body=${encodeURIComponent(body)}`;
  status.className = 'form__status is-ok';
  status.textContent = 'Your email app is opening with the request filled in.';
});

document.getElementById('year').textContent = new Date().getFullYear();

// Hero banner slider (auto-advances every 6s, pauses on hover/focus, off for reduced motion)
const slides = [...document.querySelectorAll('.hero__slide')];
const dots = [...document.querySelectorAll('.hero__dots button')];
let current = 0, timer = null;
const show = n => {
  current = (n + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle('is-active', i === current));
  dots.forEach((d, i) => { d.classList.toggle('is-active', i === current); d.setAttribute('aria-current', i === current); });
};
const play = () => { if (!reduce) { clearInterval(timer); timer = setInterval(() => show(current + 1), 6000); } };
dots.forEach((d, i) => d.addEventListener('click', () => { show(i); play(); }));
const hero = document.querySelector('.hero');
hero.addEventListener('mouseenter', () => clearInterval(timer));
hero.addEventListener('mouseleave', play);
show(0); play();
