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
  // The icon each menu tab sits under in the camera's menu (data/menu-icons.js).
  const ICON_OF = {}; ((X.menuIcons && X.menuIcons.icons) || []).forEach(ic => ic.tabs.forEach(t => { ICON_OF[t] = ic; }));
  // The photo menu's tab ids in the camera's order: down the column of icons, then down the wrench's folders.
  const PHOTO_TABS = ((X.menuIcons && X.menuIcons.columns.shooting) || []).flatMap(id => X.menuIcons.icons.filter(ic => ic.id === id).flatMap(ic => ic.tabs));
  const KIT = {}; (X.kit || []).forEach(k => { KIT[k.id] = k; });
  const CREATIVE = (X.creative && X.creative.shots) || [];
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
  const progress = saved.progress || {}; // lesson and checklist ticks
  // A preset that has been removed since the last visit counts as not applied, so its marks go too. Its ticks
  // stay in progress, where nothing shows them.
  let appliedPreset = (X.presets || []).some(p => p.id === saved.preset) ? saved.preset : null;
  let marks = appliedPreset && saved.marks || {};   // menu ids set by the applied preset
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
    recentre: () => { st.focus = window.Lab.scene(st.scene).focus; changed(); },
    // VIEW MODE: the button steps through the modes of VIEW MODE SETTING (stored as that menu value).
    // Playback has its own, shorter list (EYE SENSOR, LCD ONLY, EVF ONLY), kept apart from shooting.
    viewMode: () => screen.ui.mode === 'play' ? st.playViewMode : shootViewMode(),
    cycleViewMode: () => {
      if (screen.ui.mode === 'play') { const i = PLAY_VIEW_MODES.indexOf(st.playViewMode); st.playViewMode = PLAY_VIEW_MODES[(i + 1) % PLAY_VIEW_MODES.length]; changed(); return; }
      const m = viewModes(), i = m.indexOf(shootViewMode()); app.setValue('view-mode-setting', m[(i + 1) % m.length]);
    },
    focusPoint: () => { const p = lab.targetPoint(st.focus, st.focal, st.scene); return { x: p.x * 0.8, y: p.y * 0.8, inFrame: p.inFrame }; }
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
    const r = E.solve({ ...st, sceneEV: window.Lab.scene(st.scene).ev });
    app.solved = r; return r;
  }
  function tick() {
    if (dirty) {
      dirty = false; sceneNow(); const r = solve();
      labOut = lab.render({ focal: st.focal, n: r.n, t: r.t, iso: r.iso, error: r.error, focus: st.focus, scene: st.scene, support: st.support === 'tripod' ? 'tripod' : st.ois ? 'stab' : 'hand', filter: st.filter && st.lensOn }, { fast: labDrag });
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
    if (item && (screen.ui.mode === 'menu' || screen.ui.mode === 'q')) showFromScreen(item);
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
  // What the camera screen has highlighted: an icon in the menu's icon column, a folder under the
  // wrench, or a menu item.
  function showFromScreen(item) {
    const u = screen.ui, inMenu = u.mode === 'menu' && !u.open;
    if (inMenu && u.col === 'tabs') showMenuIcon();
    else if (inMenu && u.col === 'folders') showMenuFolder();
    else showItem(item.id, true);
  }
  // Small copies of the menu icons in the card, drawn by the same code as the camera screen.
  function paintIcons(root = '#card') {
    document.querySelectorAll(root + ' canvas[data-icon]').forEach(c => {
      const g = c.getContext('2d'), s = c.width;
      g.fillStyle = '#1b1b1d'; g.fillRect(0, 0, s, s);
      window.CameraScreen.drawIcon(g, c.dataset.icon, s / 2, s / 2, s * 0.62, '#fff', '#1b1b1d');
    });
  }
  // How to open the menu an icon is in: MENU/OK, or ▶ first for the icon only the playback menu has.
  const menuKey = ic => !X.menuIcons || X.menuIcons.columns.shooting.includes(ic.id) ? 'MENU/OK' : '▶, then MENU/OK';
  const iconCanvas = (ic, size) => ic.id ? `<canvas class="micon${size < 60 ? ' sm' : ''}" width="${size}" height="${size}" data-icon="${esc(ic.id)}" aria-hidden="true"></canvas>` : '';
  // A tab's settings, each with what it does and a link to its own card. They fold away, so the wrench's
  // card stays short.
  const settingsList = (t, open) => `<details class="mlist"${open ? ' open' : ''}><summary>What each of its ${t.items.length} settings does</summary>`
    + `<dl class="mlist">${t.items.map(it => `<dt><button class="linkish" data-goto="${esc(it.id)}">${esc(it.name)}</button></dt><dd>${esc(it.what || '')}</dd>`).join('')}</dl></details>`;
  const bindGoto = () => document.querySelectorAll('#card [data-goto]').forEach(b => b.addEventListener('click', () => showItem(b.dataset.goto)));
  // The card for the highlighted icon: what its tab holds, and each item in it with what the item does.
  // For the wrench, each of its folders: the folder the cursor is in starts open.
  function showMenuIcon() {
    const g = screen.currentGroup(); if (!g) return;
    const ic = g.icon, one = g.tabs.length === 1, t0 = g.tabs[0];
    model && model.highlight('lcd');
    let h = `<h2 class="mihead">${iconCanvas(ic, 88)}<span>${esc(one ? t0.name : ic.name || ic.label)}</span></h2>`;
    h += `<p class="path">${esc(menuKey(ic))} › the icon that shows ${esc(ic.look)}</p>`;
    if (!one && ic.what) h += `<p>${esc(ic.what)}</p>`;
    const first = screen.firstTab(screen.groupIndex());
    g.tabs.forEach((t, i) => {
      if (!one) h += `<h3>${esc(t.name)}</h3>`;
      if (t.what) h += `<p>${esc(t.what)}</p>`;
      h += settingsList(t, one || first + i === screen.ui.tab);
    });
    if (X.menuIcons && X.menuIcons.my && screen.ui.set !== 'playback') h += `<p class="note">${esc(X.menuIcons.my)}</p>`;
    const link = one ? t0.manual : ic.manual;
    h += meta(null, link ? MANUAL + link : null);
    $('#card').innerHTML = h; paintIcons(); bindGoto();
  }
  // The card for the highlighted folder under the wrench: what the folder is for, and its settings.
  function showMenuFolder() {
    const g = screen.currentGroup(), t = screen.current().tab; if (!g || !t) return;
    model && model.highlight('lcd');
    let h = `<h2 class="mihead">${iconCanvas(g.icon, 88)}<span>${esc(t.name)}</span></h2>`;
    h += `<p class="path">${esc(menuKey(g.icon))} › <button class="linkish" data-icon-card>${iconCanvas(g.icon, 44)}${esc(g.icon.label)}</button> › ${esc(t.name)}</p>`;
    if (t.what) h += `<p>${esc(t.what)}</p>`;
    h += settingsList(t, true);
    h += meta(null, t.manual ? MANUAL + t.manual : null);
    $('#card').innerHTML = h; paintIcons(); bindGoto();
    $('#card [data-icon-card]').addEventListener('click', () => { screen.goTo(t.items[0].id); screen.ui.col = 'tabs'; screenDirty = true; showMenuIcon(); });
  }
  function showItem(id, fromScreen) {
    const e = ITEMS[id]; if (!e) return;
    const it = e.item, cur = app.valueOf(it), ic = ICON_OF[e.tab.id];
    if (!fromScreen) { screen.goTo(id); screenDirty = true; }
    model && model.highlight('lcd');
    // Where it is on the camera: MENU/OK, then the icon (a tap opens the icon's card), then the tab, which
    // under the wrench is a folder (a tap opens the folder's card).
    const tabName = ic && ic.tabs.length > 1 ? `<button class="linkish" data-folder-card>${esc(e.tab.name)}</button>` : esc(e.tab.name);
    const where = ic ? `${esc(menuKey(ic))} › <button class="linkish" data-icon-card="${esc(id)}">${iconCanvas(ic, 44)}${esc(ic.label)}</button> › ${tabName}` : `${esc(e.menu.name)} › ${esc(e.tab.name)}`;
    let h = `<h2>${esc(it.name)}</h2><p class="path">${where}</p>`;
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
    const usedBy = CREATIVE.filter(s => s.menu.some(m => m.id === id));
    if (usedBy.length) h += `<h3>Creative shots that use it</h3><p>${usedBy.map(s => `<a href="#creative/${esc(s.id)}">${esc(s.name)}</a>`).join(' · ')}</p>`;
    h += meta(it.lesson, MANUAL + e.tab.manual + (it.anchor ? '#' + it.anchor : ''));
    $('#card').innerHTML = h; bindTry(); paintIcons();
    const back = $('#card [data-icon-card]');
    if (back) back.addEventListener('click', () => { screen.goTo(id); screen.ui.col = 'tabs'; screenDirty = true; showMenuIcon(); });
    const folder = $('#card [data-folder-card]');
    if (folder) folder.addEventListener('click', () => { screen.goTo(id); screen.ui.col = 'folders'; screenDirty = true; showMenuFolder(); });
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
    screenDirty = true; if (it) showFromScreen(it);
  });
  // Was focus moved with the Tab key? A mouse click also leaves a button focused, but then Enter and Space
  // should still work the camera.
  let tabbed = false;
  document.addEventListener('pointerdown', () => { tabbed = false; }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Tab') tabbed = true;
    if (!location.hash.startsWith('#camera') && location.hash) return;
    if (e.target.closest('input,textarea,select')) return;
    // Enter and Space belong to a card's own links and fold-outs, and to any button or link reached with Tab.
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('button,summary,a') && (tabbed || e.target.closest('#card'))) return;
    const k = { ArrowUp: ['selector', 'up'], ArrowDown: ['selector', 'down'], ArrowLeft: ['selector', 'left'], ArrowRight: ['selector', 'right'], Enter: ['menu-ok'], Escape: ['disp-back'], Backspace: ['disp-back'], q: ['q'], p: ['playback'], ' ': ['shutter-button'] }[e.key];
    if (k) { e.preventDefault(); pressButton(k[0], k[1]); }
  });

  // ---------- effects lab ----------
  // The side panel is built once (and again only when the scene changes) and then updated in place,
  // so a slider is never replaced while it is being dragged. While a slider is held the picture is
  // drawn at half size; letting go draws it sharp.
  const LabEng = window.Lab;
  const chips = (key, list, cur) => `<div class="row">${list.map(v => { const [val, txt] = Array.isArray(v) ? v : [v, v]; return `<button class="chip small" data-k="${key}" data-v="${esc(val)}" aria-pressed="${String(val) === String(cur)}">${esc(txt)}</button>`; }).join('')}</div>`;
  const MODE_TEXT = { P: 'Program: the camera picks both aperture and shutter speed.', A: 'Aperture priority: you set the aperture, the camera picks the shutter speed.', S: 'Shutter priority: you set the shutter speed, the camera picks the aperture.', M: 'Manual: you set both; the scale shows how bright the result will be.' };
  // Slider stops, left to right. Shutter speeds run slow to fast; T covers the long exposures.
  const SHUTTER_STOPS = [30, 15, 8, 4, 2].map(s => ({ dial: 'T', tTime: s, label: s + ' s' }))
    .concat(['1', '2', '4', '8', '15', '30', '60', '125', '250X', '500', '1000', '2000', '4000', '8000'].map(d => ({ dial: d, label: d === '1' ? '1 s' : '1/' + d.replace('X', '') + ' s' })));
  const ISO_STOPS = E.ISO_DIAL.filter(v => /^\d+$/.test(v)).map(Number).sort((a, b) => a - b);
  const COMP_STOPS = E.COMP_DIAL.filter(v => v !== 'C').slice().reverse();
  const nearestIdx = (list, val, f) => { let b = 0; list.forEach((x, i) => { if (Math.abs(Math.log2(f(x)) - Math.log2(val)) < Math.abs(Math.log2(f(list[b])) - Math.log2(val))) b = i; }); return b; };
  const shutterSecs = s => s.dial === 'T' ? s.tTime : 1 / +s.dial.replace('X', '');
  // whyRef: the lab slider last pressed, so renderWhy can keep it still on screen (see there).
  // shotNote: the shot whose note shows. It changes only when a shot button is pressed or the scene changes,
  // never while a slider moves: the note sits above the sliders, so showing or hiding it would move them.
  let labDrag = false, builtFor = '', whyRef = null, shotNote = null;
  function sceneNow() { const sc = LabEng.scene(st.scene); if (sc.id !== st.scene) st.scene = sc.id; if (!sc.targets[st.focus]) st.focus = sc.focus; return sc; }
  function presetBank(id) { const p = (X.presets || []).find(q => q.id === id); return p ? p.bank : ''; }
  function buildLabSide() {
    const sc = sceneNow(), park = LabEng.SCENES.filter(s => s.group === 'park'), others = LabEng.SCENES.filter(s => s.group !== 'park' && !s.hidden);
    const recipe = CREATIVE.find(s => s.lab === sc.id);   // the Creative tab's page for this scene
    builtFor = sc.id;
    const match = (sc.shots || []).find(shotOn); shotNote = match ? match.id : null;
    const tile = (id, name, tag, on) => `<button class="scene-tile" data-scene="${esc(id)}" aria-pressed="${on}"><b>${esc(name)}</b>${tag ? `<span>${esc(tag)}</span>` : ''}</button>`;
    const slider = (id, label, n, tog) => `<div class="sl" data-sl="${id}"><span class="sl-label">${label}</span>${tog ? `<button class="tog" data-tog="${id}" title="Let the camera choose" aria-label="${label}: let the camera choose">A</button>` : '<span></span>'}<input type="range" min="0" max="${n - 1}" step="1" aria-label="${label}"><output></output></div>`;
    // Rebuilding replaces the button that was just pressed: remember it, so keyboard focus can return.
    const ae = document.activeElement, inSide = ae && $('#labside').contains(ae);
    const refocus = inSide && ae.dataset.scene != null ? `[data-scene="${CSS.escape(ae.dataset.scene)}"]` : inSide && ae.dataset.k ? `[data-k="${CSS.escape(ae.dataset.k)}"][data-v="${CSS.escape(ae.dataset.v)}"]` : '';
    $('#labside').innerHTML = `
      <section class="lab-sec"><h3>Scene</h3>
        <div class="scenes">${tile(park[0] ? (park.find(s => s.id === st.parkLight) || park[0]).id : '', 'Park', 'every distance', sc.group === 'park')}${others.map(s => tile(s.id, s.name, presetBank(s.preset) ? presetBank(s.preset) + ' preset' : s.tag || '', s.id === sc.id)).join('')}</div>
        ${sc.group === 'park' ? `<div class="sub"><span class="sub-label">Light</span>${chips('scene', park.map(s => [s.id, s.light]), sc.id)}</div>` : ''}
        <p class="note" id="lab-blurb"></p>${recipe ? `<p class="note"><a href="#creative/${esc(recipe.id)}">How to take it with your camera: ${esc(recipe.name)}</a></p>` : ''}
        ${(sc.shots || []).length ? `<div class="sub"><span class="sub-label">Try a shot</span><div class="row">${sc.shots.map(s => `<button class="chip small" data-shot="${esc(s.id)}" aria-pressed="false">${esc(s.name)}</button>`).join('')}</div></div>
        <div class="note advice" id="lab-shot" hidden></div>` : ''}</section>
      <section class="lab-sec"><h3>Exposure <span class="mode-badge" id="lab-mode"></span></h3>
        ${slider('shutter', 'Shutter', SHUTTER_STOPS.length, true)}
        ${slider('aperture', 'Aperture', E.APERTURES.length, true)}
        ${slider('iso', 'ISO', ISO_STOPS.length, true)}
        <div class="sub" id="lab-autoiso"><span class="sub-label">Auto ISO limit</span>${chips('autoIso', Object.entries(E.AUTO_ISO).map(([k, max]) => [k, `${k} · ${max}`]), st.autoIso)}</div>
        ${slider('comp', 'Exp. comp.', COMP_STOPS.length, false)}
        <div class="lab-why" id="lab-why" hidden><div id="lab-why-text"></div><button class="chip small" id="lab-comp-zero">Set exp. comp. to ±0</button> <button class="chip small" id="lab-all-a">Put shutter, aperture and ISO on A</button></div>
        <p class="note" id="lab-expnote"></p></section>
      <section class="lab-sec"><h3>Lens</h3>
        <div class="sl" data-sl="zoom"><span class="sl-label">Zoom</span><span></span><input type="range" min="18" max="135" step="1" aria-label="Zoom"><output></output></div>
        <div class="sub"><span class="sub-label">Focus on</span>${chips('focus', Object.entries(sc.targets).map(([k, t]) => [k, t.label]), st.focus)}</div>
        <p class="note">Or tap the picture to focus there.</p></section>
      <section class="lab-sec"><h3>Holding it</h3>
        <div class="toggles">${chips('support', [['hand', 'Hand-held'], ['tripod', 'Tripod']], st.support)}${chips('ois', [['true', 'OIS on'], ['false', 'OIS off']], String(st.ois))}${chips('filter', [['true', 'UV filter on'], ['false', 'Filter off']], String(st.filter))}</div>
        <p class="note">The UV filter shows ghosts of bright lights in dark scenes.</p></section>`;
    const side = $('#labside');
    side.querySelectorAll('[data-scene]').forEach(b => b.addEventListener('click', () => { setScene(b.dataset.scene); }));
    side.querySelectorAll('[data-shot]').forEach(b => b.addEventListener('click', () => {
      const s = (sceneNow().shots || []).find(x => x.id === b.dataset.shot); if (s) { Object.assign(st, shotState(s)); shotNote = s.id; changed(); }
    }));
    side.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.k, v = b.dataset.v;
      if (k === 'scene') { setScene(v); return; }
      if (k === 'ois' || k === 'filter') st[k] = v === 'true'; else st[k] = v;
      changed();
    }));
    side.querySelectorAll('[data-tog]').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.tog, on = b.getAttribute('aria-pressed') === 'true', r = app.solved;
      // Turning A off keeps the value the camera had chosen, as a starting point.
      if (k === 'shutter') { if (on) setShutterStop(SHUTTER_STOPS[nearestIdx(SHUTTER_STOPS, r.t, shutterSecs)]); else st.shutterDial = 'A'; }
      if (k === 'aperture') { if (on) { st.apertureSwitch = 'ring'; st.aperture = E.snapAperture(r.n); } else st.apertureSwitch = 'A'; }
      if (k === 'iso') { if (on) st.isoDial = String(ISO_STOPS[nearestIdx(ISO_STOPS, r.iso, x => x)]); else st.isoDial = 'A'; }
      changed();
    }));
    // Each button in the "why" box hides itself once it has done its job, so keyboard focus moves to the
    // control it changed. scrollIntoView brings that into whichever box scrolls (the side panel on a laptop,
    // the page in one column); then the page scrolls it clear of the sticky header and the pinned lab picture.
    const focusClear = el => {
      el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' });
      const cover = Math.max(...['header', '.labpic'].map(s => { const e = $(s); return e && getComputedStyle(e).position === 'sticky' ? e.getBoundingClientRect().bottom : 0; }));
      const r = el.getBoundingClientRect();
      if (r.top < cover + 8 || r.bottom > innerHeight) window.scrollBy(0, r.top - cover - 8);
    };
    $('#lab-all-a').addEventListener('click', () => {
      st.shutterDial = 'A'; st.apertureSwitch = 'A'; st.isoDial = 'A'; changed();
      focusClear(side.querySelector('[data-tog="shutter"]'));
    });
    $('#lab-comp-zero').addEventListener('click', () => { st.compDial = '0'; changed(); focusClear(side.querySelector('[data-sl="comp"] input')); });
    side.querySelectorAll('[data-sl] input').forEach(inp => {
      const id = inp.parentElement.dataset.sl;
      inp.addEventListener('pointerdown', e => { if (e.button === 0) { labDrag = true; whyRef = inp; } });
      inp.addEventListener('input', () => {
        const i = +inp.value;
        if (id === 'shutter') setShutterStop(SHUTTER_STOPS[i]);
        if (id === 'aperture') { st.apertureSwitch = 'ring'; st.aperture = E.APERTURES[i]; }
        if (id === 'iso') st.isoDial = String(ISO_STOPS[i]);
        if (id === 'comp') st.compDial = COMP_STOPS[i];
        if (id === 'zoom') st.focal = i;
        changed();
      });
    });
    if (refocus) { const b = side.querySelector(refocus); if (b) b.focus({ preventScroll: true }); }
  }
  function setShutterStop(s) { st.shutterDial = s.dial; st.shutterFine = 0; if (s.tTime) st.tTime = s.tTime; }
  function setScene(id) {
    const prev = LabEng.scene(st.scene), sc = LabEng.scene(id); st.scene = sc.id; if (sc.group === 'park') st.parkLight = sc.id;
    // A new place opens on its own subject; changing the light in the park keeps what you focused on.
    if ((sc.id !== prev.id && !(sc.group === 'park' && prev.group === 'park')) || !sc.targets[st.focus]) st.focus = sc.focus;
    changed();
  }
  // Shots: a scene can suggest a few shots to try (`shots` in the scene, see app/scenes/README.md). A shot
  // sets the exposure, the lens and how the camera is held, so it comes out the same whatever was set before.
  // The UV filter is left as it is: it is kit on the lens, not a setting. The button stays pressed while the
  // settings still match the shot.
  function shotState({ set: q }) {
    const o = { shutterDial: q.shutter, shutterFine: 0, apertureSwitch: q.aperture === 'A' ? 'A' : 'ring', isoDial: String(q.iso),
      compDial: q.comp || '0', shift: 0, focal: q.focal, focus: q.focus, support: q.support || 'hand', ois: q.support !== 'tripod' };
    if (q.shutter === 'T') o.tTime = q.t;
    if (q.aperture !== 'A') o.aperture = q.aperture;
    if (q.iso === 'A') o.autoIso = q.autoIso || 'AUTO1';
    return o;
  }
  const shotOn = s => Object.entries(shotState(s)).every(([k, v]) => st[k] === v);
  // How to set the shot on the camera, written from the same values, so the two can't disagree.
  function shotCamera({ set: q }) {
    const wide = E.maxAperture(q.focal), lim = q.autoIso || 'AUTO1';
    const parts = [
      q.shutter === 'T' ? `shutter dial on T, with ${q.t}${NBSP}s set on the rear command dial` : `shutter dial on ${q.shutter}`,
      q.aperture === 'A' ? 'aperture mode switch on A' : q.aperture <= wide ? `aperture ring fully open (f/${wide} at ${q.focal}${NBSP}mm)` : `aperture ring at f/${q.aperture}`,
      q.iso === 'A' ? `ISO dial on A with ${lim} (MAX. SENSITIVITY ${E.AUTO_ISO[lim]})` : `ISO dial on ${q.iso}`,
      `exposure compensation dial on ${q.comp ? compTxt(E.compValue(q.comp)) : '0'}`,
      `zoom at ${q.focal}${NBSP}mm`,
      q.support === 'tripod' ? 'on a tripod with O.I.S. OFF' : 'hand-held with O.I.S. ON'
    ];
    return `On the camera (${E.mode({ shutterDial: q.shutter, apertureSwitch: q.aperture === 'A' ? 'A' : 'ring' })} mode): ${parts.join(', ')}.`;
  }
  // Letting go of a slider (or losing the pointer to another window) draws the picture sharp again.
  const endDrag = () => { if (labDrag) { labDrag = false; dirty = true; } };
  ['pointerup', 'pointercancel', 'blur'].forEach(ev => addEventListener(ev, endDrag));
  function renderLabSide() {
    const r = app.solved, sc = sceneNow(), wide = E.maxAperture(st.focal);
    if (builtFor !== sc.id || !$('#labside .lab-sec')) buildLabSide();
    $('#modeline').innerHTML = `<b>${r.mode}</b>${esc(MODE_TEXT[r.mode])} ${esc(r.shutterLabel)} · f/${r.n} · ISO ${r.iso}${r.warn.n || r.warn.t ? ' · <span style="color:#ff7a6a">outside what the camera can do: red on screen</span>' : ''}`;
    const side = $('#labside');
    side.querySelectorAll('[data-k]').forEach(b => {
      const k = b.dataset.k, cur = k === 'scene' ? st.scene : k === 'ois' || k === 'filter' ? String(st[k]) : st[k];
      b.setAttribute('aria-pressed', String(b.dataset.v === String(cur)));
    });
    $('#lab-blurb').textContent = `${sc.light ? sc.light + '. ' : ''}${sc.blurb || ''}`;
    const shots = sc.shots || [], shotNow = shots.find(shotOn), noted = shots.find(s => s.id === shotNote), sn = $('#lab-shot');
    side.querySelectorAll('[data-shot]').forEach(b => b.setAttribute('aria-pressed', String(!!shotNow && b.dataset.shot === shotNow.id)));
    if (sn && sn.dataset.noted !== (noted ? noted.id : '')) {
      sn.dataset.noted = noted ? noted.id : ''; sn.hidden = !noted;
      sn.innerHTML = noted ? `<p><b>${esc(noted.name)}</b> (advice). ${esc(noted.why)}</p><p>${esc(shotCamera(noted))}</p>` : '';
    }
    $('#lab-mode').textContent = r.mode;
    // Each slider shows the value in use; with A on, that is the camera's choice (shown dimmed).
    const set = (id, idx, text, auto, min) => {
      const box = side.querySelector(`[data-sl="${id}"]`), inp = box.querySelector('input');
      if (min != null) inp.min = min;
      if (!(labDrag && document.activeElement === inp)) inp.value = idx;
      box.querySelector('output').textContent = text;
      inp.setAttribute('aria-valuetext', auto ? `${text}, set by the camera` : text);
      box.classList.toggle('auto', !!auto);
      const tog = box.querySelector('.tog'); if (tog) tog.setAttribute('aria-pressed', String(!!auto));
    };
    const tIdx = st.shutterDial === 'T' ? SHUTTER_STOPS.findIndex(s => s.dial === 'T' && s.tTime === st.tTime) : st.shutterDial === 'A' || st.shutterDial === 'B' ? -1 : SHUTTER_STOPS.findIndex(s => s.dial === st.shutterDial && !s.tTime);
    set('shutter', tIdx >= 0 && !st.shutterFine ? tIdx : nearestIdx(SHUTTER_STOPS, r.t, shutterSecs), r.shutterLabel, st.shutterDial === 'A');
    set('aperture', E.APERTURES.indexOf(E.snapAperture(r.n)), `f/${r.n}`, st.apertureSwitch === 'A', E.APERTURES.indexOf(wide));
    // Auto ISO can't go above the limit chosen below the slider (AUTO1 stops at 800): say when it's there.
    const atMax = st.isoDial === 'A' && r.iso >= (E.AUTO_ISO[st.autoIso] || 800);
    set('iso', nearestIdx(ISO_STOPS, r.iso, x => x), `ISO ${r.iso}`, st.isoDial === 'A');
    const isoBox = side.querySelector('[data-sl="iso"]');
    isoBox.classList.toggle('atmax', atMax);
    if (atMax) isoBox.querySelector('input').setAttribute('aria-valuetext', `ISO ${r.iso}, set by the camera, at the Auto ISO limit`);
    // On C the rear dial sets the compensation (st.compC, in stops): show that value, dimmed.
    const ci = COMP_STOPS.indexOf(st.compDial), onC = st.compDial === 'C';
    set('comp', onC ? nearestIdx(COMP_STOPS, 2 ** (st.compC || 0), v => 2 ** E.compValue(v)) : ci >= 0 ? ci : COMP_STOPS.indexOf('0'), onC ? `C ${compTxt(st.compC || 0)}` : st.compDial === '0' ? '±0' : st.compDial, onC);
    set('zoom', st.focal, `${st.focal} mm`, false);
    $('#lab-autoiso').hidden = st.isoDial !== 'A';
    $('#lab-expnote').textContent = (r.mode === 'M' && st.isoDial !== 'A' ? 'In M with a fixed ISO the compensation dial has no effect. ' : '')
      + (st.apertureSwitch === 'A' ? '' : `Widest aperture at ${st.focal} mm: f/${wide}. `) + `${st.focal} mm frames like ${Math.round(st.focal * 1.5)} mm on full frame.`;
    renderWhy(r, sc, wide);
    renderReads();
  }
  // Putting a setting on A can leave the picture worse, as on the camera: auto ISO stops at its limit
  // (AUTO1: 800), and the camera fixes the brightness with a slower shutter even when that blurs. When the
  // picture misses the brightness it should have, or the camera's shutter speed blurs it, say why and
  // what would help. Say too when exposure compensation is what makes the picture dark or bright.
  // Exposure compensation as the dial reads: +1⅔, −⅓, ±0.
  function compTxt(c) { const s = Math.round(Math.abs(c) * 3), w = Math.floor(s / 3), f = ['', '⅓', '⅔'][s % 3]; return s ? (c > 0 ? '+' : '−') + (w || '') + f : '±0'; }
  // A shutter speed inside a sentence: 1/6 s, 30 s, 15 min, B.
  // NBSP, a no-break space, keeps "1/60 s" on one line.
  const NBSP = String.fromCharCode(160);
  const sayT = l => l.startsWith('1/') ? `${l}${NBSP}s` : l.endsWith('"') ? `${l.slice(0, -1)}${NBSP}s` : l;
  function renderWhy(r, sc, wide) {
    // While a slider is dragged the box keeps its last text: it sits above the Zoom slider, so growing or
    // shrinking mid-drag would move that slider under the finger. It catches up when the drag ends.
    const box = $('#lab-why'), o = labOut; if (!box || labDrag) return;
    // How the picture would come out with program shift set back to 0 (only P uses the shift).
    const unshifted = () => E.solve({ ...st, shift: 0, sceneEV: window.Lab.scene(st.scene).ev });
    const autoT = st.shutterDial === 'A', autoN = st.apertureSwitch === 'A', autoI = st.isoDial === 'A';
    const isoMax = E.AUTO_ISO[st.autoIso] || 800, raiseLimit = autoI && r.iso >= isoMax && st.autoIso !== 'AUTO3';
    const list = (a, w) => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${w} ${a[a.length - 1]}`;
    const off = r.offTarget, dark = off < 0, bad = Math.abs(off) >= 0.67, paras = [];
    // Exposure compensation darkens or brightens the picture on purpose, and like the real dial it stays where
    // it was left: the Camera tab's dial moves it too, and the trainer keeps it between visits. So when it
    // changes the picture by more than a stop, say it is the cause and offer ±0. Up to a stop stays quiet: the
    // night preset takes off ⅔. Measured against the same settings at ±0, so nothing is said where the dial
    // does nothing (M with ISO set by hand) or where the camera is at a limit and can't follow it. Shutter,
    // aperture and ISO move in steps of about ⅓ stop (a few are nearer 0.4), so the measured change can be that
    // far off the dial: within half a stop, quote the dial. The flag goes by the figure quoted. It also needs the
    // picture to be off the meter the dial's way: in P, program shift with ISO set by hand can leave a picture
    // bright with the dial below 0, and then the dial isn't why it looks the way it does.
    const z = r.comp ? E.solve({ ...st, compDial: '0', sceneEV: window.Lab.scene(st.scene).ev }) : null;
    const compBy0 = z ? r.error - z.error : 0;
    const compBy = Math.abs(compBy0 - r.comp) < 0.5 ? r.comp : compBy0, up = compBy > 0;
    const compBig = Math.round(Math.abs(compBy) * 3) >= 4 && (up ? r.error >= 0.67 : r.error <= -0.67);
    // The camera can follow the compensation only part of the way (it reaches a limit): the paragraph below then
    // says how far short it falls and what to change, for when the compensation is meant.
    const compShort = compBig && bad && (off > 0) === (r.comp < 0);
    if (compBig) {
      // At ±0 the picture can miss the same way by itself (a fast shutter at night): the dial is then only part of why.
      const look = up ? 'bright' : 'dark', also = up ? z.error >= 0.67 : z.error <= -0.67;
      const why = also ? `That is part of why it looks so ${look}: even at ±0 it would come out ${Math.abs(z.error).toFixed(1)} stops too ${look}.` : `That is why it looks so ${look}.`;
      paras.push(`Exposure compensation is at ${compTxt(r.comp)}, so the camera makes this picture ${compTxt(Math.abs(compBy)).slice(1)} stops ${up ? 'brighter' : 'darker'} than it would at ±0. ${why} Turning the exposure compensation dial in the Camera tab moves this slider too, and like the real dial it stays where you left it. If you didn't mean it, set it back to ±0.`);
    }
    if (bad) {
      // Which settings on A are stuck at a limit, which are set by hand, and which way to move them.
      const stuck = [], hand = [], fix = [];
      if (autoI && dark && r.iso >= isoMax) { stuck.push(`auto ISO has reached its limit (ISO ${isoMax}, ${st.autoIso})`); if (raiseLimit) fix.push('a higher Auto ISO limit'); }
      if (autoI && !dark && r.iso <= 125) stuck.push('auto ISO can\'t go below 125');
      if (autoN && dark && r.n <= wide) stuck.push(`the aperture is already as wide as it goes at ${st.focal} mm (f/${wide})`);
      if (autoN && !dark && r.n >= E.LENS.minN) stuck.push('the aperture is already as small as it goes (f/22)');
      if (autoT && dark && r.t >= 30) stuck.push('on A the shutter stays open for 30 seconds at most');
      if (autoT && !dark && r.t <= 1 / 8000) stuck.push(`the mechanical shutter can't go faster than 1/8000${NBSP}s`);
      // In P the rear dial's program shift can push the aperture to one end: offer undoing it only if that
      // brings the picture at least ⅔ stop nearer to right, or within ⅓ stop of it.
      const u = r.mode === 'P' && st.shift ? Math.abs(unshifted().offTarget) : Infinity;
      if (u < 0.34 || Math.abs(off) - u >= 0.67) fix.push('setting program shift back to 0 (rear dial)');
      if (!autoT) { hand.push(`the shutter (${sayT(r.shutterLabel)})`); if (dark ? r.t < 30 : r.t > 1 / 8000) fix.push(dark ? 'a slower shutter' : 'a faster shutter'); }
      if (!autoN) { hand.push(`the aperture (f/${r.n})`); if (dark ? r.n > wide : r.n < E.LENS.minN) fix.push(dark ? 'a wider aperture (smaller f-number)' : 'a smaller aperture (bigger f-number)'); }
      if (!autoI) { hand.push(`ISO (${r.iso})`); if (dark ? r.iso < 12800 : r.iso > 125) fix.push(dark ? 'a higher ISO' : 'a lower ISO'); }
      // r.comp is the brightness the camera aims for (0 in M with ISO set by hand, where the dial does nothing).
      // With compensation set, the Exposure read below counts from the meter, so say what this counts from.
      const by = `${Math.abs(off).toFixed(1)} stops ${dark ? 'darker' : 'brighter'}`;
      let s = compShort ? `If you do want ${compTxt(r.comp)}, the picture is ${by} than that asks for.`
        : r.comp ? `The picture is ${by} than your exposure compensation (${compTxt(r.comp)}) asks for.` : `Too ${dark ? 'dark' : 'bright'} by ${Math.abs(off).toFixed(1)} stops.`;
      if (stuck.length) { const t = list(stuck, 'and'); s += ` ${t[0].toUpperCase()}${t.slice(1)}.`; }
      s += hand.length === 3 ? ' Shutter, aperture and ISO are all set by hand, so the camera doesn\'t correct the brightness.'
        : hand.length ? ` You set ${list(hand, 'and')} by hand.` : '';
      if (fix.length) s += ` For ${dark ? 'more' : 'less'} light, try ${list(fix, 'or')}.`;
      paras.push(s);
    }
    // The camera chose a shutter speed that blurs: camera shake (hand-held only), or the scene's moving
    // subject streaks. Not when the picture is also too dark: a faster shutter would make that worse, and
    // the paragraph above already says what to change.
    if (autoT && o && !(bad && dark)) {
      // The moving subject counts only while it is in the picture (zooming in can crop it out).
      const mv = sc.moving, mo = mv ? o.motion[mv.layer] || 0 : 0;
      const mvL = mv && sc.layers.find(L => L.id === mv.layer), mvKey = mvL && (mvL.target || mvL.id);
      const mvIn = !mvKey || !sc.targets[mvKey] || lab.targetPoint(mvKey, st.focal, st.scene).inFrame;
      const lbl = mv ? mv.label.toLowerCase() : '', poss = lbl.endsWith('s') ? `${lbl}'` : `${lbl}'s`;
      const shake = st.support !== 'tripod' && (o.shake || 0) >= 3, streak = mo >= 8 && mvIn;
      const what = shake && streak ? `avoid camera shake or freeze the ${lbl}` : shake ? 'avoid camera shake' : streak ? `freeze the ${lbl}` : '';
      if (what) {
        // A faster shutter needs light from somewhere else. What the camera adds by itself once the shutter
        // is set by hand, and what to change by hand. Each needs at least a stop to give, or it isn't offered.
        // (Marked f-numbers are rounded: f/5.6 to f/4 is a full stop but works out at 0.97, so nRoom adds 0.1.)
        const isoRoom = autoI ? Math.log2(isoMax / r.iso) : 0, nRoom = Math.log2((r.n / wide) ** 2) + 0.1, auto = [], more = [];
        if (autoN && nRoom >= 1) auto.push('opens the aperture');
        if (autoI && isoRoom >= 1) auto.push(`raises ISO (up to ${isoMax})`);
        if (!autoN && nRoom >= 1) more.push('open the aperture (smaller f-number)');
        if (autoI && isoRoom < 1 && st.autoIso !== 'AUTO3') more.push('choose a higher Auto ISO limit');
        if (!autoI) more.push(isoMax / r.iso >= 2 ? 'put ISO on A' : 12800 / r.iso >= 2 ? 'raise ISO' : '');
        const add = more.filter(Boolean), T = sayT(r.shutterLabel);
        // With ISO on A and between its floor and its limit, the camera holds Auto ISO's slowest shutter speed
        // (1/(1.5 × focal length) here, MIN. SHUTTER SPEED: AUTO on the camera) and raises ISO only past it.
        // Checked against the shutter speed itself: program shift, or ISO rounding to the nearest stop, can
        // leave the camera's choice slower than that minimum.
        const minT = E.autoMinShutter(st.focal), atMin = autoI && r.iso > 125 && r.iso < isoMax && Math.abs(Math.log2(r.t / minT)) < 0.1;
        // In P a positive program shift picks a smaller aperture and so a slower shutter: undoing it trades
        // back, at the same brightness. Said only when it gains at least a stop, and only as what it gives:
        // the faster shutter may still not be fast enough.
        const us = r.mode === 'P' && st.shift > 0 ? unshifted() : null, unshift = us && us.t <= r.t / 2;
        let s = atMin ? `With ISO on A, the camera picked ${T}: the slowest speed it allows at ${st.focal} mm before raising ISO. That is too slow to ${what}.`
          : `On A the camera picked ${T} to get the brightness right, which is too slow to ${what}.`;
        s += ' If you want it sharp, set a faster shutter yourself.';
        if (auto.length) s += ` The camera then ${list(auto, 'and')} to keep the brightness.`;
        if (add.length) s += ` To make up the light${auto.length ? ' beyond that' : ''}, ${list(add, 'or')}.`;
        if (!auto.length && !add.length) s += ' Aperture and ISO can\'t add much more light here, so the picture will come out darker.';
        if (unshift) s += ` Program shift is also making the shutter slower: with it back at 0 (rear dial), the camera would pick ${sayT(us.shutterLabel)} at f/${us.n} for the same brightness.`;
        if (atMin) s += ' The lab uses MIN. SHUTTER SPEED: AUTO; on the camera, ISO AUTO SETTING > MIN. SHUTTER SPEED sets that slowest speed.';
        if (shake) {
          // The lab cuts shake by 5 stops (÷32) with OIS on: say so only if that leaves it sharp (under 1 px,
          // the readings' "Sharp").
          s += st.ois ? ' A tripod also stops shake' : o.shake / 32 < 1 ? ' Turning OIS on, or using a tripod, also stops shake'
            : ' OIS alone isn\'t enough at this speed, but a tripod stops shake';
          s += streak ? `, though not the ${poss} movement.` : '.';
        }
        paras.push(s);
      }
    }
    // When the box grows or shrinks, the controls below it move. Keep the one in use still on screen (the
    // slider just let go of, else the focused control) by scrolling the side panel, or the page in one
    // column, by the same amount; otherwise on a phone the Zoom slider can end up behind the pinned picture.
    const side = $('#labside'), ae = document.activeElement;
    const ref = whyRef && whyRef.isConnected ? whyRef : ae && ae !== document.body && side.contains(ae) ? ae : null; whyRef = null;
    const keep = ref && !box.contains(ref) && (box.compareDocumentPosition(ref) & Node.DOCUMENT_POSITION_FOLLOWING) ? ref.getBoundingClientRect().top : null;
    box.hidden = !paras.length;
    $('#lab-why-text').innerHTML = paras.map(p => `<p>${esc(p)}</p>`).join('');
    $('#lab-all-a').hidden = !bad || (autoT && autoN && autoI);
    $('#lab-comp-zero').hidden = !compBig;
    if (keep != null) {
      const d = ref.getBoundingClientRect().top - keep;
      // One column (the picture pinned) scrolls the page; two columns scroll only the side panel, if it can.
      const oneCol = getComputedStyle($('.labpic')).position === 'sticky';
      if (Math.abs(d) >= 1) { if (oneCol) window.scrollBy(0, d); else if (side.scrollHeight > side.clientHeight + 1) side.scrollTop += d; }
    }
  }
  function renderReads() {
    const r = app.solved, o = labOut; if (!o) return;
    const bar = (v, max) => `<div class="bar"><i style="width:${Math.min(100, v / max * 100).toFixed(0)}%"></i></div>`;
    const exp = r.error;
    const expTxt = Math.abs(exp) < 0.2 ? 'Right on the meter' : `${Math.abs(exp).toFixed(1)} stops ${exp > 0 ? 'brighter' : 'darker'} than the meter's choice`;
    const dof = o.dof, far = dof.far === Infinity ? 'infinity' : dof.far.toFixed(dof.far < 10 ? 2 : 0) + ' m';
    const sc = LabEng.scene(o.scene), farT = Object.values(sc.targets).sort((a, b) => b.at[2] - a.at[2])[0];
    const bg = o.far || 0, mv = sc.moving, mo = mv ? o.motion[mv.layer] || 0 : 0, sh = o.shake || 0;
    const safe = E.safeHandheld(st.focal), stab = st.ois && st.support !== 'tripod';
    const noise = r.iso <= 400 ? 'Clean' : r.iso <= 1600 ? 'Very fine grain' : r.iso <= 6400 ? 'Visible grain in shadows' : 'Heavy grain';
    $('#reads').innerHTML = [
      // r.comp: the compensation the camera follows (0 in M with ISO set by hand, where the dial does nothing).
      ['Exposure', expTxt, `${bar(Math.abs(exp), 3)}${r.comp ? `<span>Exposure compensation is at ${compTxt(r.comp)}.</span>` : ''}`],
      ['In focus', `${dof.near.toFixed(dof.near < 10 ? 2 : 0)} m to ${far}`, `<span>Focused on ${esc(o.focusLabel)}${lab.targetPoint(st.focus, st.focal, st.scene).inFrame ? '' : ', which is outside the picture at this zoom'}. Smaller f-number, longer zoom or closer focus = thinner.</span>`],
      ['Background blur', bg < 1 ? 'Sharp' : bg < 6 ? 'Slightly soft' : bg < 20 ? 'Soft' : 'Very soft', `${bar(bg, 40)}<span>The farthest part (${esc(farT.label)}) blurs into ${bg.toFixed(0)} px discs at this size.</span>`],
      ...(mv ? [[mv.label, mo < 1.5 ? 'Frozen' : mo < 8 ? 'Slight motion blur' : 'Streaked', `${bar(mo, 40)}<span>${esc(mv.speed ? mv.speed[0].toUpperCase() + mv.speed.slice(1) : 'Moving')}: moves ${mo.toFixed(0)} px while the shutter is open.</span>`]] : []),
      ['Camera shake', st.support === 'tripod' ? 'None (tripod)' : sh < 1 ? 'Sharp' : sh < 3 ? 'At risk' : 'Blurred', `<span>Rule of thumb without stabilisation: 1/${Math.round(1 / safe)} s or faster here.${stab ? ' OIS buys about 5 stops (lens rating).' : ''}</span>`],
      ['Noise', `${noise} (ISO ${r.iso})`, bar(Math.log2(r.iso / 125), 7)]
    ].map(([a, b, c]) => `<div class="read"><span>${esc(a)}</span><b>${esc(b)}</b>${c}</div>`).join('');
  }
  $('#labc').addEventListener('click', e => {
    const r = e.target.getBoundingClientRect();
    const t = lab.hit((e.clientX - r.left) / r.width * 900, (e.clientY - r.top) / r.height * 600, st.scene);
    if (t) { st.focus = t; changed(); }
  });

  // ---------- presets ----------
  function presetName(id) { const p = (X.presets || []).find(q => q.id === id); return p ? p.name : 'Preset'; }
  // How to swap two banks from the function buttons, with the dials that differ between their two presets.
  function switchSection(P) {
    const s = X.presetSwitch; if (!s) return '';
    const [a, b] = s.banks.map(k => P.find(p => p.bank === k));
    const name = id => (CONTROLS[id] || { name: id }).name, where = id => (CONTROLS[id] || {}).where || '';
    const show = id => `<button class="chip small" data-show="control:${esc(id)}">Show</button>`;
    const head = p => `${esc(p.name)} (${esc(p.bank)})${p.dialsTitle ? `<small>${esc(p.dialsTitle)}</small>` : ''}`;
    const turn = a.dials.map(d => [d, b.dials.find(e => e.control === d.control)]).filter(([d, e]) => e && e.v !== d.v);
    return `<h3 id="preset-switch" style="margin-top:28px">${esc(s.title)} <span class="note">advice, using button jobs from the manual</span></h3>
      <p>${esc(s.intro)}</p>
      <div class="scroll"><table class="jobs"><thead><tr><th>Button</th><th>Give it this job</th><th>Why</th><th></th></tr></thead><tbody>
      ${s.buttons.map(r => `<tr><td>${esc(name(r.control))}<small>${esc(where(r.control))}</small></td><td class="v">${esc(r.v)}</td><td>${esc(r.why)}</td><td>${show(r.control)}</td></tr>`).join('')}</tbody></table></div>
      <ol>${s.steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
      <p>${esc(s.dialsNote)}</p>
      <div class="scroll"><table class="cmp"><thead><tr><th>Turn this</th><th>${head(a)}</th><th>${head(b)}</th><th></th></tr></thead><tbody>
      ${turn.map(([d, e]) => `<tr><td>${esc(name(d.control))}</td><td class="v">${esc(d.v)}</td><td class="v">${esc(e.v)}</td><td>${show(d.control)}</td></tr>`).join('')}</tbody></table></div>
      <p><a href="${esc(MANUAL + s.manual)}" target="_blank" rel="noopener">Official manual page ↗</a></p>`;
  }
  function renderPresets(openId) {
    const P = (X.presets || []).slice().sort((a, b) => a.bank.localeCompare(b.bank)), host = $('#presets-host');
    const p = P.find(q => q.id === openId);
    if (!p) {
      // One tile per bank. A bank that no preset uses gets a plain tile saying so, with nothing to press.
      const tile = q => `<button class="tile" data-p="${esc(q.id)}"><span class="k">${esc(q.bank)}</span><h3>${esc(q.name)}</h3><p>${esc(q.summary)}</p><p class="note">${ticks(q)} of ${q.dials.length + (q.altDials ? q.altDials.dials.length : 0) + q.menu.length} copied to the camera</p></button>`;
      const free = b => `<div class="tile free"><span class="k">${b}</span><h3>Free</h3><p>Nothing here yet. This bank is spare, for a preset you add later.</p></div>`;
      const tiles = P.length ? ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7'].map(b => { const q = P.find(x => x.bank === b); return q ? tile(q) : free(b); }) : [];
      host.innerHTML = `<h2>Presets for what you shoot</h2>
        <p class="lead">Each preset is a starting point for one kind of photography. Pick one to see every setting with the reason for it, apply it to the trainer to look through the menus, and tick each setting off as you copy it to your camera. The menu settings can be saved in one of the camera's seven custom-settings banks (C1–C7); the dials and switches stay physical, so the dial rows are things you turn each time.</p>
        <div class="grid">${tiles.join('')}</div>
        ${switchSection(P)}
        ${X.presetNotes ? `<h3 style="margin-top:28px">Saving them on the camera</h3><ol>${X.presetNotes.map(n => `<li>${esc(n)}</li>`).join('')}</ol>` : ''}`;
      host.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => { location.hash = 'presets'; renderPresets(b.dataset.p); window.scrollTo(0, 0); }));
      host.querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', () => showFromLink(b.dataset.show)));
      return;
    }
    const row = (kind, id, label, where, v, why, i) => {
      const key = `p:${p.id}:${kind}:${i}`;
      return `<tr><td><input type="checkbox" data-tick="${key}" ${progress[key] ? 'checked' : ''} aria-label="Done on my camera"></td><td>${esc(label)}${where ? `<small>${esc(where)}</small>` : ''}</td><td class="v">${esc(v)}</td><td>${esc(why)}</td><td><button class="chip small" data-show="${kind}:${esc(id)}">Show</button></td></tr>`;
    };
    // The menu rows, grouped by menu tab and in the camera's own order, so Bobby can work down the list and
    // the camera's menus together. Each row keeps its number in the data file (i) as its tick's key, so the
    // order on the page never moves a tick.
    const groups = PHOTO_TABS.map(id => p.menu.map((m, i) => ({ m, i, e: ITEMS[m.id] })).filter(r => r.e && r.e.tab.id === id)
      .sort((a, b) => a.e.tab.items.indexOf(a.e.item) - b.e.tab.items.indexOf(b.e.item))).filter(g => g.length);
    const groupHead = t => {
      const ic = ICON_OF[t.id];
      return `<tr class="grp"><th colspan="5" scope="rowgroup"><div>${iconCanvas(ic, 88)}<span>${esc(t.name)}<small>${esc(menuKey(ic))} › the icon that shows ${esc(ic.look)}${ic.tabs.length > 1 ? ' › ' + esc(t.name) : ''}</small></span></div></th></tr>`;
    };
    host.innerHTML = `<p><button class="chip small" id="pback">◀ All presets</button></p>
      <h2>${esc(p.name)} <span class="k" style="color:var(--accent);font-size:.6em">${esc(p.bank)}</span></h2>
      <p class="lead">${esc(p.summary)}</p>
      <p><button class="btn" id="papply">${appliedPreset === p.id ? 'Applied to the trainer' : 'Apply to the trainer'}${p.altDials ? ` (${esc(p.dialsTitle || 'first dial set')})` : ''}</button>
      ${p.altDials ? `<button class="btn ghost" id="papply2">Apply with the “${esc(p.altDials.title)}” dials</button>` : ''}
      ${X.presetSwitch && X.presetSwitch.banks.includes(p.bank) ? `<button class="btn ghost" id="pswitch">Swap ${esc(X.presetSwitch.banks.join(' and '))} with one button</button>` : ''}
      <button class="btn ghost" id="pclear">Clear ticks</button></p>
      ${[[p.dials, p.dialsTitle, 'control'], ...(p.altDials ? [[p.altDials.dials, p.altDials.title, 'control2']] : [])].map(([list, title, kind]) => `
      <h3 style="margin-top:22px">Dials and switches${title ? `: ${esc(title)}` : ''} <span class="note">turn these each time; banks don't store them</span></h3>
      <div class="scroll"><table><thead><tr><th>Done</th><th>Control</th><th>Set to</th><th>Why</th><th></th></tr></thead><tbody>
      ${list.map((d, i) => row(kind, d.control, (CONTROLS[d.control] || { name: d.control }).name, (CONTROLS[d.control] || {}).where || '', d.v, d.why, i)).join('')}</tbody></table></div>`).join('')}
      <h3 style="margin-top:22px">Menu settings <span class="note">save these in bank ${esc(p.bank)}; they follow the camera's menus from top to bottom</span></h3>
      <div class="scroll"><table><thead><tr><th>Done</th><th>Setting</th><th>Set to</th><th>Why</th><th></th></tr></thead>
      ${groups.map(g => `<tbody>${groupHead(g[0].e.tab)}${g.map(({ m, i, e }) => row('menu', m.id, e.item.name, m.once ? 'set once, not stored in the bank' : m.note || '', m.v, m.why, i)).join('')}</tbody>`).join('')}</table></div>
      ${p.tips ? `<h3 style="margin-top:22px">In the field</h3><ul>${p.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
      <p class="note">These are starting points (advice), not rules: change anything that doesn't suit how you shoot.</p>`;
    paintIcons('#presets-host');
    $('#pback').addEventListener('click', () => renderPresets());
    $('#papply').addEventListener('click', () => { applyPreset(p); renderPresets(p.id); });
    if ($('#papply2')) $('#papply2').addEventListener('click', () => { applyPreset(p, true); renderPresets(p.id); });
    if ($('#pswitch')) $('#pswitch').addEventListener('click', () => { renderPresets(); $('#preset-switch').scrollIntoView(); });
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
    if (p.scene) setScene(p.scene);   // the preset's matching scene, with its default focus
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
  // "control:id", "menu:id", "lab:…", "view:front", "kit:id", "care:section"
  function showFromLink(s) {
    const [kind, id] = s.split(':');
    if (kind === 'care') { if (id) goCare(id); else location.hash = 'care'; return; }
    if (kind === 'lab') {
      location.hash = 'lab';
      // A lab link sets one or more things: lab:focal=135, or lab:scene=sun&focus=subject&focal=135.
      const kv = id && id !== 'all' ? Object.fromEntries(id.split('&').map(p => p.split('='))) : {};
      // Lessons talk about the park (the cyclist, the person): go back there, in the light last used,
      // if the current scene lacks the thing to focus on. The scene comes first: changing it resets focus.
      const park = LabEng.scene(st.parkLight);
      const where = kv.scene || (kv.focus && !LabEng.scene(st.scene).targets[kv.focus]
        ? (park.targets[kv.focus] ? park : LabEng.SCENES.find(s => !s.hidden && s.targets[kv.focus]) || park).id : '');
      if (where) setScene(where);
      // shot=<id> presses one of the scene's "Try a shot" buttons.
      const shot = kv.shot && (LabEng.scene(st.scene).shots || []).find(s => s.id === kv.shot);
      if (shot) { Object.assign(st, shotState(shot)); shotNote = shot.id; }
      // Only focal and aperture are numbers; dial positions ('30', '0', '+1') stay text, as the dials keep them.
      Object.entries(kv).forEach(([k, v]) => { if (k !== 'scene' && k !== 'shot') st[k] = v === 'true' ? true : v === 'false' ? false : k === 'focal' || k === 'aperture' ? +v : v; });
      st.focal = Math.max(18, Math.min(135, Math.round(st.focal)));
      changed();
      return;
    }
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
        ${k.id === 'uv-filter' ? `<p><button class="chip small" data-show="control:uv-filter">Show it on the camera</button> <button class="chip small" data-show="lab:scene=night&amp;focal=35&amp;focus=subject&amp;filter=true">See the ghosting at night</button></p>` : ''}
        ${k.link ? `<p class="note"><a href="${esc(k.link)}" target="_blank" rel="noopener">Official page ↗</a></p>` : ''}</div>`).join('')}</div>`;
    $('#kit-host').querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', () => showFromLink(b.dataset.show)));
  }

  // ---------- creative ----------
  // #creative shows a tile per shot; #creative/<id> shows one shot, with its demo, settings and steps. The
  // address carries the shot, so Back returns to the tiles and a shot can be linked to.
  // What the tab shows now (a shot's id, or '' for the tiles), and how far down each page was last scrolled.
  // Back, and the Creative tab itself, return to that place; a link to a shot opens it at the top. The place is
  // noted while the reader scrolls, and only while this tab is on show and the address still names its page: on
  // Back and Forward the browser moves the page before hashchange fires.
  let creativeAt = null, creativeLink = false;
  const creativeY = {}, creativeId = id => CREATIVE.some(q => q.id === id) ? id : '';
  addEventListener('scroll', () => {
    const [h, id] = location.hash.slice(1).split('/');
    if (h === 'creative' && creativeId(id) === creativeAt && $('#v-creative').classList.contains('on')) creativeY[creativeAt] = scrollY;
  }, { passive: true });
  document.addEventListener('click', e => { if (e.target.closest('a[href^="#creative/"]') && !e.ctrlKey && !e.metaKey && !e.shiftKey) creativeLink = true; });
  function openPreset(id) { rendered.presets = true; location.hash = 'presets'; renderPresets(id); window.scrollTo(0, 0); }
  function renderCreative(id) {
    const host = $('#creative-host'), at = creativeId(id), s = CREATIVE.find(q => q.id === at);
    if (!CREATIVE.length) { host.innerHTML = '<h2>Creative</h2><p>The creative shots did not load.</p>'; return; }
    const y = creativeLink ? 0 : creativeY[at] || 0; creativeLink = false; creativeY[at] = y;
    if (at !== creativeAt) {                            // else back from another tab: the page and its demo are still there
      creativeAt = at;
      if (s) buildCreative(s, host); else buildCreativeTiles(host);
    }
    setTimeout(() => { creativeY[at] = y; window.scrollTo(0, y); }, 0);
  }
  function buildCreativeTiles(host) {
    host.innerHTML = `<h2>Creative shots</h2><p class="lead">${esc(X.creative.intro)}</p>
      <div class="grid shots">${CREATIVE.map(s => `<a class="tile" href="#creative/${esc(s.id)}"><canvas width="450" height="300" data-thumb="${esc(s.demo)}" aria-hidden="true"></canvas>
        <span class="k">${esc(s.kicker)}</span><h3>${esc(s.name)}</h3><p>${esc(s.summary)}</p></a>`).join('')}</div>`;
    // Drawn one per frame, so the page and its text appear at once.
    const todo = [...host.querySelectorAll('[data-thumb]')];
    const next = () => { const c = todo.shift(); if (!c || !c.isConnected) return; thumb(c.dataset.thumb, c); requestAnimationFrame(next); };
    requestAnimationFrame(next);
  }
  const thumb = (demo, c) => { try { window.CreativeDemos.thumb(demo, c); } catch (e) { console.error(e); } };
  function buildCreative(s, host) {
    const p = (X.presets || []).find(q => q.id === s.base), at = CREATIVE.indexOf(s);
    // A setting to copy: a tick, the name, the value large, the reason under it. A list rather than a table, so
    // nothing is off the side of a phone screen.
    const row = (kind, id, name, where, d) => {
      const key = `x:${s.id}:${kind}:${id}`;
      return `<li><label><input type="checkbox" data-tick="${esc(key)}" ${progress[key] ? 'checked' : ''} aria-label="${esc(`${name}: ${d.v}. Done on my camera`)}"><span><span class="set-name">${esc(name)}${where ? `<small>${esc(where)}</small>` : ''}</span>
        <b>${esc(d.v)}</b>${d.note ? ` <span class="set-note">${esc(d.note)}</span>` : ''}<span class="set-why">${esc(d.why)}</span></span></label><button class="chip small" data-show="${kind}:${esc(id)}" aria-label="Show ${esc(name)}">Show</button></li>`;
    };
    // The menu rows in the camera's own order: down the icons, then down each tab.
    const menu = s.menu.map(m => ({ m, e: ITEMS[m.id] })).filter(r => r.e)
      .sort((a, b) => PHOTO_TABS.indexOf(a.e.tab.id) - PHOTO_TABS.indexOf(b.e.tab.id) || a.e.tab.items.indexOf(a.e.item) - b.e.tab.items.indexOf(b.e.item));
    const other = i => CREATIVE[(at + i + CREATIVE.length) % CREATIVE.length];
    host.innerHTML = `<p><a class="chip small" href="#creative">◀ All creative shots</a></p>
      <h2>${esc(s.name)}</h2><p class="lead">${esc(s.summary)}</p>
      <div id="demo-host"></div>
      <div class="twocol"><section><h3>What you need</h3><ul>${s.need.map(n => `<li>${esc(n)}</li>`).join('')}</ul></section>
      <section><h3>On your Pixel</h3><p>${esc(s.pixel)}</p></section></div>
      <h3>Set the camera <span class="note">advice, a starting point</span></h3>
      <p>1. Choose ${p ? `<button class="linkish" id="cbase">${esc(p.bank)}, ${esc(p.name)}</button>` : 'your usual preset'} on the camera: press Q and use the first tile, or use <button class="linkish" data-show="menu:select-custom-setting">SELECT CUSTOM SETTING</button>. ${s.menu.length ? 'Then change only what is listed here.' : ''} <button class="linkish" id="cclear">Clear my ticks</button></p>
      <div class="twocol"><section><h4>2. Turn the dials</h4><ul class="sets">${s.dials.map(d => row('control', d.control, (CONTROLS[d.control] || { name: d.control }).name, '', d)).join('')}</ul></section>
      <section><h4>3. Change the menus</h4>${menu.length ? `<ul class="sets">${menu.map(({ m, e }) => row('menu', m.id, e.item.name, `${menuKey(ICON_OF[e.tab.id])} › ${e.tab.name}`, m)).join('')}</ul>` : `<p>${esc(s.menuNote)}</p>`}
        <h3>Take it</h3><ol class="take">${s.steps.map(q => `<li>${esc(q.text)}${q.from === 'fujifilm' ? ' <span class="from fuji">Fujifilm says</span>' : ''}</li>`).join('')}</ol></section></div>
      <div class="twocol"><section><h3>Tips</h3><ul>${s.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>
      <section><h3>What gets saved</h3><p>${esc(s.saved)}</p><h3>Afterwards</h3><p>${esc(s.after)}</p></section></div>
      <p class="note">Sources: ${s.sources.map(q => `<a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.label)} ↗</a>`).join(' · ')}</p>
      <p class="jump"><a class="chip small" href="#creative/${esc(other(-1).id)}">◀ ${esc(other(-1).name)}</a> <a class="chip small" href="#creative/${esc(other(1).id)}">${esc(other(1).name)} ▶</a></p>`;
    try { window.CreativeDemos.mount(s.demo, $('#demo-host'), showFromLink); }
    catch (e) { console.error(e); $('#demo-host').innerHTML = '<p class="note">The demo could not start here. Everything below still works.</p>'; }
    if ($('#cbase')) $('#cbase').addEventListener('click', () => openPreset(p.id));
    const boxes = [...host.querySelectorAll('[data-tick]')];
    boxes.forEach(c => c.addEventListener('change', () => { progress[c.dataset.tick] = c.checked; save(); }));
    $('#cclear').addEventListener('click', () => { boxes.forEach(c => { c.checked = false; delete progress[c.dataset.tick]; }); save(); });
    host.querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', () => showFromLink(b.dataset.show)));
  }

  // ---------- care ----------
  // Every item says whether it is Fujifilm's own instruction or advice, and links its sources.
  // The page is built once. It scrolls to a section only when asked to go there (a jump chip, a link,
  // a fresh #care/<section> address), not on Back or a repeat visit, so the reader keeps their place.
  let careAt = '';
  function goCare(id) {
    careAt = '';                                                        // asked for: scroll even if it was the last section
    if (location.hash !== '#care/' + id) location.hash = 'care/' + id;   // route() then scrolls there
    else renderCare(id, true);                                          // same address: no hashchange, scroll anyway
  }
  function renderCare(sectionId, again) {
    const C = X.care, host = $('#care-host');
    if (!C) { host.innerHTML = '<h2>Care</h2><p>The care notes did not load.</p>'; return; }
    if (!host.querySelector('.care')) buildCare(C, host);
    const target = sectionId && document.getElementById('care-' + sectionId);   // any text from the address is safe here
    if (target && (again || sectionId !== careAt)) { careAt = sectionId; setTimeout(() => target.scrollIntoView({ block: 'start' }), 0); }
  }
  function buildCare(C, host) {
    const badge = from => from === 'fujifilm' ? '<span class="from fuji">Fujifilm says</span>' : '<span class="from">Advice</span>';
    const list = (title, xs, cls) => xs && xs.length ? `<h4>${title}</h4><ul class="${cls || ''}">${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    host.innerHTML = `<h2>Looking after your camera</h2><p class="lead">${esc(C.intro)}</p>
      <p class="jump">${C.sections.map(s => `<a class="chip small" href="#care/${esc(s.id)}" data-sec="${esc(s.id)}">${esc(s.title)}</a>`).join(' ')}</p>
      ${C.sections.map(s => `<section class="care" id="care-${esc(s.id)}"><h3>${esc(s.title)}</h3>${s.summary ? `<p class="lead">${esc(s.summary)}</p>` : ''}
        <div class="grid">${s.items.map(it => `<div class="tile">${badge(it.from)}<h4 class="t">${esc(it.title)}</h4><p style="color:var(--ink)">${esc(it.text)}</p>
          ${list('How', it.steps, 'steps-plain')}${list('Avoid', it.avoid, 'avoid')}
          ${it.show ? `<p><button class="chip small" data-show="${esc(it.show)}">Show it on the camera</button></p>` : ''}
          ${it.sources && it.sources.length ? `<p class="note">Source: ${it.sources.map(src => `<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.label)} ↗</a>`).join(' · ')}</p>` : ''}</div>`).join('')}</div></section>`).join('')}`;
    host.querySelectorAll('[data-show]').forEach(b => b.addEventListener('click', () => showFromLink(b.dataset.show)));
    host.querySelectorAll('.jump a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goCare(a.dataset.sec); }));
  }

  // ---------- my photos ----------
  function renderPhotos() { if (window.PhotoStats) window.PhotoStats.mount($('#photos-host')); else $('#photos-host').innerHTML = '<h2>My photos</h2><p>The photo reader did not load.</p>'; }

  // ---------- routing ----------
  const VIEWS = ['camera', 'lab', 'presets', 'creative', 'lessons', 'kit', 'care', 'photos'];
  const rendered = {};
  function route() {
    const [h, arg] = location.hash.slice(1).split('/');
    const v = VIEWS.includes(h) ? h : 'camera';
    if (v === 'lessons' && arg != null && (X.lessons || []).some(q => q.n === +arg)) { lessonOpen = +arg; saved.lesson = lessonOpen; save(); }
    VIEWS.forEach(n => $('#v-' + n).classList.toggle('on', n === v));
    document.querySelectorAll('#tabs a').forEach(a => a.setAttribute('aria-current', a.getAttribute('href') === '#' + v ? 'page' : 'false'));
    // On a phone the tabs scroll sideways; bring the current one into view.
    const nav = $('#tabs'), cur = nav.querySelector('[aria-current=page]');
    if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - nav.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
    if (v === 'camera' && model) setTimeout(() => model.resize(), 0);
    if (v === 'presets' && !rendered.presets) { renderPresets(); rendered.presets = true; }
    if (v === 'creative') renderCreative(arg);   // #creative/double opens that shot
    if (v === 'lessons') renderLessons();
    if (v === 'kit' && !rendered.kit) { renderKit(); rendered.kit = true; }
    if (v === 'care') renderCare(arg);   // #care/sensor jumps to that section
    if (v === 'photos' && !rendered.photos) { renderPhotos(); rendered.photos = true; }
  }
  window.addEventListener('hashchange', route);
  document.querySelectorAll('#tabs a').forEach(a => a.addEventListener('click', () => { if (a.getAttribute('href') === '#presets') { rendered.presets = false; } }));
  // The sticky header is taller on a phone (it wraps): Care sections and the lab picture sit just below it.
  const setHdr = () => document.documentElement.style.setProperty('--hdr', $('header').offsetHeight + 'px');
  setHdr(); addEventListener('resize', setHdr);

  route();
  showControl('shutter-dial', true);
  requestAnimationFrame(tick);
}
