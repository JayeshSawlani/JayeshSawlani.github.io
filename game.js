/* Jayesh — Portfolio · "Break it if you can" (5×7 bitmap-font breakout) */
(() => {
  'use strict';
  const LINES = ['BUILT TO', 'AUTOMATE'];
  const FONT = {
    A: ['01110','10001','10001','11111','10001','10001','10001'],
    B: ['11110','10001','10001','11110','10001','10001','11110'],
    E: ['11111','10000','10000','11110','10000','10000','11111'],
    I: ['01110','00100','00100','00100','00100','00100','01110'],
    J: ['00111','00010','00010','00010','00010','10010','01100'],
    L: ['10000','10000','10000','10000','10000','10000','11111'],
    M: ['10001','11011','10101','10101','10001','10001','10001'],
    O: ['01110','10001','10001','10001','10001','10001','01110'],
    T: ['11111','00100','00100','00100','00100','00100','00100'],
    U: ['10001','10001','10001','10001','10001','10001','01110'],
    Y: ['10001','10001','01010','00100','00100','00100','00100'],
    ' ': ['00000','00000','00000','00000','00000','00000','00000'],
  };

  const cvs = document.getElementById('game');
  if (!cvs) return;
  const ctx = cvs.getContext('2d');
  const scoreEl = document.getElementById('gScore');
  const ballEls = [...document.querySelectorAll('#gBalls i')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, dpr = 1, cell = 10;
  let bricks = [], parts = [];
  let state = 'ready', score = 0, lives = 3;
  const paddle = { x: 0, w: 120, h: 9, y: 0 };
  const ball = { x: 0, y: 0, vx: 0, vy: 0, r: 6, sp: 420 };
  const keys = { l: false, r: false };
  let pointerX = null, hover = false, inView = false, running = false, last = 0;

  // grid-coordinate bricks (survive resizes)
  function makeBricks() {
    bricks = [];
    LINES.forEach((line, li) => {
      [...line].forEach((ch, ci) => {
        (FONT[ch] || FONT[' ']).forEach((row, ry) => [...row].forEach((b, rx) => {
          if (b === '1') bricks.push({ li, gx: ci * 6 + rx, gy: ry, alive: true, x: 0, y: 0, s: 0, cols: line.length * 6 - 1 });
        }));
      });
    });
  }

  function layout() {
    const r = cvs.parentElement.getBoundingClientRect();
    W = Math.max(280, r.width);
    H = Math.round(Math.max(320, Math.min(W * 0.58, 600)));
    dpr = Math.min(devicePixelRatio || 1, 2);
    cvs.width = Math.round(W * dpr); cvs.height = Math.round(H * dpr); cvs.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const maxCols = Math.max(...LINES.map((l) => l.length * 6 - 1));
    cell = Math.min((W * 0.86) / maxCols, 15);
    const top = H * 0.11;
    bricks.forEach((b) => {
      const left = (W - b.cols * cell) / 2;
      b.x = left + b.gx * cell; b.y = top + (b.li * 9 + b.gy) * cell; b.s = cell * 0.8;
    });
    paddle.w = Math.max(80, Math.min(170, W * 0.15)); paddle.y = H - 30;
    paddle.x = Math.min(Math.max(paddle.x || W / 2, paddle.w / 2), W - paddle.w / 2);
    ball.r = Math.max(5, Math.min(7, W / 140)); ball.sp = Math.max(380, Math.min(640, W * 0.62));
    if (state !== 'playing') stick();
    draw();
  }

  function stick() { ball.x = paddle.x; ball.y = paddle.y - ball.r - 2; ball.vx = ball.vy = 0; }
  function launch() {
    if (state === 'over' || state === 'won') return reset();
    if (state !== 'ready') return;
    const a = (Math.random() * 0.6 - 0.3);
    ball.vx = Math.sin(a) * ball.sp; ball.vy = -Math.cos(a) * ball.sp; state = 'playing';
  }
  function reset() {
    makeBricks(); parts = []; score = 0; lives = 3; state = 'ready'; layout(); hud();
  }
  function hud() {
    scoreEl.textContent = score;
    ballEls.forEach((el, i) => el.classList.toggle('lost', i >= lives));
  }

  function burst(x, y, s) {
    if (reduce) return;
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 180;
      parts.push({ x: x + s / 2, y: y + s / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 1, red: Math.random() < 0.45, sz: 1.5 + Math.random() * 2.5 });
    }
  }

  function update(dt) {
    // paddle
    const target = pointerX != null ? pointerX : paddle.x + ((keys.r ? 1 : 0) - (keys.l ? 1 : 0)) * W * 1.25 * dt;
    paddle.x += (target - paddle.x) * (pointerX != null ? Math.min(1, dt * 22) : 1);
    paddle.x = Math.min(Math.max(paddle.x, paddle.w / 2), W - paddle.w / 2);

    if (state === 'ready') stick();
    if (state === 'playing') {
      const steps = Math.ceil((Math.hypot(ball.vx, ball.vy) * dt) / (ball.r * 0.8));
      const h = dt / steps;
      for (let s = 0; s < steps && state === 'playing'; s++) step(h);
    }
    // particles
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.6;
      if (p.life <= 0) parts.splice(i, 1);
    }
  }

  function step(h) {
    const px = ball.x, py = ball.y;
    ball.x += ball.vx * h; ball.y += ball.vy * h;
    const r = ball.r;
    if (ball.x < r) { ball.x = r; ball.vx = Math.abs(ball.vx); }
    if (ball.x > W - r) { ball.x = W - r; ball.vx = -Math.abs(ball.vx); }
    if (ball.y < r) { ball.y = r; ball.vy = Math.abs(ball.vy); }

    // paddle
    const pl = paddle.x - paddle.w / 2, pt = paddle.y;
    if (ball.vy > 0 && ball.y + r >= pt && ball.y - r <= pt + paddle.h && ball.x >= pl - r && ball.x <= pl + paddle.w + r) {
      const hit = Math.min(1, Math.max(-1, (ball.x - paddle.x) / (paddle.w / 2)));
      const a = hit * (Math.PI / 3), sp = Math.hypot(ball.vx, ball.vy);
      ball.vx = Math.sin(a) * sp; ball.vy = -Math.abs(Math.cos(a) * sp); ball.y = pt - r - 0.5;
    }

    // floor
    if (ball.y - r > H) {
      lives--; hud();
      if (lives <= 0) { state = 'over'; } else { state = 'ready'; stick(); }
      return;
    }

    // bricks
    for (const b of bricks) {
      if (!b.alive) continue;
      const cx = Math.max(b.x, Math.min(ball.x, b.x + b.s)), cy = Math.max(b.y, Math.min(ball.y, b.y + b.s));
      const dx = ball.x - cx, dy = ball.y - cy;
      if (dx * dx + dy * dy > r * r) continue;
      b.alive = false; score += 10; hud(); burst(b.x, b.y, b.s);
      const wasOutX = px + r <= b.x || px - r >= b.x + b.s;
      const wasOutY = py + r <= b.y || py - r >= b.y + b.s;
      if (wasOutX && !wasOutY) ball.vx = -ball.vx; else ball.vy = -ball.vy;
      ball.x = px; ball.y = py;
      const sp = Math.min(Math.hypot(ball.vx, ball.vy) * 1.004, ball.sp * 1.6), ang = Math.atan2(ball.vy, ball.vx);
      ball.vx = Math.cos(ang) * sp; ball.vy = Math.sin(ang) * sp;
      if (!bricks.some((k) => k.alive)) state = 'won';
      break;
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    // bricks
    ctx.fillStyle = '#f1f1f5';
    for (const b of bricks) if (b.alive) ctx.fillRect(b.x, b.y, b.s, b.s);
    // ghost outline of broken bricks
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1;
    for (const b of bricks) if (!b.alive) ctx.strokeRect(b.x + 0.5, b.y + 0.5, b.s - 1, b.s - 1);
    // particles
    for (const p of parts) {
      ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.red ? '#ff2d2d' : '#ffffff';
      ctx.fillRect(p.x, p.y, p.sz, p.sz);
    }
    ctx.globalAlpha = 1;
    // paddle
    const g = ctx.createLinearGradient(paddle.x - paddle.w / 2, 0, paddle.x + paddle.w / 2, 0);
    g.addColorStop(0, '#ff2d2d'); g.addColorStop(1, '#ff6a3c');
    ctx.fillStyle = g; ctx.shadowColor = 'rgba(255,45,45,.7)'; ctx.shadowBlur = 18;
    roundRect(paddle.x - paddle.w / 2, paddle.y, paddle.w, paddle.h, paddle.h / 2); ctx.fill();
    // ball
    ctx.fillStyle = '#ff3b30'; ctx.shadowBlur = 22;
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    // messages
    let msg = '', sub = '';
    if (state === 'ready') { msg = lives === 3 && score === 0 ? 'Click or press Space to launch' : `${lives} ball${lives > 1 ? 's' : ''} left · click to launch`; }
    if (state === 'over') { msg = 'Game over'; sub = `Score ${score} · click to try again`; }
    if (state === 'won') { msg = 'You broke it all ✔'; sub = `Score ${score} · click to play again`; }
    if (msg) {
      ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
      ctx.font = `700 ${Math.max(13, Math.min(18, W / 48))}px "JetBrains Mono", monospace`;
      ctx.fillText(msg.toUpperCase(), W / 2, H * 0.78);
      if (sub) { ctx.fillStyle = '#8d8d98'; ctx.font = `500 ${Math.max(11, Math.min(14, W / 60))}px "JetBrains Mono", monospace`; ctx.fillText(sub, W / 2, H * 0.78 + 26); }
    }
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.033, (now - last) / 1000 || 0); last = now;
    update(dt); draw();
    requestAnimationFrame(loop);
  }
  function setRunning(on) {
    if (on === running) return; running = on;
    if (on) { last = performance.now(); requestAnimationFrame(loop); }
  }

  // ---- input ----
  const toX = (e) => { const r = cvs.getBoundingClientRect(); return (e.clientX - r.left) * (W / r.width); };
  cvs.addEventListener('pointermove', (e) => { pointerX = toX(e); });
  cvs.addEventListener('pointerenter', () => { hover = true; });
  cvs.addEventListener('pointerleave', () => { hover = false; pointerX = null; });
  cvs.addEventListener('pointerdown', (e) => { pointerX = toX(e); cvs.focus({ preventScroll: true }); launch(); });
  const owns = () => inView && (hover || document.activeElement === cvs);
  addEventListener('keydown', (e) => {
    if (!owns()) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.l = true; pointerX = null; e.preventDefault(); }
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.r = true; pointerX = null; e.preventDefault(); }
    else if (e.key === ' ' || e.key === 'Enter') { launch(); e.preventDefault(); }
  });
  addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.l = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.r = false;
  });
  document.getElementById('gReset').addEventListener('click', reset);

  new IntersectionObserver(([e]) => { inView = e.isIntersecting; setRunning(inView); }, { threshold: 0.05 }).observe(cvs);
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); });

  makeBricks(); layout(); hud();
  // re-measure text once webfonts load (message font)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
})();
