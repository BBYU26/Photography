// Lakeside wildlife (preset C2): a gull in flight at 25 m near the aim point, a deer on the meadow at
// 35 m, tall grass at 4 m in the lower frame, reeds and the far shore at 60 m, wooded hills at 800 m.
// Bright sun, so the shutter can be fast and the bird frozen.
(function () {
  'use strict';
  const Lab = window.Lab;
  // Variety without Math.random: layers are redrawn when the zoom changes and must come out the same.
  const hr = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const bump = (x, c, w, h) => h * Math.exp(-(((x - c) / w) ** 2));

  // High cumulus, kept away from the bird's patch of sky so the white gull stays readable.
  function clouds(g, v) {
    const { P, S } = v, Z = 2500;
    [[-820, 330, 420], [650, 520, 560], [-300, 820, 520], [-1250, 200, 380], [1050, 260, 320], [-250, 235, 250], [240, 700, 360]].forEach(([X, Y, w], c) => {
      const puff = (dy, col, grow) => {
        g.fillStyle = col;
        for (let k = 0; k < 8; k++) {
          const t = (k - 3.5) / 3.5, r = w * (0.07 + 0.09 * (1 - t * t) * (0.7 + 0.3 * hr(c * 9 + k))) * grow;
          const [px, py] = P(X + t * w * 0.45, Y + dy + r * 0.5 * (1 - Math.abs(t) * 0.4), Z);
          g.beginPath(); g.arc(px, py, S(r, Z), 0, 7); g.fill();
        }
      };
      puff(-w * 0.03, '#cbd9e8', 1);        // shaded underside
      puff(w * 0.03, '#ffffff', 0.92);      // sunlit top
    });
  }

  function hills(g, v) {
    const { P, S, W, H } = v, Z = 800;
    const ridge = (hf, col, lit, seed) => {
      const pts = []; for (let X = -700; X <= 700; X += 8) pts.push([X, hf(X)]);
      g.fillStyle = col; g.beginPath();
      pts.forEach(([X, h], i) => { const [px, py] = P(X, h, Z); i ? g.lineTo(px, py) : g.moveTo(px, py); });
      const [, by] = P(0, -4, Z); g.lineTo(P(700, 0, Z)[0], by); g.lineTo(P(-700, 0, Z)[0], by); g.closePath(); g.fill();
      // Tree crowns along the top edge and sunlit crowns inside, so the hills read as wooded.
      for (let i = 0; i < 140; i++) {
        const X = -700 + i * 10 + hr(i + seed) * 6, h = hf(X);
        const [px, py] = P(X, h - 1.2, Z); g.beginPath(); g.arc(px, py, S(2.6 + 2.2 * hr(i * 3 + seed), Z), 0, 7); g.fill();
        if (hr(i * 5 + seed) > 0.45) { g.fillStyle = lit; const [qx, qy] = P(X - 2, h * (0.45 + 0.4 * hr(i + 70)), Z); g.beginPath(); g.arc(qx, qy, S(2.2, Z), 0, 7); g.fill(); g.fillStyle = col; }
      }
    };
    ridge(X => 22 + 6 * Math.sin(X / 41 + 1) + 4 * Math.sin(X / 17) + bump(X, -300, 130, 26) + bump(X, 330, 150, 20) + bump(X, -520, 90, 12), '#86a9a6', '#9bbab1', 0);
    ridge(X => 8 + 5 * Math.sin(X / 53 + 3) + 3 * Math.sin(X / 21 + 1) + bump(X, 150, 90, 9) + bump(X, -140, 70, 7), '#6a967a', '#80ab80', 300);
  }

  // The far shore at 60 m: water in front of it, a band of bushes and willows, reeds on the water's edge.
  function shore(g, v) {
    const { P, S, W, H } = v, Z = 60;
    const [, gy] = P(0, 0, Z);
    // Lake: sky reflected near the shore, deeper blue toward the viewer.
    const wg = g.createLinearGradient(0, gy, 0, gy + 130 * v.scale / 689);
    wg.addColorStop(0, '#8fc0de'); wg.addColorStop(1, '#3d83ae');
    g.fillStyle = wg; g.fillRect(-5, gy, W + 10, H - gy + 5);
    // Land strip under the bushes.
    const [, ly] = P(0, 1.3, Z);
    g.fillStyle = '#4c7a36'; g.fillRect(-5, ly, W + 10, gy - ly + 1);
    // Willows at the edges of the view (nothing tall near the aim point, where the bird flies).
    [[-26, 8.4, 4.4], [29, 7.6, 4], [-37, 7, 3.6], [43, 8, 4.2]].forEach(([X, h, r]) => {
      const [tx, ty] = P(X, 0, Z), [, top] = P(X, h - r, Z);
      g.fillStyle = '#4a3a2a'; g.fillRect(tx - S(0.3, Z), top, S(0.6, Z), ty - top);
      const [cx, cy] = P(X, h - r * 0.5, Z), rr = S(r, Z);
      g.fillStyle = '#4f7a38'; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();
      g.fillStyle = '#7ca64d'; g.beginPath(); g.arc(cx - rr * 0.3, cy - rr * 0.25, rr * 0.6, 0, 7); g.fill();
      g.strokeStyle = '#6b9645'; g.lineWidth = Math.max(1, S(0.1, Z));
      for (let k = 0; k < 14; k++) { const dx = (k - 6.5) * r * 0.2; const [sx, sy] = P(X + dx, h - r * 0.8, Z), [ex, ey] = P(X + dx * 1.1, 1.2 + 1.2 * hr(k + X), Z); g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); }
    });
    // Bushes along the shore, with their reflections in the water below.
    const bushes = [];
    for (let i = 0; i < 40; i++) bushes.push([-68 + i * 3.5 + hr(i) * 2, 1.2 + 1.3 * hr(i * 3 + 1), 1.3 + 0.9 * hr(i * 7 + 2)]);
    bushes.forEach(([X, h, r]) => {
      const [rx, ry] = P(X, -h * 0.45, Z);
      g.fillStyle = 'rgba(32,78,50,0.5)'; g.beginPath(); g.ellipse(rx, ry, S(r * 1.2, Z), S(h * 0.55, Z), 0, 0, 7); g.fill();
    });
    g.fillStyle = 'rgba(160,205,230,0.55)';
    for (let k = 0; k < 18; k++) { const [rx, ry] = P(-60 + k * 7 + hr(k) * 4, -0.12 - 0.12 * (k % 5), Z); g.fillRect(rx, ry, S(3 + 3 * hr(k + 9), Z), Math.max(1, S(0.05, Z))); }
    // Each bush is three lobes, dark with a sunlit patch up and to the left.
    bushes.forEach(([X, h, r], i) => {
      [[-0.55, -0.05, 0.7], [0.55, -0.1, 0.65], [0, 0.35, 0.75]].forEach(([dx, dy, k]) => {
        const [cx, cy] = P(X + dx * r, h - r * 0.6 + dy * r, Z), rr = S(r * k, Z);
        g.fillStyle = '#3b6532'; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();
        g.fillStyle = i % 3 ? '#5f8c3d' : '#78a043'; g.beginPath(); g.arc(cx - rr * 0.3, cy - rr * 0.25, rr * 0.6, 0, 7); g.fill();
      });
    });
    // Reeds: leaning stems with brown plumes, along the lake edge only (the meadow hides the rest).
    for (let c = 0; c < 50; c++) {
      const X = -65 + c * 1.35 + hr(c + 40) * 0.8;
      for (let k = 0; k < 5; k++) {
        const h = 1.2 + 1.2 * hr(c * 5 + k), lean = (hr(c * 11 + k) - 0.5) * 0.5;
        const [bx, by] = P(X + k * 0.07, 0, Z), [tx, ty] = P(X + k * 0.07 + lean, h, Z);
        g.strokeStyle = k % 2 ? '#8f9a47' : '#b7a85a'; g.lineWidth = Math.max(1, S(0.03, Z));
        g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.stroke();
        if (k % 2 === 0) { g.fillStyle = '#6b4a2a'; g.beginPath(); g.ellipse(tx, ty, Math.max(1, S(0.04, Z)), Math.max(1.5, S(0.14, Z)), 0, 0, 7); g.fill(); }
      }
    }
  }

  // The meadow bank: grass from the far edge down to the bottom of the frame, right of the water line.
  function meadow(g, v) {
    const { P, S, W, H } = v, Z = 38;
    const SHORE = [[-60, 61], [-22, 55], [-7, 47], [-2.2, 38], [-1.2, 30], [-0.6, 22], [-0.8, 14], [-2.5, 9], [-6, 6], [-14, 4]];
    const sp = SHORE.map(([X, z]) => P(X, 0, z));
    const outline = () => {
      g.beginPath(); g.moveTo(sp[0][0], sp[0][1]);
      for (let i = 1; i < sp.length - 1; i++) g.quadraticCurveTo(sp[i][0], sp[i][1], (sp[i][0] + sp[i + 1][0]) / 2, (sp[i][1] + sp[i + 1][1]) / 2);
      g.lineTo(sp[sp.length - 1][0], sp[sp.length - 1][1]);
    };
    const [, top] = P(0, 0, 61), [, near] = P(0, 0, 5);
    outline(); g.lineTo(-300, H + 120); g.lineTo(W + 300, H + 120); g.lineTo(P(400, 0, 61)[0], top); g.closePath();
    const gr = g.createLinearGradient(0, top, 0, near); gr.addColorStop(0, '#a7b872'); gr.addColorStop(0.5, '#8fae4c'); gr.addColorStop(1, '#789a38');
    g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    // Blade ticks and flowers, smaller toward the horizon.
    for (let i = 0; i < 300; i++) {
      const z = 6 + 55 * hr(i * 3 + 1), X = (hr(i * 5 + 2) * 1.5 - 0.6) * z, [px, py] = P(X, 0, z);
      const len = Math.max(2, S(0.3 + 0.2 * hr(i), z)), lean = (hr(i + 9) - 0.5) * len * 0.5;
      g.strokeStyle = ['#b9c76c', '#6d8f33', '#c9cf7a', '#5f8230'][i % 4]; g.lineWidth = Math.max(1, S(0.035, z));
      g.beginPath(); g.moveTo(px, py); g.lineTo(px + lean, py - len); g.stroke();
    }
    for (let i = 0; i < 80; i++) {
      const z = 8 + 50 * hr(i * 7 + 3), X = (hr(i * 3 + 4) * 1.5 - 0.6) * z, [px, py] = P(X, 0.1, z);
      g.fillStyle = i % 3 ? '#f4f0e0' : '#f2c63a'; g.beginPath(); g.arc(px, py, Math.max(0.9, S(0.05, z)), 0, 7); g.fill();
    }
    g.restore();
    // Sandy lip where the meadow meets the water, then reeds at the water's edge.
    outline(); g.strokeStyle = '#bfb283'; g.lineWidth = Math.max(1.5, S(0.4, 25)); g.lineJoin = 'round'; g.stroke();
    [2, 3, 4, 7, 8].forEach(c => {
      const [X0, z] = SHORE[c];
      for (let k = 0; k < 7; k++) {
        const h = 1.3 + 1.0 * hr(c * 7 + k), lean = (hr(c * 13 + k) - 0.5) * 0.5, X = X0 - 0.15 + k * 0.09;
        const [bx, by] = P(X, 0, z), [tx, ty] = P(X + lean, h, z);
        g.strokeStyle = k % 2 ? '#8f9a47' : '#b7a85a'; g.lineWidth = Math.max(1, S(0.03, z));
        g.beginPath(); g.moveTo(bx, by); g.lineTo(tx, ty); g.stroke();
        if (k % 2 === 0) { g.fillStyle = '#6b4a2a'; g.beginPath(); g.ellipse(tx, ty, Math.max(1, S(0.04, z)), Math.max(1.5, S(0.15, z)), 0, 0, 7); g.fill(); }
      }
    });
  }

  // A red deer hind standing side-on, facing left (toward the sun), head up.
  function deer(g, v) {
    const { P, S } = v, Z = 35, X0 = 1.6;
    const p = (u, w) => P(X0 - u, w, Z), s = m => S(m, Z);
    const poly = (pts, close) => { g.beginPath(); pts.forEach(([u, w], i) => { const [x, y] = p(u, w); i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (close) g.closePath(); };
    const leg = (pts, widths, cols) => {
      g.lineCap = 'round'; g.lineJoin = 'round';
      for (let i = 0; i < pts.length - 1; i++) { g.strokeStyle = cols[i]; g.lineWidth = Math.max(1, s(widths[i])); poly([pts[i], pts[i + 1]]); g.stroke(); }
      g.fillStyle = '#26190f'; const [hx, hy] = p(pts[pts.length - 1][0], 0.015); g.beginPath(); g.ellipse(hx, hy, s(0.05), s(0.025), 0, 0, 7); g.fill();
    };
    const [sx, sy] = p(-0.3, 0); g.fillStyle = 'rgba(40,55,20,0.32)'; g.beginPath(); g.ellipse(sx, sy, s(0.95), s(0.07), 0, 0, 7); g.fill();
    // Far legs, darker (they are in shade).
    leg([[0.3, 0.9], [0.34, 0.44], [0.33, 0.1], [0.31, 0.03]], [0.1, 0.06, 0.04], ['#6f4a2f', '#4d3524', '#4d3524']);
    leg([[-0.3, 0.9], [-0.58, 0.5], [-0.47, 0.1], [-0.46, 0.03]], [0.14, 0.07, 0.04], ['#6f4a2f', '#4d3524', '#4d3524']);
    // Far ear.
    g.fillStyle = '#7a5434'; poly([[0.94, 1.72], [0.98, 1.95], [1.1, 1.76]], true); g.fill();
    const body = () => {
      const q = (a, b, c, d, e, f) => g.bezierCurveTo(...p(a, b), ...p(c, d), ...p(e, f));
      g.beginPath(); g.moveTo(...p(-0.72, 0.92));
      q(-0.78, 1.1, -0.5, 1.16, -0.2, 1.15);      // rump and back
      q(0.1, 1.12, 0.3, 1.2, 0.46, 1.26);         // to the withers
      q(0.66, 1.4, 0.8, 1.55, 0.92, 1.72);        // top of the neck to the poll
      q(0.98, 1.74, 1.04, 1.7, 1.12, 1.6);        // forehead
      q(1.18, 1.56, 1.24, 1.54, 1.24, 1.47);      // nose
      q(1.2, 1.44, 1.08, 1.47, 1.02, 1.44);       // chin
      q(0.96, 1.3, 0.8, 1.15, 0.64, 0.98);        // throat to the chest
      q(0.55, 0.76, 0.3, 0.62, 0.0, 0.62);        // brisket and belly
      q(-0.3, 0.6, -0.62, 0.66, -0.72, 0.92);
      g.closePath();
    };
    const [, y0] = p(0, 1.75), [, y1] = p(0, 0.6);
    const bg = g.createLinearGradient(0, y0, 0, y1); bg.addColorStop(0, '#bb8c5d'); bg.addColorStop(0.55, '#9c6e45'); bg.addColorStop(1, '#c9a678');
    // Near legs over the far ones; the body hides the tops.
    leg([[0.5, 0.9], [0.54, 0.44], [0.52, 0.1], [0.5, 0.03]], [0.12, 0.07, 0.045], ['#9a6a43', '#6e4b32', '#6e4b32']);
    leg([[-0.45, 0.9], [-0.74, 0.5], [-0.62, 0.1], [-0.6, 0.03]], [0.16, 0.08, 0.045], ['#9a6a43', '#6e4b32', '#6e4b32']);
    g.fillStyle = bg; body(); g.fill();
    g.save(); body(); g.clip();
    g.fillStyle = 'rgba(70,40,20,0.22)'; poly([[-0.8, 0.5], [-0.8, 0.95], [0.1, 0.8], [0.5, 0.9], [0.7, 0.5]], true); g.fill();   // shaded flank
    g.fillStyle = 'rgba(255,225,170,0.22)'; poly([[-0.7, 1.16], [0.4, 1.28], [0.4, 1.18], [-0.7, 1.08]], true); g.fill();         // sun on the back
    g.fillStyle = 'rgba(60,35,20,0.28)'; poly([[0.55, 1.28], [0.9, 1.74], [0.94, 1.5], [0.66, 1.1]], true); g.fill();             // darker neck mane
    g.fillStyle = '#e4cba0'; const [rx, ry] = p(-0.72, 0.98); g.beginPath(); g.ellipse(rx, ry, s(0.1), s(0.2), 0, 0, 7); g.fill();  // pale rump patch
    g.restore();
    g.fillStyle = '#6b4a30'; poly([[-0.7, 1.08], [-0.82, 1.0], [-0.72, 0.92]], true); g.fill();                                      // short tail
    // Near ear, eye and nose.
    g.fillStyle = '#8d6240'; poly([[0.86, 1.7], [0.8, 1.94], [0.98, 1.78]], true); g.fill();
    g.fillStyle = '#d2a984'; poly([[0.87, 1.74], [0.83, 1.88], [0.94, 1.78]], true); g.fill();
    g.fillStyle = '#1b130d'; const [ex, ey] = p(1.04, 1.63); g.beginPath(); g.arc(ex, ey, Math.max(1, s(0.017)), 0, 7); g.fill();
    const [nx, ny] = p(1.22, 1.5); g.beginPath(); g.ellipse(nx, ny, s(0.035), s(0.028), 0, 0, 7); g.fill();
    g.strokeStyle = '#d9b98f'; g.lineWidth = Math.max(1, s(0.02)); poly([[1.1, 1.5], [1.0, 1.48]]); g.stroke();   // pale muzzle line
  }

  // A gull in flight, side-on, wings raised in a V: near wing swept back, far wing forward.
  function bird(g, v) {
    const { P, S } = v, Z = 25, bx = 0, by = 2.55;
    const pt = (u, w) => P(bx + u, by + w, Z), s = m => S(m, Z);
    const poly = (pts, close) => { g.beginPath(); pts.forEach(([u, w], i) => { const [x, y] = pt(u, w); i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (close) g.closePath(); };
    // One wing outline (chord offset, height): broad at the shoulder, narrow at the tip.
    const WING = [[0.1, 0.05], [0.12, 0.2], [0.1, 0.38], [0.05, 0.55], [0, 0.7], [-0.05, 0.84], [-0.08, 0.72], [-0.1, 0.6], [-0.1, 0.5], [-0.12, 0.38], [-0.16, 0.26], [-0.2, 0.14], [-0.2, 0.05]];
    // k sweeps the wing back (or forward); the hand (outer part) bends further, as a gull's does.
    const wing = (k, u0, w0, sc) => WING.map(([a, w]) => [u0 + a + (k * w + k * 0.9 * Math.max(0, w - 0.4) ** 2 * 2) * sc, w0 + w * sc]);
    const drawWing = (pts, base, tip, w0, sc) => {
      g.fillStyle = base; poly(pts, true); g.fill();
      g.save(); poly(pts, true); g.clip();
      g.fillStyle = tip; const [, ty] = pt(0, w0 + 0.5 * sc); g.fillRect(0, 0, 900, ty);       // black wingtip
      g.fillStyle = '#f4f4f0'; const [mx, my] = pt(pts[4][0] - 0.05, w0 + 0.6 * sc); g.beginPath(); g.ellipse(mx, my, s(0.02), s(0.012), 0.6, 0, 7); g.fill();   // white mirror
      g.restore();
    };
    // Far wing and tail first, then legs, body, head, and the near wing on top.
    drawWing(wing(0.4, 0.1, 0, 0.92), '#8d97a2', '#1a1d22', 0, 0.92);
    g.strokeStyle = '#e08a3a'; g.lineWidth = Math.max(1, s(0.014)); g.lineCap = 'round';
    poly([[-0.04, -0.08], [-0.3, -0.14]]); g.stroke(); poly([[0.0, -0.09], [-0.26, -0.17]]); g.stroke();
    const ell = (u, w, a, b, rot, col) => { const [x, y] = pt(u, w); g.fillStyle = col; g.beginPath(); g.ellipse(x, y, s(a), s(b), rot, 0, 7); g.fill(); };
    // Body and tail in one teardrop: shaded underneath, sunlit on top.
    const hull = (dw, tw) => { g.beginPath(); g.moveTo(...pt(0.3, 0.03 + dw)); g.bezierCurveTo(...pt(0.3, 0.12 + dw), ...pt(0.05, 0.125 + dw), ...pt(-0.2, 0.07 + dw)); g.lineTo(...pt(-0.52, 0.045 + dw)); g.lineTo(...pt(-0.53, -0.03 + dw)); g.lineTo(...pt(-0.2, -0.05 + dw)); g.bezierCurveTo(...pt(0.1, -0.12 + dw), ...pt(0.3, -0.07 + dw), ...pt(0.3, 0.03 + dw)); g.closePath(); };
    g.fillStyle = '#c5ced3'; hull(0); g.fill();
    g.fillStyle = '#f6f8f7'; hull(0.022); g.fill();
    g.save(); hull(0); g.clip(); g.fillStyle = 'rgba(190,200,206,0.55)'; poly([[-0.6, -0.2], [-0.6, 0.0], [-0.24, 0.0], [-0.24, -0.2]], true); g.fill(); g.restore();
    ell(0.3, 0.06, 0.07, 0.068, 0, '#c5ced3');
    ell(0.305, 0.07, 0.066, 0.062, 0, '#f8faf9');  // head
    g.fillStyle = '#e8b828'; poly([[0.35, 0.082], [0.53, 0.05], [0.5, 0.032], [0.35, 0.035]], true); g.fill();
    ell(0.49, 0.04, 0.008, 0.008, 0, '#d8402e');   // red spot on the bill
    ell(0.33, 0.085, 0.012, 0.012, 0, '#1b1411');  // eye
    const nearPts = wing(-0.4, 0.05, 0.02, 1);
    drawWing(nearPts, '#b3bdc7', '#1a1d22', 0.02, 1);
    g.strokeStyle = 'rgba(70,82,95,0.4)'; g.lineWidth = Math.max(1, s(0.006));
    [0.3, 0.42, 0.52].forEach(j => { poly([[0.05 - 0.02 - 0.4 * j, 0.02 + j], [0.05 - 0.14 - 0.4 * j, 0.02 + j - 0.04]]); g.stroke(); });
  }

  // Tall grass 4 m away: thin stems and blades along the lower frame, some with seed heads.
  function grass(g, v) {
    const { P, S, W, H } = v, Z = 4;
    const [, gy] = P(0, 0, Z);
    const bank = g.createLinearGradient(0, gy, 0, gy + 60); bank.addColorStop(0, '#5f7f2c'); bank.addColorStop(1, '#3d5a1f');
    g.fillStyle = bank; g.fillRect(-5, gy, W + 10, H - gy + 5);
    const stem = (x0, h, lean, w, col, seed) => {
      const [bx, by] = P(x0, 0, Z), [tx, ty] = P(x0 + lean, h, Z), [cx, cy] = P(x0 + lean * 0.2, h * 0.55, Z), ww = Math.max(0.7, S(w, Z)) / 2;
      g.fillStyle = col; g.beginPath(); g.moveTo(bx - ww, by + 2);
      g.quadraticCurveTo(cx - ww * 0.6, cy, tx, ty); g.quadraticCurveTo(cx + ww * 0.6, cy, bx + ww, by + 2); g.fill();
      if (!seed) return;
      // Seed head: a pale spike along the top of the stem.
      const [hx, hy] = P(x0 + lean * 0.96, h - 0.05, Z), len = S(0.11, Z), ang = Math.atan2(ty - cy, tx - cx);
      g.fillStyle = '#c9b46a'; g.beginPath(); g.ellipse(hx, hy, len / 2, Math.max(1, S(0.014, Z)), ang, 0, 7); g.fill();
      g.strokeStyle = '#a99650'; g.lineWidth = Math.max(0.8, S(0.004, Z));
      for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(hx + Math.cos(ang) * len * 0.1 * k, hy + Math.sin(ang) * len * 0.1 * k); g.lineTo(hx + Math.cos(ang) * len * 0.1 * k + 3 * Math.cos(ang + 1.2), hy + Math.sin(ang) * len * 0.1 * k + 3 * Math.sin(ang + 1.2)); g.stroke(); }
    };
    const cols = ['#8cab45', '#6f8f33', '#587a2a', '#a3b655', '#c0b668'];
    // Clumps at the sides, a few single tall stems nearer the middle (the centre stays open for the view).
    const clumps = [-2.5, -2.15, -1.75, -1.35, -1.05, -0.82, 0.84, 1.08, 1.4, 1.8, 2.2, 2.55];
    clumps.forEach((xc, c) => {
      const out = xc < 0 ? -1 : 1;
      for (let j = 0; j < 9; j++) {
        const x0 = xc + (hr(c * 13 + j) - 0.5) * 0.24, h = 0.45 + 0.75 * hr(c * 17 + j * 3), lean = out * (0.04 + 0.14 * hr(c * 5 + j)) + (hr(c + j * 7) - 0.5) * 0.1;
        stem(x0, h, lean, 0.012 + 0.01 * hr(j + c), cols[(c + j) % cols.length], false);
      }
      for (let j = 0; j < 2; j++) stem(xc + (j - 0.5) * 0.12, 1.15 + 0.35 * hr(c * 3 + j), out * (0.05 + 0.12 * hr(c + j)), 0.011, '#a49a55', true);
    });
    [[-0.62, 1.42, -0.06], [-0.3, 1.35, 0.05], [0.31, 1.46, 0.04], [0.64, 1.38, -0.05], [-0.48, 0.95, -0.04], [0.5, 0.9, 0.05]].forEach(([x, h, l], i) => stem(x, h, l, 0.011, i < 4 ? '#a49a55' : '#6f8f33', i < 4));
  }

  Lab.addScene({
    id: 'wildlife', name: 'Lakeside wildlife', preset: 'wildlife', light: 'Bright sun', ev: 15,
    blurb: 'A gull crosses the sky, a deer grazes on the bank and tall grass grows near you. Freeze the wings, then compare focusing on the near grass and on the deer.',
    camH: 1.3, aim: { x: 0, y: 0.05 },
    sky: ['#2f7fd0', '#a9d4f4'], ground: '#3f7ea6',
    layers: [
      { id: 'clouds', Z: 2500, draw: clouds, target: 'hills' },
      { id: 'hills', Z: 800, draw: hills },
      { id: 'shore', Z: 60, draw: shore },
      { id: 'meadow', Z: 38, draw: meadow, target: 'deer' },
      { id: 'deer', Z: 35, draw: deer },
      { id: 'bird', Z: 25, draw: bird, motion: { v: 10, angle: 0 } },
      { id: 'grass', Z: 4, draw: grass }
    ],
    targets: {
      grass: { label: 'Tall grass (4 m)', at: [-0.25, 1.3, 4] },     // the seed head on the tall stem at x = -0.3
      bird: { label: 'Gull in flight (25 m)', at: [0, 2.55, 25] },
      deer: { label: 'Deer (35 m)', at: [0.6, 1.5, 35] },
      shore: { label: 'Reeds, far shore (60 m)', at: [-0.48, 1.8, 60] },   // a brown reed plume near the aim point
      hills: { label: 'Hills (800 m)', at: [0, 26, 800] }                  // on the body of the far ridge, in frame to 135 mm
    },
    focus: 'bird',
    moving: { layer: 'bird', label: 'Gull', speed: 'flying at about 36 km/h' },
    shots: [
      { id: 'freeze', name: 'Freeze the gull', set: { shutter: '2000', aperture: 'A', iso: 'A', autoIso: 'AUTO3', comp: '+⅔', focal: 135, focus: 'bird' },
        why: 'The C2 preset: 1/2000 s freezes the wing beats, and +⅔ exposure compensation stops the bright sky making the bird come out too dark.' },
      // At 135 mm the deer is cut off by the bottom of the picture; at 80 mm all of it shows.
      { id: 'deer', name: 'Deer on the ground', set: { shutter: '500', aperture: 'A', iso: 'A', autoIso: 'AUTO3', focal: 80, focus: 'deer' },
        why: 'The C2 preset\'s dials for animals on the ground: 1/500 s is plenty for a grazing deer, so in this sun the camera can use ISO 125 and f/9, against ISO 320 at 1/2000 s for the gull. At 80 mm the whole deer fits in the picture.' }
    ]
  });
})();
