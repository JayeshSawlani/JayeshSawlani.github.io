/* Jayesh — Portfolio · live artwork for the project cards (Canvas 2D)
   Each card has <canvas class="pviz"> and data-viz="<name>". A renderer draws one frame from
   state s: { w, h, t (time, speeds up on hover), hover 0..1, px/py (pointer 0..1 inside card) }.
   Animations only run while the card is on screen. */
(() => {
  'use strict';
  const RED = '255,45,45', ORANGE = '255,106,60', WHITE = '240,240,246';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(hover: none)').matches;
  const TAU = Math.PI * 2;
  const rgba = (c, a) => `rgba(${c},${a})`;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function glowDot(ctx, x, y, r, c, a = 1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
    g.addColorStop(0, rgba(c, 0.9 * a)); g.addColorStop(0.25, rgba(c, 0.35 * a)); g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba('255,255,255', a); ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, TAU); ctx.fill();
  }
  function bloom(ctx, x, y, r, c, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // visual area = space above the glass panel on desktop, whole canvas on mobile
  const area = (s) => ({ x: 0, y: 40, w: s.w, h: s.h - (s.panel || 0) - 40 });

  const R = {};

  // ---------- 01 ATOM: atom + voice ring ----------
  R.atom = {
    init(s) { s.motes = Array.from({ length: 50 }, () => ({ a: rnd(0, TAU), r: rnd(0.9, 2.4), sp: rnd(0.05, 0.2), z: rnd(0.3, 1) })); },
    draw(ctx, s) {
      const A = area(s), cx = A.w * 0.5 + (s.px - 0.5) * 36, cy = A.y + A.h * 0.5 + (s.py - 0.5) * 24;
      const R0 = Math.min(A.w, A.h) * 0.13, t = s.t, h = s.hover;
      bloom(ctx, cx, cy, R0 * (5 + h), RED, 0.22 + h * 0.15);
      for (const m of s.motes) {
        const a = m.a + t * m.sp, rr2 = R0 * (2 + m.r * 1.6);
        ctx.fillStyle = rgba(WHITE, 0.25 * m.z); ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2 * 0.6, 1.1 * m.z, 0, TAU); ctx.fill();
      }
      // voice ring
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let i = 0; i <= 160; i++) {
          const a = (i / 160) * TAU;
          const r = R0 * (1.5 + k * 0.18) + Math.sin(a * 6 + t * 3 + k) * R0 * 0.07 * (1 + h * 2.2) + Math.sin(a * 13 - t * 5) * R0 * 0.035 * (1 + h * 2.2);
          const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.strokeStyle = k ? rgba(RED, 0.5) : rgba(WHITE, 0.45); ctx.lineWidth = k ? 1 : 1.4; ctx.stroke();
      }
      // orbits + electrons
      for (let k = 0; k < 3; k++) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(k * TAU / 3 + t * 0.08);
        const rx = R0 * 2.9, ry = R0 * 0.95;
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.strokeStyle = rgba(WHITE, 0.16 + h * 0.1); ctx.lineWidth = 1; ctx.stroke();
        const a = t * (1.1 + k * 0.35) + k * 2;
        glowDot(ctx, Math.cos(a) * rx, Math.sin(a) * ry, 3.2, k === 0 ? RED : k === 1 ? ORANGE : WHITE);
        ctx.restore();
      }
      // core
      const g = ctx.createRadialGradient(cx - R0 * 0.3, cy - R0 * 0.3, 0, cx, cy, R0);
      g.addColorStop(0, '#fff'); g.addColorStop(0.35, rgba('255,120,110', 1)); g.addColorStop(1, rgba(RED, 0.9));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R0 * (0.62 + Math.sin(t * 2.4) * 0.03 + h * 0.06), 0, TAU); ctx.fill();
    },
  };

  // ---------- 02 CONSCIENCE: network + shield + blockchain ----------
  R.chain = {
    init(s) { s.nodes = Array.from({ length: 30 }, () => ({ x: Math.random(), y: Math.random(), vx: rnd(-0.01, 0.01), vy: rnd(-0.01, 0.01) })); },
    draw(ctx, s, dt) {
      const A = area(s), t = s.t, h = s.hover;
      // drifting network
      const pts = s.nodes.map((n) => {
        n.x += n.vx * dt; n.y += n.vy * dt; if (n.x < 0 || n.x > 1) n.vx *= -1; if (n.y < 0 || n.y > 1) n.vy *= -1;
        return [A.x + n.x * A.w + (s.px - 0.5) * 14, A.y + n.y * A.h + (s.py - 0.5) * 10];
      });
      const md = Math.min(A.w, A.h) * 0.3;
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        if (d < md) { ctx.strokeStyle = rgba(WHITE, (1 - d / md) * 0.12); ctx.beginPath(); ctx.moveTo(...pts[i]); ctx.lineTo(...pts[j]); ctx.stroke(); }
      }
      for (const p of pts) { ctx.fillStyle = rgba(WHITE, 0.35); ctx.fillRect(p[0] - 1, p[1] - 1, 2, 2); }
      // shield
      const sx = A.w * 0.5, sy = A.y + A.h * 0.3, S = Math.min(A.w, A.h) * 0.17 * (1 + h * 0.06);
      bloom(ctx, sx, sy, S * 2.4, RED, 0.18 + 0.1 * Math.sin(t * 2) + h * 0.1);
      ctx.beginPath(); ctx.moveTo(sx, sy - S); ctx.quadraticCurveTo(sx + S * 0.9, sy - S * 0.8, sx + S * 0.85, sy - S * 0.55);
      ctx.quadraticCurveTo(sx + S * 0.8, sy + S * 0.6, sx, sy + S); ctx.quadraticCurveTo(sx - S * 0.8, sy + S * 0.6, sx - S * 0.85, sy - S * 0.55);
      ctx.quadraticCurveTo(sx - S * 0.9, sy - S * 0.8, sx, sy - S); ctx.closePath();
      ctx.fillStyle = rgba('20,20,26', 0.85); ctx.fill(); ctx.strokeStyle = rgba(RED, 0.9); ctx.lineWidth = 2; ctx.stroke();
      const ck = Math.min(1, (t * 0.6) % 2);  // check mark draws in, repeats
      ctx.beginPath(); ctx.moveTo(sx - S * 0.35, sy + S * 0.02);
      const p1 = Math.min(1, ck * 2), p2 = Math.max(0, ck * 2 - 1);
      ctx.lineTo(sx - S * 0.35 + S * 0.25 * p1, sy + S * 0.02 + S * 0.25 * p1);
      if (p2 > 0) ctx.lineTo(sx - S * 0.1 + S * 0.5 * p2, sy + S * 0.27 - S * 0.55 * p2);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineCap = 'butt';
      // blockchain
      const n = 5, by = A.y + A.h * 0.75, bw = Math.min(A.w / (n * 1.9), 46), gap = (A.w - n * bw) / (n + 1);
      const active = Math.floor(t * 0.9) % n, frac = (t * 0.9) % 1;
      for (let i = 0; i < n; i++) {
        const bx = gap + i * (bw + gap), lit = i === active;
        // link to next
        if (i < n - 1) {
          const x0 = bx + bw, x1 = bx + bw + gap;
          ctx.strokeStyle = rgba(WHITE, 0.25); ctx.lineWidth = 1.5; ctx.setLineDash([4, 4]); ctx.lineDashOffset = -t * 20;
          ctx.beginPath(); ctx.moveTo(x0, by); ctx.lineTo(x1, by); ctx.stroke(); ctx.setLineDash([]);
          if (lit) glowDot(ctx, x0 + (x1 - x0) * frac, by, 2.6, RED);
        }
        // isometric cube
        const d = bw * 0.32, top = by - bw / 2;
        ctx.fillStyle = lit ? rgba(RED, 0.95) : rgba(WHITE, 0.16);
        ctx.beginPath(); ctx.moveTo(bx, top); ctx.lineTo(bx + d, top - d * 0.7); ctx.lineTo(bx + bw + d, top - d * 0.7); ctx.lineTo(bx + bw, top); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lit ? rgba('190,20,20', 0.95) : rgba(WHITE, 0.07);
        ctx.beginPath(); ctx.moveTo(bx + bw, top); ctx.lineTo(bx + bw + d, top - d * 0.7); ctx.lineTo(bx + bw + d, top + bw - d * 0.7); ctx.lineTo(bx + bw, top + bw); ctx.closePath(); ctx.fill();
        ctx.fillStyle = lit ? rgba('255,90,80', 1) : rgba('22,22,28', 0.95);
        ctx.fillRect(bx, top, bw, bw); ctx.strokeStyle = rgba(WHITE, lit ? 0.9 : 0.3); ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, top + 0.5, bw - 1, bw - 1);
        ctx.fillStyle = lit ? '#fff' : rgba(WHITE, 0.5); ctx.font = `600 ${Math.max(8, bw * 0.22)}px "JetBrains Mono", monospace`; ctx.textAlign = 'center';
        ctx.fillText('#' + (1040 + i + Math.floor(t * 0.9 / n) * n), bx + bw / 2, top + bw / 2 + 3);
      }
    },
  };

  // ---------- 03 RedBox: face scan + vault dial + voice bars ----------
  R.vault = {
    init(s) {
      s.dots = [];
      for (let y = -1; y <= 1.0001; y += 0.11) for (let x = -1; x <= 1.0001; x += 0.11) {
        // rough head shape: ellipse + shoulders
        const head = (x * x) / 0.42 + ((y + 0.15) ** 2) / 0.6 < 1, sh = y > 0.6 && Math.abs(x) < 0.95 - (1 - y) * 0.6;
        if (head || sh) s.dots.push([x, y]);
      }
    },
    draw(ctx, s) {
      const A = area(s), t = s.t, h = s.hover;
      const cx = A.w * 0.5 + (s.px - 0.5) * 20, cy = A.y + A.h * 0.5 + (s.py - 0.5) * 14, Rr = Math.min(A.w * 0.36, (A.h - 70) * 0.5);
      bloom(ctx, cx, cy, Rr * 1.6, RED, 0.14 + h * 0.12);
      // dial rings
      const rings = [[Rr, t * 0.35, 72], [Rr * 0.86, -t * 0.22, 48]];
      for (const [r, rot, n] of rings) {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.strokeStyle = rgba(WHITE, 0.14); ctx.lineWidth = 1; ctx.stroke();
        for (let i = 0; i < n; i++) {
          const a = rot + (i / n) * TAU, long = i % 6 === 0, l = long ? 9 : 4;
          ctx.strokeStyle = i === 0 ? rgba(RED, 1) : rgba(WHITE, long ? 0.45 : 0.18); ctx.lineWidth = i === 0 ? 3 : 1;
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.lineTo(cx + Math.cos(a) * (r - l), cy + Math.sin(a) * (r - l)); ctx.stroke();
        }
      }
      // face dots + scan line
      const F = Rr * 0.58, scan = Math.sin(t * 1.6) * 0.95;
      for (const [x, y] of s.dots) {
        const near = Math.max(0, 1 - Math.abs(y - scan) * 5);
        ctx.fillStyle = near > 0.05 ? rgba(RED, 0.35 + near * 0.65) : rgba(WHITE, 0.35);
        ctx.beginPath(); ctx.arc(cx + x * F, cy + y * F, 1.2 + near * 1.2, 0, TAU); ctx.fill();
      }
      const ly = cy + scan * F, lg = ctx.createLinearGradient(cx - F, 0, cx + F, 0);
      lg.addColorStop(0, rgba(RED, 0)); lg.addColorStop(0.5, rgba(RED, 0.95)); lg.addColorStop(1, rgba(RED, 0));
      ctx.fillStyle = lg; ctx.fillRect(cx - F * 1.1, ly - 1, F * 2.2, 2);
      // face-id corner brackets
      const B = F * 1.25, L = B * 0.28; ctx.strokeStyle = rgba(WHITE, 0.85); ctx.lineWidth = 2;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
        ctx.beginPath(); ctx.moveTo(cx + sx * B, cy + sy * B - sy * L); ctx.lineTo(cx + sx * B, cy + sy * B); ctx.lineTo(cx + sx * B - sx * L, cy + sy * B); ctx.stroke();
      });
      // status + voice bars
      ctx.font = `700 ${Math.max(9, Math.min(12, A.w / 40))}px "JetBrains Mono", monospace`; ctx.textAlign = 'center';
      ctx.fillStyle = h > 0.5 ? rgba(RED, 1) : rgba(WHITE, 0.7);
      ctx.fillText(h > 0.5 ? '✔ ACCESS GRANTED · AES-256' : 'SCANNING FACE + VOICE …', cx, cy + Rr + 20);
      const nb = 28, bwid = Math.min(5, A.w / 90), span = nb * bwid * 1.9;
      for (let i = 0; i < nb; i++) {
        const amp = (0.25 + 0.75 * Math.abs(Math.sin(t * 4 + i * 0.7) * Math.sin(t * 1.3 + i * 0.25))) * (10 + h * 10);
        ctx.fillStyle = i % 2 ? rgba(RED, 0.85) : rgba(WHITE, 0.7);
        rr(ctx, A.w * 0.5 - span / 2 + i * bwid * 1.9, cy - Rr - 26 - amp / 2, bwid, amp, bwid / 2); ctx.fill();
      }
    },
  };

  // ---------- 04 Customer Success Portal: live dashboard ----------
  R.portal = {
    init(s) { s.series = Array.from({ length: 40 }, (_, i) => 0.5 + Math.sin(i * 0.5) * 0.2 + rnd(-0.08, 0.08)); s.acc = 0; },
    draw(ctx, s, dt) {
      const A = area(s), t = s.t, h = s.hover, pad = Math.max(14, A.w * 0.04);
      const X = pad + (s.px - 0.5) * 10, Y = A.y + 6 + (s.py - 0.5) * 8, W = A.w - pad * 2, H = A.h - 18;
      // frame
      rr(ctx, X, Y, W, H, 14); ctx.fillStyle = rgba('255,255,255', 0.035); ctx.fill(); ctx.strokeStyle = rgba(WHITE, 0.12); ctx.lineWidth = 1; ctx.stroke();
      const side = Math.min(54, W * 0.1);
      ctx.fillStyle = rgba('255,255,255', 0.03); rr(ctx, X, Y, side, H, 14); ctx.fill();
      for (let i = 0; i < 5; i++) { ctx.fillStyle = i === 1 ? rgba(RED, 0.9) : rgba(WHITE, 0.2); rr(ctx, X + side / 2 - 8, Y + 18 + i * 30, 16, 16, 5); ctx.fill(); }
      // KPI chips
      const kx = X + side + 14, kw = (W - side - 28 - 20) / 3, fs = Math.max(9, Math.min(12, W / 55));
      const kpis = [['Open tickets', String(128 + Math.round(Math.sin(t * 0.8) * 4))], ['Resolved', (93 + Math.sin(t * 0.5) * 1.2).toFixed(1) + '%'], ['CSAT', (4.7 + Math.sin(t * 0.6) * 0.1).toFixed(1) + ' ★']];
      kpis.forEach(([label, val], i) => {
        const x = kx + i * (kw + 10); rr(ctx, x, Y + 14, kw, 46, 10); ctx.fillStyle = rgba('255,255,255', i === 1 && h > 0.3 ? 0.09 : 0.05); ctx.fill();
        ctx.textAlign = 'left'; ctx.fillStyle = rgba(WHITE, 0.55); ctx.font = `500 ${fs}px "JetBrains Mono", monospace`; ctx.fillText(label, x + 10, Y + 31);
        ctx.fillStyle = i === 1 ? rgba(RED, 1) : '#fff'; ctx.font = `800 ${fs * 1.5}px "Archivo", sans-serif`; ctx.fillText(val, x + 10, Y + 52);
      });
      // scrolling line chart
      s.acc += dt * (1 + h * 2);
      if (s.acc > 0.35) { s.acc = 0; s.series.shift(); const last = s.series[s.series.length - 1]; s.series.push(Math.min(0.92, Math.max(0.12, last + rnd(-0.12, 0.12) + (0.55 - last) * 0.2))); }
      const cx0 = kx, cy0 = Y + 76, cw = W - side - 28, ch = H - 76 - 16;
      const pts = s.series.map((v, i) => [cx0 + (i / (s.series.length - 1)) * cw, cy0 + ch - v * ch]);
      ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      const fillG = ctx.createLinearGradient(0, cy0, 0, cy0 + ch); fillG.addColorStop(0, rgba(RED, 0.35)); fillG.addColorStop(1, rgba(RED, 0));
      ctx.lineTo(cx0 + cw, cy0 + ch); ctx.lineTo(cx0, cy0 + ch); ctx.closePath(); ctx.fillStyle = fillG; ctx.fill();
      ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.strokeStyle = rgba(RED, 1); ctx.lineWidth = 2; ctx.stroke();
      for (let g = 1; g < 4; g++) { ctx.strokeStyle = rgba(WHITE, 0.05); ctx.beginPath(); ctx.moveTo(cx0, cy0 + (ch * g) / 4); ctx.lineTo(cx0 + cw, cy0 + (ch * g) / 4); ctx.stroke(); }
      const [lx, ly] = pts[pts.length - 1]; glowDot(ctx, lx - 2, ly, 3, RED);
      // chatbot bubble pops in and out
      const cyc = (t * 0.25) % 1, show = cyc < 0.6 ? Math.min(1, cyc * 8) : Math.max(0, 1 - (cyc - 0.6) * 8);
      if (show > 0) {
        const bw = Math.min(220, cw * 0.55), bx = X + W - bw - 16, byy = Y + H - 50;
        ctx.save(); ctx.globalAlpha = show; ctx.translate(bx + bw, byy + 34); ctx.scale(0.85 + show * 0.15, 0.85 + show * 0.15); ctx.translate(-(bx + bw), -(byy + 34));
        rr(ctx, bx, byy, bw, 34, 12); ctx.fillStyle = 'rgba(24,24,30,0.95)'; ctx.fill(); ctx.strokeStyle = rgba(RED, 0.6); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = `500 ${fs}px "Inter", sans-serif`; ctx.textAlign = 'left'; ctx.fillText('🤖  Try the “Reset password” article', bx + 12, byy + 21);
        ctx.restore();
      }
    },
  };

  // ---------- 05 Workflow automation: node graph with packets ----------
  R.flow = {
    init(s) {
      s.N = [[0.08, 0.5, 'Trigger'], [0.3, 0.24, 'Rebuild'], [0.3, 0.76, 'Test'], [0.52, 0.5, 'Validate'], [0.74, 0.24, 'Repair'], [0.74, 0.76, 'Compare'], [0.92, 0.5, 'Report']];
      s.E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6]];
    },
    draw(ctx, s) {
      const A = area(s), t = s.t, h = s.hover;
      const P = s.N.map(([x, y]) => [A.x + 24 + x * (A.w - 48) + (s.px - 0.5) * 16 * (y - 0.5), A.y + 14 + y * (A.h - 56) + (s.py - 0.5) * 10]);
      const nr = Math.max(13, Math.min(22, A.w / 34));
      const bez = (a, b, u) => { const [x0, y0] = a, [x3, y3] = b, mx = (x0 + x3) / 2, k = 1 - u;
        return [k * k * k * x0 + 3 * k * k * u * mx + 3 * k * u * u * mx + u * u * u * x3, k * k * k * y0 + 3 * k * k * u * y0 + 3 * k * u * u * y3 + u * u * u * y3]; };
      for (const [a, b] of s.E) {
        const p0 = P[a], p1 = P[b], mx = (p0[0] + p1[0]) / 2;
        ctx.beginPath(); ctx.moveTo(...p0); ctx.bezierCurveTo(mx, p0[1], mx, p1[1], ...p1); ctx.strokeStyle = rgba(WHITE, 0.14); ctx.lineWidth = 1.5; ctx.stroke();
        for (let q = 0; q < 2; q++) { const u = (t * 0.45 + q * 0.5 + a * 0.13 + b * 0.07) % 1; const [x, y] = bez(p0, p1, u); glowDot(ctx, x, y, 2.2, q ? ORANGE : RED, 0.9); }
      }
      const fs = Math.max(9, Math.min(11.5, A.w / 60));
      P.forEach(([x, y], i) => {
        const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 - i * 0.8), last = i === P.length - 1;
        if (last || i === 0) bloom(ctx, x, y, nr * 3, RED, 0.25 + pulse * 0.2 + h * 0.1);
        ctx.beginPath(); ctx.arc(x, y, nr, 0, TAU); ctx.fillStyle = last ? rgba(RED, 0.95) : 'rgba(22,22,28,0.95)'; ctx.fill();
        ctx.strokeStyle = rgba(last ? '255,255,255' : WHITE, 0.35 + pulse * 0.4); ctx.lineWidth = 1.5; ctx.stroke();
        // rotating gear ring
        ctx.save(); ctx.setLineDash([3, 5]); ctx.lineDashOffset = -t * 18 * (i % 2 ? 1 : -1);
        ctx.beginPath(); ctx.arc(x, y, nr + 6, 0, TAU); ctx.strokeStyle = rgba(RED, 0.5 + h * 0.3); ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `700 ${nr * 0.7}px "JetBrains Mono", monospace`;
        ctx.fillText(last ? '✔' : i === 0 ? '⏱' : String(i), x, y + nr * 0.25);
        ctx.fillStyle = rgba(WHITE, 0.6); ctx.font = `600 ${fs}px "JetBrains Mono", monospace`; ctx.fillText(s.N[i][2].toUpperCase(), x, y + nr + 20);
      });
    },
  };

  // ---------- 06 Attendance: heat-map calendar + donut ----------
  R.attend = {
    init(s) { s.absent = new Set([3, 11, 19, 26, 32]); },
    draw(ctx, s) {
      const A = area(s), t = s.t, h = s.hover, narrow = A.w < 430;
      const cols = 7, rows = 5, gw = narrow ? A.w * 0.62 : A.w * 0.52, cell = Math.min(gw / cols, (A.h - 30) / rows) * 0.86, gap = cell * 0.16;
      const gx = A.x + 22 + (s.px - 0.5) * 10, gy = A.y + (A.h - rows * (cell + gap)) / 2 + (s.py - 0.5) * 8;
      const ox = s.hover > 0.2 ? (s.px * A.w - gx) / (cell + gap) : 3 + Math.sin(t * 0.7) * 3, oy = s.hover > 0.2 ? (s.py * s.h - gy) / (cell + gap) : 2;
      ctx.font = `600 ${Math.max(8, cell * 0.24)}px "JetBrains Mono", monospace`; ctx.textAlign = 'center';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c, x = gx + c * (cell + gap), y = gy + r * (cell + gap);
        const wv = 0.5 + 0.5 * Math.sin(t * 2.4 - Math.hypot(c - ox, r - oy) * 0.9);
        rr(ctx, x, y, cell, cell, cell * 0.2);
        if (s.absent.has(i)) { ctx.strokeStyle = rgba(WHITE, 0.25); ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = rgba(WHITE, 0.35); ctx.fillText('A', x + cell / 2, y + cell / 2 + 3); }
        else { ctx.fillStyle = rgba(RED, 0.18 + wv * 0.7); ctx.fill(); ctx.fillStyle = rgba('255,255,255', 0.5 + wv * 0.5); ctx.fillText('✔', x + cell / 2, y + cell / 2 + 3); }
      }
      // donut
      const dr = narrow ? Math.min(A.w * 0.16, A.h * 0.22) : Math.min(A.w * 0.15, A.h * 0.3);
      const dx = A.w - dr - (narrow ? 18 : 34), dy = A.y + A.h / 2, val = 0.92 + Math.sin(t * 0.6) * 0.02;
      ctx.lineWidth = dr * 0.24; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(dx, dy, dr, 0, TAU); ctx.strokeStyle = rgba(WHITE, 0.08); ctx.stroke();
      const sweep = val * TAU * Math.min(1, 0.6 + h * 0.4 + 0.4);
      ctx.beginPath(); ctx.arc(dx, dy, dr, -Math.PI / 2 + t * 0.15, -Math.PI / 2 + t * 0.15 + sweep); ctx.strokeStyle = rgba(RED, 1); ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = '#fff'; ctx.font = `800 ${dr * 0.5}px "Archivo", sans-serif`; ctx.fillText(Math.round(val * 100) + '%', dx, dy + dr * 0.16);
      ctx.fillStyle = rgba(WHITE, 0.55); ctx.font = `600 ${Math.max(8, dr * 0.17)}px "JetBrains Mono", monospace`; ctx.fillText('PRESENT', dx, dy + dr * 0.48);
    },
  };

  // ---------- GitHub: contribution graph ----------
  R.commits = {
    init(s) { s.lv = Array.from({ length: 60 * 7 }, () => (Math.random() < 0.35 ? 0 : Math.floor(rnd(1, 5)))); },
    draw(ctx, s) {
      const t = s.t, cell = Math.max(9, Math.min(14, s.h / 11)), gap = 3, cols = Math.ceil(s.w / (cell + gap)), rows = 7;
      const y0 = (s.h - rows * (cell + gap)) / 2, sweep = ((t * 0.18) % 1.4) * cols;
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
        const lv = s.lv[(c * rows + r) % s.lv.length], near = Math.max(0, 1 - Math.abs(c - sweep) / 6);
        const hov = s.hover * Math.max(0, 1 - Math.hypot(c - s.px * cols, r - s.py * rows) / 8);
        ctx.fillStyle = lv === 0 ? rgba(WHITE, 0.04 + near * 0.08) : rgba(RED, Math.min(1, lv * 0.13 + near * 0.5 + hov * 0.6));
        rr(ctx, c * (cell + gap), y0 + r * (cell + gap), cell, cell, 3); ctx.fill();
      }
    },
  };

  // ---------- engine ----------
  document.querySelectorAll('[data-viz]').forEach((card) => {
    const cvs = card.querySelector('canvas.pviz'); if (!cvs) return;
    const viz = R[card.dataset.viz]; if (!viz) return;
    const ctx = cvs.getContext('2d');
    const panelEl = card.querySelector('.pglass');
    const s = { w: 0, h: 0, t: Math.random() * 10, hover: 0, hT: coarse ? 0.35 : 0, px: 0.5, py: 0.5, tpx: 0.5, tpy: 0.5, panel: 0 };
    let visible = false, last = 0, raf = 0;

    function size() {
      const r = cvs.getBoundingClientRect(); if (!r.width) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      s.w = r.width; s.h = r.height; cvs.width = Math.round(r.width * dpr); cvs.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // on desktop the glass panel sits over the canvas: keep the artwork above it
      s.panel = panelEl && getComputedStyle(panelEl).position === 'absolute' ? panelEl.offsetHeight + 14 : 0;
      if (viz.init && !s.ready) { viz.init(s); s.ready = true; }
      if (!visible || reduce) frame(performance.now(), true);
    }
    new ResizeObserver(size).observe(cvs);
    // track the panel's resting (collapsed) height only, so the artwork doesn't jump when it expands on hover
    if (panelEl) new ResizeObserver(() => { if (s.hT < 0.5) s.panel = getComputedStyle(panelEl).position === 'absolute' ? panelEl.offsetHeight + 14 : 0; }).observe(panelEl);

    card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') s.hT = 1; });
    card.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { s.hT = 0; s.tpx = s.tpy = 0.5; } });
    card.addEventListener('pointermove', (e) => { const r = card.getBoundingClientRect(); s.tpx = (e.clientX - r.left) / r.width; s.tpy = (e.clientY - r.top) / r.height; });
    card.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { s.hT = 1; setTimeout(() => (s.hT = coarse ? 0.35 : 0), 1600); } });

    function frame(now, once) {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      s.hover += (s.hT - s.hover) * 0.08; s.px += (s.tpx - s.px) * 0.08; s.py += (s.tpy - s.py) * 0.08;
      s.t += dt * (1 + s.hover * 1.6);
      ctx.clearRect(0, 0, s.w, s.h);
      viz.draw(ctx, s, dt);
      if (!once && visible && !reduce) raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting; cancelAnimationFrame(raf);
      if (visible && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }, { rootMargin: '80px' }).observe(card);
  });
})();
