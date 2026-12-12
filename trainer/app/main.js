// Wires the trainer together: camera state, 3D model, camera screen, effects lab and the views.
{
  const E = window.Exposure, X = window.XT5 || {};
  const $ = s => document.querySelector(s);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MANUAL = 'https://fujifilm-dsc.com/en/manual/x-t5/';
  const STORE = 'xt5-trainer-v1';

  // ---------- data indexes ----------
  const CONTROLS = {}; (X.controls || []).forEach(c => { CONTROLS[c.id] = c; });
  const ITEMS = {};
  Object.entries(X.menus || {}).forEach(([mk, m]) => m.tabs.forEach(t => t.items.forEach(it => { ITEMS[it.id] = { item: it, tab: t, menu: m, key: mk }; })));
  const KIT = {}; (X.kit || []).forEach(k => { KIT[k.id] = k; });
  // Factory settings we are sure of; anything else shows blank until set.
  const DEFAULTS = { 'view-mode-setting': 'EYE SENSOR', 'image-quality': 'FINE', 'image-size': 'L 3:2', 'select-jpeg-heif': 'JPEG', 'film-simulation': 'PROVIA/STANDARD', 'white-balance': 'AUTO', 'dynamic-range': '100%', photometry: 'MULTI', 'shutter-type': 'MECHANICAL SHUTTER', 'grain-effect': 'OFF', 'color-chrome-effect': 'OFF', 'color-chrome-fx-blue': 'OFF', 'smooth-skin-effect': 'OFF', 'self-timer': 'OFF' };
  const DRIVE = ['PANO', 'ADV.', 'BKT', 'CH', 'CL', 'S', 'HDR'];
  const ZOOMS = [18, 23, 35, 55, 80, 135];

  // ---------- state ----------
  const fresh = () => ({
    power: true, stillMovie: 'STILL', shutterDial: 'A', shutterFine: 0, tTime: 2, isoDial: 'A', isoC: 640, autoIso: 'AUTO1',
    compDial: '0', compC: 0, drive: 'S', focusMode: 'S', apertureSwitch: 'ring', aperture: 5.6, focal: 35, ois: true,
    shift: 0, tilt: 'flat', lensOn: true, filter: true, scene: 'sun', focus: 'subject', support: 'hand', colour: 'silver', playViewMode: 'EYE SENSOR'
  });
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { saved = {}; }
  const st = Object.assign(fresh(), saved.state || {});
  const values = saved.values || {};
  let marks = saved.marks || {};        // menu ids set by the applied preset
  const progress = saved.progress || {}; // lesson and checklist ticks
  let appliedPreset = saved.preset || null;
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify({ state: st, values, marks, progress, preset: appliedPreset, lesson: saved.lesson })); } catch (e) { /* storage may be unavailable */ } };

  const app = {
    state: st, shots: [], labCanvas: $('#labc'),
    solved: null,
    valueOf: it => values[it.id] != null ? values[it.id] : (it.def || DEFAULTS[it.id] || (ITEMS[it.id] && ITEMS[it.id].item.def) || null),
    setValue: (id, v) => { values[id] = v; save(); afterMenuChange(id); },
    presetMark: id => !!marks[id],
    takePhoto: () => {
      const c = document.createElement('canvas'); c.width = 450; c.height = 300;
      c.getContext('2d').drawImage(app.labCanvas, 0, 0, 450, 300);
      const r = app.solved;
      app.shots.push({ img: c, mode: r.mode, shutter: r.shutterLabel, n: r.n, iso: r.iso, focal: st.focal, comp: r.comp });
      if (app.shots.length > 24) app.shots.shift();
    },
    recentre: () => { st.focus = 'subject'; changed(); },
    // VIEW MODE: the button steps through the modes of VIEW MODE SETTING (stored as that menu value).
    // Playback has its own, shorter list (EYE SENSOR, LCD ONLY, EVF ONLY), kept apart from shooting.
    viewMode: () => screen.ui.mode === 'play' ? st.playViewMode : shootViewMode(),
    cycleViewMode: () => {
      if (screen.ui.mode === 'play') { const i = PLAY_VIEW_MODES.indexOf(st.playViewMode); st.playViewMode = PLAY_VIEW_MODES[(i + 1) % PLAY_VIEW_MODES.length]; changed(); return; }
      const m = viewModes(), i = m.indexOf(shootViewMode()); app.setValue('view-mode-setting', m[(i + 1) % m.length]);
    },
    focusPoint: () => { const p = lab.targetPoint(st.focus, st.focal); return { x: p.x * 0.8, y: p.y * 0.8 }; }
  };

  // ---------- engines ----------
  // Declared before the model starts, because its first frame already calls frame().
  let selected = null, hovering = false, hoverT = 0;
  const lab = new window.Lab($('#labc'));
  const screen = new window.CameraScreen($('#lcd'), app);
  let model = null, modelError = '';
  if (window.THREE && window.CameraModel) {
    try {
      model = new window.CameraModel($('#three'), { onPick: (id, ex) => pick(id, ex), onHover: hover, onFrame: frame });
      model.useScreen($('#lcd'));
    } catch (e) { model = null; modelError = e && e.message ? ` (${e.message})` : ''; console.error(e); }
  }
  if (!model) $('#hint').textContent = (window.THREE ? 'The 3D view could not start here' + modelError : 'The 3D view needs an internet connection to load three.js') + '. Everything else works: use the buttons under the screen and the views above.';

  let dirty = true, screenDirty = true, labOut = null;
  function changed() { dirty = true; save(); }
  function solve() {
    const r = E.solve({ ...st, sceneEV: (window.Lab.SCENES.find(s => s.id === st.scene) || {}).ev || 15 });
    app.solved = r; return r;
  }
  function tick() {
    if (dirty) {
      dirty = false; const r = solve();
      labOut = lab.render({ focal: st.focal, n: r.n, t: r.t, iso: r.iso, error: r.error, focus: st.focus, scene: st.scene, support: st.support === 'tripod' ? 'tripod' : st.ois ? 'stab' : 'hand', filter: st.filter && st.lensOn });
      syncModel(); renderLabSide(); screenDirty = true;
    }
    const now = performance.now();
    if (screenDirty || now - screen.ui.flash < 300 || now - screen.ui.vm < 1700) {
      screenDirty = false; screen.draw();
      const where = displayWhere();
      if (model) { model.screenUpdated(); model.setDisplay(where); }
      const vm = app.viewMode(), badge = !st.power || vm === 'EYE SENSOR' ? '' : `${vm}: ${where === 'evf' ? 'in the viewfinder, back screen off' : 'on the back screen'}`;
      if (whereEl.textContent !== badge) whereEl.textContent = badge;
    }
    requestAnimationFrame(tick);
  }
  const whereEl = $('#where');
  function viewModes() {
    const e = ITEMS['view-mode-setting'];
    return e && e.item.options ? e.item.options.map(o => o.name) : ['EYE SENSOR', 'LCD ONLY', 'EVF ONLY'];
  }
  const PLAY_VIEW_MODES = ['EYE SENSOR', 'LCD ONLY', 'EVF ONLY'];
  function shootViewMode() { return app.valueOf({ id: 'view-mode-setting' }) || 'EYE SENSOR'; }
  // Which screen shows the picture. The trainer assumes your eye is away from the viewfinder, so
  // EYE SENSOR uses the back screen. EYE SENSOR + LCD IMAGE DISP. shoots through the viewfinder and
  // only reviews each new shot on the back screen; the trainer doesn't show that brief review.
  function displayWhere() {
    const vm = app.viewMode();
    if (!st.power || vm === 'EYE SENSOR' || vm === 'LCD ONLY') return 'lcd';   // switched off: the back screen carries the "camera is off" note
    return 'evf';
  }

  function syncModel() {
    if (!model) return;
    model.setDial('shutter-dial', st.shutterDial);
    model.setDial('iso-dial', st.isoDial === '10000' ? '10K' : st.isoDial === '12800' ? '12.8K' : st.isoDial);
    model.setDial('exp-comp-dial', st.compDial);
    model.setDial('drive-dial', st.drive);
    model.setDial('still-movie', st.stillMovie);
    model.setDial('on-off', st.power ? 'ON' : 'OFF');
    model.setSwitch('lens-aperture-switch', st.apertureSwitch === 'A');
    model.setSwitch('lens-ois-switch', st.ois);
    model.setFocusMode(st.focusMode);
    model.setFocal(st.focal);
    model.setTilt(st.tilt);
    model.setLens(st.lensOn);
    model.setFilter && model.setFilter(st.filter);
    if (model.colour !== st.colour) model.setColour(st.colour);
  }

  // ---------- "try it" controls on the cards ----------
  const fmtN = n => 'f/' + n;
  const TRY = {
    'shutter-dial': { opts: () => E.SHUTTER_DIAL, cur: () => st.shutterDial, set: v => { st.shutterDial = v; st.shutterFine = 0; } },
    'iso-dial': { opts: () => E.ISO_DIAL, cur: () => st.isoDial, set: v => { st.isoDial = v; } },
    'exp-comp-dial': { opts: () => E.COMP_DIAL, cur: () => st.compDial, set: v => { st.compDial = v; } },
    'drive-dial': { opts: () => DRIVE, cur: () => st.drive, set: v => { st.drive = v; } },
    'still-movie': { opts: () => ['STILL', 'MOVIE'], cur: () => st.stillMovie, set: v => { st.stillMovie = v; } },
    'on-off': { opts: () => ['ON', 'OFF'], cur: () => st.power ? 'ON' : 'OFF', set: v => { st.power = v === 'ON'; } },
    'focus-mode': { opts: () => ['S', 'C', 'M'], cur: () => st.focusMode, set: v => { st.focusMode = v; } },
    'lens-aperture-switch': { opts: () => ['A', 'Ring'], cur: () => st.apertureSwitch === 'A' ? 'A' : 'Ring', set: v => { st.apertureSwitch = v === 'A' ? 'A' : 'ring'; } },
    'lens-aperture-ring': { opts: () => E.APERTURES.map(fmtN), cur: () => fmtN(st.aperture), set: v => { st.aperture = +v.slice(2); }, note: () => st.apertureSwitch === 'A' ? 'The aperture mode switch is on A, so turning the ring does nothing. Set the switch to the ring symbol first.' : st.aperture < E.maxAperture(st.focal) ? `At ${st.focal} mm the widest the lens opens is f/${E.maxAperture(st.focal)}, so it uses that.` : '' },
    'lens-zoom-ring': { opts: () => ZOOMS.map(z => z + ' mm'), cur: () => st.focal + ' mm', set: v => { st.focal = parseInt(v, 10); } },
    'lens-ois-switch': { opts: () => ['ON', 'OFF'], cur: () => st.ois ? 'ON' : 'OFF', set: v => { st.ois = v === 'ON'; } },
    'view-mode': { opts: () => viewModes(), cur: () => shootViewMode(), set: v => { values['view-mode-setting'] = v; screen.ui.vm = performance.now(); },
      note: () => (!st.power ? 'The camera is off, so neither screen is lit.'
        : screen.ui.mode === 'play' ? `In playback the button has its own list (EYE SENSOR, LCD ONLY, EVF ONLY); playback is on ${st.playViewMode} now.`
          : displayWhere() === 'evf' ? 'The picture is in the viewfinder now: the back screen on the 3D camera has gone dark.' : 'The picture is on the back screen. In EYE SENSOR mode it would switch to the viewfinder when you lift the camera to your eye.')
        + ' These are the shooting modes. The trainer\'s button steps through all of them; on the camera you choose which ones it steps through with Q on VIEW MODE SETTING.' },
    lcd: { opts: () => ['Flat', 'Tilt up', 'Tilt down'], cur: () => ({ flat: 'Flat', up: 'Tilt up', down: 'Tilt down' })[st.tilt], set: v => { st.tilt = { Flat: 'flat', 'Tilt up': 'up', 'Tilt down': 'down' }[v]; } },
    mount: { opts: () => ['Lens on', 'Lens off'], cur: () => st.lensOn ? 'Lens on' : 'Lens off', set: v => { st.lensOn = v === 'Lens on'; } },
    'uv-filter': { opts: () => ['On the lens', 'Off'], cur: () => st.filter ? 'On the lens' : 'Off', set: v => { st.filter = v !== 'Off'; } },
    'rear-dial': { opts: () => ['◀ Turn left', 'Turn right ▶'], cur: () => '', set: v => dialTurn('rear-dial', v[0] === '◀' ? -1 : 1), note: () => rearRole() },
    'front-dial': { opts: () => ['◀ Turn left', 'Turn right ▶'], cur: () => '', set: v => dialTurn('front-dial', v[0] === '◀' ? -1 : 1), note: () => frontRole() }
  };
  TRY['lens-release'] = TRY.mount;
  const BUTTONS = ['menu-ok', 'disp-back', 'q', 'playback', 'delete', 'focus-stick', 'shutter-button', 'afon', 'ael', 'fn1', 'fn2', 'view-mode'];

  function rearRole() {
    if (screen.ui.mode === 'menu') return 'In the menus the rear command dial scrolls through the items.';
    const m = app.solved.mode;
    if (st.shutterDial === 'T') return 'Shutter dial on T: the rear dial picks the long exposure time.';
    if (m === 'P') return 'In P the rear dial is program shift: it swaps between pairs of aperture and shutter speed that give the same brightness.';
    if (m === 'S' || m === 'M') return 'With a speed set on the shutter dial, the rear dial fine-tunes it in 1/3 stops.';
    return 'In A mode the rear dial has no exposure job by default; pressing it zooms in to check focus (FOCUS CHECK).';
  }
  function frontRole() {
    if (st.compDial === 'C') return 'Exposure compensation dial on C: the front dial sets compensation from -5 to +5.';
    if (st.isoDial === 'C') return 'ISO dial on C: the front dial picks the ISO, including the extended values 64–100 and 25600–51200.';
    return 'Set the ISO dial or the exposure compensation dial to C and the front dial takes over that setting.';
  }
  function dialTurn(id, d) {
    model && model.spinWheel(id, d);
    if (id === 'rear-dial') {
      if (screen.ui.mode === 'menu') { pressButton('selector', d > 0 ? 'down' : 'up'); return; }
      const m = app.solved.mode;
      if (st.shutterDial === 'T') { const longs = E.SHUTTERS.filter(s => s[1] >= 1 / 2); const i = Math.max(0, longs.findIndex(s => Math.abs(s[1] - st.tTime) < 1e-6)); st.tTime = longs[Math.max(0, Math.min(longs.length - 1, i + d))][1]; }
      else if (m === 'P') st.shift = Math.max(-9, Math.min(9, st.shift + d));
      else if (m === 'S' || m === 'M') st.shutterFine = Math.max(-2, Math.min(2, st.shutterFine - d));
    } else {
      if (st.compDial === 'C') st.compC = Math.max(-5, Math.min(5, Math.round((st.compC + d / 3) * 3) / 3));
      else if (st.isoDial === 'C') { const i = E.ISOS.indexOf(E.snapIso(st.isoC)); st.isoC = E.ISOS[Math.max(0, Math.min(E.ISOS.length - 1, i + d))]; }
    }
  }

  // ---------- picking, pressing, cards ----------
  function pick(id, ex) {
    if (id === 'selector' || BUTTONS.includes(id)) { pressButton(id, ex && ex.dir); return; }
    showControl(id);
  }
  function pressButton(id, dir) {
    model && model.press(id);
    const item = screen.press(id, dir);
    screenDirty = true;
    if (item && (screen.ui.mode === 'menu' || screen.ui.mode === 'q')) showItem(item.id, true);
    else showControl(id, true);
    if (id === 'shutter-button') changed();
  }
  function showControl(id, quiet) {
    selected = id;
    if (model) { quiet ? model.highlight(id) : model.show(id); }
    const c = CONTROLS[id] || (KIT[id] && kitAsControl(KIT[id])) || { id, name: id, what: '' };
    let h = `<h2>${esc(c.name)}</h2>`;
    if (c.where) h += `<p class="path">${esc(c.where)}</p>`;
    if (c.what) h += `<p>${esc(c.what)}</p>`;
    h += tryHtml(id);
    if (c.positions && c.positions.length) h += `<dl>${c.positions.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`;
    if (c.effect) h += `<h3>What it changes</h3><p>${esc(c.effect)}</p>`;
    if (c.watch) h += `<h3>Watch out for</h3><ul>${c.watch.map(w => `<li>${esc(w)}</li>`).join('')}</ul>`;
    if (c.start) h += `<h3>Suggested start<small>advice, not from the manual</small></h3><p class="advice">${esc(c.start)}</p>`;
    if (c.pixel) h += `<h3>On your Pixel</h3><p>${esc(c.pixel)}</p>`;
    h += meta(c.lesson, c.manual ? MANUAL + c.manual : c.link);
    $('#card').innerHTML = h;
    bindTry();
  }
  function kitAsControl(k) { return { name: k.name, where: 'Screws onto the front of the lens (67 mm thread)', what: k.what + ' ' + (k.why || ''), watch: k.watch, link: k.link }; }
  function tryHtml(id) {
    if (TRY[id]) {
      const t = TRY[id], cur = t.cur(), note = t.note ? t.note() : '';
      return `<div class="try" data-try="${esc(id)}">${t.opts().map(o => `<button class="chip small" aria-pressed="${o === cur}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>${note ? `<p class="note">${esc(note)}</p>` : ''}`;
    }
    if (id === 'selector') return `<div class="try" data-press="selector">${['left', 'up', 'down', 'right'].map(d => `<button class="chip small" data-d="${d}">${{ left: '◀', up: '▲', down: '▼', right: '▶' }[d]}</button>`).join('')}</div>`;
    if (BUTTONS.includes(id)) return `<div class="try" data-press="${esc(id)}"><button class="chip small">Press it</button></div>`;
    return '';
  }
  function bindTry() {
    document.querySelectorAll('#card [data-try] button').forEach(b => b.addEventListener('click', () => {
      const id = b.parentElement.dataset.try; TRY[id].set(b.dataset.v); changed(); screenDirty = true; showControl(id, true);
    }));
    document.querySelectorAll('#card [data-press] button').forEach(b => b.addEventListener('click', () => pressButton(b.parentElement.dataset.press, b.dataset.d)));
    document.querySelectorAll('#card [data-opt]').forEach(b => b.addEventListener('click', () => { app.setValue(b.dataset.item, b.dataset.opt); }));
  }
  function meta(lesson, link) {
    const bits = [];
    if (lesson != null) {
      const l = (X.lessons || []).find(q => q.n === +lesson);
      bits.push(`<a href="#lessons/${esc(lesson)}">Practised in lesson ${esc(lesson)}${l ? ': ' + esc(l.title) : ''}</a>`);
    }
    if (link) bits.push(`<a href="${esc(link)}" target="_blank" rel="noopener">${link.includes('fujifilm-dsc') ? 'Official manual page' : 'Official page'} ↗</a>`);
    return bits.length ? `<p class="meta">${bits.join(' · ')}</p>` : '';
  }
  function showItem(id, fromScreen) {
    const e = ITEMS[id]; if (!e) return;
    const it = e.item, cur = app.valueOf(it);
    if (!fromScreen) { screen.goTo(id); screenDirty = true; }
    model && model.highlight('lcd');
    let h = `<h2>${esc(it.name)}</h2><p class="path">${esc(e.menu.name)} › ${esc(e.tab.name)}</p>`;
    if (it.what) h += `<p>${esc(it.what)}</p>`;
    if (it.options && it.options.length) {
      h += `<h3>Options</h3><div class="try">${it.options.map(o => `<button class="chip small" data-item="${esc(it.id)}" data-opt="${esc(o.name)}" aria-pressed="${o.name === cur}" title="${esc(o.note || '')}">${esc(o.name)}</button>`).join('')}</div>`;
      const notes = it.options.filter(o => o.note);
      if (notes.length) h += `<dl>${notes.map(o => `<dt>${esc(o.name)}</dt><dd>${esc(o.note)}</dd>`).join('')}</dl>`;
    } else if (cur) h += `<p><b>Set to:</b> ${esc(cur)}</p>`;
    if (marks[id]) h += `<p class="advice"><b>${esc(presetName(appliedPreset))} preset:</b> ${esc(marks[id].v)}. ${esc(marks[id].why || '')}</p>`;
    if (it.effect) h += `<h3>What it changes</h3><p>${esc(it.effect)}</p>`;
    if (it.start) h += `<h3>Suggested start<small>advice, not from the manual</small></h3><p class="advice">${esc(it.start)}</p>`;
    if (it.pixel) h += `<h3>On your Pixel</h3><p>${esc(it.pixel)}</p>`;
    h += meta(it.lesson, MANUAL + e.tab.manual + (it.anchor ? '#' + it.anchor : ''));
    $('#card').innerHTML = h; bindTry();
  }
  function afterMenuChange(id) {
    screenDirty = true;
    if (id === 'film-simulation' || id === 'image-quality') dirty = true;
    const sel = ITEMS[id]; if (sel && $('#card h2') && $('#card h2').textContent === sel.item.name) showItem(id, true);
  }

  function hover(id, e) {
    const tag = $('#tag');
    if (!id || !e) { if (!selected) tag.style.display = 'none'; return; }
    const r = $('#three').getBoundingClientRect();
    const name = (CONTROLS[id] || KIT[id] || { name: id }).name;
    tag.textContent = name; tag.className = 'tag'; tag.style.display = 'block';
    tag.style.left = (e.clientX - r.left) + 'px'; tag.style.top = (e.clientY - r.top) + 'px';
    hovering = true; clearTimeout(hoverT); hoverT = setTimeout(() => { hovering = false; }, 1200);
  }
  function frame() {
    if (hovering || !selected || !model) return;
    const p = model.screenPos(selected), tag = $('#tag');
    if (!p) { tag.style.display = 'none'; return; }
    tag.textContent = (CONTROLS[selected] || KIT[selected] || { name: selected }).name; tag.className = 'tag sel'; tag.style.display = 'block';
    tag.style.left = p.x + 'px'; tag.style.top = p.y + 'px';
  }

  // Pad under the screen, view buttons, keyboard.
  $('#pad').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pressButton(b.dataset.b, b.dataset.d); });
  $('#views').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !model) return;
    if (b.id === 'colour') { st.colour = st.colour === 'silver' ? 'black' : 'silver'; b.textContent = st.colour === 'silver' ? 'Black body' : 'Silver body'; changed(); return; }
    model.view(b.dataset.v);
  });
  $('#colour').textContent = st.colour === 'silver' ? 'Black body' : 'Silver body';
  $('#lcd').addEventListener('click', e => {
    const r = e.target.getBoundingClientRect();
    const it = screen.click((e.clientX - r.left) / r.width * 720, (e.clientY - r.top) / r.height * 480);
    screenDirty = true; if (it) showItem(it.id, true);
  });
  document.addEventListener('keydown', e => {
    if (!location.hash.startsWith('#camera') && location.hash) return;
    if (e.target.closest('input,textarea,select')) return;
    const k = { ArrowUp: ['selector', 'up'], ArrowDown: ['selector', 'down'], ArrowLeft: ['selector', 'left'], ArrowRight: ['selector', 'right'], Enter: ['menu-ok'], Escape: ['disp-back'], Backspace: ['disp-back'], q: ['q'], p: ['playback'], ' ': ['shutter-button'] }[e.key];
    if (k) { e.preventDefault(); pressButton(k[0], k[1]); }
  });

  // ---------- effects lab ----------
  const SCENES = window.Lab.SCENES;
  const TARGET_NAMES = { flowers: 'Flowers (1.5 m)', subject: 'Person (4 m)', lights: 'String lights (10 m)', cyclist: 'Cyclist (12 m)', trees: 'Trees (30 m)', city: 'Skyline (far)' };
  const chips = (key, list, cur, label) => `<div class="row">${list.map(v => { const [val, txt, dis] = Array.isArray(v) ? v : [v, v]; return `<button class="chip small" data-k="${key}" data-v="${esc(val)}" aria-pressed="${String(val) === String(cur)}"${dis ? ' disabled' : ''}>${esc(txt)}</button>`; }).join('')}</div>${label ? `<p class="note">${label}</p>` : ''}`;
  const MODE_TEXT = { P: 'Program: the camera picks both aperture and shutter speed.', A: 'Aperture priority: you set the aperture, the camera picks the shutter speed.', S: 'Shutter priority: you set the shutter speed, the camera picks the aperture.', M: 'Manual: you set both; the scale shows how bright the result will be.' };
  function renderLabSide() {
    const r = app.solved, wide = E.maxAperture(st.focal);
    $('#modeline').innerHTML = `<b>${r.mode}</b>${esc(MODE_TEXT[r.mode])} ${esc(r.shutterLabel)} · f/${r.n} · ISO ${r.iso}${r.warn.n || r.warn.t ? ' · <span style="color:#ff7a6a">outside what the camera can do: red on screen</span>' : ''}`;
    const side = $('#labside');
    side.innerHTML = `
      <div class="ctl"><h3>Light</h3>${chips('scene', SCENES.map(s => [s.id, s.name]), st.scene)}</div>
      <div class="ctl"><h3>Shutter speed dial</h3>${chips('shutterDial', E.SHUTTER_DIAL.filter(v => v !== 'B'), st.shutterDial)}</div>
      <div class="ctl"><h3>Aperture</h3>${chips('apertureSwitch', [['A', 'Switch on A'], ['ring', 'Switch on ring']], st.apertureSwitch)}
        ${chips('aperture', E.APERTURES.map(a => [a, 'f/' + a, a < wide]), st.aperture, st.apertureSwitch === 'A' ? 'The switch is on A, so the camera picks the aperture.' : `Widest at ${st.focal} mm: f/${wide}.`)}</div>
      <div class="ctl"><h3>ISO dial</h3>${chips('isoDial', E.ISO_DIAL.filter(v => v !== 'C').slice().reverse().filter(v => v !== 'A').concat(['A']), st.isoDial)}
        ${st.isoDial === 'A' ? chips('autoIso', ['AUTO1', 'AUTO2', 'AUTO3'], st.autoIso, 'Auto ISO maximums: AUTO1 800, AUTO2 3200, AUTO3 12800 (camera defaults).') : ''}</div>
      <div class="ctl"><h3>Exposure compensation dial</h3>${chips('compDial', E.COMP_DIAL.filter(v => v !== 'C').filter((v, i) => i % 1 === 0), st.compDial, r.mode === 'M' && st.isoDial !== 'A' ? 'In M with a fixed ISO the dial has no effect.' : '')}</div>
      <div class="ctl"><h3>Zoom: ${st.focal} mm <span class="note">(like ${Math.round(st.focal * 1.5)} mm on full frame)</span></h3><input type="range" id="zoom" min="18" max="135" step="1" value="${st.focal}" aria-label="Zoom"></div>
      <div class="ctl"><h3>Focus on</h3>${chips('focus', Object.keys(TARGET_NAMES).map(k => [k, TARGET_NAMES[k]]), st.focus)}</div>
      <div class="ctl"><h3>Holding the camera</h3>${chips('support', [['hand', 'Hand-held'], ['tripod', 'Tripod']], st.support)}${chips('ois', [['true', 'OIS on'], ['false', 'OIS off']], String(st.ois))}</div>
      <div class="ctl"><h3>UV filter</h3>${chips('filter', [['true', 'On the lens'], ['false', 'Off']], String(st.filter), 'Watch the string lights at dusk or night with it on.')}</div>`;
    side.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.k, v = b.dataset.v;
      if (k === 'aperture') st.aperture = +v;
      else if (k === 'ois' || k === 'filter') st[k] = v === 'true';
      else st[k] = v;
      if (k === 'shutterDial') st.shutterFine = 0;
      changed();
    }));
    const z = $('#zoom'); z.addEventListener('input', () => { st.focal = +z.value; changed(); });
    renderReads();
  }
  function renderReads() {
    const r = app.solved, o = labOut; if (!o) return;
    const bar = (v, max) => `<div class="bar"><i style="width:${Math.min(100, v / max * 100).toFixed(0)}%"></i></div>`;
    const exp = r.error;
    const expTxt = Math.abs(exp) < 0.2 ? 'Right on the meter' : `${Math.abs(exp).toFixed(1)} stops ${exp > 0 ? 'brighter' : 'darker'} than the meter's choice`;
    const dof = o.dof, far = dof.far === Infinity ? 'infinity' : dof.far.toFixed(dof.far < 10 ? 2 : 0) + ' m';
    const bg = o.blur.city || 0, mo = o.motion || 0, sh = o.shake || 0;
    const safe = E.safeHandheld(st.focal), stab = st.ois && st.support !== 'tripod';
    const noise = r.iso <= 400 ? 'Clean' : r.iso <= 1600 ? 'Very fine grain' : r.iso <= 6400 ? 'Visible grain in shadows' : 'Heavy grain';
    $('#reads').innerHTML = [
      ['Exposure', expTxt, bar(Math.abs(exp), 3)],
      ['In focus', `${dof.near.toFixed(dof.near < 10 ? 2 : 0)} m to ${far}`, `<span>Focused at ${o.focusM >= 300 ? 'the far skyline' : o.focusM + ' m'}. Smaller f-number, longer zoom or closer focus = thinner.</span>`],
      ['Background blur', bg < 1 ? 'Sharp' : bg < 6 ? 'Slightly soft' : bg < 20 ? 'Soft' : 'Very soft', `${bar(bg, 40)}<span>The far skyline is ${bg.toFixed(0)} px wide blur discs at this size.</span>`],
      ['Cyclist', mo < 1.5 ? 'Frozen' : mo < 8 ? 'Slight motion blur' : 'Streaked', `${bar(mo, 40)}<span>Moves ${mo.toFixed(0)} px while the shutter is open.</span>`],
      ['Camera shake', st.support === 'tripod' ? 'None (tripod)' : sh < 1 ? 'Sharp' : sh < 3 ? 'At risk' : 'Blurred', `<span>Rule of thumb without stabilisation: 1/${Math.round(1 / safe)} s or faster here.${stab ? ' OIS buys about 5 stops (lens rating).' : ''}</span>`],
      ['Noise', `${noise} (ISO ${r.iso})`, bar(Math.log2(r.iso / 125), 7)]
    ].map(([a, b, c]) => `<div class="read"><span>${a}</span><b>${esc(b)}</b>${c}</div>`).join('');
  }
  $('#labc').addEventListener('click', e => {
    const r = e.target.getBoundingClientRect();
    st.focus = lab.hit((e.clientX - r.left) / r.width * 900, (e.clientY - r.top) / r.height * 600); changed();
  });

  // ---------- presets ----------
  function presetName(id) { const p = (X.presets || []).find(q => q.id === id); return p ? p.name : 'Preset'; }
  function renderPresets(openId) {
    const P = (X.presets || []).slice().sort((a, b) => a.bank.localeCompare(b.bank)), host = $('#presets-host');
    const p = P.find(q => q.id === openId);
    if (!p) {
      host.innerHTML = `<h2>Presets for what you shoot</h2>
        <p class="lead">Each preset is a starting point for one kind of photography. Pick one to see every setting with the reason for it, apply it to the trainer to look through the menus, and tick each setting off as you copy it to your camera. The menu settings can be saved in one of the camera's seven custom-settings banks (C1–C7); the dials and switches stay physical, so the dial rows are things you turn each time.</p>
        <div class="grid">${P.map(q => `<button class="tile" data-p="${esc(q.id)}"><span class="k">${esc(q.bank)}</span><h3>${esc(q.name)}</h3><p>${esc(q.summary)}</p><p class="note">${ticks(q)} of ${q.dials.length + (q.altDials ? q.altDials.dials.length : 0) + q.menu.length} copied to the camera</p></button>`).join('')}</div>
        ${X.presetNotes ? `<h3 style="margin-top:28px">Saving them on the camera</h3><ol>${X.presetNotes.map(n => `<li>${esc(n)}</li>`).join('')}</ol>` : ''}`;
      host.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { location.hash = 'presets'; renderPresets(b.dataset.p); window.scrollTo(0, 0); }));
      return;
    }
    const row = (kind, id, label, where, v, why, i) => {
      const key = `p:${p.id}:${kind}:${i}`;
      return `<tr><td><input type="checkbox" data-tick="${key}" ${progress[key] ? 'checked' : ''} aria-label="Done on my camera"></td><td>${esc(label)}<small>${esc(where)}</small></td><td class="v">${esc(v)}</td><td>${esc(why)}</td><td><button class="chip small" data-show="${kind}:${esc(id)}">Show</button></td></tr>`;
    };
    host.innerHTML = `<p><button class="chip small" id="pback">◀ All presets</button></p>
      <h2>${esc(p.name)} <span class="k" style="color:var(--accent);font-size:.6em">${esc(p.bank)}</span></h2>
      <p class="lead">${esc(p.summary)}</p>
      <p><button class="btn" id="papply">${appliedPreset === p.id ? 'Applied to the trainer' : 'Apply to the trainer'}${p.altDials ? ` (${esc(p.dialsTitle || 'first dial set')})` : ''}</button>
      ${p.altDials ? `<button class="btn ghost" id="papply2">Apply with the “${esc(p.altDials.title)}” dials</button>` : ''}
      <button class="btn ghost" id="pclear">Clear ticks</button></p>
      ${[[p.dials, p.dialsTitle, 'control'], ...(p.altDials ? [[p.altDials.dials, p.altDials.title, 'control2']] : [])].map(([list, title, kind]) => `
      <h3 style="margin-top:22px">Dials and switches${title ? `: ${esc(title)}` : ''} <span class="note">turn these each time; banks don't store them</span></h3>
      <div class="scroll"><table><thead><tr><th>Done</th><th>Control</th><th>Set to</th><th>Why</th><th></th></tr></thead><tbody>
      ${list.map((d, i) => row(kind, d.control, (CONTROLS[d.control] || { name: d.control }).name, (CONTROLS[d.control] || {}).where || '', d.v, d.why, i)).join('')}</tbody></table></div>`).join('')}
      <h3 style="margin-top:22px">Menu settings <span class="note">save these in bank ${esc(p.bank)}</span></h3>
      <div class="scroll"><table><thead><tr><th>Done</th><th>Setting</th><th>Set to</th><th>Why</th><th></th></tr></thead><tbody>
      ${p.menu.map((m, i) => { const e = ITEMS[m.id]; return row('menu', m.id, e ? e.item.name : m.id, (e ? e.tab.name : '') + (m.once ? ' · set once, not stored in the bank' : ''), m.v, m.why, i); }).join('')}</tbody></table></div>
      ${p.tips ? `<h3 style="margin-top:22px">In the field</h3><ul>${p.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      <p class="note">These are starting points (advice), not rules: change anything that doesn't suit how you shoot.</p>`;
    $('#pback').addEventListener('click', () => renderPresets());
    $('#papply').addEventListener('click', () => { applyPreset(p); renderPresets(p.id); });
    if ($('#papply2')) $('#papply2').addEventListener('click', () => { applyPreset(p, true); renderPresets(p.id); });
    $('#pclear').addEventListener('click', () => { Object.keys(progress).filter(k => k.startsWith(`p:${p.id}:`)).forEach(k => delete progress[k]); save(); renderPresets(p.id); });
    host.querySelectorAll('[data-tick]').forEach(c => c.addEventListener('change', () => { progress[c.dataset.tick] = c.checked; save(); }));
    host.querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', () => showFromLink(b.dataset.show)));
  }
  function ticks(p) { return Object.keys(progress).filter(k => k.startsWith(`p:${p.id}:`) && progress[k]).length; }
  const DIAL_SET = {
    'shutter-dial': v => { st.shutterDial = v; st.shutterFine = 0; }, 'iso-dial': v => { st.isoDial = v; }, 'exp-comp-dial': v => { st.compDial = v; },
    'drive-dial': v => { st.drive = v; }, 'focus-mode': v => { st.focusMode = v; }, 'lens-aperture-switch': v => { st.apertureSwitch = v === 'A' ? 'A' : 'ring'; },
    'lens-aperture-ring': v => { const n = parseFloat(String(v).replace('f/', '')); if (n) st.aperture = n; }, 'lens-ois-switch': v => { st.ois = v === 'ON'; },
    'lens-zoom-ring': v => { const n = parseInt(v, 10); if (n) st.focal = n; }
  };
  function applyPreset(p, alt) {
    (alt && p.altDials ? p.altDials.dials : p.dials).forEach(d => { const f = DIAL_SET[d.control]; if (f && d.set !== false) f(d.set != null ? d.set : d.v); });
    // A setting listed twice (e.g. the CH and CL burst rates) shows both values.
    marks = {}; p.menu.forEach(m => {
      const both = marks[m.id] ? `${marks[m.id].v} · ${m.v}` : m.v;
      values[m.id] = both; marks[m.id] = { v: both, why: marks[m.id] ? `${marks[m.id].why} ${m.why}` : m.why };
    });
    if (p.scene) st.scene = p.scene;
    // The lab's auto ISO follows the preset's ISO AUTO SETTING (AUTO1/2/3).
    const ia = p.menu.find(m => m.id === 'iso-auto-setting'); if (ia && /^AUTO[123]/.test(ia.v)) st.autoIso = ia.v.slice(0, 5);
    appliedPreset = p.id; screenDirty = true; changed();
  }

  // ---------- lessons ----------
  let lessonOpen = saved.lesson != null ? saved.lesson : 0;
  function renderLessons() {
    const L = X.lessons || [], host = $('#lessons-host');
    const l = L.find(q => q.n === lessonOpen) || L[0]; if (!l) { host.innerHTML = '<p>No lessons loaded.</p>'; return; }
    const done = n => progress['l:' + n];
    const steps = l.steps || [], stepsDone = stepCount(l);
    const stepHtml = s => {
      const key = stepKey(l.n, s), shows = showsOf(s);
      // One "Show me" per thing the step talks about; each is marked once you have looked at it.
      const btns = shows.map((sh, i) => `<button class="chip small${progress[key + ':' + i] ? ' seen' : ''}" data-show="${esc(sh)}" data-step="${key}" data-i="${i}">${shows.length > 1 ? 'Show ' + esc(showName(sh)) : 'Show me'}</button>`).join('');
      return `<li${progress[key] ? ' class="done"' : ''}><input type="checkbox" data-stepdone="${key}" ${progress[key] ? 'checked' : ''} aria-label="Done"><p>${esc(s.text)}</p>${btns ? `<span class="shows">${btns}</span>` : ''}</li>`;
    };
    host.innerHTML = `<div class="lessons"><nav aria-label="Lessons">${L.map(q => { const k = stepCount(q), n = (q.steps || []).length; return `<button data-l="${q.n}" aria-current="${q.n === l.n}"><span class="n">${q.n}</span>${esc(q.title)}${done(q.n) ? ' ✓' : k ? ` <small>${k}/${n}</small>` : ''}</button>`; }).join('')}</nav>
      <div><h2>${esc(l.n + '. ' + l.title)}</h2><p class="lead">${esc(l.goal)}</p>
      ${l.pixel ? `<p class="advice"><b>On your Pixel:</b> ${esc(l.pixel)}</p>` : ''}
      ${steps.length ? `<h3>Learn it <span class="note">${stepsDone} of ${steps.length} done${stepsDone ? ' · <button class="linkish" id="lclear">clear ticks</button>' : ''}</span></h3><ol class="steps">${steps.map(stepHtml).join('')}</ol>` : `<p class="note">${esc(l.later || 'Written after the debrief of the lesson before it, so it builds on what you found.')}</p>`}
      ${l.assignment ? `<h3 style="margin-top:22px">Go and shoot</h3><ol>${l.assignment.map(a => `<li>${esc(a)}</li>`).join('')}</ol>` : ''}
      ${l.check ? `<h3>Bring back</h3><ul>${l.check.map(a => `<li>${esc(a)}</li>`).join('')}</ul>` : ''}
      ${l.steps && l.steps.length ? `<p><label><input type="checkbox" id="ldone" ${done(l.n) ? 'checked' : ''}> I've done this lesson</label></p>` : ''}</div></div>`;
    host.querySelectorAll('[data-l]').forEach(b => b.addEventListener('click', () => openLesson(+b.dataset.l)));
    host.querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', () => {
      // Looking at every part a step names ticks the step.
      const key = b.dataset.step, s = steps.find(q => stepKey(l.n, q) === key);
      progress[key + ':' + b.dataset.i] = true;
      if (s && showsOf(s).every((_, i) => progress[key + ':' + i])) progress[key] = true;
      save(); showFromLink(b.dataset.show);
    }));
    host.querySelectorAll('[data-stepdone]').forEach(c => c.addEventListener('change', () => {
      // The step tick and its "seen" marks move together, so unticking really resets the step.
      const key = c.dataset.stepdone, s = steps.find(q => stepKey(l.n, q) === key);
      progress[key] = c.checked;
      if (s) showsOf(s).forEach((_, i) => { if (c.checked) progress[key + ':' + i] = true; else delete progress[key + ':' + i]; });
      save(); renderLessons();
      const again = host.querySelector(`[data-stepdone="${key}"]`); if (again) again.focus();   // keep keyboard focus after the re-render
    }));
    const lc = $('#lclear'); if (lc) lc.addEventListener('click', () => { const pre = `l:${l.n}:`; Object.keys(progress).filter(k => k.startsWith(pre)).forEach(k => delete progress[k]); save(); renderLessons(); });
    const d = $('#ldone'); if (d) d.addEventListener('change', () => { progress['l:' + l.n] = d.checked; save(); renderLessons(); });
  }
  // The address carries the lesson (#lessons/4), so links work in a new tab and with Back.
  function openLesson(n) { if (location.hash !== '#lessons/' + n) location.hash = 'lessons/' + n; else renderLessons(); window.scrollTo(0, 0); }
  // A step's ticks are keyed by its text, so rewording a step clears its tick but adding steps doesn't move others.
  function stepKey(n, s) { let h = 5381; for (let i = 0; i < s.text.length; i++) h = ((h << 5) + h + s.text.charCodeAt(i)) | 0; return `l:${n}:${(h >>> 0).toString(36)}`; }
  function showsOf(s) { return s.show ? [].concat(s.show) : []; }
  function stepCount(l) { return (l.steps || []).filter(s => progress[stepKey(l.n, s)]).length; }
  function showName(sh) { const [kind, id] = sh.split(':'); const c = kind === 'control' && CONTROLS[id]; return c ? c.name.replace(/ button$/, '') : id; }
  // "control:id", "menu:id", "lab:…", "view:front", "kit:id"
  function showFromLink(s) {
    const [kind, id] = s.split(':');
    if (kind === 'lab') { location.hash = 'lab'; if (id && id !== 'all') { const k = id.split('='); if (k[1] != null) { st[k[0]] = isNaN(+k[1]) ? k[1] : +k[1]; changed(); } } return; }
    location.hash = 'camera';
    setTimeout(() => {
      if (kind === 'menu') showItem(id);
      else if (kind === 'view') model && model.view(id);
      else showControl(id);
    }, 30);
  }

  // ---------- kit ----------
  function renderKit() {
    const K = X.kit || [];
    $('#kit-host').innerHTML = `<h2>Your kit</h2><p class="lead">What each accessory is for, how to use it, and what to watch out for.</p>
      <div class="grid">${K.map(k => `<div class="tile"><h3>${esc(k.name)}</h3><p style="color:var(--ink)">${esc(k.what)}</p>
        ${k.why ? `<p>${esc(k.why)}</p>` : ''}
        ${k.how && k.how.length ? `<h4>How</h4><ul>${k.how.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${k.watch && k.watch.length ? `<h4>Watch out for</h4><ul>${k.watch.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${k.id === 'uv-filter' ? `<p><button class="chip small" data-show="control:uv-filter">Show it on the camera</button> <button class="chip small" data-show="lab:scene=night">See the ghosting at night</button></p>` : ''}
        ${k.link ? `<p class="note"><a href="${esc(k.link)}" target="_blank" rel="noopener">Official page ↗</a></p>` : ''}</div>`).join('')}</div>`;
    $('#kit-host').querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', () => { if (b.dataset.show === 'lab:scene=night') { st.filter = true; st.focal = 35; st.focus = 'subject'; } showFromLink(b.dataset.show); }));
  }

  // ---------- my photos ----------
  function renderPhotos() { if (window.PhotoStats) window.PhotoStats.mount($('#photos-host')); else $('#photos-host').innerHTML = '<h2>My photos</h2><p>The photo reader did not load.</p>'; }

  // ---------- routing ----------
  const VIEWS = ['camera', 'lab', 'presets', 'lessons', 'kit', 'photos'];
  const rendered = {};
  function route() {
    const [h, arg] = location.hash.slice(1).split('/');
    const v = VIEWS.includes(h) ? h : 'camera';
    if (v === 'lessons' && arg != null && (X.lessons || []).some(q => q.n === +arg)) { lessonOpen = +arg; saved.lesson = lessonOpen; save(); }
    VIEWS.forEach(n => $('#v-' + n).classList.toggle('on', n === v));
    document.querySelectorAll('#tabs a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + v ? 'page' : 'false'));
    if (v === 'camera' && model) setTimeout(() => model.resize(), 0);
    if (v === 'presets' && !rendered.presets) { renderPresets(); rendered.presets = true; }
    if (v === 'lessons') renderLessons();
    if (v === 'kit' && !rendered.kit) { renderKit(); rendered.kit = true; }
    if (v === 'photos' && !rendered.photos) { renderPhotos(); rendered.photos = true; }
  }
  window.addEventListener('hashchange', route);
  document.querySelectorAll('#tabs a').forEach(a => a.addEventListener('click', () => { if (a.getAttribute('href') === '#presets') { rendered.presets = false; } }));

  route();
  showControl('shutter-dial', true);
  requestAnimationFrame(tick);
}
