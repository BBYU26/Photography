// Conference talk: a speaker at a lectern on a lit stage 14 m away, a bright slide behind, spotlights
// overhead and the dark backs of the audience in rows at 3, 5 and 8 m. A dim hall (ev 7), so the lens
// is wide open, ISO is high and the speaker's gesturing hand needs a fast shutter.
(function () {
  'use strict';
  const Lab = window.Lab, shade = Lab.shade;
  const FY = 1.25;                                   // stage floor height above the hall floor, m

  const PAL = {
    wall: ['#2b3342', '#1b212c'], side: ['#1d2330', '#10141b'], ceiling: '#10141b', carpet: ['#252a37', '#12151c'],
    curtain: [40, 32, 70],
    skin: ['#a9714d', '#865535', '#5c3827'], jacket: ['#8e3145', '#5a1d2e'], blouse: '#efe3d4',
    wood: ['#6a4630', '#3b2519']
  };

  // Small deterministic hash: variety without Math.random, so a redraw gives the same picture.
  const hash = n => { n = Math.imul(n ^ 61, 0x9e3779b1); n ^= n >>> 15; n = Math.imul(n, 0x85ebca6b); n ^= n >>> 13; return (n >>> 0) / 4294967296; };
  const rgb = (c, m, a) => `rgba(${Math.min(255, c[0] * m | 0)},${Math.min(255, c[1] * m | 0)},${Math.min(255, c[2] * m | 0)},${a == null ? 1 : a})`;
  const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const ell = (g, x, y, rx, ry, rot) => { g.beginPath(); g.ellipse(x, y, Math.max(0.3, rx), Math.max(0.3, ry), rot || 0, 0, 7); };

  // ---------- the hall: walls, ceiling, floor, the black drape behind the stage ----------
  function hall(g, v) {
    const { P, S, W, H, sc } = v, c = sc.pal, Z = 20, X = 9, TOP = 8;
    const yTop = P(0, TOP, Z)[1], yBot = P(0, 0, Z)[1];
    g.fillStyle = c.ceiling; g.fillRect(0, 0, W, H);
    // Ceiling: beams, and a few dim panel lights in the far rows (the near ones are above the frame).
    g.strokeStyle = '#1c222d'; g.lineWidth = Math.max(1, S(0.12, Z));
    g.beginPath();
    [-6, -3, 0, 3, 6].forEach(x => { g.moveTo(...P(x, TOP, Z)); g.lineTo(...P(x, TOP, 4)); });
    [6, 8, 10, 12, 14, 16, 18, 20].forEach(z => { g.moveTo(...P(-X, TOP, z)); g.lineTo(...P(X, TOP, z)); });
    g.stroke();
    g.fillStyle = 'rgba(214,206,180,0.5)';
    [-4.5, -1.5, 1.5, 4.5].forEach(x => [12.5, 15, 17.5].forEach(z => poly(g, [P(x - 0.5, TOP, z - 0.4), P(x + 0.5, TOP, z - 0.4), P(x + 0.5, TOP, z + 0.4), P(x - 0.5, TOP, z + 0.4)]) || g.fill()));
    // Side walls, darker toward the camera.
    [-1, 1].forEach(sd => {
      const a = P(sd * X, 0, Z), b = P(sd * X, TOP, Z), c2 = P(sd * X, TOP, 4), d = P(sd * X, 0, 4);
      const gr = g.createLinearGradient(a[0], 0, sd < 0 ? 0 : W, 0); gr.addColorStop(0, c.side[0]); gr.addColorStop(1, c.side[1]);
      g.fillStyle = gr; poly(g, [a, b, c2, d]); g.fill();
    });
    // Back wall with acoustic panels.
    const x0 = P(-X, 0, Z)[0], x1 = P(X, 0, Z)[0];
    const wg = g.createLinearGradient(0, yTop, 0, yBot); wg.addColorStop(0, c.wall[0]); wg.addColorStop(1, c.wall[1]);
    g.fillStyle = wg; g.fillRect(x0, yTop, x1 - x0, yBot - yTop);
    g.fillStyle = 'rgba(0,0,0,0.12)';
    for (let k = -8; k < 8; k += 2) { const [a] = P(k + 0.1, 0, Z), [b] = P(k + 0.95, 0, Z); g.fillRect(a, yTop, b - a, yBot - yTop); }
    // The drape behind the stage: vertical folds, brightest in the middle where the light falls.
    const folds = 38, cw = 12.8 / folds, [dy] = P(0, 6.8, Z);
    for (let i = 0; i < folds; i++) {
      const xa = -6.4 + i * cw, xm = xa + cw / 2, lit = 1 / (1 + (xm / 4.5) ** 2), m = 0.5 + 0.9 * lit + (hash(i) - 0.5) * 0.14;
      const a = P(xa, 0, Z)[0], b = P(xa + cw, 0, Z)[0];
      const fg = g.createLinearGradient(a, 0, b, 0);
      fg.addColorStop(0, rgb(c.curtain, m * 0.62)); fg.addColorStop(0.45, rgb(c.curtain, m * 1.15)); fg.addColorStop(1, rgb(c.curtain, m * 0.6));
      g.fillStyle = fg; g.fillRect(a, dy, b - a + 0.6, yBot - dy);
    }
    const [vx0] = P(-6.4, 0, Z), [vx1] = P(6.4, 0, Z), [, vy1] = P(0, 6.2, Z);
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(vx0, dy, vx1 - vx0, vy1 - dy);          // valance
    // Skirting and floor: dark carpet with seams that run toward the stage.
    g.fillStyle = '#0d1016'; g.fillRect(0, yBot - S(0.12, Z), W, S(0.12, Z));
    const fg2 = g.createLinearGradient(0, yBot, 0, H); fg2.addColorStop(0, c.carpet[0]); fg2.addColorStop(1, c.carpet[1]);
    g.fillStyle = fg2; g.fillRect(0, yBot, W, H - yBot);
    g.strokeStyle = 'rgba(255,255,255,0.05)'; g.lineWidth = 1; g.beginPath();
    for (let x = -8; x <= 8; x += 2) { g.moveTo(...P(x, 0, Z)); g.lineTo(...P(x * 0.9, 0, 3)); }
    g.stroke();
  }

  // ---------- the projection screen: a bright slide made of shapes, no text ----------
  function screen(g, v) {
    const { P, S } = v, Z = 16, q = (x, y) => P(x, y, Z), s = m => S(m, Z);
    const [gx, gy] = q(0, 3.9), gr = s(5.6);
    const gl = g.createRadialGradient(gx, gy, 0, gx, gy, gr); gl.addColorStop(0, 'rgba(170,200,255,0.30)'); gl.addColorStop(1, 'rgba(170,200,255,0)');
    g.fillStyle = gl; g.fillRect(gx - gr, gy - gr, 2 * gr, 2 * gr);
    const [ax, ay] = q(-2.75, 5.4), [bx, by] = q(2.75, 2.3), m = s(0.07);
    g.fillStyle = '#0c0e13'; g.fillRect(ax - m, ay - m, bx - ax + 2 * m, by - ay + 2 * m);
    const sg = g.createLinearGradient(0, ay, 0, by); sg.addColorStop(0, '#f6f9fd'); sg.addColorStop(1, '#dbe5f1');
    g.fillStyle = sg; g.fillRect(ax, ay, bx - ax, by - ay);
    // Title bar with two white strips standing in for the heading.
    const [tx, ty] = q(-2.75, 5.4), [tx2, ty2] = q(2.75, 4.85);
    g.fillStyle = '#1f7490'; g.fillRect(tx, ty, tx2 - tx, ty2 - ty);
    g.fillStyle = '#f4f7fb'; g.fillRect(...q(-2.5, 5.2), s(2.7), s(0.14));
    g.fillStyle = 'rgba(244,247,251,0.6)'; g.fillRect(...q(-2.5, 5.0), s(1.6), s(0.08));
    // Donut chart on the left.
    const [cx, cy] = q(-1.45, 3.6);
    let a0 = -Math.PI / 2;
    [[0.38, '#1f8aa8'], [0.27, '#ef8a3c'], [0.2, '#2c3e75'], [0.15, '#9aa8b8']].forEach(([f, col]) => {
      const a1 = a0 + f * Math.PI * 2;
      g.strokeStyle = col; g.lineWidth = s(0.42); g.beginPath(); g.arc(cx, cy, s(0.72), a0, a1 - 0.02); g.stroke(); a0 = a1;
    });
    g.fillStyle = '#c5cfdc'; g.fillRect(cx - s(0.28), cy - s(0.05), s(0.56), s(0.1));
    // Legend swatches under it.
    [['#1f8aa8', 0], ['#ef8a3c', 1], ['#2c3e75', 2]].forEach(([col, i]) => {
      const [lx, ly] = q(-2.35 + i * 0.95, 2.62);
      g.fillStyle = col; g.fillRect(lx, ly, s(0.14), s(0.14)); g.fillStyle = '#aab6c6'; g.fillRect(lx + s(0.2), ly + s(0.03), s(0.5), s(0.08));
    });
    // Bar chart on the right, a trend line over it.
    const base = 2.7, hs = [0.55, 0.95, 0.8, 1.45, 1.9];
    g.strokeStyle = '#c3cedb'; g.lineWidth = Math.max(1, s(0.015)); g.beginPath();
    [0.5, 1.0, 1.5, 2.0].forEach(h => { g.moveTo(...q(0.3, base + h)); g.lineTo(...q(2.6, base + h)); }); g.stroke();
    hs.forEach((h, i) => {
      const [bx0, by0] = q(0.4 + i * 0.46, base + h), [, byb] = q(0, base);
      g.fillStyle = i === 4 ? '#ef8a3c' : '#1f8aa8'; g.fillRect(bx0, by0, s(0.32), byb - by0);
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(bx0 + s(0.22), by0, s(0.1), byb - by0);
    });
    g.strokeStyle = '#2c3e75'; g.lineWidth = Math.max(1.2, s(0.04)); g.lineJoin = 'round'; g.beginPath();
    hs.forEach((h, i) => { const [px, py] = q(0.56 + i * 0.46, base + h + 0.18 + (i === 2 ? -0.12 : 0)); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
    g.fillStyle = '#2c3e75';
    hs.forEach((h, i) => { const [px, py] = q(0.56 + i * 0.46, base + h + 0.18 + (i === 2 ? -0.12 : 0)); g.beginPath(); g.arc(px, py, Math.max(1.5, s(0.045)), 0, 7); g.fill(); });
    g.fillStyle = '#394456'; g.fillRect(...q(0.3, base), s(2.35), Math.max(1, s(0.025)));
    // Caption strips under the bars.
    g.fillStyle = '#aab6c6'; g.fillRect(...q(0.4, 2.55), s(1.8), s(0.07));
    g.fillStyle = '#c5cfdc'; g.fillRect(...q(0.4, 2.43), s(1.2), s(0.06));
  }

  // ---------- spotlights on a truss: warm and cool lamps, with soft beams ----------
  function spots(g, v) {
    const { P, S } = v, Z = 15, N = 8;
    const bulb = Math.max(2, S(0.17, Z)), d = Math.max(bulb, v.disc(Z));
    const a = Math.min(1, Math.max(0.28, (bulb / d) ** 2 * 3));
    g.strokeStyle = '#14161b'; g.lineWidth = Math.max(1, S(0.05, Z));
    g.beginPath(); g.moveTo(...P(-9, 5.95, Z)); g.lineTo(...P(9, 5.95, Z)); g.moveTo(...P(-9, 5.75, Z)); g.lineTo(...P(9, 5.75, Z));
    for (let i = 0; i <= 40; i++) { const [px, py] = P(-9 + i * 0.45, i % 2 ? 5.95 : 5.75, Z); g.lineTo(px, py); } g.stroke();   // spans wall to wall
    for (let i = 0; i < N; i++) {
      const x = -5.6 + i * 1.6, warm = i % 3 !== 2, [lx, ly] = P(x, 5.45, Z);
      // Beam down onto the stage, fading away.
      const aim = x * 0.3, [e1x, e1y] = P(aim - 1.0, FY + 0.1, 14.2), [e2x] = P(aim + 1.0, FY + 0.1, 14.2);
      const bg = g.createLinearGradient(lx, ly, lx, e1y);
      bg.addColorStop(0, warm ? 'rgba(255,226,170,0.13)' : 'rgba(150,190,255,0.10)'); bg.addColorStop(1, 'rgba(255,226,170,0)');
      g.fillStyle = bg; poly(g, [[lx - S(0.1, Z), ly], [lx + S(0.1, Z), ly], [e2x, e1y], [e1x, e1y]]); g.fill();
      // Lamp housing and yoke, then the lens as a disc that grows and fades when out of focus.
      g.fillStyle = '#101216'; g.fillRect(lx - S(0.14, Z), ly - S(0.3, Z), S(0.28, Z), S(0.32, Z));
      g.fillRect(lx - S(0.02, Z), ly - S(0.36, Z), S(0.04, Z), S(0.1, Z));
      const r = Math.max(d * 1.7, 10), hg = g.createRadialGradient(lx, ly, 0, lx, ly, r);
      hg.addColorStop(0, warm ? `rgba(255,224,170,${0.5 * a})` : `rgba(160,200,255,${0.4 * a})`); hg.addColorStop(1, 'rgba(255,224,170,0)');
      g.fillStyle = hg; g.fillRect(lx - r, ly - r, 2 * r, 2 * r);
      g.fillStyle = warm ? `rgba(255,240,208,${a})` : `rgba(214,232,255,${a})`; g.beginPath(); g.arc(lx, ly, d / 2, 0, 7); g.fill();
      v.bulb(lx, ly, d);
    }
  }

  // ---------- the stage: platform, warm pool of light, a side table, a plant ----------
  function stage(g, v) {
    const { P, S, sc } = v, c = sc.pal, Z = 14, XW = 5.5, Zf = 13, Zb = 18;
    const tl = P(-XW, FY, Zb), tr = P(XW, FY, Zb), bl = P(-XW, FY, Zf), br = P(XW, FY, Zf), fl = P(-XW, 0, Zf);
    const top = g.createLinearGradient(bl[0], 0, br[0], 0);
    top.addColorStop(0, '#33261c'); top.addColorStop(0.5, '#a07a50'); top.addColorStop(1, '#33261c');
    g.fillStyle = top; poly(g, [tl, tr, br, bl]); g.fill();
    const [px, py] = P(0, FY, 14.5), pr = S(3.2, Z);
    g.save(); poly(g, [tl, tr, br, bl]); g.clip();
    g.fillStyle = 'rgba(255,214,150,0.22)'; ell(g, px, py, pr, pr * 0.1); g.fill(); g.restore();
    // Front face, a dark skirt with a thin light strip near the floor.
    const fg = g.createLinearGradient(0, bl[1], 0, fl[1]); fg.addColorStop(0, '#2a2018'); fg.addColorStop(1, '#14100c');
    g.fillStyle = fg; g.fillRect(bl[0], bl[1], br[0] - bl[0], fl[1] - bl[1]);
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1; g.beginPath();
    for (let x = -XW + 0.5; x < XW; x += 0.5) { const [a, b] = P(x, FY, Zf), [, e] = P(x, 0, Zf); g.moveTo(a, b); g.lineTo(a, e); } g.stroke();
    g.fillStyle = 'rgba(150,200,255,0.55)'; g.fillRect(bl[0], P(0, 0.14, Zf)[1], br[0] - bl[0], Math.max(1, S(0.025, Zf)));
    g.fillStyle = 'rgba(255,230,180,0.5)'; g.fillRect(bl[0], bl[1], br[0] - bl[0], Math.max(1, S(0.03, Zf)));
    // Side table with a bottle and a glass.
    const p = (a, b) => P(a, FY + b, Z), s = m => S(m, Z);
    g.fillStyle = '#2b2118'; g.fillRect(...p(-2.9, 0.62), s(0.5), s(0.04)); g.fillRect(...p(-2.67, 0.58), s(0.04), s(0.58));
    g.fillStyle = '#17120e'; ell(g, ...p(-2.65, 0.01), s(0.2), s(0.03)); g.fill();
    g.fillStyle = 'rgba(170,210,235,0.75)'; g.fillRect(...p(-2.78, 0.88), s(0.07), s(0.26));
    g.fillStyle = '#2a8bb0'; g.fillRect(...p(-2.765, 0.9), s(0.04), s(0.03));
    g.fillStyle = 'rgba(200,225,240,0.6)'; g.fillRect(...p(-2.58, 0.7), s(0.07), s(0.09));
    // Plant in a dark pot at the other end.
    g.fillStyle = '#1d1a1c'; poly(g, [p(2.55, 0.5), p(3.05, 0.5), p(2.98, 0), p(2.62, 0)]); g.fill();
    for (let i = 0; i < 11; i++) {
      const ang = -2.6 + i * 0.22, len = 0.7 + hash(i + 40) * 0.5, [bx, by] = p(2.8, 0.5), tx = 2.8 + Math.cos(ang) * len * 0.8, ty = 0.5 - Math.sin(ang) * len;
      const [ex, ey] = p(tx, ty), [mx, my] = p(2.8 + (tx - 2.8) * 0.3, 0.5 - Math.sin(ang) * len * 0.75);
      g.fillStyle = i % 2 ? '#2f5a34' : '#3d7040'; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mx - s(0.1), my, ex, ey); g.quadraticCurveTo(mx + s(0.1), my, bx, by); g.fill();
    }
  }

  // ---------- the speaker: a woman in a burgundy blazer, framed from the waist up at 135 mm ----------
  function speaker(g, v) {
    const { P, S, sc } = v, c = sc.pal, Z = 14, sk = c.skin, J = c.jacket;
    const p = (a, b) => P(a, FY + b, Z), s = m => S(m, Z), lw = m => Math.max(0.8, s(m));
    const line = (pts, col, w) => { g.strokeStyle = col; g.lineWidth = lw(w); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(...p(a, b)) : g.moveTo(...p(a, b))); g.stroke(); };

    // Short natural curls: a rounded mass with curls round the edge, a little light on top.
    const hairMass = () => {
      g.fillStyle = '#1a120d'; ell(g, ...p(0, 1.675), s(0.096), s(0.078)); g.fill();
      for (let k = 0; k <= 14; k++) {
        const a = k / 14 * Math.PI, x = Math.cos(a) * 0.093, y = 1.675 + Math.sin(a) * 0.077;
        g.fillStyle = '#1a120d'; ell(g, ...p(x, y), s(0.027), s(0.027)); g.fill();
        if (a > 1.3 && a < 2.7) { g.fillStyle = 'rgba(255,215,170,0.13)'; ell(g, ...p(x - 0.006, y + 0.006), s(0.014), s(0.012)); g.fill(); }
      }
      [[-0.097, 1.64], [0.097, 1.64], [-0.092, 1.6], [0.092, 1.6]].forEach(([x, y]) => { g.fillStyle = '#1a120d'; ell(g, ...p(x, y), s(0.02), s(0.024)); g.fill(); });
    };
    hairMass();

    // Neck, shaded under the chin.
    g.fillStyle = sk[1]; g.fillRect(...p(-0.045, 1.52), s(0.09), s(0.11));
    g.fillStyle = 'rgba(30,12,6,0.4)'; g.fillRect(...p(-0.045, 1.52), s(0.09), s(0.05));

    // Blazer: lit on the left, shaded on the right.
    const torso = () => { g.beginPath(); g.moveTo(...p(-0.065, 1.455)); g.quadraticCurveTo(...p(-0.17, 1.44), ...p(-0.22, 1.37)); g.lineTo(...p(-0.215, 1.15)); g.lineTo(...p(-0.2, 0.9)); g.lineTo(...p(0.2, 0.9)); g.lineTo(...p(0.215, 1.15)); g.lineTo(...p(0.22, 1.37)); g.quadraticCurveTo(...p(0.17, 1.44), ...p(0.065, 1.455)); g.closePath(); };
    g.fillStyle = J[0]; torso(); g.fill();
    g.save(); torso(); g.clip(); const tg = g.createLinearGradient(...p(-0.05, 0), ...p(0.22, 0)); tg.addColorStop(0, 'rgba(40,0,10,0)'); tg.addColorStop(1, 'rgba(40,0,10,0.55)'); g.fillStyle = tg; g.fillRect(...p(-0.3, 1.5), s(0.6), s(0.7)); g.restore();
    // Blouse in a V, lapels, and a light edge along the left shoulder.
    g.fillStyle = c.blouse; poly(g, [p(-0.07, 1.46), p(0.07, 1.46), p(0.005, 1.16)]); g.fill();
    g.fillStyle = 'rgba(80,50,30,0.25)'; poly(g, [p(0.0, 1.46), p(0.07, 1.46), p(0.005, 1.16)]); g.fill();
    g.fillStyle = J[1]; poly(g, [p(-0.105, 1.43), p(-0.07, 1.46), p(0.0, 1.16), p(-0.06, 1.14)]); g.fill();
    g.fillStyle = shade(J[1], -0.25); poly(g, [p(0.105, 1.43), p(0.07, 1.46), p(0.01, 1.16), p(0.065, 1.14)]); g.fill();
    line([[-0.2, 1.38], [-0.13, 1.42]], 'rgba(255,170,160,0.28)', 0.012);
    // Lanyard and a badge (a coloured band and grey strips, nothing readable).
    line([[-0.062, 1.46], [-0.014, 1.15]], '#1f6f8b', 0.008); line([[0.062, 1.46], [0.014, 1.15]], '#17566b', 0.008);
    g.fillStyle = '#f2f2ee'; g.fillRect(...p(-0.04, 1.15), s(0.08), s(0.12));
    g.fillStyle = '#1f6f8b'; g.fillRect(...p(-0.04, 1.15), s(0.08), s(0.025));
    g.fillStyle = '#9aa3ad'; g.fillRect(...p(-0.028, 1.11), s(0.056), s(0.012)); g.fillRect(...p(-0.028, 1.085), s(0.04), s(0.01));

    // Her right arm (our left) rests on the lectern, a clicker in hand.
    line([[-0.19, 1.34], [-0.275, 1.13]], J[0], 0.098); line([[-0.275, 1.13], [-0.165, 1.05]], shade(J[0], -0.05), 0.082);
    line([[-0.2, 1.3], [-0.27, 1.14]], 'rgba(255,170,160,0.18)', 0.02);
    line([[-0.185, 1.06], [-0.168, 1.048]], c.blouse, 0.08);
    g.fillStyle = sk[0]; ell(g, ...p(-0.14, 1.045), s(0.043), s(0.034), -0.3); g.fill();
    line([[-0.13, 1.06], [-0.1, 1.052]], '#202226', 0.014);

    // Head: jaw and top in one outline, lit from the left.
    const face = () => { g.beginPath(); g.moveTo(...p(-0.078, 1.625)); g.bezierCurveTo(...p(-0.078, 1.545), ...p(-0.045, 1.49), ...p(0, 1.488)); g.bezierCurveTo(...p(0.045, 1.49), ...p(0.078, 1.545), ...p(0.078, 1.625)); g.bezierCurveTo(...p(0.082, 1.73), ...p(-0.082, 1.73), ...p(-0.078, 1.625)); g.closePath(); };
    [-1, 1].forEach(e => {                                           // ears, with one earring
      g.fillStyle = sk[1]; ell(g, ...p(e * 0.079, 1.6), s(0.012), s(0.028)); g.fill();
      g.strokeStyle = sk[2]; g.lineWidth = lw(0.004); g.beginPath(); g.arc(...p(e * 0.08, 1.6), s(0.006), 0, 7); g.stroke();
    });
    g.fillStyle = '#d6aa4a'; ell(g, ...p(-0.079, 1.566), s(0.007), s(0.007)); g.fill();
    const fgr = g.createLinearGradient(...p(-0.078, 0), ...p(0.078, 0)); fgr.addColorStop(0, sk[0]); fgr.addColorStop(0.55, sk[1]); fgr.addColorStop(1, sk[2]);
    g.fillStyle = fgr; face(); g.fill();
    g.save(); face(); g.clip();
    g.fillStyle = 'rgba(255,225,190,0.12)'; ell(g, ...p(-0.04, 1.58), s(0.024), s(0.018), -0.3); g.fill();      // cheek light
    g.fillStyle = 'rgba(255,225,190,0.1)'; ell(g, ...p(-0.012, 1.69), s(0.04), s(0.012)); g.fill();               // brow-bone light
    g.restore();
    // Eyes behind round glasses.
    [-1, 1].forEach(e => {
      const x = e * 0.034;
      g.fillStyle = '#e8dfd2'; ell(g, ...p(x, 1.625), s(0.0145), s(0.0075)); g.fill();
      g.fillStyle = '#2a1a12'; ell(g, ...p(x + e * 0.001, 1.625), s(0.0068), s(0.0068)); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.7)'; ell(g, ...p(x - 0.002, 1.628), s(0.0018), s(0.0018)); g.fill();
      g.strokeStyle = '#1a120d'; g.lineWidth = lw(0.0035); g.beginPath(); g.arc(...p(x, 1.623), s(0.0145), Math.PI * 1.08, Math.PI * 1.92); g.stroke();
      line([[x - 0.02, 1.648], [x, 1.656], [x + 0.021, 1.65]], '#1a120d', 0.0065);
      g.strokeStyle = '#2b2218'; g.lineWidth = lw(0.0042); g.beginPath(); g.arc(...p(x, 1.625), s(0.027), 0, 7); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.1)'; g.beginPath(); g.arc(...p(x, 1.625), s(0.026), 0, 7); g.fill();
    });
    line([[-0.007, 1.632], [0.007, 1.632]], '#2b2218', 0.004); line([[-0.061, 1.632], [-0.078, 1.628]], '#2b2218', 0.004); line([[0.061, 1.632], [0.078, 1.628]], '#2b2218', 0.004);
    // Nose and mouth, a small smile.
    line([[0.009, 1.62], [0.017, 1.578], [0.012, 1.568]], 'rgba(40,18,10,0.35)', 0.006);
    g.fillStyle = 'rgba(255,225,190,0.2)'; ell(g, ...p(-0.003, 1.578), s(0.01), s(0.008)); g.fill();
    g.fillStyle = 'rgba(30,12,8,0.55)'; [-1, 1].forEach(e => { ell(g, ...p(e * 0.011, 1.564), s(0.005), s(0.003)); g.fill(); });
    g.fillStyle = '#6f3036'; g.beginPath(); g.moveTo(...p(-0.029, 1.531)); g.quadraticCurveTo(...p(-0.012, 1.546), ...p(0, 1.538)); g.quadraticCurveTo(...p(0.012, 1.546), ...p(0.029, 1.531)); g.quadraticCurveTo(...p(0, 1.527), ...p(-0.029, 1.531)); g.fill();
    g.fillStyle = '#82393e'; g.beginPath(); g.moveTo(...p(-0.027, 1.53)); g.quadraticCurveTo(...p(0, 1.503), ...p(0.027, 1.53)); g.quadraticCurveTo(...p(0, 1.526), ...p(-0.027, 1.53)); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.25)'; ell(g, ...p(-0.004, 1.518), s(0.009), s(0.003)); g.fill();
    line([[-0.03, 1.534], [-0.014, 1.529], [0.014, 1.529], [0.03, 1.534]], '#3d1a1c', 0.0045);
    // Hair in front of the forehead: clipped above a curved hairline.
    g.save(); g.beginPath(); g.moveTo(...p(-0.2, 1.9)); g.lineTo(...p(0.2, 1.9)); g.lineTo(...p(0.2, 1.63)); g.lineTo(...p(0.086, 1.63)); g.quadraticCurveTo(...p(0, 1.725), ...p(-0.086, 1.63)); g.lineTo(...p(-0.2, 1.63)); g.closePath(); g.clip();
    hairMass(); g.restore();
    // Headset microphone along the cheek, tip by the mouth.
    line([[-0.081, 1.585], [-0.075, 1.53], [-0.032, 1.519]], '#26272b', 0.0045);
    g.fillStyle = '#121316'; ell(g, ...p(-0.031, 1.519), s(0.0075), s(0.0075)); g.fill();
  }

  // The raised arm and open hand, on its own layer: this is the part that moves.
  function gesture(g, v) {
    const { P, S, sc } = v, c = sc.pal, Z = 14, sk = c.skin, J = c.jacket;
    const p = (a, b) => P(a, FY + b, Z), s = m => S(m, Z), lw = m => Math.max(0.8, s(m));
    const line = (pts, col, w) => { g.strokeStyle = col; g.lineWidth = lw(w); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(...p(a, b)) : g.moveTo(...p(a, b))); g.stroke(); };
    const sleeve = shade(J[0], -0.22);
    // Shoulder joint, upper arm, forearm, cuff, bracelet.
    g.fillStyle = J[1]; ell(g, ...p(0.2, 1.33), s(0.058), s(0.062)); g.fill();
    line([[0.2, 1.33], [0.345, 1.12]], sleeve, 0.098);
    line([[0.345, 1.12], [0.432, 1.33]], sleeve, 0.082);
    line([[0.24, 1.29], [0.335, 1.15]], 'rgba(255,150,140,0.13)', 0.018);
    line([[0.419, 1.3], [0.431, 1.328]], c.blouse, 0.078);
    line([[0.436, 1.34], [0.439, 1.348]], '#d6aa4a', 0.07);
    // Palm facing the room, fingers spread; each finger is drawn dark then light so they read apart.
    const palm = '#b9825f', edge = '#7c4c34';
    g.fillStyle = palm; ell(g, ...p(0.446, 1.405), s(0.037), s(0.042), 0.12); g.fill();
    g.strokeStyle = edge; g.lineWidth = lw(0.004); g.stroke();
    const fingers = [[0.42, 1.435, -1.86, 0.072], [0.438, 1.445, -1.68, 0.084], [0.457, 1.443, -1.52, 0.078], [0.474, 1.428, -1.3, 0.06], [0.412, 1.39, -2.45, 0.056]];
    fingers.forEach(([x, y, a, len], i) => {
      const w = i === 4 ? 0.02 : 0.0175, ex = x + Math.cos(a) * len, ey = y - Math.sin(a) * len;
      line([[x, y], [ex, ey]], edge, w + 0.004); line([[x, y], [ex, ey]], i === 4 ? sk[0] : palm, w);
    });
    g.strokeStyle = 'rgba(90,50,30,0.35)'; g.lineWidth = lw(0.003); g.beginPath(); g.arc(...p(0.446, 1.4), s(0.022), 0.3, 2.4); g.stroke();   // palm crease
  }

  // The lectern in front of her, with a gooseneck microphone.
  function lectern(g, v) {
    const { P, S, sc } = v, c = sc.pal, Z = 14;
    const p = (a, b) => P(a, FY + b, Z), s = m => S(m, Z), lw = m => Math.max(0.8, s(m));
    const wg = g.createLinearGradient(...p(-0.4, 0), ...p(0.4, 0)); wg.addColorStop(0, c.wood[0]); wg.addColorStop(1, c.wood[1]);
    g.fillStyle = wg; poly(g, [p(-0.36, 0.03), p(0.36, 0.03), p(0.405, 1.0), p(-0.405, 1.0)]); g.fill();
    g.strokeStyle = 'rgba(0,0,0,0.4)'; g.lineWidth = lw(0.012); poly(g, [p(-0.29, 0.14), p(0.29, 0.14), p(0.32, 0.9), p(-0.32, 0.9)]); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.14)'; poly(g, [p(-0.29, 0.14), p(0.29, 0.14), p(0.32, 0.9), p(-0.32, 0.9)]); g.fill();
    g.strokeStyle = '#b8924a'; g.lineWidth = lw(0.01); g.beginPath(); g.moveTo(...p(-0.31, 0.74)); g.lineTo(...p(0.31, 0.74)); g.stroke();   // brass inlay
    g.fillStyle = '#7a5538'; g.fillRect(...p(-0.44, 1.045), s(0.88), s(0.05));                               // top slab edge, catching the light
    g.fillStyle = '#1a1210'; g.fillRect(...p(-0.38, 0.03), s(0.76), s(0.03));
    g.strokeStyle = '#1b1b1e'; g.lineWidth = lw(0.008); g.lineCap = 'round'; g.beginPath();
    g.moveTo(...p(0.22, 1.095)); g.bezierCurveTo(...p(0.24, 1.2), ...p(0.2, 1.27), ...p(0.1, 1.265)); g.stroke();
    g.fillStyle = '#2a2b30'; ell(g, ...p(0.09, 1.265), s(0.014), s(0.02), 0.5); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.25)'; ell(g, ...p(0.086, 1.272), s(0.004), s(0.008), 0.5); g.fill();
  }

  // ---------- the audience: backs of heads and shoulders, no two alike ----------
  const SKIN = ['#6b4430', '#8a5c40', '#a87650', '#4e2f22', '#b98d6c'];
  const HAIR = ['#14100d', '#241812', '#3c281a', '#5a3d24', '#7a7a7c', '#a08450', '#1b1b22'];
  const CLOTH = ['#1c2433', '#2a2f3a', '#1f3340', '#38252c', '#2b3326', '#3a3340', '#24262b', '#1a2a2a', '#42392f'];
  const SCARF = ['#3a2a4a', '#2a4a46', '#4a3030', '#2a2f4f'];

  function person(g, v, Z, x, fl, i, dim) {
    const r = k => hash(i * 17 + k * 131 + Z * 1000);
    const p = (a, b) => v.P(x + a, b, Z), s = m => v.S(m, Z), lw = m => Math.max(0.8, s(m));
    const hs = 0.92 + r(1) * 0.16, sw = 0.2 + r(2) * 0.04, hy = fl + 1.18 + r(3) * 0.1, sy = hy - 0.2 + (r(4) - 0.5) * 0.03, hx = (r(5) - 0.5) * 0.05;
    const style = Math.floor(r(6) * 7), hairCol = shade(HAIR[Math.floor(r(10) * HAIR.length)], -dim * 0.6), skin = shade(SKIN[Math.floor(r(11) * SKIN.length)], -dim);
    const cloth = shade(CLOTH[Math.floor(r(7) * CLOTH.length)], -dim * 0.7);
    // A raised phone on some people: its screen is the brightest thing in the row.
    if (Z >= 5 && r(8) > 0.93) {
      g.strokeStyle = cloth; g.lineWidth = lw(0.075); g.lineCap = 'round'; g.beginPath(); g.moveTo(...p(sw - 0.04, sy - 0.04)); g.lineTo(...p(sw + 0.1, hy + 0.1)); g.stroke();
      g.fillStyle = skin; ell(g, ...p(sw + 0.1, hy + 0.15), s(0.04), s(0.045)); g.fill();
      g.fillStyle = '#0c0d10'; g.fillRect(...p(sw + 0.065, hy + 0.3), s(0.075), s(0.15));
      g.fillStyle = 'rgba(200,222,255,0.9)'; g.fillRect(...p(sw + 0.07, hy + 0.29), s(0.065), s(0.125));
    }
    // Shoulders, down to the floor.
    g.fillStyle = cloth; g.beginPath();
    g.moveTo(...p(-sw, fl)); g.lineTo(...p(-sw, sy - 0.1)); g.quadraticCurveTo(...p(-sw, sy), ...p(-sw + 0.1, sy + 0.015)); g.lineTo(...p(-0.07, sy + 0.04));
    g.lineTo(...p(0.07, sy + 0.04)); g.lineTo(...p(sw - 0.1, sy + 0.015)); g.quadraticCurveTo(...p(sw, sy), ...p(sw, sy - 0.1)); g.lineTo(...p(sw, fl)); g.closePath(); g.fill();
    g.fillStyle = skin; g.fillRect(...p(hx - 0.045, sy + 0.1), s(0.09), s(0.1));
    const [cx, cy] = p(hx, hy), rx = s(0.082 * hs), ry = s(0.112 * hs);
    if (style === 5) {                                                    // scarf over hair and shoulders
      g.fillStyle = shade(SCARF[Math.floor(r(12) * SCARF.length)], -dim * 0.5);
      g.beginPath(); g.moveTo(...p(hx - 0.1, hy + 0.02)); g.lineTo(...p(-sw + 0.02, sy - 0.02)); g.quadraticCurveTo(...p(0, sy - 0.1), ...p(sw - 0.02, sy - 0.02)); g.lineTo(...p(hx + 0.1, hy + 0.02)); g.closePath(); g.fill();
      ell(g, cx, cy, rx * 1.18, ry * 1.1); g.fill();
    } else {
      g.fillStyle = skin; [-1, 1].forEach(e => { ell(g, cx + e * rx, cy - s(0.005), s(0.015), s(0.03)); g.fill(); });
      ell(g, cx, cy, rx, ry); g.fill();
      g.fillStyle = hairCol;
      if (style === 3) { ell(g, cx, cy - s(0.035 * hs), rx * 0.98, ry * 0.7); g.fill(); }                      // close-cropped
      else if (style === 4) { ell(g, cx, cy - s(0.008), s(0.118 * hs), s(0.13 * hs)); g.fill(); [0, 1, 2, 3, 4, 5].forEach(k => { const a = Math.PI * (1.05 + k * 0.18); ell(g, cx + Math.cos(a) * s(0.115 * hs), cy - s(0.008) + Math.sin(a) * s(0.12 * hs), s(0.03), s(0.03)); g.fill(); }); }   // curls
      else {
        ell(g, cx, cy - s(0.012), rx * 1.03, ry * 0.93); g.fill();
        if (style === 1 || style === 6) { g.beginPath(); g.moveTo(...p(hx - 0.088 * hs, hy + 0.01)); g.lineTo(...p(hx - 0.1, sy - 0.07)); g.quadraticCurveTo(...p(hx, sy - 0.13), ...p(hx + 0.1, sy - 0.07)); g.lineTo(...p(hx + 0.088 * hs, hy + 0.01)); g.closePath(); g.fill(); }   // long hair
        if (style === 2) { ell(g, ...p(hx, hy + 0.125 * hs), s(0.042), s(0.04)); g.fill(); }                  // bun
      }
    }
    // Light from the stage rims the top of the head and shoulders.
    g.strokeStyle = `rgba(255,214,160,${0.3 - dim * 0.2})`; g.lineWidth = lw(0.007); g.lineCap = 'round';
    g.beginPath(); g.ellipse(cx, cy - s(0.012), rx * 1.04, ry * 0.95, 0, Math.PI * 1.12, Math.PI * 1.88); g.stroke();
    g.beginPath(); g.moveTo(...p(-sw, sy - 0.1)); g.quadraticCurveTo(...p(-sw, sy), ...p(-sw + 0.1, sy + 0.015)); g.moveTo(...p(sw - 0.1, sy + 0.015)); g.quadraticCurveTo(...p(sw, sy), ...p(sw, sy - 0.1)); g.stroke();
  }

  // A row of seated people with a centre aisle; seat backs run along behind them.
  function row(Z, fl, half, step, dim, seed) {
    return function (g, v) {
      const p = (a, b) => v.P(a, b, Z);
      g.fillStyle = shade('#1a1f29', -dim);
      [[-half, -0.5], [0.5, half]].forEach(([a, b]) => { const [x0, y0] = p(a, fl + 0.95), [x1] = p(b, 0); g.fillRect(Math.min(x0, x1), y0, Math.abs(x1 - x0), v.H); });
      const n = Math.round(half * 2 / step);
      for (let k = 0; k <= n; k++) {
        const i = seed + k, x = -half + k * step + (hash(i * 3) - 0.5) * 0.1;
        if (Math.abs(x) < 0.62 || (Z >= 5 && hash(i * 5 + 9) < 0.07)) continue;
        person(g, v, Z, x, fl, i, dim);
      }
    };
  }

  Lab.addScene({
    id: 'events', name: 'Conference talk', preset: 'events', pal: PAL,
    blurb: 'A speaker on a lit stage, a bright slide behind, a dim hall: try a fast shutter on the gesturing hand and a wide aperture.',
    light: 'Dim hall, lit stage', ev: 7, camH: 1.6, aim: { x: 0, y: 0.08 },
    sky: ['#12161e', '#1b212c'], ground: '#12151c', ghosts: true,
    layers: [
      { id: 'hall', Z: 20, draw: hall },
      { id: 'screen', Z: 16, draw: screen },
      { id: 'spots', Z: 15, draw: spots, lights: true, target: 'speaker' },
      { id: 'speaker', Z: 14, draw(g, v) { stage(g, v); speaker(g, v); lectern(g, v); } },
      { id: 'gesture', Z: 13.9, draw: gesture, motion: { v: 1.0, max: 0.3 }, target: 'speaker' },
      { id: 'row3', Z: 8, draw: row(8, -0.25, 7.6, 0.55, 0.2, 300) },
      { id: 'row2', Z: 5, draw: row(5, -0.1, 4.8, 0.56, 0.32, 100) },
      { id: 'row1', Z: 3, draw: row(3, 0, 3.2, 0.58, 0.45, 200) }
    ],
    targets: {
      row1: { label: 'Front rows (3 m)', at: [-0.87, 1.26, 3] },
      row2: { label: 'Middle rows (5 m)', at: [-0.9, 1.17, 5] },
      row3: { label: 'Back rows (8 m)', at: [-1.03, 1.0, 8] },
      speaker: { label: 'Speaker (14 m)', at: [0, 2.85, 14] },
      screen: { label: 'Slide (16 m)', at: [-1.5, 3.9, 16] },
      hall: { label: 'Back wall (20 m)', at: [4, 3, 20] }
    },
    focus: 'speaker',
    moving: { layer: 'gesture', label: 'Speaker', speed: 'gesturing, hands moving about 1 m/s' },
    shots: [
      { id: 'sharp', name: 'Sharp speaker', set: { shutter: '250X', aperture: 'A', iso: 'A', autoIso: 'AUTO3', focal: 135, focus: 'speaker' },
        why: 'The C7 preset: 1/250 s freezes the speaker\'s hands at 135 mm, and auto ISO goes as high as it needs, here about ISO 6400. Some grain is easier to live with than a blurred hand.' },
      { id: 'clean', name: 'Less grain', set: { shutter: 'A', aperture: 3.5, iso: 'A', autoIso: 'AUTO1', focal: 135, focus: 'speaker' },
        why: 'The other way round: with auto ISO stopped at 800 (AUTO1) the picture is cleaner, but the camera drops the shutter to 1/30 s and the gesturing hand blurs. O.I.S. keeps the rest sharp.' }
    ]
  });
})();
