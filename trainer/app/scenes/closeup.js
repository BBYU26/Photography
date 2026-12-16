// Garden flowers: the close-up scene (preset C6). A cosmos flower 0.5 m from the lens, two more
// at 0.9 m and 1.6 m, a picket fence with a flower bed 6 m away and a house wall 20 m away, all
// under overcast light. The near flower is drawn in fine detail because 135 mm shows it very large.
(function () {
  'use strict';
  const Lab = window.Lab, shade = Lab.shade;
  const TAU = Math.PI * 2;

  // Small integer hash -> 0..1, so every redraw gives the same "random" variety.
  function h(i) {
    i = Math.imul((i | 0) ^ 61, 0x9e3779b1); i ^= i >>> 16; i = Math.imul(i, 0x85ebca6b); i ^= i >>> 13;
    return (i >>> 0) / 4294967296;
  }

  // Petal colours: base (dark, near the centre), mid, tip, vein colour (r,g,b).
  const PINK = { base: '#a30e52', mid: '#df2a7c', tip: '#f56fac', vein: '120,0,52' };
  const ORANGE = { base: '#b83a08', mid: '#ef7a10', tip: '#ffb23c', vein: '130,40,0' };
  const WHITE = { base: '#cf9bb6', mid: '#f1e2ea', tip: '#f8f5f6', vein: '150,80,112' };
  const CRIMSON = { base: '#640a2a', mid: '#a8123f', tip: '#d63f6c', vein: '70,0,24' };

  // One cosmos petal along +x, length 1, with a toothed tip.
  function petalPath(g) {
    g.beginPath(); g.moveTo(0.09, -0.03);
    g.bezierCurveTo(0.28, -0.12, 0.6, -0.37, 0.88, -0.33);
    g.quadraticCurveTo(0.99, -0.31, 1.0, -0.21);
    g.quadraticCurveTo(0.97, -0.16, 0.93, -0.1);
    g.quadraticCurveTo(0.99, -0.08, 1.03, 0);
    g.quadraticCurveTo(0.99, 0.08, 0.93, 0.1);
    g.quadraticCurveTo(0.97, 0.16, 1.0, 0.21);
    g.quadraticCurveTo(0.99, 0.31, 0.88, 0.33);
    g.bezierCurveTo(0.6, 0.37, 0.28, 0.12, 0.09, 0.03);
    g.closePath();
  }

  // A flower head seen from the front (sq < 1 tips it away), radius r px, at (cx, cy).
  // Detail grows with size: veins and florets only when the head is big enough to show them.
  function bloom(g, cx, cy, r, o) {
    const pal = o.pal, fine = r > 70, mid = r > 20, px = 1 / r;
    const light = -3 * Math.PI / 4;                        // light from the upper left
    g.save(); g.translate(cx, cy); g.rotate(o.rot); g.scale(r, r * o.sq);
    const ring = (n, off, len, dim, seed) => {
      for (let k = 0; k < n; k++) {
        const a = off + k * TAU / n + (h(seed + k) - 0.5) * 0.1;
        g.save(); g.rotate(a); g.scale(len * (0.95 + 0.07 * h(seed + k + 40)), 1);
        petalPath(g);
        const gr = g.createLinearGradient(0.05, 0, 1, 0);
        gr.addColorStop(0, pal.base); gr.addColorStop(0.42, pal.mid); gr.addColorStop(1, pal.tip);
        g.fillStyle = gr; g.fill();
        // Soft overcast shading: petals turned to the light a touch brighter, the others a touch dimmer.
        const l = Math.cos(a + o.rot - light);
        g.fillStyle = l > 0 ? `rgba(255,255,255,${0.09 * l})` : `rgba(50,0,30,${-0.1 * l})`;
        g.fill();
        if (dim) { g.fillStyle = `rgba(50,0,30,${dim})`; g.fill(); }
        if (mid) {
          g.lineCap = 'round';
          g.strokeStyle = `rgba(${pal.vein},0.34)`; g.lineWidth = Math.max(0.012, px * 1.2);
          g.beginPath(); g.moveTo(0.14, 0); g.lineTo(0.86, 0); g.stroke();
          if (fine) {
            g.strokeStyle = `rgba(${pal.vein},0.2)`; g.lineWidth = Math.max(0.004, px * 0.8);
            g.beginPath();
            for (let j = -3; j <= 3; j++) {
              if (!j) continue;
              g.moveTo(0.13, j * 0.012); g.quadraticCurveTo(0.5, j * 0.04, 0.92, j * 0.072);
            }
            g.stroke();
            // Light catching the tooth edge of the petal.
            g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = Math.max(0.006, px);
            g.beginPath(); g.moveTo(0.88, -0.33); g.quadraticCurveTo(0.99, -0.31, 1.0, -0.21); g.stroke();
          }
        }
        g.restore();
      }
    };
    ring(8, TAU / 16, 0.97, 0.2, o.seed);                 // back ring, darker, between the front petals
    ring(8, 0, 1.0, 0, o.seed + 100);
    // Shadow the petals throw around the centre.
    const sh = g.createRadialGradient(0, 0, 0.14, 0, 0, 0.36);
    sh.addColorStop(0, `rgba(${pal.vein},0.55)`); sh.addColorStop(1, `rgba(${pal.vein},0)`);
    g.fillStyle = sh; g.beginPath(); g.arc(0, 0, 0.36, 0, TAU); g.fill();
    // Centre disc.
    g.fillStyle = '#a8660c'; g.beginPath(); g.arc(0, 0, 0.175, 0, TAU); g.fill();
    const dc = g.createRadialGradient(-0.04, -0.04, 0.01, 0, 0, 0.16);
    dc.addColorStop(0, '#fbd23a'); dc.addColorStop(1, '#d9a017');
    g.fillStyle = dc; g.beginPath(); g.arc(0, 0, 0.16, 0, TAU); g.fill();
    if (fine) {
      // Florets in rings; the outer rings are open with dark anthers and pollen.
      const radii = [0.035, 0.062, 0.09, 0.118, 0.145], counts = [5, 9, 14, 19, 25];
      radii.forEach((rad, ri) => {
        for (let k = 0; k < counts[ri]; k++) {
          const a = k * TAU / counts[ri] + ri * 0.7 + (h(ri * 40 + k) - 0.5) * 0.12;
          const fx = Math.cos(a) * rad, fy = Math.sin(a) * rad;
          g.fillStyle = '#f7d54a'; g.beginPath(); g.arc(fx, fy, 0.014, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(150,90,10,0.7)'; g.lineWidth = Math.max(0.002, px * 0.8); g.stroke();
          g.fillStyle = 'rgba(255,245,170,0.85)'; g.beginPath(); g.arc(fx - 0.004, fy - 0.004, 0.0045, 0, TAU); g.fill();
          if (ri >= 3) {
            g.fillStyle = '#6a3a10'; g.beginPath(); g.arc(fx, fy, 0.0075, 0, TAU); g.fill();
            g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(fx, fy - 0.002, 0.0045, 0, TAU); g.fill();
          }
        }
      });
    } else if (mid) {
      g.fillStyle = 'rgba(150,90,10,0.55)';
      for (let k = 0; k < 9; k++) { const a = k * 2.4, rr = 0.03 + (k % 3) * 0.04; g.beginPath(); g.arc(Math.cos(a) * rr, Math.sin(a) * rr, 0.022, 0, TAU); g.fill(); }
    }
    g.restore();
  }

  // Thread-like cosmos leaves: a fan of curved strands, each with a few side threads.
  function fern(g, x, y, len, n, seed, lw, up) {
    g.strokeStyle = '#3f7a24'; g.lineCap = 'round'; g.lineWidth = Math.max(0.8, lw);
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (up ? -Math.PI / 2 : 0) + (h(seed + i) - 0.5) * 2.4 + (i % 2 ? 0.5 : -0.5);
      const L = len * (0.65 + 0.35 * h(seed + i + 20));
      const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
      const cx = x + Math.cos(a - 0.3) * L * 0.55, cy = y + Math.sin(a - 0.3) * L * 0.55;
      g.moveTo(x, y); g.quadraticCurveTo(cx, cy, ex, ey);
      if (L > 14) for (let k = 1; k <= 2; k++) {
        const t = k / 3, bx = x + (ex - x) * t, by = y + (ey - y) * t;
        g.moveTo(bx, by); g.lineTo(bx + Math.cos(a + 0.9) * L * 0.22, by + Math.sin(a + 0.9) * L * 0.22);
        g.moveTo(bx, by); g.lineTo(bx + Math.cos(a - 0.9) * L * 0.22, by + Math.sin(a - 0.9) * L * 0.22);
      }
    }
    g.stroke();
  }

  function stem(g, a, b, c, d, w) {
    g.lineCap = 'round'; g.strokeStyle = '#4a8626'; g.lineWidth = Math.max(1, w);
    g.beginPath(); g.moveTo(...a); g.bezierCurveTo(...b, ...c, ...d); g.stroke();
    g.strokeStyle = 'rgba(190,230,120,0.5)'; g.lineWidth = Math.max(0.6, w * 0.3);
    g.beginPath(); g.moveTo(a[0] - w * 0.2, a[1]); g.bezierCurveTo(b[0] - w * 0.2, b[1], c[0] - w * 0.2, c[1], d[0] - w * 0.2, d[1]); g.stroke();
  }

  function bud(g, x, y, r, pal) {
    g.fillStyle = '#5a9a2c'; g.beginPath(); g.ellipse(x, y, r, r * 1.15, 0, 0, TAU); g.fill();
    g.fillStyle = pal.mid; g.beginPath(); g.ellipse(x, y - r * 0.55, r * 0.55, r * 0.6, 0, 0, TAU); g.fill();
    g.strokeStyle = '#3f7a24'; g.lineWidth = Math.max(0.6, r * 0.12);
    g.beginPath(); g.moveTo(x - r * 0.4, y - r * 0.9); g.lineTo(x - r * 0.45, y + r * 0.8); g.moveTo(x + r * 0.4, y - r * 0.9); g.lineTo(x + r * 0.45, y + r * 0.8); g.stroke();
  }

  // ---- 20 m: the back of a house, with trees at both sides ----
  function house(g, v) {
    const { P, S } = v, Z = 20, p = (a, b) => P(a, b, Z), s = m => S(m, Z);
    const rect = (x0, y0, x1, y1) => { const [ax, ay] = p(x0, y1), [bx, by] = p(x1, y0); g.fillRect(ax, ay, bx - ax, by - ay); };
    // Roof, then the rendered wall under it.
    g.fillStyle = '#9a4c34'; rect(-16, 5.3, 16, 6.9);
    g.strokeStyle = 'rgba(60,20,10,0.35)'; g.lineWidth = Math.max(1, s(0.03)); g.beginPath();
    for (let y = 5.5; y < 6.9; y += 0.2) { g.moveTo(...p(-16, y)); g.lineTo(...p(16, y)); }
    g.stroke();
    g.fillStyle = '#a65a40'; rect(3.2, 6.2, 4.3, 8.0); g.fillStyle = '#6c3a2a'; rect(3.1, 8.0, 4.4, 8.2);   // chimney
    g.fillStyle = '#d9d1bf'; rect(-16, 0, 16, 5.2);
    g.fillStyle = '#6f6d66'; rect(-16, 5.2, 16, 5.4);                                                      // gutter
    g.fillStyle = '#b9b19f'; rect(-16, 0, 16, 0.45);                                                       // plinth
    // Upper windows with curtains, a sill under each.
    [-9.5, -4.2, 1.8, 6.4].forEach((wx, i) => {
      const w = 1.3, y0 = 3.3, y1 = 4.7;
      g.fillStyle = '#eceae2'; rect(wx - 0.1, y0 - 0.1, wx + w + 0.1, y1 + 0.1);
      const [gx0, gy0] = p(wx, y1), [gx1, gy1] = p(wx + w, y0);
      const gl = g.createLinearGradient(0, gy0, 0, gy1); gl.addColorStop(0, '#8d9ba6'); gl.addColorStop(1, '#5f6e79');
      g.fillStyle = gl; g.fillRect(gx0, gy0, gx1 - gx0, gy1 - gy0);
      g.fillStyle = i % 2 ? 'rgba(235,225,200,0.85)' : 'rgba(200,120,110,0.8)'; rect(wx, y0, wx + w * 0.35, y1);
      g.fillStyle = '#eceae2'; rect(wx + w / 2 - 0.03, y0, wx + w / 2 + 0.03, y1); rect(wx, (y0 + y1) / 2 - 0.03, wx + w, (y0 + y1) / 2 + 0.03);
      g.fillStyle = '#bdb6a4'; rect(wx - 0.2, y0 - 0.2, wx + w + 0.2, y0 - 0.1);
    });
    // Ground-floor glass door and window (mostly hidden by the fence, as the camera is low).
    g.fillStyle = '#eceae2'; rect(0.3, 0, 3.3, 2.3); g.fillStyle = '#6a7a86'; rect(0.45, 0.1, 3.15, 2.2);
    g.fillStyle = '#eceae2'; rect(1.77, 0.1, 1.83, 2.2);
    g.fillStyle = '#eceae2'; rect(-8.7, 0.8, -6.5, 2.2); g.fillStyle = '#6a7a86'; rect(-8.6, 0.9, -6.6, 2.1);
    g.fillStyle = '#85847c'; rect(9.0, 0, 9.12, 5.2);                                                      // drainpipe
    // Tree masses overlapping the wall at both sides, dark green and a little hazy.
    [[-11, 6.2, 3.6], [-8.2, 4.6, 2.8], [-13.2, 8.2, 3.4], [-9.8, 9, 3.0], [-15, 5.5, 3.2],
     [10.4, 6, 3.4], [12.8, 8.2, 3.5], [8.4, 4.4, 2.5], [14.6, 5.2, 3.2], [11.2, 9.2, 3.0]].forEach(([tx, ty, tr], i) => {
      const [cx, cy] = p(tx, ty), rr = s(tr);
      g.fillStyle = '#3e6a30'; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.fill();
      g.fillStyle = '#527f3a'; g.beginPath(); g.arc(cx - rr * 0.28, cy - rr * 0.25, rr * 0.62, 0, TAU); g.fill();
      g.fillStyle = '#659148'; g.beginPath(); g.arc(cx - rr * 0.4, cy - rr * 0.38, rr * 0.28, 0, TAU); g.fill();
    });
  }

  // ---- 6 m: picket fence with a flower bed along its foot ----
  function fence(g, v) {
    const { P, S } = v, Z = 6, p = (a, b) => P(a, b, Z), s = m => S(m, Z);
    const X0 = -7.5, X1 = 7.5, top = 1.12;
    // Dark gap behind the pickets (shrubs beyond the fence), then two rails, then the pickets.
    g.fillStyle = '#2f4a26'; { const [ax, ay] = p(X0, top), [bx, by] = p(X1, 0); g.fillRect(ax, ay, bx - ax, by - ay); }
    g.fillStyle = '#8a6a44';
    [0.25, 0.8].forEach(y => { const [ax, ay] = p(X0, y + 0.05), [bx, by] = p(X1, y - 0.05); g.fillRect(ax, ay, bx - ax, by - ay); });
    const n = Math.round((X1 - X0) / 0.12);
    for (let i = 0; i < n; i++) {
      const x = X0 + i * 0.12, hv = top - 0.04 * h(i + 7), w = 0.09;
      g.fillStyle = shade('#b98f5c', (h(i) - 0.5) * 0.14);
      const [ax, ay] = p(x, hv), [bx, by] = p(x + w, 0), [tx, ty] = p(x + w / 2, hv + 0.05);
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(tx, ty); g.lineTo(bx, ay); g.lineTo(bx, by); g.lineTo(ax, by); g.closePath(); g.fill();
      g.fillStyle = 'rgba(60,35,10,0.22)'; g.fillRect(bx - (bx - ax) * 0.28, ay, (bx - ax) * 0.28, by - ay);   // shaded right edge
      if (h(i + 90) > 0.6) { g.fillStyle = 'rgba(70,40,15,0.2)'; g.fillRect(ax + (bx - ax) * 0.3, p(0, 0.2 + h(i + 5) * 0.8)[1], Math.max(0.6, s(0.006)), s(0.18)); }   // grain
    }
    for (let x = -7.2; x < 7.5; x += 1.8) {
      const [ax, ay] = p(x, 1.22), [bx, by] = p(x + 0.1, 0);
      g.fillStyle = '#a07a4a'; g.fillRect(ax, ay, bx - ax, by - ay);
      g.fillStyle = '#b89462'; g.fillRect(ax - s(0.01), ay - s(0.03), bx - ax + s(0.02), s(0.04));
    }
    // Flower bed in front: leafy mounds, tall spikes, and small blooms of strong colour.
    const greens = ['#3a7424', '#4a8a2c', '#2f6420', '#5a9c36'];
    for (let i = 0; i < 70; i++) {
      const x = X0 + 0.1 + i * 0.213 + (h(i + 300) - 0.5) * 0.2, y = 0.05 + h(i + 310) * 0.55, rr = 0.14 + h(i + 320) * 0.16;
      const [cx, cy] = p(x, y); g.fillStyle = greens[(h(i + 330) * 4) | 0];
      g.beginPath(); g.arc(cx, cy, s(rr), 0, TAU); g.fill();
      g.fillStyle = 'rgba(190,230,110,0.2)'; g.beginPath(); g.arc(cx - s(rr * 0.3), cy - s(rr * 0.3), s(rr * 0.5), 0, TAU); g.fill();
    }
    const cols = ['#f0508c', '#ff8a1c', '#ffd02e', '#a64fd0', '#f4f0ea', '#e8342e'];
    for (let i = 0; i < 46; i++) {
      const x = X0 + h(i + 400) * (X1 - X0), y = 0.3 + h(i + 410) * 0.85;
      const [cx, cy] = p(x, y), rr = s(0.035 + h(i + 420) * 0.04);
      g.fillStyle = cols[(h(i + 430) * cols.length) | 0]; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,230,120,0.7)'; g.beginPath(); g.arc(cx, cy, rr * 0.3, 0, TAU); g.fill();
    }
    // Tall flower spikes rising over the fence.
    for (let i = 0; i < 9; i++) {
      const x = -6.5 + i * 1.6 + (h(i + 500) - 0.5) * 0.8, top2 = 1.2 + h(i + 510) * 0.5;
      g.strokeStyle = '#3f7a28'; g.lineWidth = Math.max(1, s(0.02)); g.beginPath(); g.moveTo(...p(x, 0.3)); g.lineTo(...p(x + 0.04, top2)); g.stroke();
      g.fillStyle = cols[i % 4 === 3 ? 3 : i % 3 === 0 ? 3 : 0 + (i % 2)];
      for (let k = 0; k < 6; k++) { const [bx, by] = p(x + 0.04 * (k / 6) + (k % 2 ? 0.05 : -0.05), top2 - k * 0.09); g.beginPath(); g.arc(bx, by, s(0.045), 0, TAU); g.fill(); }
    }
  }

  // ---- ~3 m: tufts of lawn grass, only to give the ground some texture at wide angles ----
  function lawn(g, v) {
    const { P, S } = v;
    ['#3f7a22', '#5b9a30', '#2f6a1c'].forEach((col, ci) => {
      g.strokeStyle = col; g.lineCap = 'round'; g.beginPath();
      for (let row = 0; row < 14; row++) {
        const Zp = 5.5 - row * 0.28;
        for (let k = 0; k < 20; k++) {
          const i = row * 20 + k; if (i % 3 !== ci) continue;
          const x = (((k + h(i + 600)) / 20) - 0.5) * 1.5 * Zp, hh = 0.07 + h(i + 610) * 0.07;
          const [bx, by] = P(x, 0, Zp), a = (h(i + 620) - 0.5) * 0.8;
          for (let b = -1; b <= 1; b++) {
            g.moveTo(bx + b * S(0.012, Zp), by);
            g.quadraticCurveTo(bx + b * S(0.02, Zp), by - S(hh * 0.6, Zp), bx + b * S(0.035, Zp) + a * S(hh, Zp), by - S(hh, Zp));
          }
        }
      }
      g.lineWidth = Math.max(1, S(0.01, 3)); g.stroke();
    });
  }

  // ---- 1.6 m: a clump of cosmos at the right and one at the left ----
  function clump(g, v) {
    const { P, S } = v, Z = 1.6, p = (a, b) => P(a, b, Z), s = m => S(m, Z);
    const heads = [[0.5, 0.62, 0.036, WHITE, 0.55, 0.75], [0.88, 0.5, 0.034, CRIMSON, -0.3, 0.9], [-0.78, 0.56, 0.036, PINK, 0.2, 0.7], [0.2, 0.42, 0.03, ORANGE, 1.1, 0.85]];
    heads.forEach(([x, y, r, pal, rot, sq], i) => {
      stem(g, p(x, y), p(x - 0.02, y * 0.7), p(x + 0.03, y * 0.35), p(x + 0.01, -0.5), s(0.007));
      fern(g, ...p(x, y * 0.55), s(0.08), 6, 700 + i * 10, s(0.002), true);
      fern(g, ...p(x + 0.01, y * 0.3), s(0.08), 5, 740 + i * 10, s(0.002), true);
    });
    bud(g, ...p(0.66, 0.56), s(0.014), PINK);
    heads.forEach(([x, y, r, pal, rot, sq], i) => { const [cx, cy] = p(x, y); bloom(g, cx, cy, s(r), { pal, rot, sq, seed: 800 + i * 20 }); });
  }

  // ---- 0.9 m: an orange cosmos at the left, with a second bloom turned half away ----
  function mid(g, v) {
    const { P, S } = v, Z = 0.9, p = (a, b) => P(a, b, Z), s = m => S(m, Z);
    stem(g, p(-0.3, 0.72), p(-0.31, 0.5), p(-0.27, 0.25), p(-0.29, -0.4), s(0.007));
    stem(g, p(-0.55, 0.6), p(-0.5, 0.45), p(-0.47, 0.3), p(-0.4, -0.3), s(0.006));
    fern(g, ...p(-0.3, 0.5), s(0.09), 7, 900, s(0.002), true);
    fern(g, ...p(-0.28, 0.3), s(0.09), 6, 930, s(0.002), true);
    fern(g, ...p(-0.46, 0.4), s(0.08), 5, 960, s(0.002), true);
    bud(g, ...p(-0.19, 0.58), s(0.016), ORANGE);
    stem(g, p(-0.29, 0.5), p(-0.26, 0.54), p(-0.22, 0.56), p(-0.19, 0.55), s(0.004));
    let [cx, cy] = p(-0.3, 0.72); bloom(g, cx, cy, s(0.038), { pal: ORANGE, rot: 0.5, sq: 0.86, seed: 1000 });
    [cx, cy] = p(-0.55, 0.6); bloom(g, cx, cy, s(0.034), { pal: PINK, rot: -0.9, sq: 0.55, seed: 1040 });
  }

  // ---- 0.5 m: the main flower, a hot pink cosmos about 8 cm across ----
  function flower(g, v) {
    const { P, S } = v, Z = 0.5, p = (a, b) => P(a, b, Z), s = m => S(m, Z);
    stem(g, p(0, 0.775), p(-0.012, 0.6), p(0.012, 0.3), p(0, -0.4), s(0.0065));
    fern(g, ...p(-0.003, 0.58), s(0.075), 8, 100, s(0.0016), true);
    fern(g, ...p(0.001, 0.4), s(0.08), 7, 140, s(0.0016), true);
    // A side bud on a thin stalk.
    stem(g, p(-0.005, 0.56), p(0.02, 0.6), p(0.055, 0.63), p(0.068, 0.655), s(0.0032));
    bud(g, ...p(0.07, 0.668), s(0.012), PINK);
    const [cx, cy] = p(0, 0.775);
    bloom(g, cx, cy, s(0.041), { pal: PINK, rot: 0.2, sq: 0.95, seed: 1 });
  }

  Lab.addScene({
    id: 'closeup', name: 'Garden flowers', preset: 'closeup', light: 'Overcast daylight',
    blurb: 'A flower 50 cm away at 135 mm: the sharp zone is a few millimetres deep and the breeze moves it. At 135 mm the flower hides everything behind it.',
    ev: 12, camH: 0.8, aim: { x: 0, y: -0.05 },
    backdrop(g, v) {
      const { W, H, horizon, scale } = v;
      const sky = g.createLinearGradient(0, horizon - scale * 0.5, 0, horizon);
      sky.addColorStop(0, '#a9b4bc'); sky.addColorStop(1, '#d6dbdd');
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      const lawn = g.createLinearGradient(0, horizon, 0, horizon + scale * 0.9);
      lawn.addColorStop(0, '#7ba447'); lawn.addColorStop(1, '#4b8024');
      g.fillStyle = lawn; g.fillRect(0, Math.max(0, horizon), W, H);
      // The fence and the shrubs behind it fill the view from its top down to the flower bed, fading into
      // lawn below that. Without this the blurred edges of the fence layer would let sky and lawn bands
      // show through at 135 mm.
      const fTop = Math.max(0, v.P(0, 1.12, 6)[1]), fSolid = v.P(0, 0.3, 6)[1], fEnd = v.P(0, -0.15, 6)[1];
      if (fEnd > fTop) {
        const fg = g.createLinearGradient(0, fSolid, 0, fEnd);
        fg.addColorStop(0, '#2f4a26'); fg.addColorStop(1, 'rgba(47,74,38,0)');
        g.fillStyle = '#2f4a26'; g.fillRect(0, fTop, W, Math.max(0, Math.min(H, fSolid) - fTop));
        if (fSolid < H) { g.fillStyle = fg; g.fillRect(0, fSolid, W, Math.min(H, fEnd) - fSolid); }
      }
    },
    layers: [
      { id: 'house', Z: 20, draw: house },
      { id: 'fence', Z: 6, draw: fence },
      { id: 'lawn', Z: 3, draw: lawn },
      { id: 'clump', Z: 1.6, draw: clump },
      { id: 'mid', Z: 0.9, draw: mid },
      { id: 'flower', Z: 0.5, draw: flower, motion: { v: 0.1, angle: 0, max: 0.04 } }
    ],
    targets: {
      flower: { label: 'Flower (0.5 m)', at: [0, 0.775, 0.5] },
      mid: { label: 'Orange flower (0.9 m)', at: [-0.3, 0.72, 0.9] },
      clump: { label: 'Flower clump (1.6 m)', at: [0.5, 0.62, 1.6] },
      fence: { label: 'Fence and flower bed (6 m)', at: [-0.9, 0.5, 6] },
      house: { label: 'House wall (20 m)', at: [0, 3.5, 20] }
    },
    focus: 'flower',
    moving: { layer: 'flower', label: 'Flower', speed: 'swaying in a light breeze, about 10 cm/s' },
    shots: [
      { id: 'freeze', name: 'Freeze the flower', set: { shutter: '1000', aperture: 'A', iso: 'A', autoIso: 'AUTO2', focal: 135, focus: 'flower' },
        why: 'At 135 mm and 50 cm, even a light breeze moves the flower. The C6 preset\'s 1/250 s still leaves a slight blur in this breeze; 1/1000 s freezes it. The sharp zone is only a few millimetres deep, so put the focus point on the middle of the flower.' },
      { id: 'garden', name: 'Show the garden', set: { shutter: 'A', aperture: 8, iso: 'A', autoIso: 'AUTO2', focal: 35, focus: 'clump' },
        why: 'Zoom out to 35 mm and focus on the flower clump at f/8 to show the flowers in their garden. The fence and the house behind stay easy to make out.' }
    ]
  });
})();
