// The Creative tab's demos: one picture per creative shot, with the one or two controls that matter for it.
// The text (settings, steps, tips) is in data/creative.js; main.js builds the page round the demo.
//
// Two demos (light streaks, panning) are real effects-lab renders. The others (double exposure, light painting,
// zoom burst) are drawn here on 900 × 600 canvases, and are pictures of the idea rather than exact optics.
(function () {
  'use strict';
  const Lab = window.Lab, E = window.Exposure;
  const W = 900, H = 600;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // A cleared work canvas, one per name and size, used again and again: a new one for every step of a slider
  // could use up a phone's memory. Its picture lasts only until the next call with the same name.
  const spare = {};
  function scratch(name, w, h) {
    const key = `${name}|${w}`, c = spare[key] || (spare[key] = mk(w, h)), g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h);
    return c;
  }
  const NBSP = String.fromCharCode(160);

  // Small deterministic hash (0..1), so the drawings vary without Math.random.
  const hash = n => {
    let x = Math.imul((n | 0) + 1, 0x9e3779b1) >>> 0;
    x = (x ^ (x >>> 15)) >>> 0; x = Math.imul(x, 0x85ebca6b) >>> 0; x = (x ^ (x >>> 13)) >>> 0;
    return x / 4294967296;
  };

  // One lab for both lab demos and the tiles, made the first time it is needed. Its canvas is copied out.
  let theLab = null;
  function labShot(ctx, st, fast) {
    if (!theLab) theLab = new Lab(mk(W, H));
    theLab.render(st, { fast: !!fast });
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(theLab.c, 0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  // ---------- drawings ----------
  // A lit lattice tower after Tokyo Tower: x is its centre, base the ground line, h its height in pixels.
  function tower(g, x, base, h) {
    const DECK1 = 0.45, DECK2 = 0.75;                      // the two viewing decks, as fractions of the height
    const half = u => h * (0.118 * Math.pow(Math.max(0, 1 - u / 0.8), 1.9) + 0.011);
    const y = u => base - u * h;
    const glow = g.createRadialGradient(x, y(0.36), 0, x, y(0.36), h * 0.62);
    glow.addColorStop(0, 'rgba(255,130,40,0.30)'); glow.addColorStop(0.5, 'rgba(255,110,40,0.10)'); glow.addColorStop(1, 'rgba(255,110,40,0)');
    g.fillStyle = glow; g.fillRect(x - h, y(1) - h * 0.2, h * 2, h * 1.4);
    // The body: a warm fill between the legs, brighter low down where the floodlights are.
    const levels = []; for (let u = 0, d = 0.075; u < DECK2; u += d, d *= 0.955) levels.push(u); levels.push(DECK2);
    const fill = g.createLinearGradient(0, base, 0, y(DECK2));
    fill.addColorStop(0, 'rgba(255,140,40,0.55)'); fill.addColorStop(0.6, 'rgba(240,90,30,0.42)'); fill.addColorStop(1, 'rgba(235,80,30,0.5)');
    g.fillStyle = fill; g.beginPath();
    levels.forEach((u, i) => i ? g.lineTo(x - half(u), y(u)) : g.moveTo(x - half(u), y(u)));
    levels.slice().reverse().forEach(u => g.lineTo(x + half(u), y(u))); g.closePath(); g.fill();
    // The arch between the legs lets the night through.
    g.fillStyle = 'rgba(9,10,24,0.9)'; g.beginPath(); g.moveTo(x - half(0) * 0.6, base + 1);
    g.quadraticCurveTo(x - half(0) * 0.42, y(0.125), x, y(0.128)); g.quadraticCurveTo(x + half(0) * 0.42, y(0.125), x + half(0) * 0.6, base + 1); g.closePath(); g.fill();
    // Lattice: legs, cross-bracing and rings.
    g.lineCap = 'round'; g.lineJoin = 'round';
    const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = Math.max(0.7, w); g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.stroke(); };
    for (let i = 0; i < levels.length - 1; i++) {
      const a = levels[i], b = levels[i + 1], ha = half(a), hb = half(b), low = b < 0.14;
      const col = `rgba(255,${190 - 60 * a | 0},${110 - 60 * a | 0},0.9)`;
      if (low) [-1, 1].forEach(s => {
        const ia = ha * 0.62, ib = hb * 0.55;
        line([[x + s * ha, y(a)], [x + s * ib, y(b)]], h * 0.0032, col); line([[x + s * ia, y(a)], [x + s * hb, y(b)]], h * 0.0032, col);
      });
      else { line([[x - ha, y(a)], [x + hb, y(b)]], h * 0.003, col); line([[x + ha, y(a)], [x - hb, y(b)]], h * 0.003, col); }
      line([[x - hb, y(b)], [x + hb, y(b)]], h * 0.0032, 'rgba(255,226,180,0.9)');
    }
    [-1, 1].forEach(s => {
      line(levels.map(u => [x + s * half(u), y(u)]), h * 0.0095, 'rgba(255,120,40,0.95)');
      line(levels.map(u => [x + s * half(u), y(u)]), h * 0.0036, 'rgba(255,232,190,0.95)');
    });
    // Decks: white boxes with a row of lit windows.
    const deck = (u, w, d) => {
      g.fillStyle = '#e9e4f2'; g.fillRect(x - w, y(u) - d, w * 2, d);
      g.fillStyle = '#fff6d8'; g.fillRect(x - w * 0.94, y(u) - d * 0.72, w * 1.88, d * 0.34);
      g.fillStyle = 'rgba(60,40,70,0.55)'; for (let i = 1; i < 9; i++) g.fillRect(x - w + i * w * 2 / 9, y(u) - d * 0.72, Math.max(0.6, w * 0.03), d * 0.34);
      g.fillStyle = 'rgba(120,100,140,0.6)'; g.fillRect(x - w, y(u) - d * 0.12, w * 2, d * 0.12);
    };
    deck(DECK1, half(DECK1) * 2.1, h * 0.036); deck(DECK2, half(DECK2) * 2.4, h * 0.022);
    // The mast: orange and white bands, thinner towards the tip.
    for (let i = 0; i < 6; i++) {
      const u0 = DECK2 + 0.022 + i * 0.038, u1 = u0 + 0.038;
      line([[x, y(u0)], [x, y(u1)]], h * (0.012 - i * 0.0016), i % 2 ? '#fff0dc' : '#ff7a34');
    }
    g.fillStyle = '#ff5140'; g.beginPath(); g.arc(x, y(0.999), Math.max(1.5, h * 0.005), 0, 7); g.fill();
  }

  // Low city blocks with lit windows, far wider than the frame so a moved or smaller shot still has a skyline.
  function cityline(g, base, seed) {
    for (let x = -1500, i = seed; x < 2400; i++) {
      const w = 46 + hash(i * 3) * 74, h = 40 + Math.pow(hash(i * 3 + 1), 1.6) * 150;
      g.fillStyle = ['#0b0f20', '#10152a', '#0a0c1a'][i % 3]; g.fillRect(x, base - h, w + 1, h + 900);
      for (let yy = base - h + 9; yy < base + 60; yy += 13) for (let xx = x + 7; xx < x + w - 8; xx += 12) {
        const q = hash(i * 977 + (yy | 0) * 31 + (xx | 0) * 7);
        if (q < 0.42) { g.fillStyle = q < 0.27 ? 'rgba(255,214,146,0.85)' : q < 0.36 ? 'rgba(255,243,215,0.8)' : 'rgba(180,208,255,0.75)'; g.fillRect(xx, yy, 5.5, 6.5); }
      }
      x += w + (hash(i * 3 + 2) < 0.4 ? 0 : hash(i * 3 + 2) * 14);
    }
  }
  function nightSky(g, base) {
    const s = g.createLinearGradient(0, base - 620, 0, base);
    s.addColorStop(0, '#03040b'); s.addColorStop(0.6, '#080c20'); s.addColorStop(1, '#1d1c3c');
    g.fillStyle = s; g.fillRect(-1500, -1500, 3900, 3900);
  }

  // The portrait scene's person (scenes/portrait.js), at k pixels per metre with their eyes at x, y.
  function person(g, x, y, k) {
    if (Lab.person) Lab.person(g, { P: (X, Y) => [x + X * k, y - (Y - 1.565) * k], S: m => m * k, W, H });
  }
  // The same, on its own canvas so light and shade can be painted on the figure alone. It takes the picture's
  // size and transform, so a figure that is moved or resized is drawn in place, whole and sharp.
  function litPerson(g, x, y, k, paint) {
    const c = scratch('person', g.canvas.width, g.canvas.height), q = c.getContext('2d');
    q.setTransform(g.getTransform());
    person(q, x, y, k); q.globalCompositeOperation = 'source-atop'; paint(q);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
  }

  // A head and shoulders from the side, facing right, drawn as one smooth outline.
  const PROFILE = [[92, 640], [118, 560], [186, 508], [270, 474], [306, 436], [312, 388], [286, 338], [262, 270], [270, 190], [318, 124], [394, 90], [470, 92], [530, 126], [562, 178], [570, 222], [566, 246], [584, 282], [606, 316], [594, 330], [576, 336], [588, 352], [578, 362], [586, 376], [572, 392], [576, 416], [556, 440], [512, 448], [472, 462], [458, 494], [474, 526], [560, 560], [622, 596], [648, 640]];
  function profile(g, col) {
    g.fillStyle = col; g.beginPath(); g.moveTo(...PROFILE[0]);
    for (let i = 0; i < PROFILE.length - 1; i++) {
      const p0 = PROFILE[Math.max(0, i - 1)], p1 = PROFILE[i], p2 = PROFILE[i + 1], p3 = PROFILE[Math.min(PROFILE.length - 1, i + 2)];
      g.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
    }
    g.lineTo(648, 1400); g.lineTo(92, 1400); g.closePath(); g.fill();
    g.beginPath(); g.ellipse(262, 176, 56, 50, -0.5, 0, 7); g.fill();    // a knot of hair at the back
  }

  // ---------- double exposure ----------
  // Each shot draws itself in 900 × 600 coordinates; the second one can be moved and resized before it is taken.
  const SHOTS = {
    tower(g) { nightSky(g, 560); cityline(g, 560, 11); tower(g, 285, 552, 500); },
    towerMid(g) { nightSky(g, 560); cityline(g, 560, 11); tower(g, 430, 552, 500); },
    towerOver(g) { g.save(); g.translate(W, H); g.rotate(Math.PI); nightSky(g, 560); cityline(g, 560, 47); tower(g, 330, 552, 500); g.restore(); },
    friend(g) {
      g.fillStyle = '#05060d'; g.fillRect(-1500, -1500, 3900, 3900);
      for (let i = 0; i < 20; i++) {               // a few street lights far out of focus
        const a = 0.05 + 0.1 * hash(i + 900), c = ['255,190,110', '255,120,90', '150,180,255'][i % 3];
        g.fillStyle = `rgba(${c},${a})`; g.beginPath(); g.arc(hash(i + 300) * 1100 - 100, 60 + hash(i + 500) * 420, 16 + hash(i + 700) * 22, 0, 7); g.fill();
      }
      litPerson(g, 640, 268, 880, q => {
        const s = q.createLinearGradient(520, 0, 780, 0); s.addColorStop(0, 'rgba(6,8,24,0.62)'); s.addColorStop(0.6, 'rgba(10,10,28,0.28)'); s.addColorStop(1, 'rgba(20,12,20,0.05)');
        q.fillStyle = s; q.fillRect(-1500, -1500, 3900, 3900);
      });
    },
    silhouette(g) {
      const s = g.createLinearGradient(0, 0, 0, H);
      s.addColorStop(0, '#dfe6f2'); s.addColorStop(0.5, '#ffe9cf'); s.addColorStop(1, '#ffc48c');
      g.fillStyle = s; g.fillRect(-1500, -1500, 3900, 3900); profile(g, '#050507');
    }
  };
  const PAIRS = [
    // dx: how far off the best place the second shot starts, so there is something to line up.
    { id: 'friend', name: 'Tower, then a friend', one: 'tower', two: 'friend', blend: 'BRIGHT', dx: -170,
      first: 'The lit tower on the left, with dark sky on the right for your friend.', second: 'Now your friend, lit by a street lamp in front of something dark. Drag them (or use the arrow keys) into the dark sky beside the tower.' },
    { id: 'silhouette', name: 'Silhouette, then the tower', one: 'silhouette', two: 'towerMid', blend: 'ADDITIVE', dx: 150,
      first: 'Someone side-on against a bright sky, so dark that they are only a shape.', second: 'Now the tower. It shows best inside the dark shape, where there is no light yet. Drag it until it sits where you like it.' },
    { id: 'twice', name: 'The tower twice', one: 'tower', two: 'towerOver', blend: 'BRIGHT', dx: 0,
      first: 'The lit tower on the left.', second: 'The same tower with the camera turned upside down. Drag it to line the two up.' }
  ];
  const BLENDS = {
    ADDITIVE: 'Adds the light of both shots together, like film. Two normal exposures add up to a picture about twice as bright as it should be, so take some off each shot with exposure compensation.',
    AVERAGE: 'Gives each shot half the picture, so the brightness stays normal but both look see-through.',
    BRIGHT: 'Keeps the brighter shot at every point. Good for lit things against a dark sky.',
    DARK: 'Keeps the darker shot at every point. Good for dark shapes on a bright background; two night shots go almost black.'
  };

  // sRGB to linear light and back, so the blends add light the way the sensor would.
  const toLin = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; toLin[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  const toSrgb = new Uint8ClampedArray(2049); for (let i = 0; i <= 2048; i++) { const l = i / 2048; toSrgb[i] = 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055); }
  const MIX = { ADDITIVE: (a, b) => a + b, AVERAGE: (a, b) => (a + b) / 2, BRIGHT: (a, b) => a > b ? a : b, DARK: (a, b) => a < b ? a : b };
  // Mix two canvases of the same size into `out`. gain brightens or darkens each shot first (2^compensation).
  function mix(out, one, two, mode, gain) {
    const w = out.width, h = out.height, A = one.getContext('2d').getImageData(0, 0, w, h).data, g = out.getContext('2d');
    const B = two.getContext('2d').getImageData(0, 0, w, h).data, img = g.createImageData(w, h), D = img.data, f = MIX[mode];
    for (let i = 0; i < D.length; i += 4) {
      for (let c = 0; c < 3; c++) D[i + c] = toSrgb[Math.min(2048, (f(Math.min(1, toLin[A[i + c]] * gain), Math.min(1, toLin[B[i + c]] * gain)) * 2048) | 0)];
      D[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  }

  // Draw a shot at q times full size, on the canvas `reuse` if there is one.
  function shotCanvas(name, q, at, reuse) {
    const c = reuse || mk(W * q, H * q), g = c.getContext('2d', { willReadFrequently: true });
    g.setTransform(q, 0, 0, q, 0, 0);
    if (at) { g.translate(W / 2 + at.x, H / 2 + at.y); g.scale(at.k, at.k); g.translate(-W / 2, -H / 2); }
    SHOTS[name](g); return c;
  }

  function double(ui) {
    const s = { comp: 0 };
    const restart = pair => { s.pair = pair; s.phase = 'frame1'; s.at = { x: pair.dx, y: 0, k: 1 }; };
    const choose = pair => { restart(pair); s.blend = pair.blend; s.comp = 0; };
    choose(PAIRS[0]);
    const cache = {};                                       // the finished drawing of each shot, by size and place
    const shot = (n, q) => {
      const name = n === 1 ? s.pair.one : s.pair.two, key = `${n}|${q}`, at = n === 2 ? s.at : null, want = `${name}|${at ? [at.x, at.y, at.k] : ''}`;
      const had = cache[key];
      if (!had || had.want !== want) cache[key] = { want, c: shotCanvas(name, q, at, had && had.c) };
      return cache[key].c;
    };
    const draw = fast => {
      const q = fast ? 0.5 : 1, out = scratch('mix', W * q, H * q), gain = Math.pow(2, s.comp);
      if (s.phase === 'frame1' || s.phase === 'review1') mix(out, shot(1, q), shot(1, q), 'BRIGHT', gain);
      else if (s.phase === 'frame2') mix(out, shot(1, q), shot(2, q), 'AVERAGE', gain * 1.35);   // the ghost of shot 1 over the live view
      else mix(out, shot(1, q), shot(2, q), s.blend, gain);
      ui.ctx.drawImage(out, 0, 0, W, H);
    };
    const SAY = {
      frame1: () => ['Shot 1', `${s.pair.first} Press Shutter.`],
      review1: () => ['Shot 1 is taken', 'MENU/OK goes on to the second shot. ◀ takes this one again. (DISP/BACK would keep this single photo and stop.)'],
      frame2: () => ['Shot 2, over the ghost of shot 1', `${s.pair.second} Then press Shutter.`],
      review2: () => ['Shot 2 is taken', 'DISP/BACK finishes the picture. ◀ takes this shot again. (On the camera, MENU/OK would go on to a third shot, up to nine.)'],
      done: () => ['Done', 'The two shots are now one picture. Try the other ways of blending them to compare. On the camera you choose one before the first shot.']
    };
    const pad = ui.buttons('The camera\'s buttons', [
      { id: 'shutter', text: 'Shutter', main: true, go: () => { s.phase = s.phase === 'frame1' ? 'review1' : 'review2'; } },
      { id: 'again', text: '◀', label: 'Selector left: take it again', go: () => { s.phase = s.phase === 'review1' ? 'frame1' : 'frame2'; } },
      { id: 'ok', text: 'MENU/OK', go: () => { s.phase = 'frame2'; } },
      { id: 'back', text: 'DISP/BACK', go: () => { s.phase = 'done'; } },
      { id: 'restart', text: 'Start again', plain: true, go: () => restart(s.pair) }
    ], () => update());
    // The buttons that do something at each point, the one that moves on first.
    const USE = { frame1: ['shutter'], review1: ['ok', 'again', 'restart'], frame2: ['shutter', 'restart'], review2: ['back', 'again', 'restart'], done: ['restart'] };
    const pairs = ui.chips('What to combine', PAIRS.map(p => [p.id, p.name]), v => { choose(PAIRS.find(p => p.id === v)); update(); });
    const size = ui.slider('Shot 2 size', [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.15, 1.3, 1.5], k => `${Math.round(k * 100)}%`, (k, fast) => { s.at.k = k; update(fast); });
    const blends = ui.chips('How they blend (MULTI EXPOSURE › ON)', Object.keys(BLENDS).map(b => [b, b]), v => { s.blend = v; update(); });
    const about = ui.note();
    const comps = ui.chips('Exposure compensation on both shots', [['0', '±0'], ['-1', '−1']], v => { s.comp = +v; update(); });
    // Moving shot 2: dx and dy count from where the drag began, so past the limit it waits for the finger to
    // come back.
    let from = s.at;
    const move = { start: () => { from = { ...s.at }; }, by: (dx, dy, end) => {
      s.at.x = Math.max(-420, Math.min(420, from.x + dx)); s.at.y = Math.max(-300, Math.min(300, from.y + dy)); update(!end);
    } };
    function update(fast) {
      const [title, text] = SAY[s.phase](); ui.say(title, text);
      pad.enable(USE[s.phase]); pairs.set(s.pair.id); blends.set(s.blend); comps.set(String(s.comp)); size.set(s.at.k);
      size.show(s.phase === 'frame2'); about.textContent = BLENDS[s.blend];
      ui.drag(s.phase === 'frame2' ? move : null);
      ui.paint(draw, fast);
    }
    update();
  }

  // ---------- light streaks behind a person: the lab's Light streaks scene ----------
  // S mode with auto ISO, as the camera would expose it. autoIso is the limit in the shot's preset.
  const evenly = (t, ev, autoIso, extra) => {
    const r = E.solve({ shutterDial: 'T', tTime: t, apertureSwitch: 'A', isoDial: 'A', autoIso, compDial: '0', focal: 35, shift: 0, sceneEV: ev });
    return { focal: 35, n: r.n, t: r.t, iso: r.iso, error: r.error, support: 'tripod', filter: false, ...extra };
  };
  const secs = t => (t < 1 ? `1/${Math.round(1 / t)}` : String(t)) + NBSP + 's';
  const readout = r => `${secs(r.t)}, f/${r.n}, ISO ${r.iso}${r.error < -0.6 ? `, and still ${Math.abs(r.error).toFixed(1)} stops too dark` : ''}`;

  // At slow speeds, the aperture and ISO that the shot's own settings and steps name, so the demo and the
  // list under it agree. Faster than that, the camera's choice in S mode.
  const SLOW = { 0.5: [5.6, 400], 1: [5.6, 200], 2: [8, 200], 4: [8, 125], 8: [11, 125], 15: [16, 125] };
  function streetAt(t) {
    const sc = Lab.scene('streaks'), st = evenly(t, sc.ev, 'AUTO3', { scene: 'streaks', focus: 'person' });
    if (SLOW[t]) { [st.n, st.iso] = SLOW[t]; st.error = sc.ev - (Math.log2(st.n * st.n / t) - Math.log2(st.iso / 100)); }
    return st;
  }
  function streaks(ui) {
    let t = 1;
    const slider = ui.slider('Shutter', [1 / 250, 1 / 60, 1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1, 2, 4, 8, 15], secs, (v, fast) => { t = v; update(fast); });
    ui.link('Open this scene in the effects lab', 'lab:scene=streaks&shot=streaks');
    function update(fast) {
      const st = streetAt(t);
      const [title, text] = t < 1 / 20 ? ['Too fast', 'The traffic is still traffic. The lights need time to move across the picture.']
        : t < 1 / 3 ? ['Short dashes', 'The lights begin to stretch, but you can still tell there is a bus. Without a tripod, about 1/8 second is as slow as you can go.']
          : t < 3 ? ['Long streaks, sharp person', 'The traffic has melted into lines of light, and most people can stand still for this long.']
            : ['Solid lines, softer person', 'The lines run right across, but nobody stands perfectly still for this long: look at their face.'];
      ui.say(title, `${text} (${readout(st)})`); slider.set(t);
      ui.paint(f => labShot(ui.ctx, st, f), fast);
    }
    update();
  }

  // ---------- panning: the lab's hidden "follow" scene ----------
  // Nobody swings the camera at exactly the car's speed: the demo's turn is 4% too slow, so a slow shutter
  // softens the car as well.
  const CAR = { v: 12 * 0.96, Z: 10.5, aim: { x: -0.27, y: 0.03 } };
  // With the camera still, `pan` still sets where it points, so both choices frame the car alike.
  const panAt = (t, follow) => evenly(t, Lab.scene('follow').ev, 'AUTO2', { scene: 'follow', focus: 'car', support: 'stab', pan: follow ? CAR : { ...CAR, v: 0 } });
  function pan(ui) {
    let t = 1 / 60, follow = true;
    const how = ui.chips('The camera', [['yes', 'Follows the car'], ['no', 'Stays still']], v => { follow = v === 'yes'; update(); });
    const slider = ui.slider('Shutter', [1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30, 1 / 15, 1 / 8], secs, (v, fast) => { t = v; update(fast); });
    function update(fast) {
      const st = panAt(t, follow);
      const [title, text] = !follow ? (t > 1 / 200 ? ['The car blurs instead', 'With the camera still, the street is sharp and the car is the smear. That is the opposite of what you want here.'] : ['Everything is frozen', 'The shutter is so fast that nothing moves in the picture, so the car could be parked.'])
        : t < 1 / 200 ? ['Too fast', 'You followed the car, but the shutter was too quick for the street to streak. It looks parked.']
          : t < 1 / 100 ? ['A little movement', 'The street has begun to smear, and the car is easy to keep sharp. By day, this is a good speed for your first tries.']
          : t < 1 / 12 ? ['That is the shot', 'The car is sharp because the camera moved with it. Everything you swept past turned into streaks.']
            : ['Lots of speed, harder to keep sharp', 'The streaks are long, but any wobble in your swing now shows on the car too. Take plenty and keep the best.'];
      ui.say(title, `${text} (${readout(st)})`); slider.set(t); how.set(follow ? 'yes' : 'no');
      ui.paint(f => labShot(ui.ctx, st, f), fast);
    }
    update();
  }

  // ---------- light painting ----------
  // Each shape is a path the torch follows, as [x, y] for u from 0 to 1. The whole drawing takes 10 seconds.
  const DRAW_SECS = 10, CX = 450, CY = 300;
  const SHAPES = {
    halo: { name: 'Ring', at: u => { const a = -Math.PI / 2 + u * Math.PI * 4, r = 205 + 16 * Math.sin(u * 9) + u * 26; return [CX + r * 1.05 * Math.cos(a), CY - 10 + r * Math.sin(a)]; } },
    wings: { name: 'Wings', at: u => { const left = u < 0.5, p = (left ? u : u - 0.5) * 2, s = left ? -1 : 1, a = p * Math.PI * 6, f = 1 - p * 0.62; return [CX + s * (62 + (150 + 118 * Math.sin(a * 0.5 + 0.4) ** 2) * f * (0.5 - 0.5 * Math.cos(a))), CY + 30 - 205 * f * Math.sin(p * 2.2 + 0.5) + 60 * Math.sin(a) + p * 130]; } },
    heart: { name: 'Heart', at: u => { const a = Math.PI + u * Math.PI * 2; return [CX - 15.5 * 16 * Math.pow(Math.sin(a), 3), CY - 14.5 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; } }
  };
  function paintPicture(g, shape, t) {
    const f = Math.min(1, t / DRAW_SECS), base = 470;
    g.setTransform(1, 0, 0, 1, 0, 0);
    const sky = g.createLinearGradient(0, 0, 0, base); sky.addColorStop(0, '#0a1230'); sky.addColorStop(0.7, '#233061'); sky.addColorStop(1, '#4a4570');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(230,236,255,${0.25 + hash(i + 40) * 0.6})`; const r = 0.6 + hash(i + 80) * 1.1; g.fillRect(hash(i) * W, hash(i + 200) * base * 0.8, r, r); }
    g.fillStyle = '#10182c'; g.beginPath(); g.moveTo(0, base);
    for (let x = 0; x <= W; x += 18) g.lineTo(x, base - 34 - 26 * Math.sin(x * 0.008 + 1) - 22 * hash(x) - 12 * Math.sin(x * 0.05));
    g.lineTo(W, base); g.closePath(); g.fill();
    const field = g.createLinearGradient(0, base, 0, H); field.addColorStop(0, '#1a2436'); field.addColorStop(1, '#0d131c'); g.fillStyle = field; g.fillRect(0, base - 1, W, H - base + 1);
    // The longer the shutter stays open, the brighter everything else gets.
    g.fillStyle = `rgba(2,3,9,${Math.max(0, 0.78 - 0.26 * Math.log2(Math.max(1, t) / 2) / 2)})`; g.fillRect(0, 0, W, H);
    // The torch's light on the ground, then the line itself: a wide glow, the colour, and a white core.
    const lit = g.createRadialGradient(CX, 560, 0, CX, 560, 340); lit.addColorStop(0, `rgba(255,190,110,${0.34 * f})`); lit.addColorStop(1, 'rgba(255,190,110,0)');
    g.save(); g.translate(0, 560 * 0.8); g.scale(1, 0.2); g.translate(0, 0); g.fillStyle = lit; g.fillRect(CX - 360, 0, 720, 1200); g.restore();
    const pts = []; for (let i = 0, n = Math.max(2, Math.round(420 * f)); i <= n; i++) pts.push(shape.at(f * i / n));
    g.lineCap = 'round'; g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
    [[34, 'rgba(255,120,30,0.10)'], [18, 'rgba(255,130,40,0.20)'], [8, 'rgba(255,170,80,0.85)'], [3, 'rgba(255,246,224,1)']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); });
    g.globalCompositeOperation = 'source-over';
    // The person stands in front of the light, so it only catches their edges.
    litPerson(g, CX, 232, 236, q => { q.fillStyle = `rgba(4,5,14,${0.9 - 0.28 * f})`; q.fillRect(0, 0, W, H); });
  }
  function paint(ui) {
    let t = 15, shape = 'halo';
    const shapes = ui.chips('What the torch draws', Object.entries(SHAPES).map(([k, v]) => [k, v.name]), v => { shape = v; update(); });
    const slider = ui.slider('Shutter', [2, 4, 8, 10, 15, 30], secs, (v, fast) => { t = v; update(fast); });
    function update() {
      const [title, text] = t < DRAW_SECS ? ['The shutter closed too soon', `The whole drawing takes about ${DRAW_SECS} seconds, so part of it is missing.`]
        : t <= 15 ? ['The whole drawing', 'The line is complete. The person holding the torch kept moving, so the camera never saw them.']
          : ['The background is catching up', 'The drawing is finished but the shutter is still open, so the sky and the field keep getting brighter. Close the aperture, or choose a shorter time.'];
      ui.say(title, text); slider.set(t); shapes.set(shape);
      ui.paint(() => paintPicture(ui.ctx, SHAPES[shape], t));
    }
    update();
  }

  // ---------- zoom burst ----------
  // Average the picture with itself scaled about the centre by half the remaining zoom, again and again (as the
  // lab's motion smear does with shifts): seven passes give 128 evenly spaced zoom steps.
  // The lights are smeared on their own, on black, because a lamp is far brighter than the sky round it: its
  // streak stays bright even though it is spread thin, while the sky only blurs.
  let zoomBase = null, zoomLights = null;
  // The result is on one of two work canvases, so use it before smearing anything else.
  function zoomSmear(from, range, s) {
    const w = W * s, h = H * s;
    for (let i = 0, k = range; i < 7; i++) {
      k = Math.sqrt(k);
      const c = scratch(i % 2 ? 'zoomA' : 'zoomB', w, h), q = c.getContext('2d'); q.globalCompositeOperation = 'lighter'; q.globalAlpha = 0.5;
      q.drawImage(from, 0, 0, w, h); q.translate(w / 2, h / 2); q.scale(k, k); q.translate(-w / 2, -h / 2); q.drawImage(from, 0, 0, w, h);
      from = c;
    }
    return from;
  }
  function zoomPicture(g, to, hold, fast) {
    if (!zoomBase) {
      zoomBase = mk(W, H); const b = zoomBase.getContext('2d'); nightSky(b, 520); cityline(b, 520, 23); tower(b, 450, 522, 440);
      zoomLights = mk(W, H);                               // the same picture with everything but the lights blacked out
      const img = b.getImageData(0, 0, W, H), D = img.data;
      for (let i = 0; i < D.length; i += 4) if (Math.max(D[i], D[i + 1], D[i + 2]) < 150) D[i] = D[i + 1] = D[i + 2] = 0;
      const l = zoomLights.getContext('2d'); l.putImageData(img, 0, 0);
      l.fillStyle = 'rgba(0,0,0,0.7)'; l.fillRect(375, 0, 150, 521);    // the tower is big, so it needs less of a boost than a window
    }
    const range = to / 18, s = fast ? 0.5 : 1;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.globalAlpha = 1; g.drawImage(zoomSmear(zoomBase, range, s), 0, 0, W, H);
    if (hold) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.6; g.drawImage(zoomBase, 0, 0); }
    const streaks = zoomSmear(zoomLights, range, s);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1; for (let i = 0; i < 3; i++) g.drawImage(streaks, 0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
  }
  function zoom(ui) {
    let to = 50, hold = true;
    const how = ui.chips('While the shutter is open', [['hold', 'Hold still, then turn'], ['all', 'Turn the whole time']], v => { hold = v === 'hold'; update(); });
    const slider = ui.slider('Zoom from 18 to', [20, 24, 35, 50, 70, 100, 135], v => v + NBSP + 'mm', (v, fast) => { to = v; update(fast); });
    function update(fast) {
      const [title, text] = to < 30 ? ['A small turn', 'The lights only stretch a little, so it can look like a mistake. Turn further.']
        : hold ? ['Sharp tower, rushing lights', 'Holding still at the start records a sharp picture. The turn then pulls every light outwards from the middle.']
          : ['All movement', 'With no pause at the start nothing is sharp, and the tower dissolves into the streaks.'];
      ui.say(title, text); slider.set(to); how.set(hold ? 'hold' : 'all');
      ui.paint(f => zoomPicture(ui.ctx, to, hold, f), fast);
    }
    update();
  }

  // ---------- the controls every demo is built from ----------
  // A held slider draws at half size. Letting go draws it sharp, wherever the finger is by then: the slider
  // itself says nothing if it is let go of at the value it started from.
  let settle = null, listening = false;
  const settled = () => { const f = settle; settle = null; if (f) f(); };
  function kit(host, open) {
    if (!listening) { listening = true; ['pointerup', 'pointercancel', 'blur'].forEach(n => addEventListener(n, settled)); }
    settle = null;
    host.innerHTML = '<div class="demo"><div class="demo-pic"><canvas width="900" height="600"></canvas><p class="demo-say" aria-live="polite"><b></b> <span></span></p></div><div class="demo-ctl"></div></div>';
    const cv = host.querySelector('canvas'), ctl = host.querySelector('.demo-ctl'), say = host.querySelector('.demo-say');
    const add = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    const group = label => { const d = add('div', 'demo-grp'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', label); d.append(add('span', 'sub-label', label)); const r = add('div', 'row'); d.append(r); ctl.append(d); return r; };
    let job = null, fastJob = false, onDrag = null, grab = null, said = '';
    cv.setAttribute('role', 'img');
    const ui = {
      ctx: cv.getContext('2d'),
      // Only when the words change: a screen reader reads the caption out every time it is written.
      say(title, text) {
        if (said === title + text) return;
        said = title + text; say.firstChild.textContent = title + '.'; say.lastChild.textContent = text; cv.setAttribute('aria-label', `Demo picture. ${title}.`);
      },
      // Draw at the next frame, once, however many changes come in before it.
      paint(fn, fast) { const idle = !job; job = fn; fastJob = !!fast; if (idle) requestAnimationFrame(() => { const f = job; job = null; f(fastJob); }); },
      chips(label, opts, pick) {
        const r = group(label), bs = opts.map(([v, t]) => { const b = add('button', 'chip small', t); b.type = 'button'; b.dataset.v = v; b.addEventListener('click', () => pick(v)); r.append(b); return b; });
        return { set: v => bs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))) };
      },
      buttons(label, defs, after) {
        const r = group(label), bs = {}; let next = null;
        // Pressing a button can switch it off: keyboard focus then moves to the button that comes next.
        defs.forEach(d => {
          const b = add('button', d.plain ? 'chip small' : 'cam-btn' + (d.main ? ' main' : ''), d.text); b.type = 'button'; if (d.label) b.setAttribute('aria-label', d.label);
          b.addEventListener('click', () => { const had = document.activeElement === b; d.go(); after(); if (had && b.disabled) next.focus({ preventScroll: true }); });
          bs[d.id] = b; r.append(b);
        });
        return { enable: ids => { next = bs[ids[0]]; Object.entries(bs).forEach(([k, b]) => { b.disabled = !ids.includes(k); }); } };
      },
      slider(label, stops, fmt, input) {
        const d = add('label', 'demo-sl'), i = add('input'), o = add('output'); i.type = 'range'; i.min = 0; i.max = stops.length - 1; i.step = 1;
        d.append(add('span', 'sl-label', label), i, o); ctl.append(d);
        const sharp = () => input(stops[+i.value], false);
        i.addEventListener('input', () => { settle = sharp; input(stops[+i.value], true); }); i.addEventListener('change', () => { settle = sharp; settled(); });
        return { set: v => { i.value = stops.indexOf(v); o.textContent = fmt(v); i.setAttribute('aria-valuetext', fmt(v)); }, show: on => { d.hidden = !on; } };
      },
      note() { const p = add('p', 'note'); ctl.append(p); return p; },
      link(text, show) { const p = add('p'), b = add('button', 'chip small', text); b.type = 'button'; b.addEventListener('click', () => open(show)); p.append(b); ctl.append(p); },
      // Dragging the picture (or the arrow keys on it) moves the second shot: fn has start() and by(dx, dy, end).
      // Off the rest of the time (null), so a finger on the picture scrolls the page as usual.
      drag(fn) { onDrag = fn; cv.classList.toggle('grab', !!fn); if (fn) cv.tabIndex = 0; else cv.removeAttribute('tabindex'); }
    };
    const px = e => { const r = cv.getBoundingClientRect(); return [e.clientX * W / r.width, e.clientY * H / r.height]; };
    // One finger moves the shot: a second one is ignored, so a pinch doesn't make it jump.
    const pull = (e, end) => { if (!grab || e.pointerId !== grab.id) return; const p = px(e); if (onDrag) onDrag.by(p[0] - grab.p[0], p[1] - grab.p[1], end); if (end) grab = null; };
    cv.addEventListener('pointerdown', e => { if (!onDrag || e.button || grab) return; grab = { id: e.pointerId, p: px(e) }; onDrag.start(); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', e => pull(e, false));
    cv.addEventListener('pointerup', e => pull(e, true));
    cv.addEventListener('lostpointercapture', e => { if (grab && e.pointerId === grab.id) { grab = null; if (onDrag) { onDrag.start(); onDrag.by(0, 0, true); } } });
    cv.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
      if (d && onDrag && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); onDrag.start(); onDrag.by(d[0], d[1], true); }
    });
    return ui;
  }

  const DEMOS = { double, streaks, paint, pan, zoom };
  // The small finished picture on each shot's tile, drawn on a 900 × 600 canvas.
  const THUMBS = {
    double: g => { const c = mk(W, H); mix(c, shotCanvas('tower', 1), shotCanvas('friend', 1), 'BRIGHT', 1); g.drawImage(c, 0, 0); },
    streaks: g => labShot(g, streetAt(1)),
    paint: g => paintPicture(g, SHAPES.halo, 15),
    pan: g => labShot(g, panAt(1 / 15, true)),
    zoom: g => zoomPicture(g, 50, true)
  };

  const thumbs = {};
  window.CreativeDemos = {
    ids: Object.keys(DEMOS),
    // Build the demo inside host. open(show) follows a "show" link such as "lab:scene=streaks".
    mount(id, host, open) { DEMOS[id](kit(host, open)); },
    // The tile's picture, drawn once and then copied.
    thumb(id, canvas) {
      if (!thumbs[id]) {
        const c = scratch('thumb', W, H); THUMBS[id](c.getContext('2d'));
        thumbs[id] = mk(canvas.width, canvas.height); thumbs[id].getContext('2d').drawImage(c, 0, 0, canvas.width, canvas.height);
      }
      canvas.getContext('2d').drawImage(thumbs[id], 0, 0, canvas.width, canvas.height);
    }
  };
})();
