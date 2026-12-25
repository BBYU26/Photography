// Effects lab: draws a stylised scene the way the X-T5 would record it with the given settings.
// Optics use real numbers for this sensor and lens (APS-C 23.5 mm wide); the scenes are drawn.
//
// Scenes register themselves with Lab.addScene (see app/scenes/README.md). Each scene is a stack of
// layers at known distances; the engine draws each layer on its own canvas, blurs it by its own
// defocus, smears it by its own motion, then adds camera shake, exposure and sensor noise.
(function () {
  'use strict';
  const E = window.Exposure;
  const W = 900, H = 600;
  const REG = [];

  // sRGB <-> linear lookup tables for the exposure and noise pass.
  const toLin = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const c = i / 255; toLin[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  const toSrgb = new Uint8ClampedArray(4097);
  for (let i = 0; i <= 4096; i++) { const l = i / 4096; toSrgb[i] = 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055); }

  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // A rig is one set of canvases at one resolution. The full rig draws on the visible canvas; the
  // fast rig (half size) is used while a slider is being dragged, then scaled up.
  function Rig(q, main) {
    this.q = q; this.w = Math.round(W * q); this.h = Math.round(H * q);
    this.main = main || mk(this.w, this.h);
    this.x = this.main.getContext('2d', { willReadFrequently: true });
    this.layers = {}; this.keys = {};
    this.tmp = mk(this.w, this.h); this.tmp2 = mk(this.w, this.h);
    // Fixed noise pattern, so changing a setting doesn't make the grain flicker.
    const n = this.w * this.h; this.nL = new Float32Array(n); this.nR = new Float32Array(n); this.nB = new Float32Array(n);
    let s = 12345; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    const g = () => { let u = 0; for (let i = 0; i < 4; i++) u += rnd(); return (u - 2) * 1.73; };
    for (let i = 0; i < n; i++) { this.nL[i] = g(); this.nR[i] = g(); this.nB[i] = g(); }
  }
  Rig.prototype.layer = function (id) { return this.layers[id] || (this.layers[id] = mk(this.w, this.h)); };

  function Lab(canvas) {
    this.c = canvas; canvas.width = W; canvas.height = H;
    this.full = new Rig(1, canvas);
    this.fastRig = null;                       // made on first use
    this.last = this.full;
    this.filterOk = 'filter' in this.full.x;
  }

  // ---------- scene registry ----------
  Lab.addScene = function (def) {
    const sc = Object.assign({ group: 'preset', camH: 1.5, aim: { x: 0, y: 0 }, sky: ['#7fa7cf', '#cfe0ee'], ghosts: false }, def);
    sc.layers = sc.layers.slice().sort((a, b) => b.Z - a.Z);   // far to near
    if (!sc.targets[sc.focus]) sc.focus = Object.keys(sc.targets)[0];
    const i = REG.findIndex(s => s.id === sc.id);
    if (i >= 0) REG[i] = sc; else REG.push(sc);
    return sc;
  };
  Lab.SCENES = REG;
  Lab.scene = id => REG.find(s => s.id === id) || REG[0];
  Lab.W = W; Lab.H = H;

  // settings: { scene, focal, n, t, iso, error, focus (a target id of the scene), support: 'hand'|'stab'|'tripod', filter }
  // st.pan: { v, Z, aim } turns the camera to follow something crossing the frame at v m/s, Z metres away, and
  // aims it at `aim` instead of the scene's own aim (the Creative tab's panning demo).
  // opts.fast: draw at half size (while dragging a slider).
  Lab.prototype.render = function (st, opts) {
    const pan = st.pan, sc = pan ? Object.assign({}, Lab.scene(st.scene), { aim: pan.aim }) : Lab.scene(st.scene);
    let R = this.full;
    if (opts && opts.fast) R = this.fastRig || (this.fastRig = new Rig(0.5));
    const q = R.q, x = R.x;
    const scale = W * st.focal / E.SENSOR_W;                // full-size px per tan unit
    const P = (X, Y, Z) => [W / 2 + (X / Z - sc.aim.x) * scale, H / 2 - ((Y - sc.camH) / Z - sc.aim.y) * scale];
    const S = (m, Z) => m / Z * scale;
    const tgt = sc.targets[st.focus] || sc.targets[sc.focus];
    const focusM = tgt.at[2];
    const disc = Z => E.blurDiscMm(st.focal, st.n, focusM, Z) / E.SENSOR_W * W;   // blur disc, full-size px
    const horizon = P(0, sc.camH, 1e6)[1];
    const bulbs = [];
    const v = { P, S, W, H, horizon, disc, scale, focal: st.focal, t: st.t, sc, st, bulb: (bx, by, d) => bulbs.push([bx, by, d]) };
    const out = { blur: {}, motion: {}, scene: sc.id };

    // Backdrop: sky and distant ground, straight onto the main canvas.
    x.setTransform(q, 0, 0, q, 0, 0); x.filter = 'none'; x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    if (sc.backdrop) sc.backdrop(x, v);
    else {
      const sky = x.createLinearGradient(0, horizon - scale * 0.5, 0, horizon);
      sky.addColorStop(0, sc.sky[0]); sky.addColorStop(1, sc.sky[1]);
      x.fillStyle = sky; x.fillRect(0, 0, W, H);
      if (sc.ground) { x.fillStyle = sc.ground; x.fillRect(0, horizon, W, H - horizon); }
    }

    // Layers, far to near, each blurred by its own defocus. A layer is redrawn only when the scene or
    // zoom changes, unless it depends on other settings (lights: its discs grow with the blur).
    const key = `${sc.id}|${st.focal}${pan ? `|${pan.aim.x},${pan.aim.y}` : ''}`;
    // Keep canvases only for this scene's layers: visiting every scene would otherwise hold ~50 of them.
    if (R.sceneId !== sc.id) {
      Object.keys(R.layers).forEach(id => { if (!sc.layers.some(L => L.id === id)) { delete R.layers[id]; delete R.keys[id]; } });
      R.sceneId = sc.id;
    }
    sc.layers.forEach(L => {
      const c = R.layer(L.id);
      if (L.lights || L.dynamic || R.keys[L.id] !== key) {
        const g = c.getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, R.w, R.h); g.globalAlpha = 1; g.filter = 'none';
        // Chrome can keep showing a canvas's old picture when nothing is drawn after a clear (a layer
        // that is off-frame at this zoom). Touching one pixel makes the clear stick.
        g.fillStyle = 'rgba(0,0,0,0.004)'; g.fillRect(0, 0, 1, 1); g.clearRect(0, 0, 1, 1);
        g.save(); g.setTransform(q, 0, 0, q, 0, 0);
        L.draw(g, v);
        g.restore();                             // no line caps or fills carried into the next redraw
        R.keys[L.id] = (L.lights || L.dynamic) ? null : key;
      }
      const b = disc(L.Z); out.blur[L.id] = b;
      let src = c;
      // Full-size px moved while the shutter is open. Back-and-forth motion (a swaying flower, a waving
      // hand, water pouring over the same ledge) covers at most `max` metres however long it stays open.
      const own = L.motion ? Math.min(L.motion.v * st.t, L.motion.max || Infinity) / L.Z * scale : 0;
      // Turning the camera moves everything across the frame at one rate, whatever its distance: what keeps up
      // with the turn stays sharp and the rest streaks.
      const m = pan ? Math.abs(own - pan.v * st.t / pan.Z * scale) : own;
      if (L.motion) out.motion[L.id] = m;
      if (pan && m > 0.6) src = this._panned(R, src, Math.min(m, W * 0.6) * q);
      else if (m > 0.6) src = this._smear(R, src, m * q, L.motion.angle || 0);
      x.setTransform(1, 0, 0, 1, 0, 0);
      const sigma = b / 2.4 * q;
      if (!L.lights && sigma > 0.35 && this.filterOk) {
        const pad = Math.min(240, Math.ceil(sigma * 2.5)), pc = this._padded(R, src, pad);
        x.filter = `blur(${sigma.toFixed(2)}px)`; x.drawImage(pc, 0, 0, R.w + 2 * pad, R.h + 2 * pad, -pad, -pad, R.w + 2 * pad, R.h + 2 * pad); x.filter = 'none';
      } else x.drawImage(src, 0, 0);
    });

    // A UV filter reflects bright lights back off the sensor: faint ghosts mirrored through the
    // centre of the frame. Only scenes with lit bulbs in the dark show it.
    if (st.filter && sc.ghosts && bulbs.length) {
      x.setTransform(q, 0, 0, q, 0, 0); x.globalCompositeOperation = 'screen';
      bulbs.forEach(([bx, by, d]) => {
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
    x.setTransform(1, 0, 0, 1, 0, 0);
    // The frame is smeared with its edges stretched outwards (as the blur does), so the result is
    // solid to the border. Past ~40 % of the frame a shake is all mush, so the length stops there.
    if (shake > 0.6) {
      const len = Math.min(shake, W * 0.4) * q, pad = Math.ceil(len / 2) + 2;
      const sm = this._smear(R, this._padded(R, R.main, pad), len, 0.6, R.w + 2 * pad, R.h + 2 * pad);
      x.globalCompositeOperation = 'copy'; x.drawImage(sm, pad, pad, R.w, R.h, 0, 0, R.w, R.h); x.globalCompositeOperation = 'source-over';
    }

    this._develop(R, st.error, st.iso);
    if (R !== this.full) { const fx = this.full.x; fx.setTransform(1, 0, 0, 1, 0, 0); fx.globalCompositeOperation = 'copy'; fx.drawImage(R.main, 0, 0, W, H); fx.globalCompositeOperation = 'source-over'; }
    this.last = R;
    out.dof = E.depthOfField(st.focal, st.n, focusM);
    out.focusM = focusM; out.focusLabel = tgt.label;
    // Background blur, measured where the read-out says: at the farthest focus target.
    out.far = disc(Math.max(...Object.values(sc.targets).map(t => t.at[2])));
    return out;
  };

  // Directional blur of length len: average the picture with itself shifted by half the remaining
  // length, again and again (len/2, len/4, ... down to a pixel). n passes give 2^n evenly spaced
  // copies, so even a long smear is a smooth streak; averaging two at a time keeps 8-bit rounding to
  // about one level, and transparent parts average in too, so a moving thing turns see-through.
  // w × h is the part of src to smear (the frame, or a padded copy of it); only that part is read,
  // and the two work canvases grow to fit.
  Lab.prototype._smear = function (R, src, len, angle, w = R.w, h = R.h) {
    const cx = Math.cos(angle), cy = Math.sin(angle);
    const bufs = [R.tmp, R.tmp2].map((b, i) => b.width >= w && b.height >= h ? b : (R[i ? 'tmp2' : 'tmp'] = mk(Math.max(w, b.width), Math.max(h, b.height))));
    let from = src, k = 0;
    for (let s = len / 2; ; s /= 2) {
      const to = bufs[k++ % 2], g = to.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, to.width, to.height);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5;
      g.drawImage(from, 0, 0, w, h, -s / 2 * cx, -s / 2 * cy, w, h); g.drawImage(from, 0, 0, w, h, s / 2 * cx, s / 2 * cy, w, h);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      from = to;
      if (s <= 1) return from;
    }
  };

  // A layer smeared sideways by the camera turning. Its edges are stretched outwards first (as for shake), so a
  // background that fills the frame stays solid to the border.
  Lab.prototype._panned = function (R, src, len) {
    const pad = Math.ceil(len / 2) + 2, sm = this._smear(R, this._padded(R, src, pad), len, 0, R.w + 2 * pad, R.h + 2 * pad);
    const c = R.turn || (R.turn = mk(R.w, R.h)), g = c.getContext('2d');
    g.globalCompositeOperation = 'copy'; g.drawImage(sm, pad, pad, R.w, R.h, 0, 0, R.w, R.h);
    return c;
  };

  // A copy of a layer with its edge rows and columns stretched out into a margin, so blurring it
  // keeps a layer that fills the frame solid to the border instead of fading into what is behind.
  Lab.prototype._padded = function (R, src, pad) {
    const w = R.w, h = R.h, PW = w + 2 * pad, PH = h + 2 * pad;
    let c = R.pad;
    if (!c || c.width < PW || c.height < PH) c = R.pad = mk(Math.max(PW, c ? c.width : 0), Math.max(PH, c ? c.height : 0));
    const g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, PW, PH);
    g.drawImage(src, pad, pad);
    g.drawImage(src, 0, 0, 1, h, 0, pad, pad, h); g.drawImage(src, w - 1, 0, 1, h, pad + w, pad, pad, h);
    g.drawImage(src, 0, 0, w, 1, pad, 0, w, pad); g.drawImage(src, 0, h - 1, w, 1, pad, pad + h, w, pad);
    g.drawImage(src, 0, 0, 1, 1, 0, 0, pad, pad); g.drawImage(src, w - 1, 0, 1, 1, pad + w, 0, pad, pad);
    g.drawImage(src, 0, h - 1, 1, 1, 0, pad + h, pad, pad); g.drawImage(src, w - 1, h - 1, 1, 1, pad + w, pad + h, pad, pad);
    return c;
  };

  // Brightness (exposure error in stops, in linear light) and sensor noise for the ISO.
  Lab.prototype._develop = function (R, errorStops, iso) {
    const x = R.x, img = x.getImageData(0, 0, R.w, R.h), d = img.data;
    const k = Math.pow(2, Math.max(-8, Math.min(8, errorStops)));
    const amp = 0.0055 * Math.sqrt(iso / 125);
    const nL = R.nL, nR = R.nR, nB = R.nB;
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

  // Where a focus target sits on the canvas at a focal length (for the focus frame). inFrame is false
  // when zooming in has pushed it out of the picture (near things at the edges do that at 135 mm).
  Lab.prototype.targetPoint = function (focus, focal, sceneId) {
    const sc = Lab.scene(sceneId), t = sc.targets[focus] || sc.targets[sc.focus];
    const [X, Y, Z] = t.at, scale = W * focal / E.SENSOR_W;
    const px = W / 2 + (X / Z - sc.aim.x) * scale, py = H / 2 - ((Y - sc.camH) / Z - sc.aim.y) * scale;
    return { x: Math.max(30, Math.min(W - 30, px)), y: Math.max(30, Math.min(H - 60, py)), inFrame: px >= 0 && px <= W && py >= 0 && py <= H };
  };

  // Which focus target is at a canvas point (tap to focus). Layers map to targets by id, or by
  // their `target` field; the nearest drawn layer wins.
  Lab.prototype.hit = function (px, py, sceneId) {
    const sc = Lab.scene(sceneId), R = this.last;
    for (let i = sc.layers.length - 1; i >= 0; i--) {
      const L = sc.layers[i], t = L.target || (sc.targets[L.id] ? L.id : null);
      if (!t || !R.layers[L.id]) continue;
      const a = R.layers[L.id].getContext('2d').getImageData((px * R.q) | 0, (py * R.q) | 0, 1, 1).data[3];
      if (a > 40) return t;
    }
    return null;
  };

  // Helpers for scene authors.
  Lab.shade = function (hex, amt) {
    const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * (1 + amt))));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  };

  window.Lab = Lab;
})();
