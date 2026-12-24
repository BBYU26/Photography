// City at night (preset 'night', bank C4): a lit riverside street. Foreground railing 3 m, cars on the
// road 12 m, street lamps 16 m, a lit arch bridge 150 m, a skyline 400 m under a dark sky. The cars'
// head and tail lights are drawn as streaks as long as the distance a car moves while the shutter is
// open, so a tripod shot at 1/4 s or several seconds gives the classic light trails.
// The same street makes two more scenes, at the end of the file: 'streaks' (a person standing in front of the
// traffic) and the hidden 'follow' (one car for the Creative tab's panning demo).
(function () {
  'use strict';
  const Lab = window.Lab;

  // Small deterministic hash (0..1) so shapes vary without Math.random.
  const hash = n => {
    let x = Math.imul(n | 0, 0x9e3779b1) >>> 0;
    x = (x ^ (x >>> 15)) >>> 0; x = Math.imul(x, 0x85ebca6b) >>> 0; x = (x ^ (x >>> 13)) >>> 0;
    return x / 4294967296;
  };

  // Where things stand (metres).
  const LAMP_Z = 16, QUAY_Z = 19.5, KERB_Z = 14.6, NEAR_KERB_Z = 8, LAMP_H = 3.3;
  const LAMPS = [-14.1, -6.6, 0.9, 8.4, 15.9, 23.4];     // x of each lamp's lens; the pole stands 0.55 m to the left
  const CAR_SPEED = 12;                                   // m/s, about 43 km/h

  // Closed smooth outline through the points (corners rounded, like a car body).
  function smooth(g, pts) {
    const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m = mid(pts[n - 1], pts[0]); g.moveTo(m[0], m[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = mid(p, pts[(i + 1) % n]); g.quadraticCurveTo(p[0], p[1], q[0], q[1]); }
    g.closePath();
  }

  // ---------- backdrop: dark sky with a city glow at the horizon, and the river ----------
  function backdrop(x, v) {
    const { horizon, scale, W, H, P } = v;
    const sky = x.createLinearGradient(0, horizon - scale * 0.7, 0, horizon);
    sky.addColorStop(0, '#02040a'); sky.addColorStop(0.45, '#050a18'); sky.addColorStop(0.78, '#0d1530'); sky.addColorStop(1, '#262b4c');
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 34; i++) {       // a few stars the city glow has not drowned
      const [px, py] = P((hash(i * 2 + 1) - 0.5) * 1900, 1.6 + (0.2 + hash(i * 2 + 2) * 0.8) * 1000, 1000);
      x.fillStyle = `rgba(215,225,255,${0.16 + hash(i + 77) * 0.28})`; x.fillRect(px, py, 1.3, 1.3);
    }
    if (horizon < H) {
      const wat = x.createLinearGradient(0, horizon, 0, horizon + scale * 0.14);
      wat.addColorStop(0, '#1a2240'); wat.addColorStop(0.5, '#0a0f20'); wat.addColorStop(1, '#04060d');
      x.fillStyle = wat; x.fillRect(0, horizon, W, H - horizon);
    }
  }

  // ---------- skyline, 400 m ----------
  const TOWERS = (() => {
    const a = []; let x = -340, i = 0;
    while (x < 340) {
      const w = 14 + hash(i * 4 + 2) * 24;
      let h = 30 + Math.pow(hash(i * 4 + 3), 1.4) * 105, style = Math.floor(hash(i * 4 + 4) * 4);
      if (x <= 0 && x + w > 0) { h = 64; style = 1; }        // a mid-height tower at the aim point, roof in view at 135 mm
      a.push({ x, w, h, i, style, tone: Math.floor(hash(i * 5 + 9) * 3) });
      x += w + (hash(i * 4 + 1) < 0.35 ? 0 : hash(i * 4 + 1) * 9); i++;
    }
    return a;
  })();
  const WIN = ['255,213,144', '255,241,208', '185,212,255', '255,154,90'];

  function skyline(g, v) {
    const { P, S, W, H } = v, Z = 400, refl = [];
    const yBase = P(0, 0, Z)[1];
    const tones = [['#070b19', '#0e1529'], ['#0a0f20', '#131a33'], ['#060916', '#0c1226']];
    TOWERS.forEach(b => {
      const [x0, y0] = P(b.x, b.h, Z), [x1] = P(b.x + b.w, 0, Z);
      if (x1 < -20 || x0 > W + 20) return;
      const w = x1 - x0, h = yBase - y0, t = tones[b.tone];
      const gr = g.createLinearGradient(0, y0, 0, yBase); gr.addColorStop(0, t[0]); gr.addColorStop(1, t[1]);
      g.fillStyle = gr;
      if (b.style === 2) {           // slanted roof
        g.beginPath(); g.moveTo(x0, y0 + S(7, Z)); g.lineTo(x1, y0); g.lineTo(x1, yBase); g.lineTo(x0, yBase); g.closePath(); g.fill();
      } else g.fillRect(x0, y0, w, h);
      if (b.style === 1) {           // stepped crown
        const ch = Math.max(5, b.h * 0.1), [cx, cy] = P(b.x + b.w * 0.2, b.h + ch, Z);
        g.fillRect(cx, cy, w * 0.6, y0 - cy + 1);
        g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(cx + w * 0.6 * 0.7, cy, w * 0.6 * 0.3, y0 - cy);
      }
      if (b.style === 3) {           // mast with a red beacon
        const [mx, my] = P(b.x + b.w * 0.5, b.h + 22, Z), mw = Math.max(1, S(0.7, Z));
        g.fillStyle = '#0a0e1c'; g.fillRect(mx - mw / 2, my, mw, y0 - my);
        g.fillStyle = 'rgba(255,60,50,0.35)'; g.beginPath(); g.arc(mx, my, Math.max(3, S(2.2, Z)), 0, 7); g.fill();
        g.fillStyle = '#ff4a3c'; g.beginPath(); g.arc(mx, my, Math.max(1.2, S(0.6, Z)), 0, 7); g.fill();
      } else if (b.style !== 2) {    // roof plant
        g.fillStyle = '#05070f'; g.fillRect(x0 + w * 0.12, y0 - S(2.4, Z), w * 0.2, S(2.4, Z)); g.fillRect(x0 + w * 0.55, y0 - S(1.6, Z), w * 0.14, S(1.6, Z));
      }
      g.fillStyle = 'rgba(0,0,0,0.24)'; g.fillRect(x0 + w * 0.72, y0, w * 0.28, h);
      // Windows: a grid, some lit, some whole floors lit.
      const cols = Math.max(1, Math.floor((b.w - 3) / 3.4)), rows = Math.floor((b.h - 5) / 3.9);
      const ox = b.x + (b.w - cols * 3.4) / 2 + 0.75, pl = 0.22 + 0.35 * hash(b.i * 11 + 2);
      const ww = Math.max(1, S(1.9, Z)), wh = Math.max(1, S(2.3, Z));
      for (let r = 0; r < rows; r++) {
        const wy = 3 + r * 3.9, floorLit = hash(b.i * 13 + r) < 0.1;
        for (let c = 0; c < cols; c++) {
          const wx = ox + c * 3.4, [px, py] = P(wx, wy + 2.3, Z);
          if (px + ww < 0 || px > W || py + wh < 0 || py > H) continue;
          const k = b.i * 1009 + r * 37 + c * 5;
          if (floorLit || hash(k + 3) < pl) {
            const q = hash(k + 7), col = WIN[q < 0.62 ? 0 : q < 0.82 ? 1 : q < 0.93 ? 2 : 3];
            g.fillStyle = `rgba(${col},${0.62 + 0.38 * hash(k + 11)})`; g.fillRect(px, py, ww, wh);
            if (wy < 42) refl.push([wx + 0.95, wy + 1, col, k]);
          } else if (ww >= 3) { g.fillStyle = 'rgba(46,62,105,0.3)'; g.fillRect(px, py, ww, wh); }
        }
      }
      if (b.h > 90) {                // beacon on the tallest roofs
        const [bx, by] = P(b.x + b.w * 0.85, b.h + 0.8, Z);
        g.fillStyle = 'rgba(255,60,50,0.3)'; g.beginPath(); g.arc(bx, by, Math.max(3, S(2, Z)), 0, 7); g.fill();
        g.fillStyle = '#ff4a3c'; g.beginPath(); g.arc(bx, by, Math.max(1.1, S(0.5, Z)), 0, 7); g.fill();
      }
    });
    // Waterfront strip with a line of lights, and the reflections of the lit windows in the river.
    const [, yTop] = P(0, 3, Z);
    g.fillStyle = '#05070d'; g.fillRect(0, yTop, W, yBase - yTop + Math.max(2, S(0.8, Z)));
    for (let xm = -330; xm < 330; xm += 7) {
      const [px, py] = P(xm, 2, Z);
      g.fillStyle = 'rgba(255,200,130,0.85)'; g.fillRect(px, py, Math.max(1, S(0.5, Z)), Math.max(1, S(0.5, Z)));
      refl.push([xm, 2, '255,200,130', xm]);
    }
    refl.forEach(([xm, hm, col, k]) => {
      const [rx, ry] = P(xm, -hm, Z), dw = Math.max(1.5, S(2.2, Z)), jit = (hash(k + 21) - 0.5) * S(1.6, Z);
      if (ry > H) return;
      g.fillStyle = `rgba(${col},0.26)`; g.fillRect(rx + jit - dw / 2, ry, dw, Math.max(1, S(0.55, Z)));
    });
    const [, yHaze] = P(0, 55, Z);
    const hz = g.createLinearGradient(0, yBase, 0, yHaze); hz.addColorStop(0, 'rgba(70,82,140,0.15)'); hz.addColorStop(1, 'rgba(70,82,140,0)');
    g.fillStyle = hz; g.fillRect(0, yHaze, W, yBase - yHaze);
  }

  // ---------- lit arch bridge and far-bank buildings, 150 m ----------
  const BANK = [[-150, -106, 17, 1], [-106, -80, 11, 2], [-80, -62, 21, 3], [66, 90, 13, 4], [90, 118, 20, 5], [118, 156, 12, 6]];

  function bridge(g, v) {
    const { P, S } = v, Z = 150, refl = [];
    const dot = (xm, ym, rm, col, a) => {
      const [px, py] = P(xm, ym, Z), r = Math.max(1.2, S(rm, Z));
      g.fillStyle = `rgba(${col},${a * 0.22})`; g.beginPath(); g.arc(px, py, r * 3.2, 0, 7); g.fill();
      g.fillStyle = `rgba(${col},${a})`; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
      refl.push([xm, ym, col]);
    };
    // Far bank: low lit buildings behind the bridge approaches, and the bank itself.
    const [bl, bt] = P(-170, 3, Z), [, bb] = P(0, 0, Z);
    g.fillStyle = '#070a14'; g.fillRect(bl, bt, 900 - bl + 20, bb - bt + Math.max(2, S(0.6, Z)));
    BANK.forEach(([xa, xb, h, s]) => {
      const [x0, y0] = P(xa, h, Z), [x1, y1] = P(xb, 0, Z);
      g.fillStyle = '#0a0f1d'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x0 + (x1 - x0) * 0.75, y0, (x1 - x0) * 0.25, y1 - y0);
      const ww = Math.max(1, S(1.6, Z)), wh = Math.max(1, S(1.7, Z));
      for (let wy = 3; wy < h - 1.5; wy += 3.2) for (let wx = xa + 1.5; wx < xb - 2; wx += 3) {
        if (hash(s * 997 + wy * 13 + wx * 7) > 0.42) continue;
        const [px, py] = P(wx, wy + 1.7, Z);
        g.fillStyle = hash(wx * 3 + wy) < 0.7 ? 'rgba(255,208,140,0.85)' : 'rgba(190,215,255,0.8)'; g.fillRect(px, py, ww, wh);
        if (wy < 9) refl.push([wx + 0.8, wy + 0.8, '255,208,140']);
      }
    });
    // Piers, deck and its light line.
    [-120, -96, -72, -60, 60, 72, 96, 120].forEach(xm => {
      const [px, py] = P(xm - 1.3, 5.8, Z), [, pb] = P(0, 0, Z);
      g.fillStyle = '#090d18'; g.fillRect(px, py, S(2.6, Z), pb - py);
      g.fillStyle = 'rgba(120,150,210,0.22)'; g.fillRect(px, py, Math.max(1, S(0.5, Z)), pb - py);
    });
    const [dx0, dy0] = P(-170, 7, Z), [dx1, dy1] = P(170, 5.6, Z);
    g.fillStyle = '#0b101c'; g.fillRect(dx0, dy0, dx1 - dx0, dy1 - dy0);
    g.fillStyle = '#18203a'; g.fillRect(dx0, dy1 - Math.max(1, S(0.35, Z)), dx1 - dx0, Math.max(1, S(0.35, Z)));
    g.strokeStyle = 'rgba(190,210,255,0.85)'; g.lineWidth = Math.max(1, S(0.16, Z));
    g.beginPath(); g.moveTo(dx0, dy0); g.lineTo(dx1, dy0); g.stroke();
    for (let xm = -150; xm <= 150; xm += 10) {        // deck lamps on short posts
      const [px, py] = P(xm, 7, Z), [, ty] = P(xm, 9.6, Z);
      g.strokeStyle = '#0b101c'; g.lineWidth = Math.max(1, S(0.14, Z)); g.beginPath(); g.moveTo(px, py); g.lineTo(px, ty); g.stroke();
      dot(xm, 9.6, 0.34, '255,200,125', 0.95);
    }
    // The arch: a dark rib with a string of cool lights along it, and hangers down to the deck.
    const arch = xm => 7 + 23 * (1 - (xm / 60) * (xm / 60));
    g.strokeStyle = 'rgba(200,215,255,0.4)'; g.lineWidth = Math.max(0.8, S(0.1, Z));
    for (let xm = -54; xm <= 54; xm += 6) { const [px, py] = P(xm, arch(xm), Z), [, dy] = P(xm, 7, Z); g.beginPath(); g.moveTo(px, py); g.lineTo(px, dy); g.stroke(); }
    g.strokeStyle = '#0c1120'; g.lineWidth = Math.max(1.5, S(1.2, Z)); g.lineJoin = 'round';
    g.beginPath(); for (let xm = -60; xm <= 60.01; xm += 2) { const [px, py] = P(xm, arch(xm), Z); xm === -60 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke();
    for (let xm = -60; xm <= 60.01; xm += 3) dot(xm, arch(xm) + 0.55, 0.3, '214,228,255', 0.95);
    // Reflections in the river: short ripple dashes under each light.
    refl.forEach(([xm, hm, col], k) => {
      const [rx, ry] = P(xm, -hm, Z), dw = Math.max(1.5, S(2.4, Z)), jit = (hash(k + 5) - 0.5) * S(1.4, Z);
      g.fillStyle = `rgba(${col},0.3)`; g.fillRect(rx + jit - dw / 2, ry, dw, Math.max(1, S(0.5, Z)));
    });
  }

  // ---------- far pavement, quay railing, trees and lamp poles, 16 to 20 m ----------
  function quay(g, v) {
    const { P, S, W, H } = v;
    const yEdge = P(0, 0, QUAY_Z)[1], yKerb = P(0, 0, KERB_Z)[1];
    if (yEdge < H) {
      const pv = g.createLinearGradient(0, yEdge, 0, yKerb); pv.addColorStop(0, '#1b1d27'); pv.addColorStop(1, '#2b2a32');
      g.fillStyle = pv; g.fillRect(0, yEdge, W, H - yEdge);
      g.fillStyle = 'rgba(150,155,185,0.3)'; g.fillRect(0, yEdge, W, Math.max(1, S(0.05, QUAY_Z)));   // coping stone edge
    }
    // Trees on the promenade, dark against the glow, lit a little from below by the lamps.
    [-11.2, 11.8, 24.5].forEach((tx, k) => {
      const Z = QUAY_Z - 0.6, [bx, by] = P(tx, 0, Z), [, ty] = P(tx, 3, Z);
      g.fillStyle = '#0a0b10'; g.fillRect(bx - S(0.14, Z), ty, S(0.28, Z), by - ty);
      for (let i = 0; i < 9; i++) {
        const a = hash(k * 31 + i) * 6.28, d = 0.3 + hash(k * 31 + i + 9) * 1.5, r = 1.1 + hash(k * 31 + i + 19) * 0.9;
        const [cx, cy] = P(tx + Math.cos(a) * d * 1.2, 4.7 + Math.sin(a) * d * 0.9, Z), rr = S(r, Z);
        g.fillStyle = '#050a0a'; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();
                g.fillStyle = 'rgba(255,170,90,0.05)'; g.beginPath(); g.arc(cx + rr * 0.1, cy + rr * 0.5, rr * 0.4, 0, 7); g.fill();
      }
    });
    // Railing along the river edge: see-through, so the water shows between the bars.
    const Zr = QUAY_Z + 0.15;
    g.fillStyle = '#0a0d16'; g.strokeStyle = '#0a0d16';
    for (let xm = -40; xm <= 40; xm += 2.5) {
      const [px, py] = P(xm, 0, Zr), [, ty] = P(xm, 0.95, Zr);
      g.fillRect(px - S(0.04, Zr), ty, Math.max(1.2, S(0.08, Zr)), py - ty);
    }
    [0.92, 0.5].forEach((hm, i) => {
      const [, y] = P(0, hm, Zr); g.lineWidth = Math.max(1, S(i ? 0.03 : 0.05, Zr)); g.beginPath(); g.moveTo(-5, y); g.lineTo(W + 5, y); g.stroke();
    });
    const [, yr] = P(0, 0.95, Zr);
    g.fillStyle = 'rgba(255,190,120,0.35)'; g.fillRect(0, yr - Math.max(1, S(0.03, Zr)) / 2, W, Math.max(1, S(0.03, Zr)));
    // Pools of lamp light on the paving.
    const ry = (P(0, 0, LAMP_Z - 3)[1] - P(0, 0, LAMP_Z + 3)[1]) / 2, [, cy] = P(0, 0, LAMP_Z);
    LAMPS.forEach(hx => {
      const [cx] = P(hx, 0, LAMP_Z), rx = S(3.4, LAMP_Z);
      if (cx < -rx || cx > W + rx) return;
      g.save(); g.translate(cx, cy); g.scale(1, Math.max(0.02, ry / rx));
      const gl = g.createRadialGradient(0, 0, 0, 0, 0, rx); gl.addColorStop(0, 'rgba(255,190,110,0.42)'); gl.addColorStop(1, 'rgba(255,190,110,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
    });
    // Lamp poles: tapered column, base collar, curved arm and the hood over the lens.
    LAMPS.forEach(hx => {
      const px = hx - 0.55, Z = LAMP_Z, [ax] = P(px, 0, Z);
      if (ax < -120 || ax > W + 120) return;
      const [, y0] = P(px, 0, Z), [, y1] = P(px, 3.15, Z);
      const pg = g.createLinearGradient(0, y1, 0, y0); pg.addColorStop(0, '#2c2319'); pg.addColorStop(0.25, '#1b1a20'); pg.addColorStop(1, '#0a0b11');
      g.fillStyle = pg; g.beginPath();
      g.moveTo(ax - S(0.05, Z), y1); g.lineTo(ax + S(0.05, Z), y1); g.lineTo(ax + S(0.09, Z), y0); g.lineTo(ax - S(0.09, Z), y0); g.closePath(); g.fill();
      g.fillStyle = '#0c0d14'; g.fillRect(ax - S(0.14, Z), y0 - S(0.35, Z), S(0.28, Z), S(0.35, Z));
      g.fillRect(ax - S(0.1, Z), P(px, 1.4, Z)[1], S(0.2, Z), Math.max(1, S(0.05, Z)));
      const [sx, sy] = P(px, 3.1, Z), [cx, cy2] = P(px, 3.75, Z), [ex, ey] = P(hx - 0.3, 3.55, Z);
      g.strokeStyle = '#17161c'; g.lineWidth = Math.max(1.5, S(0.07, Z)); g.lineCap = 'round';
      g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(cx, cy2, ex, ey); g.stroke();
      // Hood: flat dark cap above the lens, with a thin warm rim underneath.
      const [hx0, hy0] = P(hx - 0.36, 3.46, Z), [hx1, hy1] = P(hx + 0.36, 3.36, Z);
      g.fillStyle = '#121218'; g.beginPath(); g.moveTo(hx0, hy1); g.quadraticCurveTo(hx0, hy0 - S(0.05, Z), (hx0 + hx1) / 2, hy0 - S(0.04, Z)); g.quadraticCurveTo(hx1, hy0 - S(0.05, Z), hx1, hy1); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,190,110,0.4)'; g.fillRect(hx0 + S(0.04, Z), hy1 - Math.max(1, S(0.012, Z)), hx1 - hx0 - S(0.08, Z), Math.max(1, S(0.012, Z)));
    });
  }

  // The lenses, in a lights layer: warm discs that grow into bokeh when out of focus, and little stars
  // (diffraction spikes) when the lens is stopped down and the lamp is sharp.
  function lamps(g, v) {
    const { P, S, W, st } = v, Z = LAMP_Z;
    const bw = Math.max(2, S(0.26, Z)), bh = Math.max(1.5, S(0.05, Z)), dz = v.disc(Z);
    LAMPS.forEach(hx => {
      const [px, py] = P(hx, LAMP_H, Z), rx = Math.max(bw, dz / 2), ry = Math.max(bh, dz / 2);
      if (px < -rx * 3 || px > W + rx * 3 || py < -rx * 3 || py > 600 + rx * 3) return;
      const a = Math.min(1, Math.max(0.2, (bw * bh) / (rx * ry) * 2.5));
      v.bulb(px, py, 2 * rx);
      const gr = Math.max(rx, S(1.5, Z)) * 1.8, gl = g.createRadialGradient(px, py, 0, px, py, gr);
      gl.addColorStop(0, `rgba(255,185,100,${0.34 * a})`); gl.addColorStop(1, 'rgba(255,185,100,0)');
      g.fillStyle = gl; g.beginPath(); g.arc(px, py, gr, 0, 7); g.fill();
      g.fillStyle = `rgba(255,196,110,${a})`; g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, 7); g.fill();
      g.fillStyle = `rgba(255,243,212,${a})`; g.beginPath(); g.ellipse(px, py, rx * 0.72, ry * 0.58, 0, 0, 7); g.fill();
      if (ry > 6) { g.strokeStyle = `rgba(255,226,172,${a * 0.7})`; g.lineWidth = Math.max(1, ry * 0.07); g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, 7); g.stroke(); }
      if (dz < bw * 0.7 && st.n >= 7) {                // stopped down and sharp: a star
        const len = bw * (1.2 + (st.n - 7) * 0.12);
        g.strokeStyle = 'rgba(255,228,176,0.3)'; g.lineWidth = Math.max(1, bh * 0.22); g.lineCap = 'round';
        g.beginPath(); for (let i = 0; i < 7; i++) { const t = i * Math.PI / 7 + 0.2; g.moveTo(px - Math.cos(t) * len, py - Math.sin(t) * len); g.lineTo(px + Math.cos(t) * len, py + Math.sin(t) * len); } g.stroke();
      }
    });
  }

  // ---------- road, 12 m ----------
  function road(g, v) {
    const { P, S, W, H } = v;
    const yFar = P(0, 0, KERB_Z)[1];
    const rg = g.createLinearGradient(0, yFar, 0, H); rg.addColorStop(0, '#1d2236'); rg.addColorStop(0.5, '#141828'); rg.addColorStop(1, '#0b0d15');
    g.fillStyle = rg; g.fillRect(0, yFar, W, H - yFar);
    // Wheel tracks (darker) with a wet sheen between them, one per lane.
    [[10.0, 10.9], [12.6, 13.4]].forEach(([za, zb]) => {
      const [, ya] = P(0, 0, za), [, yb] = P(0, 0, zb);
      g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(0, yb, W, ya - yb);
    });
    const [, ys] = P(0, 0, 11.7), [, ys2] = P(0, 0, 11.4);
    g.fillStyle = 'rgba(130,150,210,0.1)'; g.fillRect(0, ys, W, ys2 - ys);
    // Broken white lane line between the lanes.
    g.fillStyle = 'rgba(205,208,222,0.5)';
    for (let k = -8; k < 9; k++) {
      const xa = k * 6, [x0, y0] = P(xa, 0, 11.85), [x1, y1] = P(xa + 2.4, 0, 11.65);
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1, y1); g.lineTo(x0, y1); g.closePath(); g.fill();
    }
    // Far kerb face.
    const [, yk] = P(0, 0.15, KERB_Z);
    g.fillStyle = '#3a3c49'; g.fillRect(0, yk, W, yFar - yk);
    g.fillStyle = 'rgba(255,190,120,0.25)'; g.fillRect(0, yk, W, Math.max(1, S(0.015, KERB_Z)));
  }

  // ---------- cars, 12 m: bodies in their own layer so they blur away on a long exposure ----------
  const CARS = [
    { x: 2.6, Z: 13, dir: -1, L: 4.0, H: 1.5, col: ['#5d2a38', '#2a1018', '#12070b'], r: 0.31,
      body: [[0.02, 0.42], [0, 0.82], [0.12, 1.3], [0.5, 1.46], [1.9, 1.5], [2.7, 1.44], [3.3, 1.02], [3.9, 0.92], [4.0, 0.62], [3.96, 0.42]],
      glass: [[0.32, 1.04], [0.52, 1.4], [1.9, 1.45], [2.6, 1.4], [3.0, 1.04]], pillar: 1.55, doors: [1.2, 2.2], belt: 1.02 },
    { x: -3.0, Z: 10.5, dir: 1, L: 4.6, H: 1.46, col: ['#31497c', '#16223e', '#080d19'], r: 0.32,
      body: [[0.02, 0.4], [0, 0.72], [0.18, 0.93], [1.15, 0.99], [1.6, 1.36], [2.1, 1.46], [2.95, 1.46], [3.5, 1.04], [4.2, 0.92], [4.52, 0.84], [4.6, 0.62], [4.56, 0.4]],
      glass: [[1.72, 1.03], [2.12, 1.39], [2.92, 1.39], [3.4, 1.03]], pillar: 2.52, doors: [1.45, 2.55, 3.5], belt: 1.01 },
    { x: 7.8, Z: 10.5, dir: 1, L: 5.2, H: 2.0, col: ['#6d7488', '#383d4c', '#12151e'], r: 0.36,
      body: [[0.02, 0.45], [0, 0.95], [0.05, 1.92], [0.3, 2.0], [3.9, 2.0], [4.4, 1.55], [4.8, 1.1], [5.15, 0.95], [5.2, 0.62], [5.15, 0.45]],
      glass: [[3.58, 1.14], [3.6, 1.84], [4.22, 1.84], [4.62, 1.38], [4.55, 1.14]], pillar: 0, doors: [3.5, 4.9], belt: 1.14 }
  ];
  // A car's x at local position lx (metres from its rear), for any car.
  const carX = (c, lx) => c.x + c.dir * (lx - c.L / 2);

  function cars(g, v, list = CARS) {
    const { P, S } = v;
    list.slice().sort((a, b) => b.Z - a.Z).forEach(c => {
      const Z = c.Z, pt = (lx, ly) => P(carX(c, lx), ly, Z), s = m => S(m, Z);
      const [gx, gy] = pt(c.L / 2, 0), ry = (P(0, 0, Z - 0.9)[1] - P(0, 0, Z + 0.9)[1]) / 2;
      if (gx < -s(c.L) || gx > 900 + s(c.L)) return;
      g.fillStyle = 'rgba(0,0,0,0.55)'; g.beginPath(); g.ellipse(gx, gy, s(c.L / 2 + 0.25), Math.max(2, ry), 0, 0, 7); g.fill();
      const [, yTop] = pt(0, c.H), [, yBot] = pt(0, 0.3);
      const bg = g.createLinearGradient(0, yTop, 0, yBot); bg.addColorStop(0, c.col[0]); bg.addColorStop(0.45, c.col[1]); bg.addColorStop(1, c.col[2]);
      const outline = () => { g.beginPath(); smooth(g, c.body.map(([a, b]) => pt(a, b))); };
      g.fillStyle = bg; outline(); g.fill();
      // Warm rim light along the top edges, from the lamps behind the cars.
      g.save(); outline(); g.clip();
      const rg = g.createLinearGradient(0, yTop, 0, yTop + (yBot - yTop) * 0.5); rg.addColorStop(0, 'rgba(255,196,130,0.7)'); rg.addColorStop(1, 'rgba(255,196,130,0)');
      g.strokeStyle = rg; g.lineWidth = Math.max(2, s(0.2)); outline(); g.stroke(); g.restore();
      // Glass with a glint, pillar, door seams and handles.
      const [, gt] = pt(0, c.H - 0.1), [, gb] = pt(0, c.belt);
      const gg = g.createLinearGradient(0, gt, 0, gb); gg.addColorStop(0, '#46557a'); gg.addColorStop(1, '#0f1626');
      g.fillStyle = gg; g.beginPath(); smooth(g, c.glass.map(([a, b]) => pt(a, b))); g.fill();
      const [ga] = pt(c.glass[1][0], 0), [gbx] = pt(c.glass[2][0], 0);
      g.fillStyle = 'rgba(255,200,140,0.16)'; g.beginPath(); g.moveTo(ga, gt); g.lineTo(ga + (gbx - ga) * 0.25, gt); g.lineTo(ga + (gbx - ga) * 0.1, gb); g.lineTo(ga - (gbx - ga) * 0.05, gb); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = Math.max(1, s(0.02));
      if (c.pillar) { const [px, py] = pt(c.pillar, c.belt), [, py2] = pt(c.pillar, c.H - 0.1); g.lineWidth = Math.max(1.2, s(0.05)); g.beginPath(); g.moveTo(px, py); g.lineTo(px, py2); g.stroke(); g.lineWidth = Math.max(1, s(0.02)); }
      c.doors.forEach(lx => { const [px, py] = pt(lx, c.belt - 0.03), [, py2] = pt(lx, 0.45); g.beginPath(); g.moveTo(px, py); g.lineTo(px, py2); g.stroke(); });
      g.fillStyle = 'rgba(210,180,140,0.5)';
      c.doors.forEach((lx, i) => { if (i === c.doors.length - 1 && c.doors.length > 1) return; const [px, py] = pt(lx + 0.3, c.belt - 0.08); g.fillRect(Math.min(px, pt(lx + 0.5, 0)[0]), py, Math.abs(pt(lx + 0.5, 0)[0] - px), Math.max(1, s(0.035))); });
      // Beltline highlight, a darker sill and the light units (dim; the glow comes from the trails layer).
      g.strokeStyle = 'rgba(255,196,130,0.3)'; g.lineWidth = Math.max(1, s(0.025));
      const [bx0, by0] = pt(0.25, c.belt - 0.04), [bx1, by1] = pt(c.L - 0.3, c.belt - 0.04); g.beginPath(); g.moveTo(bx0, by0); g.lineTo(bx1, by1); g.stroke();
      const [sx0, sy0] = pt(0.35, 0.5), [sx1] = pt(c.L - 0.35, 0.5), [, sy1] = pt(0, 0.33);
      g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(Math.min(sx0, sx1), sy0, Math.abs(sx1 - sx0), sy1 - sy0);
      const unit = (a0, a1, b0, b1, col) => { const [ua, ub] = pt(a0, b1), [uc, ud] = pt(a1, b0); g.fillStyle = col; g.fillRect(Math.min(ua, uc), ub, Math.abs(uc - ua), ud - ub); };
      unit(c.L - 0.3, c.L - 0.04, 0.64, 0.82, 'rgba(170,185,210,0.75)'); unit(0.02, 0.24, 0.76, 0.94, '#4a1216');
      // Wheels: dark arch, tyre, rim with spokes and a lit upper edge.
      [0.9, c.L - 0.95].forEach(lx => {
        const [wx, wy] = pt(lx, c.r), r = s(c.r);
        g.fillStyle = '#04050a'; g.beginPath(); g.arc(wx, wy, r * 1.2, Math.PI, 0); g.fill();
        g.fillStyle = '#0a0b10'; g.beginPath(); g.arc(wx, wy, r, 0, 7); g.fill();
        g.fillStyle = '#586079'; g.beginPath(); g.arc(wx, wy, r * 0.64, 0, 7); g.fill();
        g.strokeStyle = '#242a3a'; g.lineWidth = Math.max(1, r * 0.13);
        g.beginPath(); for (let k = 0; k < 5; k++) { const a = k * 1.2566 + 0.3; g.moveTo(wx, wy); g.lineTo(wx + Math.cos(a) * r * 0.62, wy + Math.sin(a) * r * 0.62); } g.stroke();
        g.fillStyle = '#161923'; g.beginPath(); g.arc(wx, wy, r * 0.17, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,196,130,0.55)'; g.lineWidth = Math.max(1, r * 0.08); g.beginPath(); g.arc(wx, wy, r * 0.62, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      });
      // Wing mirror.
      if (c.pillar) { const [mx, my] = pt(c.pillar + 1.0, c.belt + 0.05); g.fillStyle = c.col[1]; g.beginPath(); g.ellipse(mx, my, s(0.1), s(0.06), 0, 0, 7); g.fill(); }
    });
  }

  // ---------- light trails, 12 m: redrawn every frame because the streaks follow the shutter ----------
  const PERIOD = 36;       // metres: the pattern of cars repeats, so a long exposure fills with trails
  function streak(g, v, xa, xb, ym, Z, rgb, bulbM, gy, yEnd) {
    const [ax, ay] = v.P(xa, ym, Z), [bx] = v.P(xb, ym, Z);
    const lo = Math.min(ax, bx), hi = Math.max(ax, bx) + 0.01;
    const bulb = Math.max(2, v.S(bulbM, Z)), d = Math.max(bulb, v.disc(Z));
    if (hi < -d || lo > v.W + d) return;
    const a = Math.min(1, Math.max(0.22, (bulb / d) * (bulb / d) * 3)), x0 = Math.max(-90, lo), x1 = Math.min(v.W + 90, hi);
    v.bulb(Math.min(v.W, Math.max(0, (x0 + x1) / 2)), ay, d);
    g.lineCap = 'round';
    const line = (yy, wd, col, al) => { g.strokeStyle = `rgba(${col},${al})`; g.lineWidth = wd; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); };
    line(ay, d * 2.6, rgb, a * 0.16); line(ay, d, rgb, a); line(ay, Math.max(1, d * 0.45), '255,255,255', a * 0.85);
    // Reflection in the wet road: a vertical smear under the light, and its streak.
    if (yEnd > gy + 3) {
      const rgrad = g.createLinearGradient(0, gy, 0, yEnd); rgrad.addColorStop(0, `rgba(${rgb},${a * 0.2})`); rgrad.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = rgrad; g.fillRect(x0 - d * 0.5, gy, x1 - x0 + d, yEnd - gy);
    }
  }

  // The streaks of a light at x0 on every periodic copy, merged so overlapping spans are drawn once.
  function spans(x0, half) {
    if (half * 2 >= PERIOD) return [[-200, 200]];
    const out = [];
    for (let j = -4; j <= 4; j++) out.push([x0 + j * PERIOD - half, x0 + j * PERIOD + half]);
    return out;
  }

  function trails(g, v, list = CARS) {
    const { P, S } = v, half = CAR_SPEED * v.t / 2, yEnd = P(0, 0, NEAR_KERB_Z)[1] - 2;
    list.forEach(c => {
      const Z = c.Z, gy = P(0, 0, Z)[1], long = half * 2 > 6;
      for (let j = -4; j <= 4; j++) {
        const off = j * PERIOD;
        // Headlight pool on the road ahead of the car (short exposures only).
        if (!long) {
          const [fx, fy] = P(carX(c, c.L) + off + c.dir * 3, 0.03, Z);
          if (fx > -200 && fx < v.W + 200) {
            const rx = S(3, Z); g.save(); g.translate(fx, fy); g.scale(1, 0.12);
            const gl = g.createRadialGradient(0, 0, 0, 0, 0, rx); gl.addColorStop(0, 'rgba(255,238,200,0.3)'); gl.addColorStop(1, 'rgba(255,238,200,0)');
            g.fillStyle = gl; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
          }
        }
      }
      spans(carX(c, c.L - 0.12), half).forEach(s => streak(g, v, s[0], s[1], 0.74, Z, '255,243,214', 0.2, gy, yEnd));
      spans(carX(c, 0.12), half).forEach(s => streak(g, v, s[0], s[1], 0.86, Z, '255,52,40', 0.16, gy, yEnd));
    });
  }

  // ---------- foreground: wet paving, and a railing at 3 m ----------
  function paving(g, v) {
    const { P, S, W, H } = v;
    const [, yTop] = P(0, 0.15, NEAR_KERB_Z);
    if (yTop < H) {
      const pg = g.createLinearGradient(0, yTop, 0, H); pg.addColorStop(0, '#1c1e28'); pg.addColorStop(1, '#0d0f16');
      g.fillStyle = pg; g.fillRect(0, yTop, W, H - yTop);
      g.fillStyle = 'rgba(160,165,195,0.4)'; g.fillRect(0, yTop, W, Math.max(1, S(0.03, NEAR_KERB_Z)));    // kerb top edge
      // Slab joints in a brick pattern, 0.8 m slabs.
      g.strokeStyle = 'rgba(0,0,0,0.38)'; g.lineWidth = 1; g.beginPath();
      for (let r = 0, zr = 7.6; zr > 3.2; r++, zr -= 0.8) {
        const [, ya] = P(0, 0.15, zr), [, yb] = P(0, 0.15, zr - 0.8);
        g.moveTo(0, ya); g.lineTo(W, ya);
        if (ya > H + 5) break;
        for (let xm = -16 + (r % 2) * 0.4; xm < 16; xm += 0.8) { const [xa] = P(xm, 0.15, zr), [xb] = P(xm, 0.15, zr - 0.8); g.moveTo(xa, ya); g.lineTo(xb, yb); }
      }
      g.stroke();
      // The lamps reflected in the wet paving.
      LAMPS.forEach(hx => {
        const [rx] = P(hx, -LAMP_H, LAMP_Z), w = Math.max(3, S(0.7, LAMP_Z));
        if (rx < -w || rx > W + w) return;
        [1, 0.62, 0.3].forEach(f => {
          const sg = g.createLinearGradient(0, yTop, 0, H); sg.addColorStop(0, 'rgba(255,185,100,0)'); sg.addColorStop(0.45, 'rgba(255,185,100,0.1)'); sg.addColorStop(1, 'rgba(255,185,100,0.03)');
          g.fillStyle = sg; g.fillRect(rx - w * f / 2, yTop, w * f, H - yTop);
        });
      });
    }
  }

  // Railing: posts, a round top rail with a warm highlight, a low rail and fine balusters.
  function railing(g, v) {
    const { P, S, W, H } = v, Z = 3;
    paving(g, v);
    const rail = (xm, ym) => P(xm, ym, Z), fine = Math.max(1.2, S(0.022, Z));
    g.fillStyle = '#0c1018';
    for (let xm = -9.0; xm <= 9.0; xm += 0.14) { const [px, py] = rail(xm, 1.04), [, pb] = rail(xm, 0.12); g.fillRect(px - fine / 2, py, fine, Math.max(H, pb) - py + 2); }
    for (let xm = -9.0; xm <= 9.0; xm += 1.4) {
      const [px, py] = rail(xm, 1.14), [, pb] = rail(xm, 0.0), pw = Math.max(3, S(0.07, Z));
      g.fillStyle = '#0a0d15'; g.fillRect(px - pw / 2, py, pw, Math.max(H, pb) - py + 2);
      g.fillStyle = 'rgba(130,160,230,0.3)'; g.fillRect(px - pw / 2, py, Math.max(1, pw * 0.2), Math.max(H, pb) - py + 2);
      g.fillStyle = '#10141f'; g.beginPath(); g.arc(px, py, pw * 0.8, 0, 7); g.fill();       // post cap
      g.fillStyle = 'rgba(255,190,120,0.55)'; g.beginPath(); g.arc(px - pw * 0.2, py - pw * 0.25, Math.max(1, pw * 0.25), 0, 7); g.fill();
    }
    const [, yR] = rail(0, 1.1), [, yL] = rail(0, 0.3), th = Math.max(3, S(0.055, Z));
    g.fillStyle = '#0b0f19'; g.fillRect(0, yR - th / 2, W, th);
    g.fillStyle = 'rgba(255,190,120,0.6)'; g.fillRect(0, yR - th / 2, W, Math.max(1, th * 0.18));
    g.fillStyle = 'rgba(120,150,220,0.25)'; g.fillRect(0, yR + th * 0.2, W, Math.max(1, th * 0.12));
    if (yL < H + 20) { g.fillStyle = '#0b0f19'; g.fillRect(0, yL - th * 0.25, W, th * 0.5); }
  }

  Lab.addScene({
    id: 'nightcity', name: 'City at night', preset: 'night', light: 'Lit night street', ev: 4,
    blurb: 'A river at night: lamps, a lit bridge and cars. Try a tripod at 1/4 s or several seconds, and f/8 for stars on the lamps.',
    camH: 1.6, aim: { x: 0, y: 0.01 }, ghosts: true, backdrop,
    layers: [
      { id: 'skyline', Z: 400, draw: skyline },
      { id: 'bridge', Z: 150, draw: bridge },
      { id: 'quay', Z: 19, draw: quay, target: 'lamps' },   // its trees and railing stand at 18.9 to 19.7 m
      { id: 'lamps', Z: LAMP_Z, draw: lamps, lights: true },
      { id: 'road', Z: 12, draw: road, target: 'cars' },
      { id: 'cars', Z: 12, draw: cars, motion: { v: CAR_SPEED, angle: 0 } },
      { id: 'trails', Z: 12, draw: trails, lights: true, target: 'cars' },
      { id: 'railing', Z: 3, draw: railing }
    ],
    targets: {
      railing: { label: 'Railing (3 m)', at: [0, 1.1, 3] },
      cars: { label: 'Passing cars (12 m)', at: [-1.5, 1.0, 12] },   // on the blue car's bonnet: in frame to about 85 mm
      lamps: { label: 'Street lamps (16 m)', at: [0.9, LAMP_H, LAMP_Z] },
      bridge: { label: 'Lit bridge (150 m)', at: [0, 9, 150] },
      skyline: { label: 'Skyline (400 m)', at: [0, 22, 400] }
    },
    focus: 'lamps',
    moving: { layer: 'cars', label: 'Cars', speed: 'driving past at about 43 km/h' },
    // Checked in the lab: at 1/250 s and ISO 12800 the cars smear 3 px and the picture is 0.6 stop dark;
    // 1/500 s would leave it 1.6 stops dark.
    shots: [
      { id: 'sharpcars', name: 'Sharp cars', set: { shutter: '250X', aperture: 'A', iso: 'A', autoIso: 'AUTO3', focal: 18, focus: 'cars' },
        why: '1/250 s nearly freezes cars at town speed. At night that takes the widest aperture and ISO 12800, so expect grain and a slightly dark picture. The aperture shows red because it can\'t open any wider. 1/500 s would freeze the cars completely, but the picture would come out 1.6 stops too dark.' },
      { id: 'trails', name: 'Light trails', set: { shutter: 'T', t: 4, aperture: 8, iso: 125, focal: 18, focus: 'cars', support: 'tripod' },
        why: 'On a tripod with the C4 preset\'s tripod dials (T, f/8, ISO 125), a 4-second exposure turns the cars into streaks of light, while the street, the bridge and the skyline stay sharp. It comes out a third of a stop bright; 2 seconds would be two thirds of a stop dark. The lab offers only 2, 4, 8, 15 and 30 seconds; on the camera the rear dial has steps in between, and about 3 seconds would land on 0.' },
      { id: 'handheld', name: 'Hand-held street', set: { shutter: 'A', aperture: 3.5, iso: 'A', autoIso: 'AUTO3', comp: '-⅔', focal: 18, focus: 'lamps' },
        why: 'The C4 preset in your hands: the lens fully open, auto ISO up to 12800, and ⅔ stop darker so the lights don\'t burn out. With O.I.S. the street comes out sharp, but the passing cars blur.' }
    ]
  });

  // ==================== Light streaks behind a person ====================
  // The same street from the pavement, with a person 2.5 m away and a bus among the traffic. The camera is
  // lower (1.25 m), so the car lights run behind the person's chest and the bus lights above their head.
  const PERSON_X = -0.34;
  const BUS = { x: 6.4, Z: 13, dir: -1, L: 11, H: 3.05 };
  const TRAFFIC = CARS.slice(1);            // the two cars in the near lane; the bus has the far lane

  function bus(g, v) {
    const { P, S } = v, Z = BUS.Z, x0 = BUS.x - BUS.L / 2, s = m => S(m, Z);
    const [lx, ty] = P(x0, BUS.H, Z), [, by] = P(x0, 0.32, Z), w = s(BUS.L), h = by - ty;
    if (lx > 940 || lx + w < -40) return;
    const [, gy] = P(0, 0, Z);
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.beginPath(); g.ellipse(lx + w / 2, gy, w * 0.52, Math.max(2, s(0.09)), 0, 0, 7); g.fill();
    const bg = g.createLinearGradient(0, ty, 0, by); bg.addColorStop(0, '#6e2430'); bg.addColorStop(0.5, '#41141c'); bg.addColorStop(1, '#16070a');
    g.fillStyle = bg; g.beginPath();
    const r = s(0.22); g.moveTo(lx + r, ty); g.lineTo(lx + w - r, ty); g.quadraticCurveTo(lx + w, ty, lx + w, ty + r); g.lineTo(lx + w, by); g.lineTo(lx, by); g.lineTo(lx, ty + r); g.quadraticCurveTo(lx, ty, lx + r, ty); g.fill();
    // Lit windows with a few passengers' heads, and the door near the front.
    const [, wt] = P(0, 2.55, Z), [, wb] = P(0, 1.5, Z);
    for (let i = 0; i < 7; i++) {
      const [ax] = P(x0 + 0.35 + i * 1.5, 0, Z), ww = s(1.32);
      const wg = g.createLinearGradient(0, wt, 0, wb); wg.addColorStop(0, '#fff0c8'); wg.addColorStop(1, '#d9b678');
      g.fillStyle = wg; g.fillRect(ax, wt, ww, wb - wt);
      if (hash(i + 401) < 0.6) { g.fillStyle = '#3a2620'; g.beginPath(); g.arc(ax + ww * (0.3 + 0.4 * hash(i + 11)), wb - s(0.2), s(0.13), 0, 7); g.fill(); g.fillRect(ax + ww * (0.3 + 0.4 * hash(i + 11)) - s(0.2), wb - s(0.1), s(0.4), s(0.1)); }
    }
    g.fillStyle = 'rgba(255,196,130,0.35)'; g.fillRect(lx + r, ty, w - 2 * r, Math.max(1, s(0.04)));
    [1.9, BUS.L - 2.2].forEach(m => {
      const [wx, wy] = P(x0 + m, 0.46, Z), wr = s(0.46);
      g.fillStyle = '#07070b'; g.beginPath(); g.arc(wx, wy, wr, 0, 7); g.fill();
      g.fillStyle = '#4b5166'; g.beginPath(); g.arc(wx, wy, wr * 0.55, 0, 7); g.fill();
    });
  }

  // The bus's lights: marker lamps along the roof line, head and tail lamps, and the glow of its windows.
  function busTrails(g, v) {
    const { P, S } = v, Z = BUS.Z, half = CAR_SPEED * v.t / 2, gy = P(0, 0, Z)[1], yEnd = P(0, 0, NEAR_KERB_Z)[1] - 2;
    const front = BUS.x - BUS.L / 2 + 0.1, back = BUS.x + BUS.L / 2 - 0.1;
    const run = (x0, ym, rgb, bulbM, refl) => spans(x0, half).forEach(s => streak(g, v, s[0], s[1], ym, Z, rgb, bulbM, gy, refl ? yEnd : 0));
    // The windows smear into a soft band. It is as long as the bus plus the distance it drives.
    const [, y0] = P(0, 2.55, Z), [, y1] = P(0, 1.5, Z), a = 0.22 * Math.min(1, half * 2 / BUS.L), bands = 6;
    if (a > 0.02) spans(BUS.x, half).forEach(([xa, xb]) => {
      const [ax] = P(xa - BUS.L / 2, 0, Z), [bx] = P(xb + BUS.L / 2, 0, Z), l = Math.max(-60, ax), rr = Math.min(v.W + 60, bx);
      if (rr <= l) return;
      // Several thinner bands inside each other: brightest in the middle, soft at the top and bottom edges.
      const fade = Math.min(0.45, S(BUS.L * 0.6, Z) / (rr - l)), wg = g.createLinearGradient(l, 0, rr, 0), k = a / bands;
      wg.addColorStop(0, `rgba(255,222,160,${ax > -60 ? 0 : k})`); wg.addColorStop(fade, `rgba(255,222,160,${k})`);
      wg.addColorStop(1 - fade, `rgba(255,222,160,${k})`); wg.addColorStop(1, `rgba(255,222,160,${bx < v.W + 60 ? 0 : k})`);
      g.fillStyle = wg;
      for (let i = 0; i < bands; i++) { const cut = (y1 - y0) * 0.06 * i; g.fillRect(l, y0 + cut, rr - l, y1 - y0 - 2 * cut); }
    });
    // The rear roof lamps sit a little lower than the front ones, so both lines show on a long exposure.
    run(front, 2.92, '255,196,96', 0.09); run(back, 2.76, '255,60,44', 0.09);
    run(front, 0.8, '255,243,214', 0.2, true); run(back, 1.05, '255,52,40', 0.17, true);
  }

  // The person from the portrait scene, moved to the left third and lit for the night: a street lamp in
  // front of them, cool shade on the other side. source-atop paints only on the figure, not round it.
  function person(g, v) {
    if (!Lab.person) return;
    const X = PERSON_X, Z = 2.5, P = (a, b, z) => v.P(a + X, b, z);
    Lab.person(g, { ...v, P });
    g.save(); g.globalCompositeOperation = 'source-atop';
    const [xl] = P(-0.3, 0, Z), [xr] = P(0.3, 0, Z), sh = g.createLinearGradient(xl, 0, xr, 0);
    sh.addColorStop(0, 'rgba(12,16,44,0.62)'); sh.addColorStop(0.55, 'rgba(14,16,40,0.36)'); sh.addColorStop(1, 'rgba(24,16,30,0.16)');
    g.fillStyle = sh; g.fillRect(0, 0, v.W, v.H);
    const [, yc] = P(0, 1.25, Z), [, yb] = P(0, 0.5, Z), dn = g.createLinearGradient(0, yc, 0, yb);
    dn.addColorStop(0, 'rgba(8,10,26,0)'); dn.addColorStop(1, 'rgba(8,10,26,0.6)');
    g.fillStyle = dn; g.fillRect(0, 0, v.W, v.H);
    g.restore();
  }

  // ==================== Panning: the Creative tab's demo ====================
  // One car crossing the street, for the camera to follow (render's `pan`). hidden: it has no tile in the lab,
  // which has no control for turning the camera. The car's lights move with it, so they are drawn as points
  // (t: 0) and the engine smears them by however much the turn misses the car's speed.
  const FOLLOWED = [CARS[1]];
  Lab.addScene({
    id: 'follow', name: 'Follow a car', hidden: true, light: 'Lit night street', ev: 4,
    camH: 1.3, aim: { x: -0.27, y: 0.05 }, ghosts: true, backdrop,
    layers: [
      { id: 'skyline', Z: 400, draw: skyline },
      { id: 'bridge', Z: 150, draw: bridge },
      { id: 'quay', Z: 19, draw: quay, target: 'lamps' },
      { id: 'lamps', Z: LAMP_Z, draw: lamps, lights: true },
      { id: 'road', Z: 12, draw: road, target: 'car' },
      { id: 'car', Z: 10.5, draw: (g, v) => cars(g, v, FOLLOWED), motion: { v: CAR_SPEED, angle: 0 } },
      { id: 'carlights', Z: 10.4, draw: (g, v) => trails(g, { ...v, t: 0 }, FOLLOWED), lights: true, motion: { v: CAR_SPEED, angle: 0 }, target: 'car' }
    ],
    targets: {
      car: { label: 'Car (10.5 m)', at: [-3, 0.9, 10.5] },
      lamps: { label: 'Street lamps (16 m)', at: [-6.6, LAMP_H, LAMP_Z] }
    },
    focus: 'car',
    moving: { layer: 'car', label: 'Car', speed: 'driving past at about 43 km/h' }
  });

  Lab.addScene({
    id: 'streaks', name: 'Light streaks', tag: 'creative shot', light: 'Lit night street', ev: 4,
    blurb: 'A friend stands still on the pavement while traffic streams past behind them. Slow the shutter to stretch the lights. The lab lets the person sway a few millimetres, as anyone does, so very long exposures soften them.',
    camH: 1.25, aim: { x: -0.066, y: 0.09 }, ghosts: true, backdrop,   // aimed so the face stays in frame at 135 mm
    layers: [
      { id: 'skyline', Z: 400, draw: skyline },
      { id: 'bridge', Z: 150, draw: bridge },
      { id: 'quay', Z: 19, draw: quay, target: 'lamps' },
      { id: 'lamps', Z: LAMP_Z, draw: lamps, lights: true },
      { id: 'road', Z: 12, draw: road, target: 'traffic' },
      { id: 'bus', Z: 13, draw: bus, motion: { v: CAR_SPEED, angle: 0 }, target: 'traffic' },
      { id: 'buslights', Z: 12.9, draw: busTrails, lights: true, target: 'traffic' },
      { id: 'cars', Z: 11, draw: (g, v) => cars(g, v, TRAFFIC), motion: { v: CAR_SPEED, angle: 0 }, target: 'traffic' },
      { id: 'trails', Z: 10.9, draw: (g, v) => trails(g, v, TRAFFIC), lights: true, target: 'traffic' },
      { id: 'pavement', Z: 5, draw: paving, target: 'person' },
      { id: 'person', Z: 2.5, draw: person, motion: { v: 0.003, max: 0.012 } }
    ],
    targets: {
      person: { label: 'Person (2.5 m)', at: [PERSON_X, 1.565, 2.5] },
      traffic: { label: 'Traffic (12 m)', at: [1.2, 1.0, 12] },
      lamps: { label: 'Street lamps (16 m)', at: [0.9, LAMP_H, LAMP_Z] },
      skyline: { label: 'Skyline (400 m)', at: [0, 40, 400] }
    },
    focus: 'person',
    moving: { layer: 'person', label: 'Person', speed: 'standing still, but swaying a few millimetres' },
    shots: [
      { id: 'streaks', name: 'Streaks, sharp person', set: { shutter: '1', aperture: 5.6, iso: 200, focal: 35, focus: 'person', support: 'tripod' },
        why: 'One second turns the bus and the cars into lines of light, and it is short enough for most people to stand still. Focus on the person, and put them where a street lamp lights their face.' },
      { id: 'more', name: 'Fill it with light', set: { shutter: 'T', t: 4, aperture: 8, iso: 125, focal: 35, focus: 'person', support: 'tripod' },
        why: 'Four seconds lets more traffic pass, so the lines run right across the picture. The person has to stand like a statue for all of it: here they sway a few millimetres and come out a little soft. f/8 and ISO 125 make up for most of the extra light, but it is still a third of a stop bright.' },
      { id: 'hand', name: 'No tripod', set: { shutter: '8', aperture: 3.5, iso: 'A', autoIso: 'AUTO3', focal: 35, focus: 'person' },
        why: 'About as slow as you can go by hand with O.I.S. ON. The streaks are only short dashes, but the person is sharp. Lean on something, take five or six and keep the best.' }
    ]
  });
})();
