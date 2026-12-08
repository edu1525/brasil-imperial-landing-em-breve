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

  // Carrossel do acabamento: setas, barra de posição, arrastar com o mouse e um aceno de "deslize"
  const track = document.querySelector('.htrack');
  if (track) {
    const sec = track.closest('section');
    const bar = sec.querySelector('.hbar');
    const prev = sec.querySelector('.harrow[data-dir="-1"]');
    const next = sec.querySelector('.harrow[data-dir="1"]');
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      const vis = track.clientWidth / track.scrollWidth;
      const pos = max > 0 ? track.scrollLeft / max : 0;
      bar.style.setProperty('--hw', `${(vis * 100).toFixed(1)}%`);
      bar.style.setProperty('--hx', `${((pos * (1 - vis)) / vis * 100).toFixed(1)}%`);
      if (prev) prev.disabled = track.scrollLeft < 4;
      if (next) next.disabled = track.scrollLeft > max - 4;
    };
    const step = () => (track.querySelector('.hitem')?.getBoundingClientRect().width || 300) + 16;
    sec.querySelectorAll('.harrow').forEach((b) => b.addEventListener('click', () => {
      track.scrollBy({ left: step() * Number(b.dataset.dir), behavior: reduce ? 'auto' : 'smooth' });
    }));
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
    // Arrastar com o mouse no computador (no celular o dedo já desliza)
    let down = false, x0 = 0, s0 = 0, moved = false;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; x0 = e.clientX; s0 = track.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 4) { moved = true; track.classList.add('drag'); }
      track.scrollLeft = s0 - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = false; track.classList.remove('drag');
      if (moved) track.scrollBy({ left: 0 });
    });
    // Na primeira vez que aparece, a faixa "acena" para mostrar que desliza
    if (!reduce) {
      const hint = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { track.classList.add('nudge'); hint.disconnect(); }
      }, { threshold: 0.6 });
      hint.observe(track);
      track.addEventListener('animationend', () => track.classList.remove('nudge'));
      track.addEventListener('pointerdown', () => track.classList.remove('nudge'));
    }
  }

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

  // Galeria em tela cheia: navegação, zoom (pinça, roda, duplo toque) e rotação
  const gallery = document.querySelector('.gallery');
  const lb = document.querySelector('.lightbox');
  if (gallery && lb) {
    const items = [...gallery.querySelectorAll('button')];
    const stage = lb.querySelector('.lb-stage');
    const img = stage.querySelector('img');
    const cap = lb.querySelector('.lb-cap');
    const count = lb.querySelector('.lb-count');
    const zoomLabel = lb.querySelector('.lb-zoom');
    const btnIn = lb.querySelector('[data-act="in"]');
    const btnOut = lb.querySelector('[data-act="out"]');
    const thumbs = lb.querySelector('.lb-thumbs');
    const MAX = 5;
    let idx = 0, s = 1, r = 0, tx = 0, ty = 0, nw = 0, nh = 0, fw = 0, fh = 0;

    const sideways = () => Math.abs(r % 180) === 90;
    const fit = () => {
      if (!nw) return;
      const W = stage.clientWidth * 0.94, H = stage.clientHeight * 0.96;
      const k = sideways() ? Math.min(W / nh, H / nw) : Math.min(W / nw, H / nh);
      fw = nw * k; fh = nh * k;
      img.style.width = fw + 'px'; img.style.height = fh + 'px';
    };
    const clamp = () => {
      const bw = (sideways() ? fh : fw) * s, bh = (sideways() ? fw : fh) * s;
      const mx = Math.max(0, (bw - stage.clientWidth) / 2), my = Math.max(0, (bh - stage.clientHeight) / 2);
      tx = Math.min(mx, Math.max(-mx, tx)); ty = Math.min(my, Math.max(-my, ty));
    };
    const render = (anim = true) => {
      clamp();
      img.classList.toggle('anim', anim);
      img.style.transform = `translate(${tx}px, ${ty}px) rotate(${r}deg) scale(${s})`;
      zoomLabel.textContent = Math.round(s * 100) + '%';
      btnOut.disabled = s <= 1; btnIn.disabled = s >= MAX;
      stage.classList.toggle('zoomed', s > 1);
    };
    // Zoom mantendo parado o ponto (px, py), medido a partir do centro do palco
    const zoomTo = (ns, px = 0, py = 0, anim = true) => {
      ns = Math.min(MAX, Math.max(1, ns));
      const k = ns / s;
      tx = px - (px - tx) * k; ty = py - (py - ty) * k; s = ns;
      if (s === 1) { tx = 0; ty = 0; }
      render(anim);
    };
    const reset = () => { s = 1; tx = 0; ty = 0; render(true); };
    const rotate = () => { r += 90; s = 1; tx = 0; ty = 0; fit(); render(true); };
    const rel = (x, y) => { const b = stage.getBoundingClientRect(); return [x - b.left - b.width / 2, y - b.top - b.height / 2]; };

    const show = (i) => {
      idx = (i + items.length) % items.length;
      const it = items[idx];
      const src = it.dataset.full;
      r = 0; s = 1; tx = 0; ty = 0;
      img.style.opacity = 0;
      const next = new Image();
      next.onload = () => {
        if (items[idx].dataset.full !== src) return;
        nw = next.naturalWidth; nh = next.naturalHeight;
        img.src = src; fit(); render(false);
        img.style.opacity = 1;
      };
      next.src = src;
      [idx - 1, idx + 1].forEach((j) => { new Image().src = items[(j + items.length) % items.length].dataset.full; });
      cap.textContent = img.alt = it.querySelector('img').alt;
      count.textContent = `${idx + 1} de ${items.length}`;
      thumbBtns.forEach((t, j) => t.classList.toggle('on', j === idx));
      const t = thumbBtns[idx];
      thumbs.scrollTo({ left: t.offsetLeft - (thumbs.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
    };

    const thumbBtns = items.map((it, i) => {
      const t = document.createElement('button');
      t.type = 'button';
      t.setAttribute('aria-label', `Foto ${i + 1}: ${it.querySelector('img').alt}`);
      t.innerHTML = `<img src="${it.querySelector('img').getAttribute('src')}" alt="" loading="lazy">`;
      t.addEventListener('click', () => show(i));
      thumbs.appendChild(t);
      return t;
    });

    const open = (i) => { lb.classList.add('open'); document.body.style.overflow = 'hidden'; show(i); lb.querySelector('.lb-close').focus(); };
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; items[idx].focus(); };
    items.forEach((b, i) => b.addEventListener('click', () => open(i)));
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lb-next').addEventListener('click', () => show(idx + 1));
    btnIn.addEventListener('click', () => zoomTo(s * 1.6));
    btnOut.addEventListener('click', () => zoomTo(s / 1.6));
    lb.querySelector('[data-act="rotate"]').addEventListener('click', rotate);
    lb.querySelector('[data-act="reset"]').addEventListener('click', () => { r = 0; fit(); reset(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === '+' || e.key === '=') zoomTo(s * 1.6);
      else if (e.key === '-') zoomTo(s / 1.6);
      else if (e.key === 'r' || e.key === 'R') rotate();
      else if (e.key === '0') reset();
    });
    window.addEventListener('resize', () => { if (lb.classList.contains('open')) { fit(); render(false); } });

    // Roda do mouse / pinça do trackpad
    stage.addEventListener('wheel', (e) => {
      e.preventDefault();
      const [px, py] = rel(e.clientX, e.clientY);
      zoomTo(s * Math.exp(-e.deltaY * 0.0015), px, py, false);
    }, { passive: false });

    // Toque e mouse: pinça, arrastar (com zoom), deslizar (sem zoom), duplo toque
    const pts = new Map();
    let start = null, moved = false, lastTap = 0;
    const begin = () => {
      const p = [...pts.values()];
      if (p.length >= 2) {
        const [a, b] = p;
        start = { pinch: true, d: Math.hypot(a.x - b.x, a.y - b.y) || 1, m: rel((a.x + b.x) / 2, (a.y + b.y) / 2), s, tx, ty };
      } else if (p.length === 1) {
        start = { x: p[0].x, y: p[0].y, tx, ty };
      } else start = null;
    };
    stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.lb-btn') || (e.pointerType === 'mouse' && e.button !== 0)) return;
      stage.setPointerCapture(e.pointerId);
      if (!pts.size) moved = false;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      begin();
    });
    stage.addEventListener('pointermove', (e) => {
      if (!pts.has(e.pointerId) || !start) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const p = [...pts.values()];
      if (start.pinch && p.length >= 2) {
        const [a, b] = p;
        const m = rel((a.x + b.x) / 2, (a.y + b.y) / 2);
        const ns = Math.min(MAX, Math.max(1, start.s * Math.hypot(a.x - b.x, a.y - b.y) / start.d));
        const k = ns / start.s;
        s = ns; tx = m[0] - (start.m[0] - start.tx) * k; ty = m[1] - (start.m[1] - start.ty) * k;
        moved = true; render(false);
      } else if (!start.pinch) {
        const dx = e.clientX - start.x, dy = e.clientY - start.y;
        if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
        if (s > 1) { tx = start.tx + dx; ty = start.ty + dy; render(false); }
        else if (moved) { img.classList.remove('anim'); img.style.transform = `translate(${dx}px, 0) rotate(${r}deg)`; }
      }
    });
    const end = (e) => {
      if (!pts.has(e.pointerId)) return;
      const st = start;
      pts.delete(e.pointerId);
      if (pts.size) { begin(); return; }
      start = null;
      if (!st || st.pinch) { render(true); return; }
      const dx = e.clientX - st.x;
      if (moved) {
        if (s === 1 && Math.abs(dx) > 60) show(idx + (dx < 0 ? 1 : -1));
        else if (s === 1) render(true);
        return;
      }
      const now = Date.now();
      if (now - lastTap < 320) {
        lastTap = 0;
        const [px, py] = rel(e.clientX, e.clientY);
        if (s > 1) reset(); else zoomTo(2.5, px, py);
      } else {
        lastTap = now;
        if (e.pointerType === 'mouse' && e.target === stage && s === 1) close();
      }
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
  }

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();
})();
