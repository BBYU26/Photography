// Mountain lake: the landscape preset's scene. Sharp from front to back at f/8 to f/16, and the
// water slows to silk on a tripod. Wildflowers 2 m, a waterfall over rocks 9 m, a pine 12 m, a
// boathouse across the lake 150 m, snowy mountains 5 km, all in bright sun (EV 15), light from the left.
(function () {
  'use strict';
  const Lab = window.Lab, shade = Lab.shade;

  // Deterministic stand-ins for Math.random: a hash of an index, and smooth value noise from it.
  const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const vn = (x, step, seed) => {
    const u = x / step, i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f);
    return hash(i + seed * 131) * (1 - s) + hash(i + 1 + seed * 131) * s;
  };
  // Subdivide a polyline into n pieces per segment with a little jitter, for natural rock edges.
  function jag(pts, n, amp, seed, ampx) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      out.push([x0, y0]);
      for (let k = 1; k < n; k++) { const t = k / n; out.push([x0 + (x1 - x0) * t + (ampx ? (hash(seed + i * 5 + k * 3 + 90) - 0.5) * ampx : 0), y0 + (y1 - y0) * t + (hash(seed + i * 7 + k) - 0.5) * amp]); }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  const mirror = (g, y0, fn) => { g.save(); g.translate(0, 2 * y0); g.scale(1, -1); fn(); g.restore(); };

  // Layers that are many small shapes, or many shapes under a clip, are slow to rasterise on the layer
  // canvas (which is often GPU-backed, one draw call per shape). through() paints them on a scratch
  // canvas that is rasterised on the CPU, then pastes it onto the layer in one drawImage, through the
  // outline clipFn() traces on g (or whole, when clipFn is null). The picture is the same as drawing
  // straight onto g under that clip, because every shape here is composited the same way either way.
  // The scratch is the layer's size, cleared and given the layer's transform and alpha each time, and
  // starts from default canvas state, so nothing leaks between frames or layers.
  let SCRATCH = null;
  const through = (g, clipFn, draw) => {
    const cv = g.canvas;
    if (!SCRATCH) SCRATCH = document.createElement('canvas');
    if (SCRATCH.width !== cv.width || SCRATCH.height !== cv.height) { SCRATCH.width = cv.width; SCRATCH.height = cv.height; }
    const s = SCRATCH.getContext('2d', { willReadFrequently: true });
    s.save(); s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, cv.width, cv.height);
    s.setTransform(g.getTransform()); s.globalAlpha = g.globalAlpha;
    draw(s);
    s.restore();
    g.save(); if (clipFn) { clipFn(); g.clip(); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(SCRATCH, 0, 0); g.restore();
  };

  // ---------- mountains, 5 km ----------
  const PEAKS = [[-650, 2000, 0.66], [1100, 1650, 0.72], [-2300, 1350, 0.6], [2900, 1250, 0.55], [-3900, 900, 0.5], [4300, 850, 0.5], [300, 1050, 0.95]];
  const mtH = x => {
    let h = 260 + 90 * vn(x, 500, 1);
    PEAKS.forEach(([px, ph, sl]) => { const t = ph - Math.abs(x - px) * sl + 130 * (vn(x, 170, 2) - 0.5) + 60 * (vn(x, 55, 3) - 0.5); if (t > h) h = t; });
    return h;
  };
  const XS = [], HS = [];
  for (let x = -4700; x <= 4700; x += 45) { XS.push(x); HS.push(mtH(x)); }
  const snowY = x => 950 + 300 * (vn(x, 130, 4) - 0.5);
  const footY = x => 290 + 110 * vn(x, 380, 6) + 50 * vn(x, 90, 7);
  const SY = XS.map(snowY);
  // The silhouette height between its sample points (the outline is a polyline through XS, HS).
  const silAt = x => { const k = Math.max(0, Math.min(XS.length - 2, Math.floor((x - XS[0]) / 45))), f = (x - XS[k]) / 45; return HS[k] + (HS[k + 1] - HS[k]) * f; };
  // Does the straight line from (xa, ya) to (xb, yb) rise above the outline anywhere? The outline is a
  // polyline, so the worst place is at one of its corners or at an end of the line.
  const above = (xa, ya, xb, yb) => {
    const lo = Math.min(xa, xb), hi = Math.max(xa, xb), at = x => ya + (yb - ya) * (x - xa) / (xb - xa || 1);
    if (at(lo) > silAt(lo) || at(hi) > silAt(hi)) return true;
    for (let k = Math.max(0, Math.ceil((lo - XS[0]) / 45)); k < XS.length && XS[k] < hi; k++) if (at(XS[k]) > HS[k]) return true;
    return false;
  };
  // Where the snow lies: between the snow line and the silhouette, as runs of [x, top, bottom] columns
  // (the same shape as clipping the snow band to the silhouette, without needing a clip).
  const SNOW = (() => {
    const runs = []; let run = null;
    const end = () => { if (run && run.length > 1) runs.push(run); run = null; };
    for (let k = 0; k < XS.length - 1; k++) {
      const d0 = HS[k] - SY[k], d1 = HS[k + 1] - SY[k + 1];
      if (d0 >= 0 && d1 >= 0) { if (!run) run = [[XS[k], HS[k], SY[k]]]; run.push([XS[k + 1], HS[k + 1], SY[k + 1]]); }
      else if (d0 >= 0 || d1 >= 0) {
        const t = d0 / (d0 - d1), xc = XS[k] + 45 * t, yc = HS[k] + (HS[k + 1] - HS[k]) * t;
        if (d0 >= 0) { if (!run) run = [[XS[k], HS[k], SY[k]]]; run.push([xc, yc, yc]); end(); }
        else { end(); run = [[xc, yc, yc], [XS[k + 1], HS[k + 1], SY[k + 1]]]; }
      } else end();
    }
    end();
    return runs;
  })();

  function clouds(g, v) {
    const Z = 5000;
    [[-2200, 1900, 1.5], [-1500, 2150, 1.7], [1900, 2080, 1.8], [3100, 1500, 1.4]].forEach(([x, y, k]) => {
      const [cx, cy] = v.P(x, y, Z), u = v.S(100 * k, Z);
      const puffs = [[-3.2, 0.2, 1.2], [-1.9, -0.4, 1.8], [-0.2, -0.9, 2.2], [1.6, -0.3, 1.7], [3, 0.2, 1.2], [0.5, 0.3, 1.6]];
      g.save(); g.beginPath(); g.rect(0, 0, v.W, cy + u * 0.8); g.clip();
      g.fillStyle = '#b3c8e6';
      puffs.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(cx + (dx + 0.2) * u, cy + (dy + 0.35) * u, r * u, 0, 7); g.fill(); });
      g.fillStyle = '#ffffff';
      puffs.forEach(([dx, dy, r]) => { g.beginPath(); g.arc(cx + dx * u, cy + dy * u, r * u * 0.96, 0, 7); g.fill(); });
      g.restore();
    });
  }

  function peaks(g, v, cheap) {
    const pt = (x, y) => v.P(x, y, 5000), hz = pt(0, 0)[1];
    const sil = () => {
      g.beginPath(); g.moveTo(...pt(XS[0], -30));
      XS.forEach((x, i) => g.lineTo(...pt(x, HS[i])));
      g.lineTo(...pt(XS[XS.length - 1], -30)); g.closePath();
    };
    // Bare rock, lighter and bluer towards the base (haze).
    const rock = g.createLinearGradient(0, pt(0, 1800)[1], 0, hz);
    rock.addColorStop(0, '#76849f'); rock.addColorStop(0.6, '#7f95b4'); rock.addColorStop(1, '#94b4cc');
    sil(); g.fillStyle = rock; g.fill();
    // Forested foothills. They lie under the silhouette everywhere (footY < mtH at every sample), so
    // they need no clip; neither do the buttresses and spruce below, which are checked against it.
    g.beginPath(); g.moveTo(...pt(XS[0], -30));
    XS.forEach(x => g.lineTo(...pt(x, footY(x))));
    g.lineTo(...pt(XS[XS.length - 1], -30)); g.closePath();
    const fg = g.createLinearGradient(0, pt(0, 520)[1], 0, hz); fg.addColorStop(0, '#2f6b4a'); fg.addColorStop(1, '#5f9a8c');
    g.fillStyle = fg; g.fill();
    if (!cheap) {
      // Bare rock slopes above the forest: buttresses and gullies, widening downhill (visible when zoomed in).
      for (let i = 0; i < 90; i++) {
        const x = -4600 + i * 102 + (hash(i + 600) - 0.5) * 70, fy = footY(x), top = Math.min(mtH(x) - 15, fy + 220 + 260 * hash(i + 650)), w = 22 + 40 * hash(i + 700);
        if (top - fy < 70) continue;
        const sl = (hash(i + 750) - 0.5) * 90, [ax, ay] = pt(x + sl, top), [bx, by] = pt(x - w, fy - 30), [cx, cy] = pt(x + w, fy - 30);
        g.fillStyle = i % 3 ? 'rgba(48,60,112,0.20)' : 'rgba(250,252,255,0.07)';
        // Only the few that poke above the outline need the silhouette clip (a clip makes every draw dear).
        const poke = above(x + sl, top, x - w, fy - 30) || above(x + sl, top, x + w, fy - 30);
        if (poke) { g.save(); sil(); g.clip(); }
        g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.lineTo(cx, cy); g.closePath(); g.fill();
        if (poke) g.restore();
      }
      // Spruce along the tree line, a few pixels tall at 18 mm, a proper forest edge at 135 mm.
      for (let x = -4700, i = 0; x < 4700; x += 19, i++) {
        const th = 24 + 34 * hash(i + 800), tw = th * (0.2 + 0.08 * hash(i + 830)), by = footY(x + 40 * (hash(i + 860) - 0.5)) - 70, [tx, ty] = pt(x, by + th + 70), [lx, ly] = pt(x - tw, by), [rx, ry] = pt(x + tw, by);
        g.fillStyle = i % 2 ? 'rgba(22,74,54,0.78)' : 'rgba(40,104,72,0.78)';
        g.beginPath(); g.moveTo(tx, ty); g.lineTo(rx, ry); g.lineTo(lx, ly); g.closePath(); g.fill();
      }
    }
    // Snow above a ragged line (between the snow line and the outline).
    g.beginPath();
    SNOW.forEach(run => {
      run.forEach(([x, top], i) => g[i ? 'lineTo' : 'moveTo'](...pt(x, top)));
      for (let i = run.length - 1; i >= 0; i--) g.lineTo(...pt(run[i][0], run[i][2]));
      g.closePath();
    });
    g.fillStyle = '#f6f9ff'; g.fill();
    g.save(); sil(); g.clip();
    // Gullies: dark ribs running down from the highest ridges.
    if (!cheap) {
    g.strokeStyle = 'rgba(60,72,118,0.30)'; g.lineWidth = Math.max(1, v.S(22, 5000));
    PEAKS.slice(0, 3).forEach(([px, ph, sl], k) => {
      for (let i = 0; i < 8; i++) {
        const x0 = px + (i - 4) * 90 + hash(k * 9 + i) * 60, h0 = Math.min(ph - Math.abs(x0 - px) * sl, ph) - 20;
        g.beginPath(); g.moveTo(...pt(x0, h0));
        g.lineTo(...pt(x0 + (i - 4) * 18, h0 - 280 - hash(i + k) * 220)); g.stroke();
      }
    });
    }
    // Right-hand faces in shade (the sun is on the left).
    g.fillStyle = 'rgba(34,52,124,0.36)';
    PEAKS.forEach(([px, ph, sl], k) => {
      const xe = px + Math.min((ph - 300) / sl, 1300);
      g.beginPath(); g.moveTo(...pt(px, ph));
      for (let x = px; x <= xe; x += 45) g.lineTo(...pt(x, mtH(x)));
      g.lineTo(...pt(xe, 200));
      for (let j = 0; j <= 7; j++) { const f = j / 7; g.lineTo(...pt(px + 90 * (1 - f) + (hash(k * 5 + j) - 0.5) * 140, 200 + (ph - 200) * f)); }
      g.closePath(); g.fill();
    });
    g.restore();
    // Haze near the horizon.
    const hy = pt(0, 900)[1], hg = g.createLinearGradient(0, hy, 0, hz);
    hg.addColorStop(0, 'rgba(205,226,246,0)'); hg.addColorStop(1, 'rgba(205,226,246,0.6)');
    g.fillStyle = hg; g.fillRect(0, hy, v.W, hz - hy + 4);
  }

  function mountains(g, v) { clouds(g, v); peaks(g, v); }

  // ---------- far shore, 150 m: forest, hill and boathouse ----------
  // A tiered spruce: skirts with ragged hems, lit on the left, shaded on the right; sd varies the hems.
  function spruce(g, x, y, h, w, dark, lit, sd) {
    sd = sd || 0;
    const n = Math.max(3, Math.min(7, Math.round(h / 16))), th = h / n;
    if (h > 26) { g.fillStyle = '#4b3a2c'; g.fillRect(x - w * 0.035, y - h * 0.12, w * 0.07, h * 0.14); }
    for (let k = 0; k < n; k++) {
      const yb = y - h * 0.12 - (h * 0.88 - th * 1.8) * k / n, yt = Math.max(y - h, yb - th * 1.9), hw = w * 0.5 * (1 - 0.78 * k / n), sh = th * 0.3;
      const j = i => (hash(sd * 13 + k * 5 + i) - 0.5) * sh * 0.8;
      const hem = [[1, 0.3], [0.62, -0.3], [0.3, 0.3], [0, -0.15], [-0.3, 0.3], [-0.62, -0.3], [-1, 0.3]].map(([a, b], i) => [x + hw * a, yb + sh * b + j(i)]);
      g.fillStyle = dark; g.beginPath(); g.moveTo(x, yt); hem.forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.fill();
      g.fillStyle = lit; g.beginPath(); g.moveTo(x, yt); hem.slice(3).forEach(([a, b]) => g.lineTo(a, b)); g.closePath(); g.fill();
    }
  }

  function shore(g, v, cheap) {
    const Z = 150, p = (x, y) => v.P(x, y, Z), s = m => v.S(m, Z);
    const hillH = x => 4 + 0.05 * (x + 85) + 2.4 * vn(x, 22, 8);
    // The hill behind the shore.
    g.beginPath(); g.moveTo(...p(-130, 0));
    for (let x = -130; x <= 140; x += 5) g.lineTo(...p(x, hillH(x)));
    g.lineTo(...p(140, 0)); g.closePath();
    const hg = g.createLinearGradient(0, p(0, 16)[1], 0, p(0, 0)[1]); hg.addColorStop(0, '#4a9a45'); hg.addColorStop(1, '#2c6e3a');
    g.fillStyle = hg; g.fill();
    if (!cheap) {
      // A sunlit meadow on the slope behind the boathouse, with mown stripes.
      const mt = jag([[-36, 0.3], [-30, 3.6], [-20, 4.4], [-8, 4.0], [0, 2.6], [2, 0.3]], 4, 0.5, 31, 1.6);
      g.beginPath(); g.moveTo(...p(-36, 0.3)); mt.forEach(([x, y]) => g.lineTo(...p(x, y))); g.closePath();
      const mg = g.createLinearGradient(0, p(0, 5)[1], 0, p(0, 0)[1]); mg.addColorStop(0, '#8cc45a'); mg.addColorStop(1, '#5fa046');
      g.fillStyle = mg; g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(40,110,50,0.28)'; g.lineWidth = Math.max(1, s(0.18));
      for (let y = 0.9; y < 4.6; y += 0.8) { g.beginPath(); g.moveTo(...p(-37, y)); g.lineTo(...p(3, y + 0.12)); g.stroke(); }
      g.restore();
      // Folds of the hill: broad shaded and sunlit bands so the slope is not a flat sheet.
      for (let i = 0; i < 14; i++) {
        const x0 = -125 + i * 19 + hash(i + 500) * 10, hh = hillH(x0) * (0.5 + 0.4 * hash(i + 520)), lit = i % 2;
        g.fillStyle = lit ? 'rgba(150,205,90,0.16)' : 'rgba(15,60,40,0.2)';
        g.beginPath(); g.moveTo(...p(x0, 0.5)); g.lineTo(...p(x0 + 6, hh)); g.lineTo(...p(x0 + 22 + 10 * hash(i + 540), hh * 0.8)); g.lineTo(...p(x0 + 30, 0.5)); g.closePath(); g.fill();
      }
      // Trees on the hill: a back row on the crest, a middle row (clear of the meadow), then a dark row at the waterline (clear of the boathouse).
      const pal = [['#235f31', '#3a8a40'], ['#2b6b3a', '#4a9a4c'], ['#1f5a38', '#37864a']];
      for (let x = -128, i = 0; x < 140; x += 3.7, i++) {
        const q = pal[i % 3], [bx, by] = p(x + (hash(i) - 0.5) * 2.4, hillH(x) * 0.86);
        spruce(g, bx, by, s(4.5 + 4 * hash(i + 40)), s(3.2 + hash(i + 80) * 1.6), q[0], q[1], i);
      }
      for (let x = -127, i = 0; x < 140; x += 3.5, i++) {
        if (x > -34 && x < 0) continue;
        const q = pal[(i + 1) % 3], [bx, by] = p(x + (hash(i + 300) - 0.5) * 2, hillH(x) * 0.5);
        spruce(g, bx, by, s(4 + 3.5 * hash(i + 340)), s(3.2 + hash(i + 380) * 1.5), q[0], q[1], i + 50);
      }
    }
    for (let x = -128, i = 0; x < 140; x += 3.4, i++) {
      if (x > -24 && x < -10) continue;
      const [bx, by] = p(x + (hash(i + 200) - 0.5) * 1.5, 0.3);
      spruce(g, bx, by, s(4.5 + 4.5 * hash(i + 120)), s(3.4 + hash(i + 160) * 1.5), '#1b4f2a', '#2f7a3a', i + 100);
    }
    // Pebbly bank along the water, with grass on top and stones.
    const [l, t] = p(-130, 0.7), [r, b] = p(140, -0.15);
    g.fillStyle = '#7d8a64'; g.fillRect(l, t, r - l, b - t);
    if (!cheap) {
      g.fillStyle = '#5f9a4a'; g.fillRect(l, t, r - l, Math.max(1, s(0.22)));
      for (let x = -40, i = 0; x < 20; x += 0.7, i++) { const [qx, qy] = p(x + hash(i) * 0.5, 0.05 + hash(i + 9) * 0.35); g.fillStyle = hash(i + 4) > 0.5 ? '#b9b49c' : '#5e6650'; g.beginPath(); g.ellipse(qx, qy, s(0.12 + hash(i + 2) * 0.14), s(0.07), 0, 0, 7); g.fill(); }
    }
    boathouse(g, v);
  }

  function boathouse(g, v) {
    const Z = 150, p = (x, y) => v.P(x, y, Z), s = m => v.S(m, Z);
    const bx = -17, hw = 3.1, wh = 3.4, rh = 6.0, L = bx - hw, R = bx + hw, lw = Math.max(0.6, s(0.02));
    const poly = (pts, fill) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(...p(x, y)) : g.moveTo(...p(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); };
    const line = (pts, col, w) => { g.strokeStyle = col; g.lineWidth = Math.max(1, w); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(...p(x, y)) : g.moveTo(...p(x, y))); g.stroke(); };
    // Shadow of the jetty and boathouse on the water.
    poly([[bx - 9.5, 0.1], [bx + 8.5, 0.1], [bx + 8.5, -0.05], [bx - 9.5, -0.05]], 'rgba(8,40,70,0.38)');
    // Jetty: front beam, deck edge, plank joints, posts with a rope strung between them.
    poly([[bx - 9, 0.35], [bx + 7.5, 0.35], [bx + 7.5, 0.1], [bx - 9, 0.1]], '#6a4a30');
    poly([[bx - 9, 0.4], [bx + 7.5, 0.4], [bx + 7.5, 0.35], [bx - 9, 0.35]], '#a88358');
    for (let x = bx - 8.6; x < bx + 7.5; x += 0.9) line([[x, 0.4], [x, 0.35]], 'rgba(60,38,20,0.55)', s(0.03));
    line([[bx - 9, 0.2], [bx + 7.5, 0.2]], 'rgba(30,18,10,0.35)', s(0.04));
    [-8.6, -5.5, 5.2, 7.2].forEach(dx => {
      const [px, py] = p(bx + dx, 0.95);
      g.fillStyle = '#4b3a2c'; g.fillRect(px - s(0.12), py, s(0.24), s(0.9));
      g.fillStyle = '#7a5b3e'; g.fillRect(px - s(0.12), py, s(0.09), s(0.9));
      g.fillStyle = '#a88358'; g.fillRect(px - s(0.14), py - s(0.04), s(0.28), s(0.07));
    });
    [[-8.6, -5.5], [5.2, 7.2]].forEach(([a, b]) => { g.strokeStyle = '#d8c9a4'; g.lineWidth = Math.max(1, s(0.03)); g.beginPath(); g.moveTo(...p(bx + a, 0.85)); g.quadraticCurveTo(...p(bx + (a + b) / 2, 0.55), ...p(bx + b, 0.85)); g.stroke(); });
    // Stone plinth under the boathouse.
    poly([[L - 0.25, 0], [R + 1.0, 0], [R + 1.0, 0.55], [L - 0.25, 0.55]], '#58544e');
    poly([[L - 0.25, 0], [bx, 0], [bx, 0.55], [L - 0.25, 0.55]], '#7d786f');
    // Side wall and roof slope, in shade on the right.
    poly([[R, 0.4], [R + 0.9, 0.4], [R + 0.9, wh - 0.05], [R, wh]], '#7c2a1e');
    for (let x = R + 0.2; x < R + 0.9; x += 0.2) line([[x, 0.4], [x, wh - 0.05 * (x - R) / 0.9 - 0.02]], 'rgba(40,6,2,0.35)', s(0.025));
    poly([[bx, rh], [bx + 0.9, rh - 0.05], [R + 1.15, wh - 0.3], [R + 0.28, wh - 0.25]], '#2c3139');
    for (let k = 1; k < 5; k++) { const f = k / 5; line([[bx + (R + 0.28 - bx) * f, rh + (wh - 0.25 - rh) * f], [bx + 0.9 + (R + 1.15 - bx - 0.9) * f, rh - 0.05 + (wh - 0.3 - rh + 0.05) * f]], 'rgba(150,165,185,0.35)', s(0.03)); }
    // Front wall (gable end), lit.
    poly([[L, 0.4], [R, 0.4], [R, wh], [bx, rh], [L, wh]], '#b9331f');
    const wg = g.createLinearGradient(...p(L, 0), ...p(R, 0)); wg.addColorStop(0, 'rgba(255,190,150,0.18)'); wg.addColorStop(1, 'rgba(60,0,0,0.16)');
    poly([[L, 0.4], [R, 0.4], [R, wh], [bx, rh], [L, wh]], wg);
    g.strokeStyle = 'rgba(70,12,6,0.28)'; g.lineWidth = lw; g.beginPath();
    for (let x = L + 0.25; x < R; x += 0.25) { const top = x < bx ? wh + (x - L) / hw * (rh - wh) : wh + (R - x) / hw * (rh - wh); g.moveTo(...p(x, 0.4)); g.lineTo(...p(x, top)); }
    g.stroke();
    // Big boat doors: two leaves with planks, a diagonal brace, a handle and a dark gap under the doors.
    poly([[bx - 1.35, 0.4], [bx + 1.35, 0.4], [bx + 1.35, 2.7], [bx - 1.35, 2.7]], '#2b1b14');
    poly([[bx - 1.35, 0.4], [bx - 0.05, 0.4], [bx - 0.05, 2.7], [bx - 1.35, 2.7]], '#3b261b');
    for (let x = bx - 1.2; x < bx + 1.3; x += 0.3) line([[x, 0.4], [x, 2.7]], 'rgba(0,0,0,0.35)', s(0.025));
    line([[bx - 1.3, 0.55], [bx - 0.1, 2.55]], 'rgba(120,80,50,0.5)', s(0.07)); line([[bx + 0.1, 0.55], [bx + 1.3, 2.55]], 'rgba(90,60,38,0.4)', s(0.07));
    line([[bx - 1.4, 2.75], [bx + 1.4, 2.75]], '#f1ebdc', s(0.1)); line([[bx - 1.4, 2.7], [bx - 1.4, 0.4]], '#f1ebdc', s(0.1)); line([[bx + 1.4, 2.7], [bx + 1.4, 0.4]], '#f1ebdc', s(0.1));
    g.fillStyle = '#d8c9a4'; g.fillRect(...p(bx - 0.18, 1.5), s(0.07), s(0.3)); g.fillRect(...p(bx + 0.12, 1.5), s(0.07), s(0.3));
    // Loft window: white frame, sky-blue glass with a glint and cross bars, and a hoist beam above.
    poly([[bx - 0.5, 3.9], [bx + 0.5, 3.9], [bx + 0.5, 4.8], [bx - 0.5, 4.8]], '#f1ebdc');
    poly([[bx - 0.4, 4.0], [bx + 0.4, 4.0], [bx + 0.4, 4.7], [bx - 0.4, 4.7]], '#5f98c4');
    poly([[bx - 0.4, 4.7], [bx - 0.1, 4.7], [bx - 0.4, 4.35]], 'rgba(255,255,255,0.35)');
    line([[bx, 4.0], [bx, 4.7]], '#f1ebdc', s(0.05)); line([[bx - 0.4, 4.35], [bx + 0.4, 4.35]], '#f1ebdc', s(0.05));
    line([[bx - 0.6, 3.82], [bx + 0.6, 3.82]], '#8e2216', s(0.08));
    // White trim along the roof edge, corner board, and a ridge finial.
    g.strokeStyle = '#f1ebdc'; g.lineWidth = Math.max(1, s(0.28)); g.lineJoin = 'miter'; g.beginPath();
    g.moveTo(...p(L - 0.3, wh - 0.3)); g.lineTo(...p(bx, rh + 0.08)); g.lineTo(...p(R + 0.3, wh - 0.3)); g.stroke();
    g.fillStyle = '#f1ebdc'; g.fillRect(...p(L - 0.1, wh - 0.1), s(0.25), s(wh - 0.5));
    line([[bx, rh + 0.1], [bx, rh + 0.55]], '#2c3139', s(0.08));
    // A white rowing boat with a blue stripe at the jetty: raised bow and stern, a thwart, an oar leaning on the post.
    const bt = bx + 5.6, hullY = [[-1.8, 0.66], [-1.2, 0.5], [0, 0.46], [1.2, 0.5], [1.85, 0.68]];
    g.fillStyle = '#f2f0e8'; g.beginPath(); g.moveTo(...p(bt - 1.8, 0.66));
    hullY.slice(1).forEach(([dx, y]) => g.lineTo(...p(bt + dx, y)));
    g.quadraticCurveTo(...p(bt + 1.0, 0.12), ...p(bt, 0.1)); g.quadraticCurveTo(...p(bt - 1.1, 0.12), ...p(bt - 1.8, 0.66)); g.fill();
    g.fillStyle = 'rgba(40,70,110,0.22)'; g.beginPath(); g.moveTo(...p(bt + 0.1, 0.46)); g.lineTo(...p(bt + 1.85, 0.68)); g.quadraticCurveTo(...p(bt + 1.0, 0.12), ...p(bt, 0.1)); g.closePath(); g.fill();
    line([[bt - 1.55, 0.36], [bt - 1.0, 0.3], [bt + 1.0, 0.3], [bt + 1.55, 0.37]], '#2b6bc0', s(0.1));
    line([[bt - 1.8, 0.66], [bt - 1.2, 0.5], [bt, 0.46], [bt + 1.2, 0.5], [bt + 1.85, 0.68]], '#cfcabd', s(0.05));
    line([[bt - 0.3, 0.5], [bt - 0.3, 0.72]], '#8a6a45', s(0.22));
    line([[bt + 2.3, 0.1], [bt + 2.0, 1.6]], '#a88358', s(0.06));
  }

  // ---------- lake: water, mountain and shore reflections (drawn under the shore in the same layer) ----------
  function lake(g, v) {
    const { W, H, horizon: hz } = v, y0 = v.P(0, 0, 150)[1];
    g.save(); g.beginPath(); g.rect(0, hz, W, H - hz); g.clip();
    const wg = g.createLinearGradient(0, hz, 0, H);
    wg.addColorStop(0, '#a9d3f1'); wg.addColorStop(0.12, '#6db0e0'); wg.addColorStop(0.5, '#2d79b6'); wg.addColorStop(1, '#1a5f90');
    g.fillStyle = wg; g.fillRect(0, hz, W, H - hz);
    g.globalAlpha = 0.6; mirror(g, hz, () => peaks(g, v, true)); g.globalAlpha = 0.65; mirror(g, y0, () => shore(g, v, true)); g.globalAlpha = 1;
    // Ripples across the reflections: rows of water-coloured dashes that break the mirror image up.
    const rowH = Math.max(2.6, v.S(0.45, 150));
    for (let y = y0 + rowH * 0.5, i = 0; y < y0 + v.S(16, 150) && y < H; y += rowH * (0.8 + hash(i + 17) * 0.9), i++) {
      for (let k = 0; k < 4; k++) {
        const len = Math.max(10, v.S(1.5 + 7 * hash(i * 4 + k + 3), 150)), x = hash(i * 7 + k * 31 + 5) * (W + 200) - 100, th = Math.max(0.8, rowH * (0.18 + 0.2 * hash(i + k)));
        g.fillStyle = k % 3 ? 'rgba(150,205,240,0.5)' : 'rgba(18,78,130,0.22)';
        g.beginPath(); g.ellipse(x, y, len / 2, th, 0, 0, 7); g.fill();
      }
    }
    // Ripples: short bright and dark dashes, longer and thicker towards the camera, fading to nothing
    // before the water that is really nearer than 150 m (the lake itself is flat colour there), so no
    // detail can show the wrong blur.
    for (let j = 0; j < 90; j++) {
      const u = (j + hash(j)) / 90, y = hz + 4 + (H - hz) * u * u, len = 10 + u * 150, x = hash(j * 3 + 1) * W - len * 0.3;
      const fade = Math.max(0, Math.min(1, 1 - (u - 0.1) / 0.3));
      if (fade <= 0) continue;
      g.fillStyle = j % 2 ? `rgba(255,255,255,${(0.20 * fade).toFixed(3)})` : `rgba(6,48,98,${(0.26 * fade).toFixed(3)})`;
      g.beginPath(); g.ellipse(x + len / 2, y, len / 2, 0.6 + u * 1.6, 0, 0, 7); g.fill();
    }
    g.restore();
  }

  // The lake and the far shore are one layer: both lie at about 150 m.
  // It holds a few hundred small shapes (trees, planks, ripples), so it is painted on the scratch canvas.
  function farSide(g, v) { through(g, null, s => { lake(s, v); shore(s, v); }); }

  // ---------- pine, 12 m ----------
  const PX = -4.5;
  function pineTree(g, v) {
    const Z = 12, p = (x, y) => v.P(x, y, Z), s = m => v.S(m, Z);
    const tx = y => PX + 0.12 * Math.sin(y * 0.9), tw = y => 0.17 - 0.012 * y;
    const tp = (y, side) => p(tx(y) + side * tw(y), y);
    // Trunk: lit left, shaded right.
    g.beginPath(); for (let y = 0.2; y <= 5.6; y += 0.6) g.lineTo(...tp(y, -1));
    for (let y = 5.6; y >= 0.2; y -= 0.6) g.lineTo(...tp(y, 1)); g.closePath(); g.fillStyle = '#9a5632'; g.fill();
    g.beginPath(); for (let y = 0.2; y <= 5.6; y += 0.6) g.lineTo(...p(tx(y) + 0.02, y));
    for (let y = 5.6; y >= 0.2; y -= 0.6) g.lineTo(...tp(y, 1)); g.closePath(); g.fillStyle = '#5e311d'; g.fill();
    g.strokeStyle = 'rgba(40,18,10,0.45)'; g.lineWidth = Math.max(1, s(0.02)); g.beginPath();
    for (let i = 0; i < 22; i++) { const y = 0.3 + i * 0.22, x = tx(y) + (hash(i) - 0.5) * 0.2; g.moveTo(...p(x, y)); g.lineTo(...p(x + 0.06, y + 0.13)); }
    g.stroke();
    // Crown: drooping tiers, bottom to top, each with a lit left half.
    for (let k = 0; k < 11; k++) {
      const t = k / 10, yc = 1.9 + 4.5 * t, w = 1.55 * Math.pow(1 - t, 0.8) + 0.22, cx = tx(yc) + (hash(k) - 0.5) * 0.18;
      const low = [[0.75, -0.45], [0.55, -0.2], [0.3, -0.5], [0.1, -0.25], [-0.15, -0.5], [-0.4, -0.2], [-0.65, -0.45]].map(([a, b], i) => [cx + a * w, yc + b + (hash(k * 7 + i) - 0.5) * 0.1]);
      const tier = pts => { g.beginPath(); g.moveTo(...p(cx, yc + 0.55)); pts.forEach(([x, y]) => g.lineTo(...p(x, y))); g.closePath(); };
      tier([[cx + w, yc - 0.15], ...low, [cx - w, yc - 0.15]]); g.fillStyle = '#1b5a2c'; g.fill();
      tier([[cx, yc - 0.3], ...low.slice(4), [cx - w, yc - 0.15]]); g.fillStyle = '#378b3f'; g.fill();
      g.fillStyle = '#62b04a';
      for (let i = 0; i < 3; i++) { const [ex, ey] = p(cx - w * (0.25 + i * 0.22), yc - 0.02 - i * 0.04); g.beginPath(); g.ellipse(ex, ey, s(0.17 + hash(k + i) * 0.1), s(0.06), -0.25, 0, 7); g.fill(); }
    }
    g.strokeStyle = '#1b5a2c'; g.lineWidth = Math.max(1, s(0.05)); g.beginPath(); g.moveTo(...p(tx(6.4), 6.4)); g.lineTo(...p(tx(6.4), 6.95)); g.stroke();
  }

  function pineBank(g, v) {
    const Z = 12, p = (x, y) => v.P(x, y, Z), s = m => v.S(m, Z);
    const top = jag([[-13, 1.25], [-11, 1.1], [-9.5, 1.0], [-7.3, 0.85], [-6.2, 0.55], [-5.2, 0.4], [-4.2, 0.36], [-3.4, 0.3], [-2.8, 0.22], [-2.3, 0.08], [-2.0, -0.02]], 3, 0.1, 21);
    const edge = () => { g.beginPath(); g.moveTo(...p(-13, -0.02)); top.forEach(([x, y]) => g.lineTo(...p(x, y))); g.lineTo(...p(-2, -0.02)); g.closePath(); };
    edge(); g.fillStyle = '#6d5a43'; g.fill();
    g.save(); edge(); g.clip();
    g.fillStyle = '#5da333'; g.beginPath(); g.moveTo(...p(-13, 1.35));
    top.forEach(([x, y]) => g.lineTo(...p(x, y))); for (let i = top.length - 1; i >= 0; i--) g.lineTo(...p(top[i][0], top[i][1] - 0.2 - hash(i) * 0.12));
    g.closePath(); g.fill(); g.restore();
    // Boulders at the water's edge, lit on the left.
    [[-2.7, 0.18, 0.5], [-3.5, 0.15, 0.42], [-5.4, 0.3, 0.55], [-7.2, 0.5, 0.6]].forEach(([x, y, r], i) => {
      const [cx, cy] = p(x, y), rr = s(r);
      g.fillStyle = '#6f6a62'; g.beginPath(); g.ellipse(cx, cy, rr, rr * 0.7, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#a9a396'; g.beginPath(); g.ellipse(cx - rr * 0.2, cy - rr * 0.05, rr * 0.7, rr * 0.55, 0, Math.PI, 0); g.fill();
    });
    g.strokeStyle = '#4a8f2a'; g.lineWidth = Math.max(1, s(0.03)); g.beginPath();
    for (let i = 0; i < 62; i++) { const x = -12.8 + i * 0.17, y = top.reduce((a, q) => Math.abs(q[0] - x) < Math.abs(a[0] - x) ? q : a)[1]; g.moveTo(...p(x, y - 0.05)); g.lineTo(...p(x + (hash(i) - 0.5) * 0.12, y + 0.12 + hash(i + 9) * 0.12)); }
    g.stroke();
  }

  function pine(g, v) {
    const y0 = v.P(0, 0, 12)[1];
    g.save(); g.beginPath(); g.rect(0, y0, v.W, v.H - y0); g.clip();
    g.globalAlpha = 0.5; mirror(g, y0, () => pineTree(g, v)); g.restore();
    pineBank(g, v); pineTree(g, v);
  }

  // ---------- rocks around the waterfall, 9.3 m ----------
  const ZR = 9.3;
  // The left flank is a steep face, so the cliff stays out of the 135 mm view of the far shore.
  const CLIFF = jag([[-3.2, 0], [-2.6, 0.2], [-2.0, 0.34], [-1.4, 0.5], [-0.8, 0.7], [-0.3, 0.95], [0.1, 1.2], [0.2, 1.6], [0.25, 2.2], [0.32, 2.8], [0.45, 3.25], [0.58, 3.4],
    [0.72, 3.1], [0.95, 3.0], [1.3, 3.0], [1.52, 3.1], [1.62, 3.35], [1.95, 3.5], [2.6, 3.75], [3.3, 3.8], [4.1, 3.4], [4.9, 2.8], [5.8, 2.2], [6.8, 1.8], [7.6, 1.5], [8.4, 1.3]], 3, 0.14, 50);

  function cliffPath(g, p, sgn) {
    g.beginPath(); g.moveTo(...p(CLIFF[0][0], 0));
    CLIFF.forEach(([x, y]) => g.lineTo(...p(x, sgn * y)));
    g.lineTo(...p(CLIFF[CLIFF.length - 1][0], 0)); g.closePath();
  }

  // A rounded boulder: irregular outline, lit from the upper left, moss on top when asked.
  function boulder(g, p, s, cx, cy, w, h, seed, moss) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = 0.82 + hash(seed + i) * 0.28; pts.push(p(cx + Math.cos(a) * w / 2 * r, cy + Math.sin(a) * h / 2 * r)); }
    const warm = hash(seed + 77) > 0.5;
    // Flat shading in three tones (shadow, body, lit upper-left), clipped to the outline.
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = warm ? '#5d5548' : '#58564f'; g.fill();
    g.save(); g.clip();
    const tone = (dx, dy, rw, rh, col) => { const [ex, ey] = p(cx + dx * w, cy + dy * h); g.fillStyle = col; g.beginPath(); g.ellipse(ex, ey, s(rw * w), s(rh * h), 0.3, 0, 7); g.fill(); };
    tone(-0.1, 0.12, 0.62, 0.6, warm ? '#8f8573' : '#8a877f'); tone(-0.2, 0.2, 0.36, 0.34, warm ? '#c0b49d' : '#b6b4ab'); tone(-0.26, 0.26, 0.16, 0.14, warm ? '#d9cfba' : '#d0cec6');
    g.restore();
    g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
    g.strokeStyle = 'rgba(15,12,10,0.45)'; g.lineWidth = Math.max(1, s(0.03)); g.stroke();
    if (moss) {
      g.save(); g.clip(); g.fillStyle = 'rgba(78,158,46,0.88)';
      const [mx, my] = p(cx - w * 0.1, cy + h * 0.42); g.beginPath(); g.ellipse(mx, my, s(w * 0.34), s(h * 0.16), -0.1, 0, 7); g.fill();
      g.fillStyle = 'rgba(130,200,70,0.8)'; g.beginPath(); g.ellipse(mx - s(w * 0.1), my, s(w * 0.16), s(h * 0.07), -0.1, 0, 7); g.fill(); g.restore();
    }
  }

  function fern(g, p, s, x, y, k) {
    for (let i = 0; i < 9; i++) {
      const a = -2.5 + i * 0.6, len = 0.35 + hash(k + i) * 0.2;
      const [x0, y0] = p(x, y), [x1, y1] = p(x + Math.cos(a) * len * 0.5, y + 0.1 + Math.sin(-a) * len * 0.3 + len * 0.55);
      g.strokeStyle = i % 2 ? '#3f9a35' : '#58b043'; g.lineWidth = Math.max(1, s(0.035));
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + (x1 - x0) * 0.4, y1 - s(0.12), x1 + (x1 - x0) * 0.15, y1 + s(0.05)); g.stroke();
    }
  }

  function rocks(g, v) {
    const p = (x, y) => v.P(x, y, ZR), s = m => v.S(m, ZR), W = v.W, H = v.H;
    // Reflection of the cliff in the water, under the base line.
    g.save(); const wy = p(0, 0)[1]; g.beginPath(); g.rect(0, wy, W, H - wy); g.clip();
    cliffPath(g, p, -0.9); g.fillStyle = 'rgba(40,52,62,0.55)'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.22)'; g.lineWidth = Math.max(1, s(0.03));
    for (let i = 0; i < 26; i++) { const [rx, ry] = p(-3 + hash(i) * 11, -0.08 - i * 0.07); g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + s(0.6 + hash(i + 3)), ry); g.stroke(); }
    g.restore();
    // Stone: a dark base, then rows of boulders (lower rows in front), then cracks.
    // The stone is painted on a scratch canvas without any clip, then pasted through the cliff outline in
    // one go: a complex clip makes every draw under it slow, and the boulders each clip again inside it.
    through(g, () => cliffPath(g, p, 1), g => {
    g.fillStyle = '#4d473f'; g.fillRect(0, 0, W, H);
    for (let r = 0; r < 6; r++) {
      for (let x = -3.6 + (r % 2) * 0.7, k = 0; x < 8.8; x += 1.35 + hash(r * 9 + k) * 0.3, k++) {
        const w = 1.9 + hash(r * 17 + k * 3) * 0.7, h = 1.25 + hash(r * 23 + k * 5) * 0.4;
        boulder(g, p, s, x, 3.8 - r * 0.75 + (hash(r * 5 + k) - 0.5) * 0.15, w, h, r * 100 + k * 3, hash(r * 41 + k) > 0.72 && r < 4);
      }
    }
    // Wet rock near the water.
    const wg = g.createLinearGradient(0, p(0, 0.9)[1], 0, p(0, 0)[1]); wg.addColorStop(0, 'rgba(20,38,48,0)'); wg.addColorStop(1, 'rgba(20,38,48,0.55)');
    g.fillStyle = wg; g.fillRect(0, p(0, 0.9)[1], W, s(0.9) + 1);
    // Wet rock under the falling water: a soft stain, built from stacked low-alpha steps so it has no hard edge.
    [[0.78, 3.15, 1.5, 1.72], [0.4, 1.7, 1.82, 0.2]].forEach(([xa, ya, xb, yb]) => {
      for (let k = 0; k < 7; k++) {
        const e = k * 0.09, f = k * 0.1;
        g.fillStyle = 'rgba(28,40,44,0.075)';
        g.beginPath(); g.moveTo(...p(xa - e, ya - f)); g.lineTo(...p(xb + e, ya - f)); g.lineTo(...p(xb + e, yb + f * 0.5)); g.lineTo(...p(xa - e, yb + f * 0.5)); g.closePath(); g.fill();
      }
    });
    g.fillStyle = 'rgba(70,150,60,0.35)';
    for (let i = 0; i < 14; i++) { const [mx, my] = p(0.45 + hash(i) * 1.5, 0.5 + hash(i + 5) * 1.1); g.beginPath(); g.ellipse(mx, my, s(0.06), s(0.1 + hash(i + 9) * 0.1), 0, 0, 7); g.fill(); }
    // A few dark cracks.
    g.strokeStyle = 'rgba(15,12,10,0.3)'; g.lineWidth = Math.max(1, s(0.008)); g.beginPath();
    for (let i = 0; i < 12; i++) { const x = -1 + hash(i + 400) * 8, y = 0.6 + hash(i + 430) * 2.6; g.moveTo(...p(x, y)); g.lineTo(...p(x + 0.06, y - 0.3)); g.lineTo(...p(x - 0.05, y - 0.55)); }
    g.stroke();
    });
    // The ledge that splits the fall in two.
    g.beginPath(); g.moveTo(...p(0.1, 1.3)); g.lineTo(...p(0.3, 1.62)); g.lineTo(...p(1.95, 1.62)); g.lineTo(...p(2.2, 1.28)); g.closePath();
    g.fillStyle = '#6c6459'; g.fill();
    g.fillStyle = '#b9af9b'; g.fillRect(...p(0.3, 1.66), s(1.65), s(0.07));
    // Grass along the top, small bushes and two little pines on the cliff.
    g.strokeStyle = '#5ca633'; g.lineWidth = Math.max(1.5, s(0.09)); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    CLIFF.forEach(([x, y], i) => { if (x > 0.5 && x < 0.75 || x > 1.5 && x < 1.65) return; i ? g.lineTo(...p(x, y + 0.02)) : g.moveTo(...p(x, y + 0.02)); }); g.stroke();
    g.strokeStyle = '#86c94a'; g.lineWidth = Math.max(1, s(0.04)); g.beginPath();
    CLIFF.forEach(([x, y], i) => { if (i % 2) return; g.moveTo(...p(x, y + 0.07)); g.lineTo(...p(x + 0.1, y + 0.05)); }); g.stroke();
    for (let i = 0; i < 16; i++) {
      const x = 2.0 + i * 0.4 + hash(i) * 0.2, y = CLIFF.reduce((a, q) => Math.abs(q[0] - x) < Math.abs(a[0] - x) ? q : a)[1], [bx, by] = p(x, y + 0.05), r = s(0.18 + hash(i + 3) * 0.14);
      g.fillStyle = '#2e7a30'; g.beginPath(); g.arc(bx, by - r * 0.3, r, Math.PI, 0); g.fill();
      g.fillStyle = '#58ae3c'; g.beginPath(); g.arc(bx - r * 0.25, by - r * 0.5, r * 0.6, Math.PI, 0); g.fill();
    }
    [[3.5, 3.8, 1.9], [5.4, 2.5, 1.5]].forEach(([x, y, h]) => { const [bx, by] = p(x, y); spruce(g, bx, by, s(h), s(h * 0.5), '#1d5c2d', '#3b8c40'); });
    [[0.35, 3.2], [1.8, 3.4], [0.25, 1.64], [2.05, 1.64], [-0.55, 0.5], [2.3, 0.15]].forEach(([x, y], i) => fern(g, p, s, x, y, i * 13));
    // Boulders at the foot, water-dark at the base.
    [[-0.7, 0.22, 0.9, 0.7], [2.35, 0.2, 1.1, 0.8], [3.5, 0.25, 1.3, 0.9], [-1.7, 0.18, 0.8, 0.5]].forEach(([x, y, w, h], i) => {
      boulder(g, p, s, x, y + h * 0.2, w, h, 900 + i * 7, i === 0);
      const [cx, cy] = p(x, y), rr = s(w / 2);
      g.fillStyle = 'rgba(20,38,48,0.5)'; g.fillRect(cx - rr, cy - rr * 0.1, rr * 2, rr * 0.3);
    });
  }

  // ---------- the falling water, 9.3 m ----------
  function falls(g, v) {
    const p = (x, y) => v.P(x, y, ZR), s = m => v.S(m, ZR), A = 1.4;   // A: opacity of the sheets
    // One streak of water: a lens shape, pointed at both ends (width w metres at the middle).
    const streak = (xa, ya, xb, yb, w, col) => {
      const [ax, ay] = p(xa, ya), [bx, by] = p(xb, yb), mx = (ax + bx) / 2, my = (ay + by) / 2, ww = Math.max(1.4, s(w));
      g.fillStyle = col; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(mx - ww, my, bx, by); g.quadraticCurveTo(mx + ww, my, ax, ay); g.fill();
    };
    // A sheet: a feathered underlay, then many overlapping semi-transparent streaks of varied width,
    // each broken into pieces that taper to points. Mostly white, with pale-aqua and teal shadow streaks.
    const sheet = (xa, xb, yt, yb, n, seed, spread, a) => {
      const [lx] = p(xa - spread, yt), [rx] = p(xb + spread, yb);
      for (let k = 0; k < 4; k++) {   // feathered underlay: four widening, faint steps
        const e = (3 - k) * 0.07 * (xb - xa) / 0.6;
        const ug = g.createLinearGradient(...p(xa - e, 0), ...p(xb + e, 0));
        ug.addColorStop(0, 'rgba(215,240,250,0)'); ug.addColorStop(0.3, `rgba(215,240,250,${0.1 * a})`); ug.addColorStop(0.7, `rgba(200,232,246,${0.1 * a})`); ug.addColorStop(1, 'rgba(200,232,246,0)');
        g.fillStyle = ug; g.beginPath(); g.moveTo(...p(xa - e, yt)); g.lineTo(...p(xb + e, yt)); g.lineTo(...p(xb + e + spread, yb)); g.lineTo(...p(xa - e - spread, yb)); g.closePath(); g.fill();
      }
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5 + (hash(seed + i) - 0.5) * 0.8) / n, r = hash(seed + i * 5);
        const col = r > 0.34 ? `rgba(255,255,255,${(0.28 + hash(seed + i * 2) * 0.4) * a})` : r > 0.12 ? `rgba(190,232,246,${0.4 * a})` : `rgba(60,125,165,${0.3 * a})`;
        const w = 0.02 + Math.pow(hash(seed + i * 3), 2) * 0.1, x0 = xa + (xb - xa) * u, x1 = x0 + (u - 0.5) * 2 * spread;
        let y = yt + 0.1 - hash(seed + i * 7) * 0.7;
        for (let k = 0; k < 5 && y > yb; k++) {
          const len = 0.45 + hash(seed + i * 11 + k) * 1.1, y2 = Math.max(yb, y - len), f0 = Math.max(0, (yt - y) / (yt - yb)), f1 = (yt - y2) / (yt - yb);
          streak(x0 + (x1 - x0) * f0, Math.min(y, yt + 0.05), x0 + (x1 - x0) * f1, y2, w * (0.7 + hash(seed + i * 17 + k) * 0.6), col);
          y = y2 - 0.02 - hash(seed + i * 13 + k) * 0.2;
        }
      }
    };
    // Soft white lip where the water leaves the notch.
    sheet(0.8, 1.44, 3.05, 1.66, 22, 100, 0.07, A);
    glow(g, p, s, 1.12, 3.02, 0.5, 0.35, 0.55);
    glow(g, p, s, 1.1, 1.62, 0.8, 0.3, 0.5);
    sheet(0.5, 1.7, 1.64, 0.3, 36, 200, 0.14, A);
  }

  // Soft white glow (a radial gradient, squashed vertically by rv).
  function glow(g, p, s, x, y, r, rv, al) {
    const [cx, cy] = p(x, y), rr = s(r), q = g.createRadialGradient(0, 0, 0, 0, 0, rr);
    q.addColorStop(0, `rgba(255,255,255,${al})`); q.addColorStop(1, 'rgba(255,255,255,0)');
    g.save(); g.translate(cx, cy); g.scale(1, rv); g.fillStyle = q; g.beginPath(); g.arc(0, 0, rr, 0, 7); g.fill(); g.restore();
  }

  // ---------- foam and spray at the ledge and the plunge pool, 9.3 m, still ----------
  // A separate layer at the falls' distance with no motion: the falling sheet smears on a long exposure,
  // but the churned foam stays put, so a 30 s shot still shows white water landing in a pool.
  function foam(g, v) {
    const p = (x, y) => v.P(x, y, ZR), s = m => v.S(m, ZR);
    // Foam where the water crosses the ledge.
    for (let i = 0; i < 16; i++) { const [fx, fy] = p(0.6 + hash(i + 400) * 1.1, 1.66 + hash(i + 430) * 0.1); g.fillStyle = `rgba(255,255,255,${0.35 + hash(i + 460) * 0.4})`; g.beginPath(); g.ellipse(fx, fy, s(0.05 + hash(i + 490) * 0.1), s(0.025 + hash(i + 520) * 0.03), 0, 0, 7); g.fill(); }
    // Foam bed and spray where it lands: a dark pool, many overlapping foam blobs, soft mist and droplets.
    { const [cx, cy] = p(1.1, 0.12), rr = s(1.4), q = g.createRadialGradient(0, 0, 0, 0, 0, rr); q.addColorStop(0, 'rgba(20,80,105,0.5)'); q.addColorStop(1, 'rgba(20,80,105,0)'); g.save(); g.translate(cx, cy); g.scale(1, 0.14); g.fillStyle = q; g.beginPath(); g.arc(0, 0, rr, 0, 7); g.fill(); g.restore(); }
    for (let i = 0; i < 34; i++) {
      const x = 0.2 + hash(i) * 1.8, [fx, fy] = p(x, 0.06 + hash(i + 30) * 0.26 * (1 - Math.abs(x - 1.1) / 1.3));
      g.fillStyle = `rgba(255,255,255,${0.45 + hash(i + 60) * 0.4})`; g.beginPath(); g.ellipse(fx, fy, s(0.07 + hash(i + 90) * 0.17), s(0.035 + hash(i + 120) * 0.05), 0, 0, 7); g.fill();
    }
    [[0.7, 0.55, 0.6], [1.5, 0.5, 0.55], [1.1, 0.75, 0.75]].forEach(([x, y, r]) => glow(g, p, s, x, y, r, 1, 0.38));
    g.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 16; i++) { const [dx, dy] = p(0.1 + hash(i + 200) * 2.0, 0.25 + hash(i + 230) * 0.45); g.beginPath(); g.arc(dx, dy, Math.max(0.8, s(0.015 + hash(i + 260) * 0.03)), 0, 7); g.fill(); }
  }

  // ---------- foreground, 2 m: shingle bank, rocks, lupins and daisies ----------
  function flowers(g, v) {
    const Z = 2, p = (x, y) => v.P(x, y, Z), s = m => v.S(m, Z), W = v.W, H = v.H;
    const top = jag([[-3, 0.78], [-1.6, 0.68], [-0.6, 0.64], [0.4, 0.68], [1.2, 0.62], [2.2, 0.68], [3.5, 0.78]], 4, 0.05, 70);
    g.beginPath(); g.moveTo(...p(-3, -0.2)); top.forEach(([x, y]) => g.lineTo(...p(x, y))); g.lineTo(...p(3.5, -0.2)); g.closePath();
    const by = p(0, 0.68)[1], bg = g.createLinearGradient(0, by, 0, H); bg.addColorStop(0, '#8a8171'); bg.addColorStop(1, '#4f4a40');
    g.fillStyle = bg; g.fill();
    // Pebbles.
    for (let i = 0; i < 50; i++) {
      const [x, y] = p(-2.2 + hash(i) * 3.8, 0.66 - hash(i + 70) * 0.25), r = s(0.02 + hash(i + 140) * 0.04);
      g.fillStyle = hash(i + 210) > 0.5 ? '#b8afa0' : '#6d675c'; g.beginPath(); g.ellipse(x, y, r * 1.4, r, 0, 0, 7); g.fill();
    }
    // Grass blades behind and between the flowers.
    [['#3d8a2c', 60], ['#5eb23a', 52], ['#2f6e26', 40]].forEach(([col, n], c) => {
      g.strokeStyle = col; g.lineWidth = Math.max(1, s(0.008)); g.lineCap = 'round'; g.beginPath();
      for (let i = 0; i < n; i++) {
        const x = -2.1 + hash(i * 3 + c * 100) * 3.6, h = 0.15 + hash(i + c * 50) * 0.22, lean = (hash(i + 400 + c) - 0.5) * 0.22;
        g.moveTo(...p(x, 0.62)); g.quadraticCurveTo(...p(x + lean * 0.3, 0.62 + h * 0.6), ...p(x + lean, 0.62 + h));
      }
      g.stroke();
    });
    // Rocks, lit from the upper left, with moss.
    [[-0.58, 0.56, 0.85, 0.4], [0.9, 0.58, 0.7, 0.34], [-1.15, 0.6, 0.4, 0.22], [1.5, 0.6, 0.42, 0.26]].forEach(([x, y, w, h], i) => {
      const body = () => { g.beginPath(); g.moveTo(...p(x - w / 2, y)); g.lineTo(...p(x - w * 0.46, y + h * 0.6)); g.lineTo(...p(x - w * 0.2, y + h)); g.lineTo(...p(x + w * 0.22, y + h * 0.95)); g.lineTo(...p(x + w * 0.46, y + h * 0.5)); g.lineTo(...p(x + w / 2, y)); g.closePath(); };
      body(); g.fillStyle = '#9a948a'; g.fill();
      g.save(); body(); g.clip();
      g.fillStyle = '#c2bbac'; g.beginPath(); g.moveTo(...p(x - w / 2, y)); g.lineTo(...p(x - w * 0.46, y + h * 0.6)); g.lineTo(...p(x - w * 0.2, y + h)); g.lineTo(...p(x + w * 0.05, y + h)); g.lineTo(...p(x - w * 0.1, y + h * 0.4)); g.lineTo(...p(x - w * 0.15, y)); g.closePath(); g.fill();
      g.fillStyle = 'rgba(40,35,30,0.38)'; g.fillRect(...p(x + w * 0.18, y + h), s(w), s(h));
      g.fillStyle = '#4f9a2e'; g.beginPath(); g.ellipse(...p(x - w * 0.1, y + h * 0.92), s(w * 0.3), s(0.05), 0, 0, 7); g.fill();
      g.fillStyle = '#6fb53c'; g.beginPath(); g.ellipse(...p(x - w * 0.18, y + h * 0.95), s(w * 0.16), s(0.03), 0, 0, 7); g.fill();
      g.restore();
      g.strokeStyle = 'rgba(30,26,22,0.4)'; g.lineWidth = Math.max(1, s(0.012)); g.beginPath(); g.moveTo(...p(x - w * 0.1, y + h * 0.4)); g.lineTo(...p(x + w * 0.05, y + h * 0.7)); g.stroke();
    });
    // Lupins: a stem, a leafy base and a spike of florets, fuller at the bottom.
    const lup = [['#5b3fd0', '#8d6bf0'], ['#a84fc8', '#d37ae6'], ['#3f6be0', '#6f98f5'], ['#5b3fd0', '#8d6bf0']];
    for (let i = 0; i < 15; i++) {
      // Spike 7 is the tallest, at x = -0.1 (just right of the boathouse in the 18 mm view): the focus
      // target sits on its top, so it stays in frame as far as 135 mm.
      const x = i === 7 ? -0.1 : -2.0 + i * 0.25 + (hash(i) - 0.5) * 0.12, fh = i === 7 ? 1.28 : i % 3 === 0 ? 1.0 + hash(i + 20) * 0.18 : 0.68 + hash(i + 20) * 0.22, c = lup[i % lup.length];
      g.strokeStyle = '#3c8a2a'; g.lineWidth = Math.max(1, s(0.014)); g.beginPath(); g.moveTo(...p(x, 0.62)); g.lineTo(...p(x + 0.01, fh)); g.stroke();
      g.fillStyle = '#4b9a30';
      for (let k = 0; k < 4; k++) { const a = -0.9 + k * 0.6; g.beginPath(); g.ellipse(...p(x + Math.sin(a) * 0.09, 0.66 + Math.abs(Math.cos(a)) * 0.04), s(0.075), s(0.014), a * 0.8, 0, 7); g.fill(); }
      for (let k = 0; k < 11; k++) {
        const t = k / 10, y = fh - t * 0.22, r = 0.009 + 0.011 * t, sd = k % 2 ? 1 : -1;
        const [fx, fy] = p(x + sd * r * 0.7, y);
        g.fillStyle = sd < 0 ? c[1] : c[0]; g.beginPath(); g.ellipse(fx, fy, s(r * 1.3), s(r), 0, 0, 7); g.fill();
      }
    }
    // Daisies and buttercups in the gaps.
    for (let i = 0; i < 32; i++) {
      const x = -2.1 + hash(i + 300) * 3.6, fh = 0.66 + hash(i + 330) * 0.14, [cx, cy] = p(x, fh), r = s(0.026 + hash(i + 360) * 0.01);
      g.strokeStyle = '#3c8a2a'; g.lineWidth = Math.max(1, s(0.008)); g.beginPath(); g.moveTo(...p(x, 0.62)); g.lineTo(cx, cy); g.stroke();
      if (i % 3) {
        g.fillStyle = '#fbfaf2'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.7, r * 0.3, a, 0, 7); g.fill(); }
        g.fillStyle = '#f4b81a'; g.beginPath(); g.arc(cx, cy, r * 0.5, 0, 7); g.fill();
      } else { g.fillStyle = '#f8d21c'; g.beginPath(); g.arc(cx, cy, r * 1.1, 0, 7); g.fill(); g.fillStyle = '#fff3a0'; g.beginPath(); g.arc(cx - r * 0.3, cy - r * 0.3, r * 0.4, 0, 7); g.fill(); }
    }
  }

  Lab.addScene({
    id: 'landscape', name: 'Mountain lake', preset: 'landscape', light: 'Bright sun', ev: 15,
    blurb: 'Near and far both sharp at f/8 to f/16; open the aperture and they are not. A slow shutter on a tripod silks the waterfall.',
    camH: 1.1, aim: { x: -0.095, y: 0.033 }, sky: ['#1459c4', '#86bdee'], ground: '#1d6597',
    layers: [
      { id: 'mountains', Z: 5000, draw: mountains },
      { id: 'boathouse', Z: 150, draw: farSide },
      { id: 'pine', Z: 12, draw: pine },
      { id: 'rocks', Z: 9.4, draw: rocks, target: 'falls' },
      // Water drops about 3 m, so it moves at 4 to 7 m/s. The smear stops at 1 m however long the shutter
      // stays open: water keeps pouring through the same place, so a long exposure gives silk, not a vanishing fall.
      { id: 'falls', Z: 9.3, draw: falls, motion: { v: 4.5, angle: Math.PI / 2, max: 1 } },
      { id: 'foam', Z: 9.3, draw: foam, target: 'falls' },
      { id: 'flowers', Z: 2, draw: flowers }
    ],
    targets: {
      flowers: { label: 'Wildflowers (2 m)', at: [-0.1, 1.2, 2] },
      falls: { label: 'Waterfall (9 m)', at: [1.1, 1.6, 9.3] },
      pine: { label: 'Pine tree (12 m)', at: [-4.5, 3.5, 12] },
      boathouse: { label: 'Boathouse (150 m)', at: [-17, 3, 150] },
      mountains: { label: 'Mountains (5 km)', at: [-650, 520, 5000] }
    },
    focus: 'falls',
    moving: { layer: 'falls', label: 'Waterfall', speed: 'water falling about 3 m, at 4 to 7 m/s' },
    // The waterfall leaves the picture past about 50 mm, so the water shots stay at 35 mm.
    shots: [
      { id: 'deep', name: 'Sharp front to back', set: { shutter: 'A', aperture: 8, iso: 250, focal: 18, focus: 'falls' },
        why: 'The C3 preset: f/8 at 18 mm, focused on the waterfall, keeps both the flowers at your feet and the mountains sharp. ISO 250 keeps the detail clean.' },
      { id: 'splash', name: 'Freeze the splash', set: { shutter: '2000', aperture: 'A', iso: 'A', autoIso: 'AUTO1', focal: 35, focus: 'falls' },
        why: '1/2000 s freezes the falling water into drops and sheets. Bright sun leaves plenty of light for it, at ISO 125.' },
      { id: 'silky', name: 'Softer water', set: { shutter: '60', aperture: 22, iso: 125, focal: 35, focus: 'falls', support: 'tripod' },
        why: 'On a tripod, a slow shutter turns falling water into soft streaks. In bright sun, f/22 and ISO 125 only get you down to about 1/60 s, and even that comes out half a stop bright. f/22 also softens fine detail a little, which the lab doesn\'t show. ISO 64 (ISO dial on C) gets you to 1/30 s, but the extended ISOs lose some detail in the brightest and darkest parts. Silkier water than that needs dimmer light or an ND filter, which isn\'t in your kit.' }
    ]
  });
})();
