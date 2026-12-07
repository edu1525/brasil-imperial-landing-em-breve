/* Construtora Brasil Imperial — animações do site.
   Sem bibliotecas: IntersectionObserver para revelar e um único laço de rolagem
   (requestAnimationFrame) que escreve variáveis CSS; o CSS faz as transformações. */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // Título palavra por palavra
  document.querySelectorAll('[data-split]').forEach((el) => {
    el.classList.add('split');
    const parts = el.innerHTML.split(/(<[^>]+>|\s+)/).filter((p) => p !== '');
    let i = 0;
    el.innerHTML = parts.map((p) => {
      if (/^\s+$/.test(p)) return ' ';
      if (/^<\/[^>]+>$/.test(p)) return p;
      if (/^<br\s*\/?>$/i.test(p)) return p;
      if (/^<[^>]+>$/.test(p)) return p;
      return `<span class="w"><span style="--i:${i++}">${p}</span></span>`;
    }).join('');
    if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', 'fade');
  });

  // Revelar ao entrar na tela
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('[data-reveal]').forEach((el) => (reduce ? el.classList.add('in') : io.observe(el)));

  // Símbolo do herói: desenha o contorno e depois preenche
  document.querySelectorAll('.hero-symbol path').forEach((p) => {
    try { p.style.setProperty('--len', Math.ceil(p.getTotalLength())); } catch (_) { /* SVG sem medida */ }
  });

  // Manifesto: cada palavra acende conforme a rolagem
  const manifesto = document.querySelector('.manifesto');
  let mWords = [];
  if (manifesto) {
    const p = manifesto.querySelector('p');
    p.innerHTML = p.innerHTML.split(/(<em[^>]*>.*?<\/em>|\s+)/).filter(Boolean).map((t) => {
      if (/^\s+$/.test(t)) return ' ';
      const m = t.match(/^<em[^>]*>(.*?)<\/em>$/);
      if (m) return m[1].split(/\s+/).map((w) => `<span class="mw g">${w}</span>`).join(' ');
      return `<span class="mw">${t}</span>`;
    }).join('');
    mWords = [...p.querySelectorAll('.mw')];
  }

  // Galeria horizontal: distância que a faixa anda
  const hs = document.querySelector('.hscroll');
  const track = hs && hs.querySelector('.htrack');
  const measure = () => {
    if (track) hs.style.setProperty('--dist', `${Math.max(0, track.scrollWidth - window.innerWidth)}px`);
  };
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);

  const pinned = [...document.querySelectorAll('[data-pin]')];
  const parallax = [...document.querySelectorAll('[data-par]')];
  const hero = document.querySelector('.hero, .p-hero');
  const nav = document.querySelector('.nav');
  const wa = document.querySelector('.wa-float');
  const cta = document.querySelector('.sticky-cta');
  let lastY = window.scrollY;
  let ticking = false;

  const frame = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = root.scrollHeight - vh;
    root.style.setProperty('--scroll', max > 0 ? (y / max).toFixed(4) : 0);

    if (nav) {
      nav.classList.toggle('scrolled', y > 24);
      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      if (!document.body.classList.contains('menu-open')) {
        if (goingDown && y > vh * 0.9) nav.classList.add('hidden');
        else if (goingUp) nav.classList.remove('hidden');
      }
    }
    if (wa) wa.classList.toggle('show', y > vh * 0.7);
    if (cta) cta.classList.toggle('show', y > vh * 0.7 && y < max - 200);
    lastY = y;

    if (reduce) return;
    if (hero) hero.style.setProperty('--hp', clamp(y / vh).toFixed(4));

    pinned.forEach((sec) => {
      const r = sec.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      const p = clamp(-r.top / (r.height - vh));
      sec.style.setProperty('--p', p.toFixed(4));
      if (sec === manifesto) {
        const n = mWords.length;
        const lit = Math.floor(clamp(p * 1.15) * n);
        mWords.forEach((w, i) => w.classList.toggle('on', i < lit));
      }
    });

    parallax.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const speed = parseFloat(el.dataset.par) || 0.12;
      const center = r.top + r.height / 2 - vh / 2;
      el.style.setProperty('--par', (center * -speed).toFixed(1));
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  frame();

  // Menu do celular
  const menuBtn = document.querySelector('.menu-btn');
  if (menuBtn) {
    const toggle = (open) => {
      document.body.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    };
    menuBtn.addEventListener('click', () => toggle(!document.body.classList.contains('menu-open')));
    document.querySelectorAll('.mobile-menu a').forEach((a) => a.addEventListener('click', () => toggle(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  }

  // Galeria com tela cheia
  const gallery = document.querySelector('.gallery');
  if (gallery) {
    const items = [...gallery.querySelectorAll('button')];
    const lb = document.querySelector('.lightbox');
    const img = lb.querySelector('img');
    const count = lb.querySelector('.lb-count');
    let idx = 0;
    const show = (i) => {
      idx = (i + items.length) % items.length;
      const it = items[idx];
      img.style.opacity = 0;
      const next = new Image();
      next.onload = () => { img.src = next.src; img.alt = it.querySelector('img').alt; img.style.opacity = 1; };
      next.src = it.dataset.full;
      count.textContent = `${idx + 1} de ${items.length}`;
    };
    const open = (i) => { show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; items[idx].focus(); };
    items.forEach((b, i) => b.addEventListener('click', () => open(i)));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
