// 3D model of the X-T5 with the XF18-135 lens, built from simple shapes with three.js (r128).
// Units are millimetres. Parts are placed in a build space where +x is the photographer's
// right (the grip side), +y is up and +z points out of the lens. That space is left-handed
// compared with three.js, so the finished model is reflected in z (root.scale.z = -1): in
// the scene the lens points to -z and the photographer stands at +z, with the grip on +x.
// The reflection also flips how textures read, which the label code below allows for.
(function () {
  'use strict';
  const T = window.THREE;
  const E = window.Exposure;

  // Every clickable part. `face` says which side to turn towards when the part is shown.
  const PART_FACE = {
    'shutter-button': 'top', 'on-off': 'top', fn1: 'top', 'shutter-dial': 'top', 'still-movie': 'top',
    'exp-comp-dial': 'top', 'iso-dial': 'top', 'drive-dial': 'top', 'dial-lock': 'top',
    'hot-shoe': 'top', microphone: 'front', diopter: 'rear',
    // The lens hides the release button and the focus mode lever from straight in front.
    'front-dial': 'front', 'af-lamp': 'front', fn2: 'front', 'lens-release': 'grip',
    'focus-mode': 'lens', 'sync-terminal': 'front', mount: 'front',
    lcd: 'rear', evf: 'rear', 'eye-sensor': 'rear', eyecup: 'rear', 'view-mode': 'three',   // on the housing's side
    delete: 'rear', playback: 'rear', afon: 'rear', ael: 'rear', 'rear-dial': 'rear', q: 'rear',
    'indicator-lamp': 'rear', 'focus-stick': 'rear', selector: 'rear', 'menu-ok': 'rear',
    'disp-back': 'rear', ports: 'left', 'card-slots': 'right', battery: 'bottom',
    'tripod-mount': 'bottom', 'strap-clip': 'left', 'lens-focus-ring': 'lens',
    'lens-zoom-ring': 'lens', 'lens-aperture-ring': 'lens', 'lens-aperture-switch': 'left',
    'lens-ois-switch': 'left', 'uv-filter': 'lens'
  };
  // [yaw, pitch] in radians for the orbit camera. Yaw 0 looks from +z: from behind the camera.
  const VIEWS = {
    front: [Math.PI, 0.12], rear: [0, 0.15], top: [0, 1.25], left: [-Math.PI / 2, 0.1],
    right: [Math.PI / 2, 0.1], bottom: [0, -1.2], lens: [-2.45, 0.25], three: [0.62, 0.45],
    grip: [2.8, -0.12]          // front, a little from the grip side and below; no button for it
  };

  function Model(host, opts) {
    this.host = host;
    this.opts = opts;           // { onPick(id, extra), onHover(id) }
    this.parts = [];            // pickable meshes
    this.byId = {};             // id -> [meshes]
    this.dials = {};            // id -> { obj, labels, index angle, step }
    this.yaw = VIEWS.three[0]; this.pitch = VIEWS.three[1]; this.dist = 330;
    this.target = { yaw: this.yaw, pitch: this.pitch, dist: this.dist };
    this.colour = 'silver';
    this._init();
  }

  Model.VIEWS = VIEWS;
  Model.PART_FACE = PART_FACE;

  // Mirror a geometry's texture left to right (u -> 1 - u).
  function flipU(geo) {
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    uv.needsUpdate = true;
    return geo;
  }

  Model.prototype._init = function () {
    const r = this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.outputEncoding = T.sRGBEncoding;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    this.host.appendChild(r.domElement);
    const s = this.scene = new T.Scene();
    this.cam = new T.PerspectiveCamera(30, 1, 10, 3000);

    // Soft studio environment so the metal reads as metal.
    const env = new T.Scene();
    const g = document.createElement('canvas'); g.width = 16; g.height = 256;
    const gc = g.getContext('2d'); const gr = gc.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#9a9a9a'); gr.addColorStop(1, '#202020');
    gc.fillStyle = gr; gc.fillRect(0, 0, 16, 256);
    const sky = new T.Mesh(new T.SphereGeometry(500, 32, 16),
      new T.MeshBasicMaterial({ map: new T.CanvasTexture(g), side: T.BackSide }));
    env.add(sky);
    const panel = (x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: 0xffffff })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
    panel(-300, 250, 200, 300, 200); panel(320, 120, -260, 260, 160);
    const pm = new T.PMREMGenerator(r);
    s.environment = pm.fromScene(env, 0.04).texture;

    s.add(new T.HemisphereLight(0xffffff, 0x404040, 0.55));
    const key = new T.DirectionalLight(0xffffff, 1.1); key.position.set(-200, 300, 250); s.add(key);
    const rim = new T.DirectionalLight(0xffffff, 0.5); rim.position.set(250, 120, -300); s.add(rim);

    this.root = new T.Group(); s.add(this.root);
    this._materials();
    this._body();
    this._top();
    this._front();
    this._rear();
    this._sides();
    this._lens();
    // Reflect the build space into three.js's right-handed space (see the note at the top),
    // then centre the body and lens in view.
    this.root.scale.z = -1;
    this.root.position.set(4, -46, 28);

    this._interaction();
    const ro = this._ro = new ResizeObserver(() => this.resize());
    ro.observe(this.host);
    this.resize();
    const loop = () => { this._tick(); this._raf = requestAnimationFrame(loop); };
    loop();
  };

  // ---------- materials and helpers ----------
  Model.prototype._materials = function () {
    const std = (c, m, ro) => new T.MeshStandardMaterial({ color: c, metalness: m, roughness: ro });
    this.mat = {
      leather: std(0x1d1d1d, 0.0, 0.92),
      metal: std(0xc8c8c4, 0.85, 0.32),
      dark: std(0x262626, 0.55, 0.45),
      black: std(0x121212, 0.2, 0.6),
      rubber: std(0x161616, 0.0, 0.95),
      // Not fully metallic: a pure mirror reflects the dark half of the studio and looks black.
      chrome: std(0xd4d4d2, 0.7, 0.3),
      glass: new T.MeshStandardMaterial({ color: 0x0c1220, metalness: 0.9, roughness: 0.06 }),
      lamp: std(0x6b4a2a, 0.1, 0.3),
      white: new T.MeshBasicMaterial({ color: 0xf2f2f2 })
    };
    this.knurl = this._stripes(64, '#d8d8d4', '#8a8a86');
    this.ribs = this._stripes(48, '#2a2a2a', '#0c0c0c');
  };

  Model.prototype._stripes = function (n, a, b) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 8;
    const x = c.getContext('2d');
    for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(i * 256 / n, 0, 256 / n + 1, 8); }
    const t = new T.CanvasTexture(c); t.wrapS = T.RepeatWrapping; t.encoding = T.sRGBEncoding;
    return t;
  };

  Model.prototype._add = function (mesh, id, parent) {
    (parent || this.root).add(mesh);
    if (id) {
      mesh.material = mesh.material.clone ? mesh.material.clone() : mesh.material;
      mesh.userData.id = id;
      this.parts.push(mesh);
      (this.byId[id] = this.byId[id] || []).push(mesh);
    }
    return mesh;
  };

  // Rounded box: rounded rectangle in x/y, extruded along z, centred on (cx, cy, cz).
  Model.prototype._rbox = function (w, h, d, rad, mat, cx, cy, cz, id, bevel) {
    const s = new T.Shape(), x = -w / 2, y = -h / 2, rr = Math.min(rad, w / 2, h / 2);
    s.moveTo(x + rr, y); s.lineTo(x + w - rr, y); s.quadraticCurveTo(x + w, y, x + w, y + rr);
    s.lineTo(x + w, y + h - rr); s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    s.lineTo(x + rr, y + h); s.quadraticCurveTo(x, y + h, x, y + h - rr);
    s.lineTo(x, y + rr); s.quadraticCurveTo(x, y, x + rr, y);
    const b = bevel == null ? Math.min(1.5, d / 4) : bevel;
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 8 });
    g.translate(0, 0, -(d - 2 * b) / 2);
    const m = new T.Mesh(g, mat); m.position.set(cx, cy, cz);
    return this._add(m, id);
  };

  // Cylinder with its axis along y, base at y0.
  Model.prototype._cyl = function (r, h, mat, x, y0, z, id, parent, seg) {
    const m = new T.Mesh(new T.CylinderGeometry(r, r, h, seg || 48), mat);
    m.position.set(x, y0 + h / 2, z);
    return this._add(m, id, parent);
  };

  // A round button on a face. `axis` is the direction the button faces.
  Model.prototype._button = function (r, h, mat, x, y, z, axis, id, label) {
    const grp = new T.Group(); grp.position.set(x, y, z);
    const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 32), mat);
    m.position.y = h / 2; grp.add(m);
    if (label) {
      const tex = this._textTex(label, r);
      // Labels are only drawn on rear buttons, which read correctly after the reflection.
      const disc = new T.Mesh(new T.CircleGeometry(r * 0.92, 32), new T.MeshBasicMaterial({ map: tex, transparent: true }));
      disc.rotation.x = -Math.PI / 2; disc.position.y = h + 0.05; grp.add(disc);
      // A side-facing button turns its label with it; spin it back upright.
      if (axis === 'x+') disc.rotation.z = -Math.PI / 2;
      if (axis === 'x-') disc.rotation.z = Math.PI / 2;
      disc.userData.id = id; this.parts.push(disc); (this.byId[id] = this.byId[id] || []).push(disc);
    }
    if (axis === 'z+') grp.rotation.x = Math.PI / 2;
    if (axis === 'z-') grp.rotation.x = -Math.PI / 2;
    if (axis === 'x+') grp.rotation.z = -Math.PI / 2;
    if (axis === 'x-') grp.rotation.z = Math.PI / 2;
    if (axis === 'y-') grp.rotation.x = Math.PI;
    this.root.add(grp);
    if (id) { m.material = m.material.clone(); m.userData.id = id; this.parts.push(m); (this.byId[id] = this.byId[id] || []).push(m); }
    return grp;
  };

  Model.prototype._textTex = function (text, r) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#f0f0f0'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const lines = text.split('\n');
    const size = lines.length > 1 ? 34 : (text.length > 3 ? 40 : 56);
    x.font = `700 ${size}px "Barlow Semi Condensed", Arial, sans-serif`;
    lines.forEach((l, i) => x.fillText(l, 64, 64 + (i - (lines.length - 1) / 2) * size * 1.05));
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.flipY = false;
    return t;
  };

  // Texture for the top of a dial: labels round the edge, each reading outwards.
  Model.prototype._dialTex = function (labels, opts) {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const x = c.getContext('2d');
    x.fillStyle = opts.bg; x.fillRect(0, 0, 512, 512);
    x.translate(256, 256);
    const step = opts.step;
    labels.forEach((l, i) => {
      const a = i * step;
      x.save(); x.rotate(a); x.translate(opts.radius, 0); x.rotate(Math.PI / 2);
      x.fillStyle = (opts.red || []).includes(l) ? '#ff5a3c' : opts.ink;
      x.textAlign = 'center'; x.textBaseline = 'middle';
      // Like the real dials, in-between positions are dots rather than numbers.
      if (opts.dots && !opts.dots.includes(l)) { x.beginPath(); x.arc(0, 0, opts.size * 0.12, 0, 7); x.fill(); x.restore(); return; }
      const sz = l.length > 4 ? opts.size * 0.72 : l.length > 3 ? opts.size * 0.85 : opts.size;
      x.font = `700 ${sz}px "Barlow Semi Condensed", Arial, sans-serif`;
      x.fillText(l, 0, 0); x.restore();
    });
    if (opts.inner) { x.fillStyle = opts.innerFill; x.beginPath(); x.arc(0, 0, opts.inner, 0, 7); x.fill(); }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.flipY = false; t.anisotropy = 4;
    return t;
  };

  // A dial: knurled side plus a labelled top. `index` is the build-space angle of the camera's
  // index mark, measured from +x (the grip side) towards +z (the front).
  Model.prototype._dial = function (id, labels, o) {
    const grp = new T.Group(); grp.position.set(o.x, o.y0, o.z);
    const side = new T.MeshStandardMaterial({ map: this.knurl, metalness: 0.85, roughness: 0.35, color: 0xffffff });
    this.knurl.repeat.set(Math.round(o.r), 1);
    const flat = this.mat.metal.clone();
    const body = new T.Mesh(new T.CylinderGeometry(o.r, o.r, o.h, 64), [side, flat, flat]);
    body.position.y = o.h / 2; grp.add(body);
    const step = o.step || (2 * Math.PI) / (labels.length + (o.gap || 1));
    const tex = this._dialTex(labels, { step, radius: 256 * (o.textR || 0.78), size: o.size || 46, bg: o.bg || '#b9b9b5', ink: o.ink || '#1a1a1a', red: o.red, inner: o.inner, innerFill: o.innerFill, dots: o.dots });
    const top = new T.Mesh(new T.CircleGeometry(o.r, 64), new T.MeshStandardMaterial({ map: tex, metalness: 0.5, roughness: 0.45 }));
    top.rotation.x = -Math.PI / 2; top.position.y = o.h + 0.05; grp.add(top);
    this.root.add(grp);
    [body, top].forEach(m => { m.userData.id = id; this.parts.push(m); (this.byId[id] = this.byId[id] || []).push(m); });
    body.material = body.material.map(mm => mm.clone());
    top.material = top.material.clone();
    this.dials[id] = { obj: grp, labels, step, index: o.index, target: 0 };
    this._indexMark(o.x, o.y0 + (o.markY || 0), o.z, o.markR || o.r + 2.2, o.index, false, o.markLen);
    return grp;
  };

  Model.prototype._ringDial = function (id, labels, o) {
    // A flat ring under another dial (drive dial, STILL/MOVIE dial).
    const grp = new T.Group(); grp.position.set(o.x, o.y0, o.z);
    const side = new T.MeshStandardMaterial({ map: this.knurl, metalness: 0.85, roughness: 0.35 });
    const flat = this.mat.metal.clone();
    const body = new T.Mesh(new T.CylinderGeometry(o.r, o.r, o.h, 64), [side, flat, flat]);
    body.position.y = o.h / 2; grp.add(body);
    const step = o.step || (2 * Math.PI) / (labels.length + 1);
    const tex = this._dialTex(labels, { step, radius: 256 * 0.9, size: o.size || 30, bg: '#a9a9a5', ink: '#111', inner: 0, red: o.red });
    const ring = new T.Mesh(new T.RingGeometry(o.inner, o.r, 64, 1), new T.MeshStandardMaterial({ map: tex, metalness: 0.5, roughness: 0.5 }));
    // RingGeometry UVs span the outer radius, like a circle.
    ring.rotation.x = -Math.PI / 2; ring.position.y = o.h + 0.05; grp.add(ring);
    // The lever tab turns with the ring; kept small and close so it stays on the plate in most positions.
    if (o.tab) { const t = new T.Mesh(new T.BoxGeometry(5, o.h, 4), this.mat.metal); t.position.set(Math.cos(o.tab) * (o.r + 1.5), o.h / 2, Math.sin(o.tab) * (o.r + 1.5)); grp.add(t); t.userData.id = id; this.parts.push(t); (this.byId[id] = this.byId[id] || []).push(t); }
    this.root.add(grp);
    [body, ring].forEach(m => { m.userData.id = id; this.parts.push(m); (this.byId[id] = this.byId[id] || []).push(m); });
    body.material = body.material.map(mm => mm.clone()); ring.material = ring.material.clone();
    this.dials[id] = { obj: grp, labels, step, index: o.index, target: 0 };
    // On the plate beside the ring: the ring turns, so its mark has to be on a part that doesn't.
    // The plate is flat only to 15.5 mm either side of its centre line (front to back); its
    // bevel rounds off beyond that, so a mark further out would float.
    if (!o.noMark) this._indexMark(o.x, o.y0, o.z, o.markR || o.r + 2.2, o.index, true, o.markLen);
    return grp;
  };

  Model.prototype._indexMark = function (x, y, z, rad, ang, small, len) {
    const m = new T.Mesh(new T.BoxGeometry(len || (small ? 2.4 : 3.2), 0.6, 0.9), this.mat.white);
    m.position.set(x + Math.cos(ang) * rad, y + 0.4, z + Math.sin(ang) * rad);
    m.rotation.y = -ang;
    this.root.add(m);
  };

  // ---------- body ----------
  Model.prototype._body = function () {
    const M = this.mat;
    this.topParts = [];
    this._rbox(129.5, 54, 33, 5, M.leather, 0, 31, 0);                 // leatherette middle
    this.topParts.push(this._rbox(129.5, 17, 34, 5, M.metal, 0, 66, 0)); // top plate
    this.topParts.push(this._rbox(129.5, 5, 34, 3, M.metal, 0, 2.5, 0)); // base plate
    // Viewfinder hump: a trapezoid, extruded front to back.
    const s = new T.Shape();
    s.moveTo(-27, 0); s.lineTo(-17, 16); s.quadraticCurveTo(-15, 18, -12, 18);
    s.lineTo(0, 18); s.quadraticCurveTo(3, 18, 5, 16); s.lineTo(15, 0); s.lineTo(-27, 0);
    const hg = new T.ExtrudeGeometry(s, { depth: 26, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 1.2, bevelSegments: 2 });
    const hump = new T.Mesh(hg, M.metal); hump.position.set(0, 73, -16.5);
    this.topParts.push(this._add(hump));
    // Grip and the curve of the hand-hold.
    this._rbox(25, 58, 13, 7, M.leather, 51.5, 34, 22, null, 4);
    this._rbox(16, 26, 5, 4, M.leather, 55, 57, -18.5, null, 1.5);    // thumb rest
  };

  // ---------- top plate ----------
  Model.prototype._top = function () {
    // The top plate's surface: _rbox's bevel grows the plate (centre 66, height 17) by 1.5 mm.
    const M = this.mat, top = 76;
    // ISO dial on the drive dial.
    // Full stops are printed on the ISO dial; the thirds between them are dots.
    // The drive dial reads at the back, towards the photographer, so the ISO dial's index mark (on
    // the hump side) never covers the current drive mode. The ISO mark sits at the outer edge of
    // the drive ring, clear of the ring's lettering.
    this._ringDial('drive-dial', ['PANO', 'ADV.', 'BKT', 'CH', 'CL', 'S', 'HDR'], { x: -41, y0: top, z: 2, r: 15.2, h: 3.5, inner: 13.1, index: -Math.PI / 2, tab: Math.PI / 4, size: 26, markR: 16.4, markLen: 1.8 });   // tab in the gap between HDR and PANO
    this._dial('iso-dial', E.ISO_DIAL.map(v => v === '10000' ? '10K' : v === '12800' ? '12.8K' : v), { x: -41, y0: top + 3.5, z: 2, r: 13, h: 9.5, index: 0, size: 32, textR: 0.8, red: ['A'], dots: ['A', 'C', '125', '200', '400', '800', '1600', '3200', '6400', '12.8K'], markR: 15, markLen: 1.5 });
    this._cyl(4.6, 2.4, M.chrome, -41, top + 13, 2, 'dial-lock');
    // Shutter speed dial on the STILL/MOVIE dial.
    // Read at the back too: a mark in front of this ring would hang past the front edge of the plate.
    this._ringDial('still-movie', ['STILL', 'MOVIE'], { x: 27, y0: top, z: 2, r: 15.2, h: 3.5, inner: 13.1, index: -Math.PI / 2, step: 0.7, size: 26, tab: 0.9, markR: 16.4, markLen: 1.8 });
    this._dial('shutter-dial', E.SHUTTER_DIAL, { x: 27, y0: top + 3.5, z: 2, r: 13, h: 9.5, index: Math.PI, size: 30, textR: 0.8, red: ['A', '250X'] });
    this._cyl(4.6, 2.4, M.chrome, 27, top + 13, 2, 'dial-lock');
    // Shutter button with the ON/OFF switch round it, clear of the shutter speed dial and in
    // front of the exposure compensation dial; Fn1 beside it towards the grip edge.
    this._ringDial('on-off', ['OFF', 'ON'], { x: 50.5, y0: top, z: 8, r: 7.5, h: 2.6, inner: 5.4, index: Math.PI / 2, step: 0.9, size: 0.01, tab: -0.5, noMark: true });   // the lever tab shows ON or OFF; a mark in front would hang off the plate
    this._cyl(5, 3.6, M.chrome, 50.5, top + 2.6, 8, 'shutter-button');
    this._button(2.6, 1.6, M.dark, 60.5, top, 13, 'y+', 'fn1');
    // Exposure compensation dial, overhanging the rear right corner.
    this._dial('exp-comp-dial', E.COMP_DIAL, { x: 57, y0: top, z: -11, r: 11.5, h: 8.5, index: Math.PI, size: 28, textR: 0.78, gap: 1, red: ['C'] });
    // Hot shoe on top of the hump, microphones on its front, diopter behind the ISO dial.
    const shoe = this._rbox(19, 1.6, 20, 1, M.chrome, -6, 92.6, -2, 'hot-shoe', 0.3);
    this._rbox(15, 1.2, 18, 0.6, M.black, -6, 93.6, -2, 'hot-shoe', 0.2);
    [-15, 3].forEach(x => this._button(1.1, 0.4, M.black, x, 84, 10.6, 'z+', 'microphone'));
    this._cyl(4.2, 6.5, M.dark, -29.5, top, -13, 'diopter', null, 24);
    void shoe;
  };

  // ---------- front ----------
  Model.prototype._front = function () {
    const M = this.mat, f = 16.6;
    // Front command dial: a wheel at the top of the grip.
    const fd = new T.Mesh(new T.CylinderGeometry(7.5, 7.5, 4.5, 40), new T.MeshStandardMaterial({ map: this.knurl, metalness: 0.6, roughness: 0.4, color: 0x9a9a9a }));
    fd.position.set(51, 67.5, 18); this._add(fd, 'front-dial'); this.frontDial = fd;
    this._button(2, 0.5, M.lamp, 39, 66, f, 'z+', 'af-lamp');
    this._button(3.6, 1.6, M.dark, 30, 57, f, 'z+', 'fn2');
    this._button(4.2, 1.6, M.chrome, 28, 15, f, 'z+', 'lens-release');
    this._button(2.2, 2.2, M.chrome, -47, 59, f, 'z+', 'sync-terminal');
    // Focus mode selector: a small lever with S/C/M.
    const fm = new T.Group(); fm.position.set(-45, 14, f);
    // Front-facing decal: the reflection would mirror it, so its texture is flipped back.
    const plate = new T.Mesh(flipU(new T.CircleGeometry(6.5, 32)), new T.MeshBasicMaterial({ map: this._dialTexSmall(['S', 'C', 'M']), transparent: true }));
    plate.position.z = 0.2; fm.add(plate);
    const lever = new T.Mesh(new T.BoxGeometry(2.6, 7, 2.4), M.metal.clone()); lever.position.set(0, 3, 1.4);
    const pivot = new T.Group(); pivot.position.z = 0.3; pivot.add(lever); fm.add(pivot);
    this.root.add(fm); this.focusLever = pivot;
    [plate, lever].forEach(m => { m.userData.id = 'focus-mode'; this.parts.push(m); (this.byId['focus-mode'] = this.byId['focus-mode'] || []).push(m); });
    // Lens mount (visible when the lens is off).
    const mount = new T.Group(); mount.position.set(-6, 38, f);
    const ring = new T.Mesh(new T.TorusGeometry(26, 2.2, 12, 64), M.chrome.clone()); mount.add(ring);
    const throat = new T.Mesh(new T.CircleGeometry(24, 48), M.black.clone()); throat.position.z = -0.3; mount.add(throat);
    const sensor = new T.Mesh(new T.PlaneGeometry(23.5, 15.7), new T.MeshStandardMaterial({ color: 0x2b3f5c, metalness: 0.8, roughness: 0.15 }));
    sensor.position.z = 0.1; mount.add(sensor);
    // Lens signal contacts: a row of gold pins on the lower arc, towards the grip side.
    const gold = new T.MeshStandardMaterial({ color: 0xd9a63a, metalness: 0.9, roughness: 0.3 });
    const pins = [];
    for (let k = 0; k < 10; k++) {
      const a = -1.85 + k * 0.13, pin = new T.Mesh(new T.BoxGeometry(1.6, 2.6, 0.6), gold);
      pin.position.set(Math.cos(a) * 21.8, Math.sin(a) * 21.8, 0.4); pin.rotation.z = a + Math.PI / 2;
      mount.add(pin); pins.push(pin);
    }
    [ring, throat, sensor, ...pins].forEach(m => { m.userData.id = 'mount'; this.parts.push(m); (this.byId.mount = this.byId.mount || []).push(m); });
    this.root.add(mount);
  };

  Model.prototype._dialTexSmall = function (labels) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'); x.fillStyle = '#1b1b1b'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill();
    x.fillStyle = '#eee'; x.font = '700 30px "Barlow Semi Condensed", Arial'; x.textAlign = 'center'; x.textBaseline = 'middle';
    labels.forEach((l, i) => { const a = -Math.PI / 2 + (i - 1) * 0.75; x.fillText(l, 64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); });
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  };

  // ---------- rear ----------
  Model.prototype._rear = function () {
    const M = this.mat, b = -16.6;
    // Tilting LCD, hinged along its top edge.
    const hinge = new T.Group(); hinge.position.set(-20, 59, b - 0.2); this.root.add(hinge); this.lcdHinge = hinge;
    const frame = new T.Mesh(new T.BoxGeometry(73, 51, 4), M.black.clone()); frame.position.set(0, -26, -2); hinge.add(frame);
    this.screenCanvas = document.createElement('canvas'); this.screenCanvas.width = 720; this.screenCanvas.height = 480;
    this.screenTex = new T.CanvasTexture(this.screenCanvas); this.screenTex.encoding = T.sRGBEncoding;
    // Turned to face the rear, then reflected with the model: flip the texture back.
    const scr = new T.Mesh(flipU(new T.PlaneGeometry(64, 42.7)), new T.MeshBasicMaterial({ map: this.screenTex, toneMapped: false }));
    scr.position.set(0, -26, -4.05); scr.rotation.y = Math.PI; hinge.add(scr);
    [frame, scr].forEach(m => { m.userData.id = 'lcd'; this.parts.push(m); (this.byId.lcd = this.byId.lcd || []).push(m); });
    this.lcdScreen = scr; this.lcdOnMat = scr.material; this.lcdOffMat = new T.MeshBasicMaterial({ color: 0x050506 });
    // Viewfinder: eyepiece housing, rubber eye cup, glass, eye sensor.
    this._rbox(34, 23, 6, 3, M.dark, -6, 81, b - 2, 'evf', 1);
    this._rbox(30, 21, 9, 4, M.rubber, -6, 81, b - 9, 'eyecup', 2);
    // The eyepiece glass shows the camera screen when VIEW MODE sends the picture to the viewfinder
    // (setDisplay). Faces the rear like the LCD, so its texture is flipped back the same way.
    const eg = new T.Mesh(flipU(new T.PlaneGeometry(19, 12.7)), M.glass.clone()); eg.position.set(-6, 81, b - 13.6); eg.rotation.y = Math.PI;
    this._add(eg, 'evf');
    this.evfGlass = eg; this.evfGlassMat = eg.material; this.evfImageMat = new T.MeshBasicMaterial({ map: this.screenTex, toneMapped: false });
    this.display = 'lcd';
    // Eye sensor: a small dark window with a bright rim, just below the eyepiece.
    this._rbox(10, 5, 0.8, 1.2, M.chrome, -19, 67.5, b - 0.3, 'eye-sensor', 0.2);
    this._rbox(8, 3.2, 1, 1, M.glass, -19, 67.5, b - 0.7, 'eye-sensor', 0.2);
    // VIEW MODE (rear diagram callout 33): on the right side of the viewfinder housing, up high.
    // The housing's right face is at x 12 and runs from z -21.6 to -15.6.
    this._button(2.4, 1.2, M.dark, 12, 86, b - 2, 'x+', 'view-mode', 'VIEW\nMODE');
    // Buttons and dials.
    this._button(3.6, 1.6, M.dark, -53, 66, b, 'z-', 'delete', 'DEL');
    this._button(3.6, 1.6, M.dark, -42, 66, b, 'z-', 'playback', '▶');
    this._button(4.6, 2, M.dark, 22, 71, b, 'z-', 'afon', 'AF\nON');
    // AEL, the focus stick and the selector form one column (manual callouts 38, 39, 42), left of
    // the thumb rest, which starts at x 45.5.
    this._button(4.2, 1.8, M.dark, 36, 59, b, 'z-', 'ael', 'AEL');
    this._button(3.8, 1.8, M.dark, 54, 66.5, b - 4.6, 'z-', 'q', 'Q');   // fully on the thumb rest (top edge y 71.5)
    this._button(1, 0.4, new T.MeshBasicMaterial({ color: 0x3fdc6a }), 61, 64, b - 4.6, 'z-', 'indicator-lamp');
    const rd = new T.Mesh(new T.CylinderGeometry(7.5, 7.5, 4.5, 40), new T.MeshStandardMaterial({ map: this.knurl, metalness: 0.6, roughness: 0.4, color: 0x9a9a9a }));
    rd.position.set(38, 72, -16); this._add(rd, 'rear-dial'); this.rearDial = rd;
    // Focus stick.
    this._button(5, 1, M.black, 36, 46, b, 'z-', 'focus-stick');
    this._button(2.8, 5, M.dark, 36, 46, b - 1, 'z-', 'focus-stick');
    // Selector: four arc buttons round MENU/OK. Each arc is drawn in its shape's x/y plane and then
    // turned half a turn about y to face backwards, which swaps shape left and right: so 'right'
    // (build +x, the grip side) is drawn at shape angle PI.
    const sel = new T.Group(); sel.position.set(37, 26, b); this.root.add(sel);
    [['up', -Math.PI / 2], ['right', Math.PI], ['down', Math.PI / 2], ['left', 0]].forEach(([dir, a]) => {
      const sh = new T.Shape(); sh.absarc(0, 0, 11.5, -a - 0.62, -a + 0.62, false); sh.absarc(0, 0, 7.4, -a + 0.62, -a - 0.62, true);
      const g = new T.ExtrudeGeometry(sh, { depth: 1.8, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelSegments: 2 });
      const m = new T.Mesh(g, M.dark.clone()); m.rotation.y = Math.PI; m.userData.id = 'selector'; m.userData.dir = dir;
      sel.add(m); this.parts.push(m); (this.byId.selector = this.byId.selector || []).push(m);
    });
    this._button(5.6, 2, M.dark, 37, 26, b, 'z-', 'menu-ok', 'MENU\nOK');
    this._button(3.6, 1.6, M.dark, 31, 9, b, 'z-', 'disp-back', 'DISP\nBACK');
  };

  // ---------- sides and bottom ----------
  Model.prototype._sides = function () {
    const M = this.mat;
    // Doors in a lighter grey than the leatherette, so they can be found on the black body.
    // _rbox's bevel pushes the body's side walls out to x ±66.25 and its base down to y -1.5,
    // so these parts sit just outside those faces, or they would be hidden inside the body.
    const door = new T.MeshStandardMaterial({ color: 0x3a3a3e, metalness: 0.2, roughness: 0.6 });
    const side = (x, id, w, h, y, z) => { const m = new T.Mesh(new T.BoxGeometry(1.4, h, w), door); m.position.set(x, y, z); return this._add(m, id); };
    // Two connector covers on the left (manual callout 12): microphone jack and remote release
    // behind the upper one, USB-C and HDMI behind the lower one.
    side(-66.6, 'ports', 18, 15, 56, -2);
    side(-66.6, 'ports', 18, 22, 35, -2);
    side(66.6, 'card-slots', 22, 40, 34, -3);
    [-1, 1].forEach(s => {
      const lug = new T.Mesh(new T.TorusGeometry(3.6, 1.1, 8, 20), M.chrome); lug.position.set(s * 66.5, 68, 3); lug.rotation.y = Math.PI / 2;
      this._add(lug, 'strap-clip');
    });
    const bat = new T.Mesh(new T.BoxGeometry(36, 1, 22), door); bat.position.set(36, -1.9, -1); this._add(bat, 'battery');
    const tri = new T.Mesh(new T.CylinderGeometry(5, 5, 1, 24), M.chrome); tri.position.set(-6, -1.9, 0); this._add(tri, 'tripod-mount');
  };

  // ---------- lens ----------
  // Rings from the mount forwards (lengths in mm). Order follows the lens's own layout.
  Model.LENS_LAYOUT = [
    ['base', 13], ['lens-aperture-ring', 10], ['gap', 2], ['lens-zoom-ring', 31], ['gap', 2],
    ['lens-focus-ring', 12], ['front', 16]
  ];
  Model.prototype._lens = function () {
    const M = this.mat;
    const lens = this.lens = new T.Group(); lens.position.set(-6, 38, 16.6); this.root.add(lens);
    let z = 0;
    const tube = (r, len, mat, id) => {
      const m = new T.Mesh(new T.CylinderGeometry(r, r, len, 64, 1, false), mat);
      m.rotation.x = Math.PI / 2; m.position.z = z + len / 2;
      if (id) this._add(m, id, lens); else lens.add(m);
      return m;
    };
    const ribMat = (rep) => { const t = this.ribs.clone(); t.needsUpdate = true; t.repeat.set(rep, 1); return new T.MeshStandardMaterial({ map: t, roughness: 0.9, metalness: 0.1 }); };
    // Mount ring.
    tube(29.5, 3, M.chrome, 'mount'); z += 3;
    for (const [part, len] of Model.LENS_LAYOUT) {
      if (part === 'base') {
        tube(34.6, len, M.black);
        // Aperture mode switch and O.I.S. switch behind the aperture ring, side by side round
        // the barrel at the same distance from the mount (lens diagram). The lens manual
        // doesn't say which side; they are drawn on the photographer's left.
        const sw = (id, zz, around) => {
          const wrap = new T.Group(); wrap.rotation.z = around; lens.add(wrap);
          const g = new T.Group(); g.position.set(-34.8, 0, zz);
          const plate = new T.Mesh(new T.BoxGeometry(1, 9, 5.5), M.black.clone()); g.add(plate);
          const knob = new T.Mesh(new T.BoxGeometry(2.2, 3.4, 3.2), M.metal.clone()); knob.position.x = -1; g.add(knob);
          [plate, knob].forEach(m => { m.userData.id = id; this.parts.push(m); (this.byId[id] = this.byId[id] || []).push(m); });
          wrap.add(g); return knob;
        };
        this.apSwitch = sw('lens-aperture-switch', z + 7, -0.3);   // upper
        this.oisSwitch = sw('lens-ois-switch', z + 7, 0.3);        // lower
      } else if (part === 'gap') {
        tube(36, len, M.black);
      } else if (part === 'front') {
        this.lensFrontZ = z;
        tube(36.4, len, M.black);
      } else {
        // Widest point of the lens is 75.7 mm (the zoom ring).
        const rep = part === 'lens-zoom-ring' ? 60 : 90;
        const ring = tube(part === 'lens-zoom-ring' ? 37.85 : part === 'lens-focus-ring' ? 37.2 : 36.6, len, ribMat(rep), part);
        if (part === 'lens-zoom-ring') this.zoomRing = ring;
        if (part === 'lens-aperture-ring') this.apRing = ring;
        if (part === 'lens-focus-ring') this.focusRing = ring;
      }
      z += len;
    }
    // Inner barrel that extends as you zoom, with the front glass.
    const inner = this.lensInner = new T.Group(); inner.position.z = z; lens.add(inner);
    const it = new T.Mesh(new T.CylinderGeometry(34.2, 34.2, 75, 64, 1, true), M.black.clone());
    it.rotation.x = Math.PI / 2; it.position.z = -37.5 + 10; inner.add(it);
    const lip = new T.Mesh(new T.TorusGeometry(34.2, 1.4, 10, 64), M.black.clone()); lip.position.z = 10; inner.add(lip);
    const face = new T.Mesh(new T.RingGeometry(29, 34.2, 64), new T.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.7 }));
    face.position.z = 9.6; inner.add(face);
    const glass = new T.Mesh(new T.SphereGeometry(80, 48, 16, 0, Math.PI * 2, 0, 0.38), M.glass.clone());
    // A shallow dome: the cap's pole is local y, which the rotation turns onto the lens axis, so the
    // flattening goes on y. Its base sits at z 10.2 and its top stays behind the filter glass (12.4).
    glass.rotation.x = Math.PI / 2; glass.scale.set(1, 0.3, 1); glass.position.z = 10.2 - 0.3 * 80 * Math.cos(0.38);
    inner.add(glass);
    // Hoya 67 mm UV filter screwed into the front: a thin black ring with clear glass.
    const filter = this.filter = new T.Group(); filter.position.z = 10; inner.add(filter);
    const fr = new T.Mesh(new T.CylinderGeometry(35.2, 35.2, 3.6, 64, 1, true), new T.MeshStandardMaterial({ color: 0x0e0e0e, metalness: 0.6, roughness: 0.35, side: T.DoubleSide }));
    fr.rotation.x = Math.PI / 2; fr.position.z = 1.8; filter.add(fr);
    const fl = new T.Mesh(new T.TorusGeometry(35.2, 0.8, 8, 64), fr.material); fl.position.z = 3.6; filter.add(fl);
    const fg = new T.Mesh(new T.CircleGeometry(34.4, 64), new T.MeshStandardMaterial({ color: 0x9fd6c8, metalness: 0.1, roughness: 0.02, transparent: true, opacity: 0.18 }));
    fg.position.z = 2.4; filter.add(fg);
    [fr, fl, fg].forEach(m => { m.userData.id = 'uv-filter'; this.parts.push(m); (this.byId['uv-filter'] = this.byId['uv-filter'] || []).push(m); });
    this.setFocal(18, true);
  };

  // ---------- state setters ----------
  Model.prototype.setDial = function (id, label, instant) {
    const d = this.dials[id]; if (!d) return;
    const i = d.labels.indexOf(label) >= 0 ? d.labels.indexOf(label) : this._labelIndex(id, label);
    if (i < 0) return;
    // In build space (angles from +x towards +z) the texture puts label i at -i*step, the index
    // mark sits at `index`, and turning the dial by t moves an angle a to a - t. So the label
    // reaches the mark when -i*step - t = index.
    d.target = -(d.index + i * d.step);
    if (instant) d.obj.rotation.y = d.target;
  };
  Model.prototype._labelIndex = function (id, label) {
    if (id === 'iso-dial') return E.ISO_DIAL.indexOf(label);
    return -1;
  };
  Model.prototype.setFocal = function (f, instant) {
    // The lens grows from 97.8 mm at 18 mm to 158 mm at 135 mm; spread linearly (approximate).
    this.focalTarget = (f - 18) / (135 - 18) * 60;
    if (instant && this.lensInner) this.lensInner.position.z = this.lensFrontZ + 16 + this.focalTarget;
    // Zooming in turns the ring clockwise as seen from behind (lens manual: right to zoom in).
    if (this.zoomRing) this.zoomRing.rotation.y = -(f - 18) / 117 * 1.6;
  };
  Model.prototype.setSwitch = function (id, on) {
    if (id === 'lens-aperture-switch' && this.apSwitch) this.apSwitch.position.y = on ? 2.2 : -2.2;
    if (id === 'lens-ois-switch' && this.oisSwitch) this.oisSwitch.position.y = on ? 2.2 : -2.2;
  };
  Model.prototype.setFocusMode = function (m) {
    // The decal puts S on the grip side (+x) and M away from it; tip the lever towards the letter.
    if (this.focusLever) this.focusLever.rotation.z = { S: -0.75, C: 0, M: 0.75 }[m] || 0;
  };
  Model.prototype.setTilt = function (t) { this.tiltTarget = { flat: 0, up: 1.45, down: -0.75 }[t] || 0; };
  Model.prototype.setLens = function (on) { this.lens.visible = on; };
  Model.prototype.setFilter = function (on) { if (this.filter) this.filter.visible = on; };
  Model.prototype.setColour = function (c) {
    this.colour = c;
    const col = c === 'black' ? 0x2b2b2b : 0xc8c8c4;
    this.mat.metal.color.setHex(col);
    this.topParts.forEach(m => m.material.color && m.material.color.setHex(col));
    Object.values(this.dials).forEach(d => d.obj.traverse(m => {
      if (!m.material) return;
      (Array.isArray(m.material) ? m.material : [m.material]).forEach(mm => { if (mm.map === this.knurl || !mm.map) mm.color.setHex(c === 'black' ? 0x3a3a3a : 0xffffff); else if (mm.map) mm.color.setHex(c === 'black' ? 0x555555 : 0xffffff); });
    }));
  };
  Model.prototype.screenUpdated = function () { this.screenTex.needsUpdate = true; };
  // Show another canvas (the camera screen) on the 3D LCD.
  Model.prototype.useScreen = function (canvas) { this.screenTex.image = canvas; this.screenTex.needsUpdate = true; };
  // Where the picture shows: 'lcd' (back screen) or 'evf' (viewfinder; the back screen goes dark).
  Model.prototype.setDisplay = function (where) {
    if (where === this.display) return;
    this.display = where;
    this.lcdScreen.material = where === 'evf' ? this.lcdOffMat : this.lcdOnMat;
    this.evfGlass.material = where === 'evf' ? this.evfImageMat : this.evfGlassMat;
    this._paint();
  };
  Model.prototype.spinWheel = function (id, dir) {
    const w = id === 'front-dial' ? this.frontDial : this.rearDial;
    if (w) w.rotation.y += dir * 0.35;
  };
  Model.prototype.press = function (id) {
    const ms = this.byId[id] || []; ms.forEach(m => { m.userData.pressT = performance.now(); });
  };

  // ---------- highlight, view, interaction ----------
  Model.prototype.highlight = function (id) {
    this.selected = id;
    this._paint();
  };
  Model.prototype._paint = function () {
    this.parts.forEach(m => {
      const id = m.userData.id;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      mats.forEach(mm => {
        if (!mm.emissive) return;
        const on = id === this.selected ? 0x9e2412 : id === this.hovered ? 0x3a3a3a : 0x000000;
        mm.emissive.setHex(on);
      });
    });
  };
  Model.prototype.view = function (name) {
    const v = VIEWS[name] || VIEWS.three;
    this.target.yaw = this._nearAngle(v[0], this.yaw); this.target.pitch = v[1];
    this.target.dist = name === 'top' || name === 'bottom' ? 300 : 330;
  };
  Model.prototype.show = function (id) {
    this.highlight(id);
    const face = PART_FACE[id]; if (face) this.view(face);
  };
  Model.prototype._nearAngle = function (a, ref) {
    while (a - ref > Math.PI) a -= 2 * Math.PI;
    while (ref - a > Math.PI) a += 2 * Math.PI;
    return a;
  };
  // Screen position of a part (for the floating label).
  Model.prototype.screenPos = function (id) {
    const ms = this.byId[id]; if (!ms || !ms.length) return null;
    const box = new T.Box3(); ms.forEach(m => box.expandByObject(m));
    const c = box.getCenter(new T.Vector3()).project(this.cam);
    if (c.z > 1) return null;
    const w = this.host.clientWidth, h = this.host.clientHeight;
    return { x: (c.x + 1) / 2 * w, y: (1 - c.y) / 2 * h };
  };

  Model.prototype._interaction = function () {
    const el = this.renderer.domElement, ray = new T.Raycaster(), v = new T.Vector2();
    let down = null, moved = 0;
    const pick = (e) => {
      const r = el.getBoundingClientRect();
      v.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(v, this.cam);
      const hit = ray.intersectObjects(this.parts.filter(p => p.visible && this._visibleChain(p)), false)[0];
      return hit ? hit.object : null;
    };
    const pointers = new Map(); let pinch0 = 0, dist0 = 0;
    el.addEventListener('pointerdown', e => {
      el.setPointerCapture(e.pointerId); pointers.set(e.pointerId, e);
      down = { x: e.clientX, y: e.clientY, yaw: this.target.yaw, pitch: this.target.pitch }; moved = 0;
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); dist0 = this.target.dist; }
    });
    el.addEventListener('pointermove', e => {
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, e);
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
        this.target.dist = Math.min(700, Math.max(150, dist0 * pinch0 / d)); moved = 99; return;
      }
      if (down) {
        const dx = e.clientX - down.x, dy = e.clientY - down.y; moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
        this.target.yaw = down.yaw - dx * 0.008;
        this.target.pitch = Math.max(-1.35, Math.min(1.35, down.pitch + dy * 0.008));
      } else if (e.pointerType === 'mouse') {
        const o = pick(e); const id = o ? o.userData.id : null;
        if (id !== this.hovered) { this.hovered = id; this._paint(); el.style.cursor = id ? 'pointer' : 'grab'; this.opts.onHover && this.opts.onHover(id, e); }
        else if (id && this.opts.onHover) this.opts.onHover(id, e);
      }
    });
    const up = e => {
      pointers.delete(e.pointerId);
      if (down && moved < 6 && pointers.size === 0) {
        const o = pick(e);
        if (o) this.opts.onPick(o.userData.id, { dir: o.userData.dir });
      }
      if (pointers.size === 0) down = null;
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); down = null; });
    el.addEventListener('pointerleave', () => { if (this.hovered) { this.hovered = null; this._paint(); this.opts.onHover && this.opts.onHover(null); } });
    el.addEventListener('wheel', e => { e.preventDefault(); this.target.dist = Math.min(700, Math.max(150, this.target.dist * (1 + Math.sign(e.deltaY) * 0.08))); }, { passive: false });
    el.style.touchAction = 'none'; el.style.cursor = 'grab';
  };
  Model.prototype._visibleChain = function (o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; };

  Model.prototype.resize = function () {
    const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false); this.cam.aspect = w / h;
    this.cam.fov = w / h < 1 ? 42 : 30; this.cam.updateProjectionMatrix();
  };

  Model.prototype._tick = function () {
    const k = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.16;
    this.yaw += (this.target.yaw - this.yaw) * k; this.pitch += (this.target.pitch - this.pitch) * k;
    this.dist += (this.target.dist - this.dist) * k;
    const cp = Math.cos(this.pitch);
    this.cam.position.set(Math.sin(this.yaw) * cp * this.dist, Math.sin(this.pitch) * this.dist, Math.cos(this.yaw) * cp * this.dist);
    this.cam.lookAt(0, 0, 0);
    Object.values(this.dials).forEach(d => { d.obj.rotation.y += (d.target - d.obj.rotation.y) * Math.max(k, 0.25); });
    if (this.lensInner) { const t = this.lensFrontZ + 16 + (this.focalTarget || 0); this.lensInner.position.z += (t - this.lensInner.position.z) * Math.max(k, 0.2); }
    if (this.lcdHinge) this.lcdHinge.rotation.x += ((this.tiltTarget || 0) - this.lcdHinge.rotation.x) * Math.max(k, 0.2);
    const now = performance.now();
    this.parts.forEach(m => { if (m.userData.pressT) { const p = (now - m.userData.pressT) / 180; m.scale.setScalar(p < 1 ? 0.92 + 0.08 * p : 1); if (p >= 1) m.userData.pressT = 0; } });
    if (this.opts.onFrame) this.opts.onFrame();
    this.renderer.render(this.scene, this.cam);
  };

  window.CameraModel = Model;
})();
