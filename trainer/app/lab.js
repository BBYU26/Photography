// Effects lab: draws a stylised scene the way the X-T5 would record it with the given settings.
// Optics use real numbers for this sensor and lens (APS-C 23.5 mm wide); the scene is drawn.
(function () {
  'use strict';
  const E = window.Exposure;
  const W = 900, H = 600;
  const CAM_H = 1.2;                 // camera height above the ground, metres
  const AIM = { x: 0, y: 0.09 };     // where the lens points (the subject's face), in tan units

  const SCENES = [
    { id: 'sun', name: 'Bright sun', ev: 15, sky: ['#3d86d6', '#a8d3f7'], far: '#9db8c9', ground: '#86a35a', paving: '#c9b79a', tree: ['#3f6b2a', '#5f8f3a'], lights: false, windows: false, skin: ['#f0c4a0', '#c98e68'], jacket: ['#2f7f86', '#1c5257'], key: 1 },
    { id: 'cloud', name: 'Overcast', ev: 12, sky: ['#8e99a3', '#c9d0d6'], far: '#a7b0b6', ground: '#7a8f5c', paving: '#b3a896', tree: ['#3c5a2e', '#4f6f3a'], lights: false, windows: false, skin: ['#e5bc9d', '#c7987a'], jacket: ['#2d6f75', '#22585d'], key: 0.6 },
    { id: 'golden', name: 'Golden hour', ev: 10, sky: ['#e8794a', '#ffd79c'], far: '#d9a27e', ground: '#8f8a45', paving: '#d6a878', tree: ['#4f5a26', '#7c7a32'], lights: true, windows: false, skin: ['#ffc48f', '#b9714b'], jacket: ['#2f7477', '#163f42'], key: 1 },
    { id: 'dusk', name: 'Dusk, lights on', ev: 7, sky: ['#1e2c5c', '#7a6a9c'], far: '#4b4f78', ground: '#3d4a3a', paving: '#6f6470', tree: ['#1f2d26', '#2c3d30'], lights: true, windows: true, skin: ['#e8b090', '#8f6a6a'], jacket: ['#2a5f68', '#18363d'], key: 0.5 },
    { id: 'night', name: 'Night street', ev: 4, sky: ['#04060d', '#151b30'], far: '#1f2236', ground: '#1d2220', paving: '#3a3330', tree: ['#0f1512', '#18211b'], lights: true, windows: true, skin: ['#e8a476', '#7a5248'], jacket: ['#24525a', '#122a30'], key: 0.45 }
  ];
  const TARGETS = { flowers: 1.5, subject: 4, cyclist: 12, lights: 10, trees: 30, city: 300 };

  // sRGB <-> linear lookup tables for the exposure and noise pass.
  const toLin = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const c = i / 255; toLin[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  const toSrgb = new Uint8ClampedArray(4097);
  for (let i = 0; i <= 4096; i++) { const l = i / 4096; toSrgb[i] = 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055); }

  function Lab(canvas) {
    this.c = canvas; canvas.width = W; canvas.height = H;
    this.x = canvas.getContext('2d', { willReadFrequently: true });
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    this.layers = {}; ['city', 'lights', 'trees', 'cyclist', 'subject', 'flowers'].forEach(k => { this.layers[k] = mk(); });
    this.tmp = mk(); this.tmp2 = mk();
    // Fixed noise pattern, so changing a setting doesn't make the grain flicker.
    const n = W * H; this.nL = new Float32Array(n); this.nR = new Float32Array(n); this.nB = new Float32Array(n);
    let s = 12345; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    const g = () => { let u = 0; for (let i = 0; i < 4; i++) u += rnd(); return (u - 2) * 1.73; };
    for (let i = 0; i < n; i++) { this.nL[i] = g(); this.nR[i] = g(); this.nB[i] = g(); }
    this.filterOk = 'filter' in this.x;
  }
  Lab.SCENES = SCENES;
  Lab.TARGETS = TARGETS;

  // settings: { focal, n, t, iso, error, focus (key of TARGETS), scene (id), support: 'hand'|'stab'|'tripod' }
  Lab.prototype.render = function (st) {
    const sc = SCENES.find(s => s.id === st.scene) || SCENES[0];
    const scale = W * st.focal / E.SENSOR_W;                // px per tan unit
    const P = (X, Y, Z) => [W / 2 + (X / Z - AIM.x) * scale, H / 2 - ((Y - CAM_H) / Z - AIM.y) * scale];
    const S = (m, Z) => m / Z * scale;
    const focusM = TARGETS[st.focus] || 4;
    const blurPx = Z => E.blurDiscMm(st.focal, st.n, focusM, Z) / E.SENSOR_W * W;
    const out = { blur: {} };

    // Sky and distant ground go straight on the main canvas.
    const x = this.x; x.setTransform(1, 0, 0, 1, 0, 0); x.filter = 'none'; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    const horizon = P(0, CAM_H, 1e6)[1];
    const sky = x.createLinearGradient(0, horizon - scale * 0.5, 0, horizon);
    sky.addColorStop(0, sc.sky[0]); sky.addColorStop(1, sc.sky[1]);
    x.fillStyle = sky; x.fillRect(0, 0, W, H);

    const L = this.layers;
    const draw = (name, fn) => { const c = L[name], g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); fn(g); };

    draw('city', g => this._city(g, P, S, sc, horizon));
    draw('trees', g => this._trees(g, P, S, sc));
    draw('lights', g => this._lights(g, P, S, sc, blurPx(10), st));
    draw('cyclist', g => this._cyclist(g, P, S, sc));
    draw('subject', g => this._subject(g, P, S, sc));
    draw('flowers', g => this._flowers(g, P, S, sc));

    // Composite far to near, each blurred by its own defocus.
    const put = (name, Z, motionPx) => {
      const b = blurPx(Z); out.blur[name] = b;
      const sigma = b / 2.4;
      let src = L[name];
      if (motionPx > 0.6) src = this._smear(src, motionPx, 0);
      if (name === 'lights') { x.drawImage(src, 0, 0); return; } // already drawn as discs
      if (sigma > 0.35 && this.filterOk) { x.filter = `blur(${sigma.toFixed(2)}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; }
      else x.drawImage(src, 0, 0);
    };
    put('city', 300); put('trees', 30); put('lights', 10);
    // Cyclist rides across at about 5 m/s, 12 m away.
    const motion = (5 / 12) * st.t * scale; out.motion = motion;
    put('cyclist', 12, motion); put('subject', 4); put('flowers', 1.5);

    // A UV filter reflects bright lights back off the sensor: faint ghosts mirrored through
    // the centre of the frame. Only visible when lit bulbs are in a dark scene.
    if (st.filter && sc.lights && (sc.id === 'dusk' || sc.id === 'night') && this._bulbs) {
      x.globalCompositeOperation = 'screen';
      this._bulbs.forEach(([bx, by, d]) => {
        const gx = W - bx, gy = H - by, r = Math.max(3, d * 0.7);
        const g = x.createRadialGradient(gx, gy, 0, gx, gy, r);
        g.addColorStop(0, 'rgba(160,255,200,0.30)'); g.addColorStop(1, 'rgba(160,255,200,0)');
        x.fillStyle = g; x.beginPath(); x.arc(gx, gy, r, 0, 7); x.fill();
      });
      x.globalCompositeOperation = 'source-over';
    }

    // Camera shake: hand tremor of about 0.03 rad/s, cut 5 stops by stabilisation (the lens's rating).
    const rate = st.support === 'tripod' ? 0 : st.support === 'stab' ? 0.03 / 32 : 0.03;
    const shake = st.focal * rate * st.t / E.SENSOR_W * W; out.shake = shake;
    if (shake > 0.6) { const sm = this._smear(this.c, shake, 0.6); x.globalCompositeOperation = 'copy'; x.drawImage(sm, 0, 0); x.globalCompositeOperation = 'source-over'; }

    this._develop(st.error, st.iso);
    out.dof = E.depthOfField(st.focal, st.n, focusM);
    out.focusM = focusM;
    return out;
  };

  // Directional blur: average several shifted copies (additive, so edges stay soft).
  Lab.prototype._smear = function (src, len, angle) {
    const k = Math.min(24, Math.max(4, Math.ceil(len / 1.5)));
    const t = src === this.c ? this.tmp2 : this.tmp;
    const g = t.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 / k;
    for (let i = 0; i < k; i++) {
      const d = (i / (k - 1) - 0.5) * len;
      g.drawImage(src, d * Math.cos(angle), d * Math.sin(angle));
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    return t;
  };

  // Brightness (exposure error in stops, in linear light) and sensor noise for the ISO.
  Lab.prototype._develop = function (errorStops, iso) {
    const x = this.x, img = x.getImageData(0, 0, W, H), d = img.data;
    const k = Math.pow(2, Math.max(-8, Math.min(8, errorStops)));
    const amp = 0.0055 * Math.sqrt(iso / 125);
    const nL = this.nL, nR = this.nR, nB = this.nB;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      let r = toLin[d[i]] * k, gg = toLin[d[i + 1]] * k, b = toLin[d[i + 2]] * k;
      const lum = 0.2126 * r + 0.7152 * gg + 0.0722 * b;
      const s = amp * Math.sqrt(Math.min(lum, 1) + 0.004);
      const nl = nL[p] * s * 0.75, cr = nR[p] * s * 0.45, cb = nB[p] * s * 0.45;
      r += nl + cr; gg += nl - (cr + cb) * 0.5; b += nl + cb;
      d[i] = toSrgb[Math.max(0, Math.min(4096, (r * 4096) | 0))];
      d[i + 1] = toSrgb[Math.max(0, Math.min(4096, (gg * 4096) | 0))];
      d[i + 2] = toSrgb[Math.max(0, Math.min(4096, (b * 4096) | 0))];
    }
    x.putImageData(img, 0, 0);
  };

  // Where a focus target sits on the canvas at a focal length (for the focus frame).
  Lab.prototype.targetPoint = function (focus, focal) {
    const pts = { flowers: [-0.7, 1.0, 1.5], subject: [0, 1.62, 4], cyclist: [-3.1, 1.1, 12], lights: [0, 2.7, 10], trees: [-2.5, 6, 30], city: [-60, 30, 300] };
    const [X, Y, Z] = pts[focus] || pts.subject, scale = W * focal / E.SENSOR_W;
    const px = W / 2 + (X / Z - AIM.x) * scale, py = H / 2 - ((Y - CAM_H) / Z - AIM.y) * scale;
    return { x: Math.max(30, Math.min(W - 30, px)), y: Math.max(30, Math.min(H - 60, py)) };
  };

  // Which part of the scene is at a canvas point (for tap-to-focus).
  Lab.prototype.hit = function (px, py) {
    for (const k of ['flowers', 'subject', 'cyclist', 'lights', 'trees', 'city']) {
      const a = this.layers[k].getContext('2d').getImageData(px | 0, py | 0, 1, 1).data[3];
      if (a > 40) return k;
    }
    return 'city';
  };

  // ---------- scene drawing (metres at depth Z, light from the left) ----------
  Lab.prototype._city = function (g, P, S, sc, horizon) {
    const Z = 300;
    g.fillStyle = sc.ground; g.fillRect(0, horizon, W, H - horizon);
    const heights = [22, 38, 30, 55, 26, 44, 62, 34, 28, 48, 36, 24, 52, 30, 40];
    heights.forEach((h, i) => {
      const xm = -210 + i * 30, w = 24 + (i % 3) * 4;
      const [x0, y0] = P(xm, h, Z), [x1, y1] = P(xm + w, 0, Z);
      g.fillStyle = sc.far; g.fillRect(x0, y0, x1 - x0, y1 - y0);
      g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x0 + (x1 - x0) * 0.7, y0, (x1 - x0) * 0.3, y1 - y0);
      if (sc.windows) {
        g.fillStyle = '#ffd98a';
        for (let fy = 4; fy < h - 3; fy += 4) for (let fx = 3; fx < w - 2; fx += 5) {
          if ((i * 7 + fy * 3 + fx) % 5 > 1) continue;
          const [wx, wy] = P(xm + fx, fy + 1.6, Z); g.fillRect(wx, wy, Math.max(1, S(1.6, Z)), Math.max(1, S(1.2, Z)));
        }
      }
    });
  };

  Lab.prototype._trees = function (g, P, S, sc) {
    const Z = 30;
    // Lawn and terrace edge between the trees and the subject.
    const [, gy] = P(0, 0, Z);
    g.fillStyle = sc.ground; g.fillRect(0, gy, W, H - gy);
    const trees = [[-16, 7, 4.2], [-9, 9, 5], [-2.5, 8, 4.4], [5, 10, 5.4], [12, 7.5, 4.6], [19, 9, 5], [-23, 8.5, 4.8]];
    trees.forEach(([xm, h, r]) => {
      const [tx, ty] = P(xm, 0, Z), [, top] = P(xm, h - r, Z);
      g.fillStyle = '#3a2a1e'; g.fillRect(tx - S(0.25, Z), top, S(0.5, Z), ty - top);
      const [cx, cy] = P(xm, h - r * 0.6, Z), rr = S(r, Z);
      g.fillStyle = sc.tree[0]; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill();
      g.fillStyle = sc.tree[1]; g.beginPath(); g.arc(cx - rr * 0.3, cy - rr * 0.25, rr * 0.62, 0, 7); g.fill();
    });
    // Terrace paving from 30 m in to the bottom of the frame.
    const [, py] = P(0, 0, 14);
    const grd = g.createLinearGradient(0, py, 0, H); grd.addColorStop(0, sc.paving); grd.addColorStop(1, shade(sc.paving, -0.25));
    g.fillStyle = grd; g.fillRect(0, py, W, H - py);
  };

  // String lights over the terrace: small bulbs that turn into discs (bokeh) when out of focus.
  Lab.prototype._lights = function (g, P, S, sc, discPx, st) {
    const Z = 10;
    const wire = (i) => { const u = i / 30; const xm = -7 + u * 14; const sag = 0.55 * (1 - (2 * u - 1) ** 2); return [xm, 3.1 - sag]; };
    g.strokeStyle = 'rgba(20,20,20,0.8)'; g.lineWidth = Math.max(1, S(0.012, Z));
    g.beginPath(); for (let i = 0; i <= 30; i++) { const [xm, ym] = wire(i); const [px, py] = P(xm, ym, Z); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
    const bulb = Math.max(2, S(0.05, Z));
    const d = Math.max(bulb, discPx);
    this._bulbs = [];
    for (let i = 1; i < 30; i += 2) {
      const [xm, ym] = wire(i); const [px, py] = P(xm, ym - 0.08, Z);
      this._bulbs.push([px, py, d]);
      if (!sc.lights) { g.fillStyle = '#d8d2c2'; g.beginPath(); g.arc(px, py, bulb / 2, 0, 7); g.fill(); continue; }
      const a = Math.min(1, Math.max(0.28, (bulb / d) ** 2 * 3));
      g.fillStyle = `rgba(255,214,140,${a})`; g.beginPath(); g.arc(px, py, d / 2, 0, 7); g.fill();
      if (d > 6) { g.strokeStyle = `rgba(255,236,190,${a * 0.8})`; g.lineWidth = Math.max(1, d * 0.06); g.stroke(); }
    }
    void st;
  };

  Lab.prototype._cyclist = function (g, P, S, sc) {
    const Z = 12, xm = -3.2;
    const wheel = (wx) => { const [cx, cy] = P(wx, 0.34, Z); g.lineWidth = Math.max(1.2, S(0.04, Z)); g.strokeStyle = '#151515'; g.beginPath(); g.arc(cx, cy, S(0.34, Z), 0, 7); g.stroke(); };
    wheel(xm - 0.52); wheel(xm + 0.52);
    const pt = (a, b) => P(xm + a, b, Z);
    g.strokeStyle = '#b8b8b8'; g.lineWidth = Math.max(1.2, S(0.035, Z)); g.beginPath();
    [[-0.52, 0.34], [-0.05, 0.36], [0.3, 0.86], [-0.2, 0.86], [-0.05, 0.36]].forEach(([a, b], i) => { const [px, py] = pt(a, b); i ? g.lineTo(px, py) : g.moveTo(px, py); });
    const [hx, hy] = pt(0.52, 0.34), [sx, sy] = pt(0.38, 0.95); g.moveTo(hx, hy); g.lineTo(sx, sy); g.stroke();
    // Rider in a red jacket.
    g.fillStyle = '#c63a2b';
    g.beginPath(); const a1 = pt(-0.25, 0.95), a2 = pt(0.25, 1.55), a3 = pt(0.42, 1.45), a4 = pt(-0.05, 0.9);
    g.moveTo(...a1); g.lineTo(...a2); g.lineTo(...a3); g.lineTo(...a4); g.closePath(); g.fill();
    g.strokeStyle = '#c63a2b'; g.lineWidth = Math.max(1.5, S(0.09, Z)); g.beginPath(); g.moveTo(...pt(0.2, 1.45)); g.lineTo(...pt(0.38, 0.97)); g.stroke();
    g.strokeStyle = '#222'; g.beginPath(); g.moveTo(...pt(-0.15, 0.92)); g.lineTo(...pt(0.0, 0.55)); g.lineTo(...pt(-0.05, 0.36)); g.stroke();
    const [hdx, hdy] = pt(0.33, 1.68); g.fillStyle = sc.skin[1]; g.beginPath(); g.arc(hdx, hdy, S(0.12, Z), 0, 7); g.fill();
    g.fillStyle = '#e8e8e8'; g.beginPath(); g.arc(hdx, hdy - S(0.04, Z), S(0.13, Z), Math.PI, 0); g.fill();
  };

  Lab.prototype._subject = function (g, P, S, sc) {
    const Z = 4;
    const p = (a, b) => P(a, b, Z), s = m => S(m, Z);
    // Shadow on the ground.
    const [fx, fy] = p(0.25, 0); g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(fx, fy, s(0.5), s(0.08), 0, 0, 7); g.fill();
    // Legs.
    g.fillStyle = '#2b2f3a';
    const leg = (x0) => { g.beginPath(); g.moveTo(...p(x0 - 0.09, 0.95)); g.lineTo(...p(x0 + 0.09, 0.95)); g.lineTo(...p(x0 + 0.07, 0.02)); g.lineTo(...p(x0 - 0.07, 0.02)); g.fill(); };
    leg(-0.1); leg(0.1);
    // Jacket: lit left side, shaded right.
    const torso = () => { g.beginPath(); g.moveTo(...p(-0.23, 1.45)); g.quadraticCurveTo(...p(0, 1.5), ...p(0.23, 1.45)); g.lineTo(...p(0.2, 0.88)); g.lineTo(...p(-0.2, 0.88)); g.closePath(); };
    g.fillStyle = sc.jacket[0]; torso(); g.fill();
    g.save(); torso(); g.clip(); g.fillStyle = sc.jacket[1]; g.fillRect(p(0.04, 0)[0], p(0, 1.6)[1], s(0.5), s(1)); g.restore();
    // Arms.
    g.strokeStyle = sc.jacket[1]; g.lineCap = 'round'; g.lineWidth = s(0.1);
    g.beginPath(); g.moveTo(...p(0.2, 1.4)); g.lineTo(...p(0.27, 0.95)); g.stroke();
    g.strokeStyle = sc.jacket[0]; g.beginPath(); g.moveTo(...p(-0.2, 1.4)); g.lineTo(...p(-0.27, 0.95)); g.stroke();
    // Scarf.
    g.fillStyle = '#e0b43c'; g.beginPath(); g.ellipse(...p(0, 1.47), s(0.12), s(0.045), 0, 0, 7); g.fill();
    // Neck and head.
    g.fillStyle = sc.skin[1]; g.fillRect(p(-0.045, 0)[0], p(0, 1.56)[1], s(0.09), s(0.1));
    const [hx, hy] = p(0, 1.64);
    g.fillStyle = sc.skin[0]; g.beginPath(); g.ellipse(hx, hy, s(0.085), s(0.11), 0, 0, 7); g.fill();
    g.save(); g.beginPath(); g.ellipse(hx, hy, s(0.085), s(0.11), 0, 0, 7); g.clip();
    g.fillStyle = sc.skin[1]; g.fillRect(hx + s(0.02), hy - s(0.12), s(0.1), s(0.24)); g.restore();
    // Hair, eyes, mouth.
    g.fillStyle = '#2a1d16'; g.beginPath(); g.ellipse(hx, hy - s(0.05), s(0.095), s(0.075), 0, Math.PI, 0); g.fill();
    g.beginPath(); g.ellipse(hx + s(0.07), hy, s(0.03), s(0.09), 0, 0, 7); g.fill();
    g.fillStyle = '#1b1411';
    [-0.032, 0.03].forEach(e => { g.beginPath(); g.arc(hx + s(e), hy - s(0.005), Math.max(0.8, s(0.011)), 0, 7); g.fill(); });
    g.strokeStyle = '#8a4a3c'; g.lineWidth = Math.max(0.8, s(0.008)); g.beginPath(); g.arc(hx, hy + s(0.035), s(0.025), 0.2, Math.PI - 0.2); g.stroke();
  };

  Lab.prototype._flowers = function (g, P, S, sc) {
    const Z = 1.5;
    const p = (a, b) => P(a, b, Z), s = m => S(m, Z);
    const [x0, y0] = p(-1.25, 0.82), [x1, y1] = p(-0.25, 0);
    g.fillStyle = '#8a5a3a'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x0 + (x1 - x0) * 0.75, y0, (x1 - x0) * 0.25, y1 - y0);
    g.fillStyle = '#6e4630'; g.fillRect(x0, y0, x1 - x0, s(0.04));
    const cols = ['#f2c230', '#e8608a', '#f6efe4', '#f2c230', '#e85a4f'];
    for (let i = 0; i < 9; i++) {
      const fx = -1.18 + i * 0.11, fh = 0.95 + ((i * 37) % 10) / 60;
      g.strokeStyle = '#4c7a2e'; g.lineWidth = Math.max(1, s(0.008)); g.beginPath(); g.moveTo(...p(fx, 0.82)); g.lineTo(...p(fx + 0.01, fh)); g.stroke();
      g.fillStyle = '#5c8f34'; g.beginPath(); g.ellipse(...p(fx + 0.03, 0.88), s(0.035), s(0.012), -0.5, 0, 7); g.fill();
      const [cx, cy] = p(fx + 0.01, fh);
      g.fillStyle = cols[i % cols.length];
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.ellipse(cx + Math.cos(a) * s(0.018), cy + Math.sin(a) * s(0.018), s(0.016), s(0.009), a, 0, 7); g.fill(); }
      g.fillStyle = '#7a4a12'; g.beginPath(); g.arc(cx, cy, s(0.011), 0, 7); g.fill();
    }
  };

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * (1 + amt))));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  }

  window.Lab = Lab;
})();
