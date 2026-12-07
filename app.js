/* Jayesh — Portfolio · UI behaviour (cursor, nav, reveals, tilt, counters, contact) */
(() => {
  'use strict';

  // ---- edit these ----
  const CONFIG = {
    email: 'jayeshsawlani123@gmail.com',
    // public profiles — leave '' for one you haven't shared yet (it shows as "coming soon")
    github: 'https://github.com/JayeshSawlani',
    stackoverflow: '',
    twitter: '',
    instagram: 'https://www.instagram.com/be.__.cool__/',
    linkedin: 'https://www.linkedin.com/in/jayesh-sawlani-1493b6211',
  };

  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // ---- intro lock: page can't scroll until the opening animation finishes ----
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  const unlock = () => { root.classList.remove('intro-lock'); root.classList.add('intro-ui', 'intro-done'); };
  addEventListener('intro:done', unlock, { once: true });
  setTimeout(() => { if (root.classList.contains('intro-lock')) unlock(); }, 12000); // safety net

  // ---- custom cursor ----
  if (finePointer && !reduce) {
    root.classList.add('has-cursor');
    const dot = $('.cursor-dot'), ring = $('.cursor-ring');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; root.classList.remove('cursor-hide'); }, { passive: true });
    document.addEventListener('pointerleave', () => root.classList.add('cursor-hide'));
    const HOVER = 'a, button, [data-hover], [data-tilt], .tag, #game, .row';
    document.addEventListener('pointerover', (e) => { if (e.target.closest(HOVER)) root.classList.add('cursor-hover'); });
    document.addEventListener('pointerout', (e) => {
      const from = e.target.closest(HOVER), to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(HOVER);
      if (from && !to) root.classList.remove('cursor-hover');
    });
    (function loop() {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      dot.style.transform = `translate(${x}px, ${y}px)`;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();
  }

  // ---- nav: scrolled state, active link, mobile menu ----
  const nav = $('#nav'), menuBtn = $('#menuBtn');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(open));
  });
  $$('#navLinks a').forEach((a) => a.addEventListener('click', () => { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }));

  const links = Object.fromEntries($$('[data-nav]').map((a) => [a.dataset.nav, a]));
  const setActive = (id) => Object.entries(links).forEach(([k, a]) => a.classList.toggle('active', k === id));
  setActive('home');
  const sections = $$('main > section[id]');
  const spy = () => {
    const mid = innerHeight * 0.4; let cur = 'home';
    for (const s of sections) if (s.getBoundingClientRect().top <= mid) cur = s.id;
    setActive(cur);
  };
  addEventListener('scroll', spy, { passive: true });

  // ---- reveal on scroll ----
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  // ---- marquee rows (content duplicated so the loop is seamless) ----
  $$('[data-marquee]').forEach((track) => {
    const items = track.dataset.marquee.split(',');
    const html = items.map((t) => `<span class="tag">${t}</span>`).join('');
    track.innerHTML = html + html;
    track.lastElementChild && [...track.children].slice(items.length).forEach((el) => el.setAttribute('aria-hidden', 'true'));
  });

  // ---- "WHAT I CAN DO" slides sideways with scroll ----
  const big = $('#bigLine');
  if (big && !reduce) {
    const move = () => {
      const r = big.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = 1 - (r.top + r.height) / (innerHeight + r.height); // 0 → 1 while on screen
      big.style.transform = `translateX(${(0.12 - p * 0.42) * 100}vw)`;
    };
    addEventListener('scroll', move, { passive: true }); addEventListener('resize', move); move();
  }

  // ---- counters ----
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      const el = e.target, end = +el.dataset.count, dur = 1400, t0 = performance.now();
      if (reduce || end === 0) { el.textContent = end; return; }
      const step = (now) => { const p = Math.min(1, (now - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => cio.observe(el));

  // ---- health grid mock ----
  const hg = $('#healthGrid');
  if (hg) {
    const bad = new Set([11, 29]);
    hg.innerHTML = Array.from({ length: 32 }, (_, i) => `<i class="${bad.has(i) ? 'x' : ''}" style="--i:${i}">${bad.has(i) ? '✘' : '✔'}</i>`).join('');
  }

  // ---- 3D tilt + glare on project cards ----
  if (finePointer && !reduce) {
    $$('[data-tilt]').forEach((card) => {
      let raf = 0;
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.classList.add('tilting');
          card.style.transform = `rotateX(${(0.5 - py) * 9}deg) rotateY(${(px - 0.5) * 11}deg) translateZ(0)`;
          card.style.setProperty('--mx', `${px * 100}%`); card.style.setProperty('--my', `${py * 100}%`);
        });
      });
      card.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); card.classList.remove('tilting'); card.style.transform = ''; });
    });
  }

  // ---- contact ----
  $$('[data-email-link]').forEach((a) => (a.href = `mailto:${CONFIG.email}`));
  $$('[data-email-text]').forEach((a) => (a.textContent = CONFIG.email));
  const toast = $('#toast'); let tt;
  const say = (msg) => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 1800); };
  $$('[data-copy-email]').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(CONFIG.email); say('Email copied ✔'); }
    catch { say(CONFIG.email); }
  }));
  const ICONS = {
    linkedin: '<svg viewBox="0 0 24 24"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.6c0-1.3 0-3-1.9-3s-2.2 1.5-2.2 2.9V21H9z"/></svg>',
    github: '<svg viewBox="0 0 24 24"><path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.7 1.7.3 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><path d="M2 5h20v14H2zm2 2v.5l8 5 8-5V7zm16 2.8-8 5-8-5V17h16z"/></svg>',
    stackoverflow: '<svg viewBox="0 0 24 24"><path d="M17.4 21.3v-5.4h1.8V23H3v-7.1h1.8v5.4z"/><path d="m6.8 15.4 8.8 1.8.4-1.7-8.8-1.9zm1.2-4.2 8.2 3.8.7-1.6-8.2-3.8zm2.3-4 6.9 5.8 1.1-1.4-6.9-5.8zM14.8 2.6l-1.4 1.1 5.4 7.2 1.4-1.1zM6.6 19.5h9v-1.8h-9z"/></svg>',
    twitter: '<svg viewBox="0 0 24 24"><path d="M23.6 4.6a9.7 9.7 0 0 1-2.8.8 4.9 4.9 0 0 0 2.1-2.7 9.8 9.8 0 0 1-3.1 1.2 4.9 4.9 0 0 0-8.4 4.5A13.9 13.9 0 0 1 1.3 3.2a4.9 4.9 0 0 0 1.5 6.6A4.9 4.9 0 0 1 .6 9.2v.1a4.9 4.9 0 0 0 3.9 4.8 4.9 4.9 0 0 1-2.2.1 4.9 4.9 0 0 0 4.6 3.4A9.9 9.9 0 0 1 0 19.6a13.9 13.9 0 0 0 7.5 2.2c9.1 0 14-7.5 14-14v-.6a10 10 0 0 0 2.1-2.6z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9-.1-1.3-.1-1.6-.1-4.8s0-3.6.1-4.8C2.4 4 3.9 2.4 7.2 2.3c1.2-.1 1.6-.1 4.8-.1zM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7 1.2.1 1.6.1 4.9.1s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z"/></svg>',
  };
  const PROFILES = [['github', 'GitHub'], ['stackoverflow', 'Stack Overflow'], ['twitter', 'Twitter'], ['instagram', 'Instagram'], ['linkedin', 'LinkedIn']];
  const link = (k, label, cls = '') => {
    const href = CONFIG[k];
    return href
      ? `<a class="${cls}" href="${href}" target="_blank" rel="noopener" aria-label="${label}" data-label="${label}">${ICONS[k]}</a>`
      : `<span class="${cls} soon" aria-label="${label} — coming soon" data-label="${label} · soon">${ICONS[k]}</span>`;
  };
  // right-hand fixed bar
  const side = $('#sideSocial');
  if (side) side.innerHTML = `<span class="side-line"></span>${PROFILES.map(([k, l]) => link(k, l, 'side-link')).join('')}<span class="side-line"></span>`;
  // contact card icons (only the profiles that have a link) + email
  $('#socials').innerHTML = PROFILES.filter(([k]) => CONFIG[k]).map(([k, l]) => link(k, l)).join('')
    + `<a href="mailto:${CONFIG.email}" aria-label="Email" data-label="Email">${ICONS.mail}</a>`;

  $('#year').textContent = new Date().getFullYear();
})();
