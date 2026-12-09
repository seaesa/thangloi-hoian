document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Sticky header: after scrolling past the header, it docks to the top and hides the top bar
const header = $('#header');
const onScroll = () => {
  header.classList.toggle('header-fixed', scrollY > 160);
  $('.back-to-top').classList.toggle('show', scrollY > 600);
};
onScroll();
addEventListener('scroll', onScroll, { passive: true });

// Mobile menu
const toggle = $('#menuToggle'), nav = $('#nav');
const setMenu = open => {
  nav.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', open);
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
$$('.nav > li').forEach(li => {
  const a = li.firstElementChild;
  if (!li.querySelector('.submnu')) return;
  a.addEventListener('click', e => {
    if (getComputedStyle(toggle).display === 'none') return; // desktop: hover menu
    if (!li.classList.contains('sub-open')) { e.preventDefault(); li.classList.add('sub-open'); }
  });
});
$$('.nav a').forEach(a => a.addEventListener('click', () => {
  if (a.closest('.submnu') || !a.parentElement.querySelector('.submnu')) setMenu(false);
}));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

// Home slideshow (auto every 5s, arrows, dots)
(() => {
  const root = $('#slideHome'), slides = $$('.slide', root), dotsBox = $('.slide-dots', root);
  let i = 0, timer;
  slides.forEach((_, n) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Slide ' + (n + 1));
    b.addEventListener('click', () => { go(n); play(); });
    dotsBox.append(b);
  });
  const dots = $$('button', dotsBox);
  const go = n => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
    dots.forEach((d, k) => d.classList.toggle('is-active', k === i));
  };
  const play = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(i + 1), 5000); };
  $('.homeslide-prev', root).addEventListener('click', () => { go(i - 1); play(); });
  $('.homeslide-next', root).addEventListener('click', () => { go(i + 1); play(); });
  go(0); play();
})();

// Galleries: big image + thumbnail strip (like the reference's gallery-top / gallery-thumbs)
const galleries = {
  fashion: Array.from({ length: 12 }, (_, k) => {
    const code = 'DR' + String(k + 1).padStart(2, '0');
    return { img: `assets/img/p${k + 1}.jpg`, name: code, alt: `Dress ${code}` };
  }),
  journey: [
    { img: 'assets/img/silkworm-cocoons.jpg', name: 'Silkworms', alt: 'Silkworm cocoons' },
    { img: 'assets/img/silk-weaving.jpg', name: 'Weaving', alt: 'Silk weaving on a traditional loom' },
    { img: 'assets/img/silk-fabrics.jpg', name: 'Silk fabrics', alt: 'Silk fabrics' },
    { img: 'assets/img/sewing-machine.jpg', name: 'Tailoring', alt: 'Tailoring workshop' },
    { img: 'assets/img/embroidery.jpg', name: 'Embroidery', alt: 'Hand embroidery' },
    { img: 'assets/img/ao-dai.jpg', name: 'Áo dài', alt: 'Silk áo dài' },
  ],
};
$$('[data-gallery]').forEach(root => {
  const items = galleries[root.dataset.gallery];
  const big = $('.gallery-big', root), name = $('.gallery-name', root);
  const track = $('.thumbs-track', root), prev = $('.thumb-prev', root), next = $('.thumb-next', root);
  track.innerHTML = items.map((it, k) => `
    <button class="thumb" data-k="${k}" aria-label="Show ${it.name}">
      <div class="img-shine"><img src="${it.img}" alt="" loading="lazy"></div>
      <div class="pro-cat-name">${it.name}</div>
    </button>`).join('');
  const thumbs = $$('.thumb', track);
  let cur = 0, offset = 0;
  const perView = () => Math.round(track.parentElement.clientWidth / thumbs[0].getBoundingClientRect().width) || 1;
  const slideTo = o => {
    offset = Math.max(0, Math.min(o, items.length - perView()));
    const w = thumbs[0].getBoundingClientRect().width + 6;
    track.style.transform = `translateX(${-offset * w}px)`;
    prev.disabled = offset === 0;
    next.disabled = offset >= items.length - perView();
  };
  const show = k => {
    cur = k;
    const it = items[k];
    big.classList.add('is-fading');
    setTimeout(() => { big.src = it.img; big.alt = it.alt; name.textContent = it.name; big.classList.remove('is-fading'); }, reduce ? 0 : 250);
    thumbs.forEach((t, n) => t.classList.toggle('is-active', n === k));
    if (k < offset || k >= offset + perView()) slideTo(k);
  };
  thumbs.forEach(t => t.addEventListener('click', () => show(+t.dataset.k)));
  prev.addEventListener('click', () => slideTo(offset - 1));
  next.addEventListener('click', () => slideTo(offset + 1));
  addEventListener('resize', () => slideTo(offset));
  show(0); slideTo(0);
  const order = $('[data-order]', root);
  if (order) order.addEventListener('click', () => {
    $('#message').value = `I would like to order style ${items[cur].name}.\nMy measurements / fabric preference: `;
  });
});

// Tabs in the dark band
const tabs = $$('.tab-title'), panes = $$('.tab-content');
const openTab = k => {
  tabs.forEach((t, n) => { t.classList.toggle('tab-active', n === k); t.setAttribute('aria-selected', n === k); });
  panes.forEach((p, n) => p.classList.toggle('is-active', n === k));
};
tabs.forEach((t, k) => t.addEventListener('click', () => openTab(k)));
$$('[data-tab]').forEach(a => a.addEventListener('click', () => openTab(+a.dataset.tab)));

// Fade-up on scroll (AOS-like)
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('aos-in'); io.unobserve(e.target); }
}), { threshold: .15 });
$$('[data-aos]').forEach(el => io.observe(el));

// Contact form → opens visitor's email app (static site, no backend)
const form = $('#contactForm'), status = $('#formStatus');
form.addEventListener('submit', e => {
  e.preventDefault();
  let bad = null;
  $$('[required]', form).forEach(f => {
    const invalid = !f.value.trim() || (f.type === 'email' && !f.checkValidity());
    f.classList.toggle('has-error', invalid);
    f.setAttribute('aria-invalid', invalid);
    if (invalid && !bad) bad = f;
  });
  if (bad) { status.className = 'err'; status.textContent = 'Please fill in your name, a valid email and the content.'; bad.focus(); return; }
  const d = new FormData(form);
  const body = `Full name: ${d.get('name')}\nAddress: ${d.get('address')}\nTel: ${d.get('tel')}\nEmail: ${d.get('email')}\n\n${d.get('message')}`;
  location.href = `mailto:thangloi@thangloi-hoian.com?subject=${encodeURIComponent('Website request: ' + d.get('name'))}&body=${encodeURIComponent(body)}`;
  status.className = 'ok'; status.textContent = 'Your email app is opening with the request filled in.';
});

$('#year').textContent = new Date().getFullYear();
