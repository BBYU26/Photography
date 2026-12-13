// The camera's rear screen: live view with shooting info, the menus, the Q menu and playback.
// Drawn on a 720×480 canvas that is both the 3D model's LCD and the large copy beside it.
(function () {
  'use strict';
  const W = 720, H = 480;
  const FONT = '"Barlow Semi Condensed", "Arial Narrow", Arial, sans-serif';
  const ACCENT = '#d8402a';
  const Q_ITEMS = ['select-custom-setting', 'af-mode', 'dynamic-range', 'white-balance', 'high-iso-nr',
    'image-size', 'image-quality', 'film-simulation', 'tone-curve', 'tone-curve', 'color', 'sharpness',
    'self-timer', 'face-eye-detection-setting', 'subject-detection-setting', 'lcd-brightness'];
  const Q_LABELS = ['CUSTOM', 'AF MODE', 'D RANGE', 'WB', 'HIGH ISO NR', 'SIZE', 'QUALITY', 'FILM SIM',
    'HIGHLIGHT', 'SHADOW', 'COLOR', 'SHARPNESS', 'SELF-TIMER', 'FACE/EYE', 'SUBJECT', 'EVF/LCD'];
  const ROWS = 8;
  // The menu's icon column: its width, the height of each icon with its name, and the top margin.
  const SIDE = 116, ENTRY = 60, TOP = 6;

  // The menu icons, drawn as simple shapes in the spirit of the camera's (not copies of them).
  // s is the icon's size in pixels; bg is the colour behind it, used for the cut-outs.
  function drawIcon(x, id, cx, cy, s, fg, bg) {
    x.save(); x.fillStyle = fg; x.strokeStyle = fg; x.lineCap = 'round'; x.lineJoin = 'round';
    const at = (a, b) => [cx + a * s, cy + b * s];
    const rect = (a, b, w, h) => x.fillRect(cx + a * s, cy + b * s, w * s, h * s);
    const disc = (a, b, r, col) => { x.fillStyle = col || fg; x.beginPath(); x.arc(cx + a * s, cy + b * s, r * s, 0, 7); x.fill(); x.fillStyle = fg; };
    const poly = pts => { x.beginPath(); pts.forEach(([a, b], i) => { const p = at(a, b); if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath(); x.fill(); };
    const word = (t, a, b, size) => { x.font = `800 ${size * s}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cx + a * s, cy + b * s); };
    switch (id) {
      case 'iq': word('I.Q.', 0, 0.04, 0.64); break;
      case 'af-mf': word('AF', -0.17, -0.21, 0.46); word('MF', 0.17, 0.24, 0.46); break;
      case 'shooting': // a camera: body, viewfinder hump and lens
        rect(-0.46, -0.2, 0.92, 0.58); rect(-0.2, -0.36, 0.4, 0.18); disc(0, 0.09, 0.21, bg); disc(0, 0.09, 0.11); break;
      case 'flash': poly([[0.1, -0.5], [-0.3, 0.06], [-0.03, 0.06], [-0.13, 0.5], [0.3, -0.08], [0.04, -0.08]]); break;
      case 'movie': // a film camera: two reels on a body, lens to the left
        disc(-0.07, -0.21, 0.17); disc(0.26, -0.21, 0.17); rect(-0.2, -0.02, 0.64, 0.38); poly([[-0.2, 0.08], [-0.46, -0.04], [-0.46, 0.4], [-0.2, 0.28]]); break;
      case 'setup': { // a wrench: handle, head and the open jaw
        const a = at(-0.36, 0.36), b = at(0.1, -0.1);
        x.lineWidth = 0.17 * s; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
        disc(0.19, -0.19, 0.23); disc(0.33, -0.33, 0.13, bg); break;
      }
      case 'network': { // a wavy line
        x.lineWidth = 0.13 * s; x.beginPath();
        for (let i = 0; i <= 24; i++) { const t = i / 24, p = at(-0.44 + 0.88 * t, -0.17 * Math.sin(t * 3 * Math.PI)); if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }
        x.stroke(); break;
      }
      case 'playback': // ▶ in a box
        x.lineWidth = 0.08 * s; x.strokeRect(cx - 0.42 * s, cy - 0.32 * s, 0.84 * s, 0.64 * s); poly([[-0.12, -0.18], [-0.12, 0.18], [0.2, 0]]); break;
      default: word(String(id || '?').slice(0, 2).toUpperCase(), 0, 0, 0.5);
    }
    x.restore();
  }

  function Screen(canvas, app) {
    this.c = canvas; canvas.width = W; canvas.height = H;
    this.x = canvas.getContext('2d');
    this.app = app;
    this.ui = { mode: 'live', disp: 0, set: 'shooting', tab: 0, row: 0, col: 'items', open: false, opt: 0, q: 0, play: 0, flash: 0, vm: -1e9 };
  }
  Screen.Q_ITEMS = Q_ITEMS;
  Screen.drawIcon = drawIcon;

  // The menu's icon column for the menu that's open (photo or playback): each icon with the tabs under it,
  // in the camera's order (data/menu-icons.js). Most icons hold one tab; the wrench holds the six set-up
  // tabs, which the camera shows as a list of folders.
  Screen.prototype.groups = function () {
    const set = this.ui.set === 'playback' ? 'playback' : 'shooting';
    this._groups = this._groups || {};
    if (this._groups[set]) return this._groups[set];
    const X = window.XT5 || {}, M = X.menus || {}, MI = X.menuIcons, byId = {};
    Object.values(M).forEach(m => m.tabs.forEach(t => { byId[t.id] = t; }));
    let groups;
    if (MI) {
      groups = MI.columns[set].map(id => MI.icons.find(ic => ic.id === id)).filter(Boolean)
        .map(ic => ({ icon: ic, tabs: ic.tabs.map(t => byId[t]).filter(Boolean) })).filter(g => g.tabs.length);
    } else { // without the icon data: one entry per tab, named by its short label
      const tabs = set === 'playback' ? (M.playback ? M.playback.tabs : [])
        : [].concat(M.shooting ? M.shooting.tabs : [], M.setup ? M.setup.tabs : [], M.network ? M.network.tabs : []);
      groups = tabs.map(t => ({ icon: { id: null, label: t.short, look: t.short }, tabs: [t] }));
    }
    return (this._groups[set] = groups);
  };
  // Every tab of the open menu, in order: the menu cursor (ui.tab) counts through these.
  Screen.prototype.tabs = function () { return [].concat(...this.groups().map(g => g.tabs)); };
  // Which icon holds the current tab, and the first tab under an icon.
  Screen.prototype.groupIndex = function () {
    const gs = this.groups(); let n = 0;
    for (let i = 0; i < gs.length; i++) { n += gs[i].tabs.length; if (this.ui.tab < n) return i; }
    return 0;
  };
  Screen.prototype.firstTab = function (gi) { return this.groups().slice(0, gi).reduce((n, g) => n + g.tabs.length, 0); };
  Screen.prototype.currentGroup = function () { return this.groups()[this.groupIndex()]; };
  // Does the current icon hold several tabs (the wrench)? Then its tabs are folders: ui.col is 'folders'
  // while the cursor is in the list of folders, and 'items' once it has gone into one.
  Screen.prototype.nested = function () { const g = this.currentGroup(); return !!g && g.tabs.length > 1; };
  // The places ▲ and ▼ step through, in order, outside a folder: every setting of a one-tab icon, and
  // each folder in a list of folders. Past the end of one tab, the cursor runs on into the next.
  Screen.prototype._stops = function () {
    const out = [];
    this.groups().forEach((g, gi) => {
      const first = this.firstTab(gi);
      if (g.tabs.length > 1) g.tabs.forEach((t, i) => out.push({ tab: first + i, row: 0, col: 'folders' }));
      else g.tabs[0].items.forEach((it, r) => out.push({ tab: first, row: r, col: 'items' }));
    });
    return out;
  };
  Screen.prototype.current = function () {
    const tabs = this.tabs(), t = tabs[this.ui.tab]; if (!t) return {};
    return { tab: t, item: t.items[this.ui.row] };
  };

  // Open the menu on a given item (used when a lesson or preset says "show me").
  // The set-up and network tabs are in both menus, so look in the open menu first: a link from a card
  // then stays in the playback menu when that's the one showing.
  Screen.prototype.goTo = function (id) {
    const was = this.ui.set, sets = this.ui.mode === 'menu' && was === 'playback' ? ['playback', 'shooting'] : ['shooting', 'playback'];
    for (const set of sets) {
      this.ui.set = set;
      const tabs = this.tabs();
      for (let ti = 0; ti < tabs.length; ti++) {
        const ri = tabs[ti].items.findIndex(it => it.id === id);
        if (ri >= 0) { Object.assign(this.ui, { mode: 'menu', tab: ti, row: ri, col: 'items', open: false }); return tabs[ti].items[ri]; }
      }
    }
    this.ui.set = was;
    return null;
  };

  // A button on the camera was pressed. Returns the menu item now highlighted, if any.
  Screen.prototype.press = function (btn, dir) {
    const u = this.ui, app = this.app;
    if (!app.state.power) return null;
    // VIEW MODE works from any screen: it moves the picture between the viewfinder and the back screen.
    if (btn === 'view-mode') { app.cycleViewMode(); u.vm = performance.now(); return null; }
    if (btn === 'shutter-button') {
      if (u.mode !== 'live') { u.mode = 'live'; u.open = false; return null; }
      app.takePhoto(); u.flash = performance.now(); return null;
    }
    // Q and playback leave the menu, so they also close an option list left open in it. (An open list
    // carried into the playback menu, whose first item has no options, and ▲ or ▼ then crashed.)
    if (btn === 'q') { u.open = false; u.mode = u.mode === 'q' ? 'live' : 'q'; return u.mode === 'q' ? this._qItem() : null; }
    if (btn === 'playback') { u.open = false; u.mode = u.mode === 'play' ? 'live' : 'play'; u.play = app.shots.length - 1; return null; }
    if (btn === 'delete' && u.mode === 'play' && app.shots.length) { app.shots.splice(u.play, 1); u.play = Math.min(u.play, app.shots.length - 1); return null; }
    if (btn === 'focus-stick' && u.mode !== 'menu' && u.mode !== 'q') { app.recentre && app.recentre(); return null; }
    const arrow = btn === 'selector' ? dir : null;
    if (u.mode === 'live') {
      if (btn === 'menu-ok' || btn === 'focus-stick') {
        // Coming from the playback menu, the cursor counted through its tabs: start the photo menu at the top.
        if (u.set !== 'shooting') { u.set = 'shooting'; u.tab = 0; u.row = 0; u.col = 'items'; }
        u.mode = 'menu'; u.open = false; return this.current().item;
      }
      if (btn === 'disp-back') { u.disp = (u.disp + 1) % 2; return null; }
      return null;
    }
    if (u.mode === 'play') {
      if (arrow === 'left') u.play = Math.max(0, u.play - 1);
      if (arrow === 'right') u.play = Math.min(app.shots.length - 1, u.play + 1);
      if (btn === 'menu-ok') { u.mode = 'menu'; u.set = 'playback'; u.tab = 0; u.row = 0; u.col = 'items'; u.open = false; return this.current().item; }
      if (btn === 'disp-back') u.disp = (u.disp + 1) % 2;
      return null;
    }
    if (u.mode === 'q') {
      if (arrow === 'up') u.q = (u.q + 15) % 16;
      if (arrow === 'down') u.q = (u.q + 1) % 16;
      if (arrow === 'left') u.q = (u.q + 8) % 16;
      if (arrow === 'right') u.q = (u.q + 8) % 16;
      if (btn === 'disp-back' || btn === 'menu-ok') { u.mode = 'live'; return null; }
      return this._qItem();
    }
    // Menu. (Only an icon with several tabs has a list of folders.)
    if (u.col === 'folders' && !this.nested()) u.col = 'items';
    const tabs = this.tabs(), tab = tabs[u.tab];
    const item = tab && tab.items[u.row];
    const opts = item && item.options ? item.options : null;
    if (u.open) {
      if (arrow === 'up') u.opt = (u.opt + opts.length - 1) % opts.length;
      if (arrow === 'down') u.opt = (u.opt + 1) % opts.length;
      if (btn === 'menu-ok' || btn === 'focus-stick' || arrow === 'right') { app.setValue(item.id, opts[u.opt].name); u.open = false; }
      if (btn === 'disp-back' || arrow === 'left') u.open = false;
      return item;
    }
    const go = arrow === 'right' || btn === 'menu-ok' || btn === 'focus-stick';
    const inFolder = u.col === 'items' && this.nested();
    if (btn === 'disp-back') {
      // Inside a folder, BACK goes up to the list of folders; anywhere else it leaves the menu.
      if (inFolder) { u.col = 'folders'; return this.current().item; }
      const fromPlay = u.set === 'playback';
      u.mode = fromPlay ? 'play' : 'live'; u.set = 'shooting';
      if (fromPlay) { u.tab = 0; u.row = 0; u.col = 'items'; }
      return null;
    }
    // In the icon column, up and down move from icon to icon; ▶ goes into the icon's tab, or its folders.
    if (u.col === 'tabs') {
      const n = this.groups().length, gi = this.groupIndex();
      if (arrow === 'up') { u.tab = this.firstTab((gi + n - 1) % n); u.row = 0; }
      if (arrow === 'down') { u.tab = this.firstTab((gi + 1) % n); u.row = 0; }
      if (go) u.col = this.nested() ? 'folders' : 'items';
      return this.current().item;
    }
    if (inFolder) { // inside a folder the cursor goes round its settings, and ◀ goes back to the folders
      const n = tab.items.length;
      if (arrow === 'up') u.row = (u.row + n - 1) % n;
      if (arrow === 'down') u.row = (u.row + 1) % n;
      if (arrow === 'left') { u.col = 'folders'; return this.current().item; }
    } else {
      if (arrow === 'up' || arrow === 'down') {
        const stops = this._stops(), i = stops.findIndex(s => s.tab === u.tab && (s.col === 'folders' || s.row === u.row));
        Object.assign(u, stops[(i + (arrow === 'up' ? stops.length - 1 : 1)) % stops.length]);
      }
      if (arrow === 'left') u.col = 'tabs';
      if (u.col === 'folders') { // in the list of folders, ▶ or MENU/OK opens the highlighted one
        // Going back in lands on the setting the cursor came out from, or the first one.
        if (go) { u.col = 'items'; if (u.row >= this.current().tab.items.length) u.row = 0; }
        return this.current().item;
      }
    }
    if (go && opts && opts.length) {
      u.open = true; const cur = app.valueOf(item); u.opt = Math.max(0, opts.findIndex(o => o.name === cur));
    }
    return this.current().item;
  };

  Screen.prototype._qItem = function () {
    const id = Q_ITEMS[this.ui.q];
    for (const m of Object.values(XT5.menus || {})) for (const t of m.tabs) for (const it of t.items) if (it.id === id) return it;
    return null;
  };

  // Clicking on the large screen copy: pick a tab, row, option or Q tile directly.
  Screen.prototype.click = function (px, py) {
    const u = this.ui;
    if (u.mode === 'menu') {
      if (u.open) {
        const item = this.current().item, opts = item.options || [];
        const top = this._optTop(opts.length), i = Math.floor((py - top) / 40) + this._optFirst(opts.length);
        if (px > 300 && i >= 0 && i < opts.length && py >= top) { this.app.setValue(item.id, opts[i].name); u.open = false; }
        else u.open = false;
        return item;
      }
      // A click on an icon highlights it (its card says what it holds); a second click goes into its tab.
      if (px < SIDE) {
        const gi = Math.floor((py - TOP) / this._entry());
        if (gi >= 0 && gi < this.groups().length) {
          if (gi === this.groupIndex() && u.col === 'tabs') u.col = this.nested() ? 'folders' : 'items';
          else { if (gi !== this.groupIndex()) { u.tab = this.firstTab(gi); u.row = 0; } u.col = 'tabs'; }
        }
        return this.current().item;
      }
      if (py > 48 && py < 48 + ROWS * 48) {
        // In a list of folders, a click highlights a folder and a second click opens it.
        if (this.nested() && u.col !== 'items') {
          const first = this.firstTab(this.groupIndex()), r = Math.floor((py - 48) / 48);
          if (r < this.currentGroup().tabs.length) {
            if (u.col === 'folders' && first + r === u.tab) return this.press('menu-ok');
            u.tab = first + r; u.row = 0; u.col = 'folders';
          }
          return this.current().item;
        }
        const page = Math.floor(u.row / ROWS), r = page * ROWS + Math.floor((py - 48) / 48);
        const tab = this.current().tab;
        if (r < tab.items.length) {
          if (r === u.row) return this.press('menu-ok');
          u.row = r; u.col = 'items';
        }
      }
      return this.current().item;
    }
    if (u.mode === 'q') {
      const col = px < W / 2 ? 0 : 1, row = Math.floor((py - 40) / 100);
      const sub = Math.floor((px % (W / 2)) / (W / 4));
      if (row >= 0 && row < 4) u.q = (col * 8) + row * 2 + sub;
      return this._qItem();
    }
    return null;
  };

  Screen.prototype.draw = function () {
    this._drawMain();
    // After a VIEW MODE press the camera names the new mode for a moment.
    const since = performance.now() - this.ui.vm;
    if (since < 1500 && this.app.state.power) {
      const x = this.x; x.globalAlpha = Math.min(1, (1500 - since) / 300);
      x.fillStyle = 'rgba(0,0,0,0.78)'; x.fillRect(W / 2 - 230, H / 2 - 58, 460, 116);
      this._text('VIEW MODE', W / 2, H / 2 - 24, 22, '#bbb', 'center', 600);
      const name = this.app.viewMode();
      // Shrink long names to fit the box, whichever font loaded.
      let size = 36; x.font = `700 ${size}px ${FONT}`;
      while (size > 16 && x.measureText(name).width > 430) { size -= 2; x.font = `700 ${size}px ${FONT}`; }
      this._text(name, W / 2, H / 2 + 18, size, '#fff', 'center', 700);
      x.globalAlpha = 1;
    }
  };
  Screen.prototype._drawMain = function () {
    const x = this.x, u = this.ui, app = this.app;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    if (!app.state.power) { x.fillStyle = '#222'; x.font = `600 26px ${FONT}`; x.textAlign = 'center'; x.fillText('Camera is off: turn the ON/OFF switch', W / 2, H / 2); return; }
    if (app.state.stillMovie === 'MOVIE') return this._movie();
    if (u.mode === 'menu') return this._menu();
    if (u.mode === 'play') return this._play();
    this._live();
    if (u.mode === 'q') this._q();
    const since = performance.now() - u.flash;
    if (since < 160) { x.fillStyle = '#000'; x.fillRect(0, 0, W, H); }
  };

  Screen.prototype._text = function (s, px, py, size, color, align, weight) {
    const x = this.x; x.font = `${weight || 600} ${size}px ${FONT}`; x.textAlign = align || 'left'; x.textBaseline = 'middle';
    x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillText(s, px + 1.5, py + 1.5); x.fillStyle = color || '#fff'; x.fillText(s, px, py);
  };

  Screen.prototype._live = function () {
    const x = this.x, app = this.app, r = app.solved, st = app.state, u = this.ui;
    if (app.labCanvas) x.drawImage(app.labCanvas, 0, 0, W, H);
    if (u.disp === 1) return;
    // Focus frame where the lab is focused.
    const f = app.focusPoint ? app.focusPoint() : { x: W / 2, y: H / 2 };
    if (f.inFrame !== false) { x.strokeStyle = '#7dff8a'; x.lineWidth = 2; x.strokeRect(f.x - 26, f.y - 20, 52, 40); }
    // Top row.
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(0, 0, W, 40); x.fillRect(0, H - 52, W, 52);
    x.fillStyle = '#fff'; x.fillRect(12, 6, 30, 28); this._text(r.mode, 27, 21, 24, '#000', 'center', 800);
    const drive = { PANO: 'PANORAMA', 'ADV.': 'ADV.', BKT: 'BKT', CH: 'CH', CL: 'CL', S: 'S', HDR: 'HDR' }[st.drive] || st.drive;
    const fm = { S: 'AF-S', C: 'AF-C', M: 'MF' }[st.focusMode];
    const film = (app.valueOf({ id: 'film-simulation' }) || 'PROVIA/STANDARD').split('/')[0];
    const q = app.valueOf({ id: 'image-quality' }) || 'FINE';
    [drive, fm, film, q, st.ois ? 'OIS' : 'OIS OFF'].forEach((s, i) => this._text(s, 60 + i * 120, 21, 19, '#fff'));
    this._text('▮▮▮', W - 16, 21, 16, '#7dff8a', 'right');
    // Bottom row: shutter, aperture, exposure scale, ISO.
    const red = '#ff5a4a';
    this._text(r.shutterLabel, 22, H - 26, 30, r.warn.t ? red : '#fff', 'left', 700);
    this._text('F' + r.n, 150, H - 26, 30, r.warn.n ? red : '#fff', 'left', 700);
    this._scale(260, H - 26, r);
    this._text('ISO ' + r.iso, W - 18, H - 26, 26, '#fff', 'right', 700);
    if (r.mode !== 'M' || st.isoDial === 'A') { const c = r.comp; if (Math.abs(c) > 0.01) this._text((c > 0 ? '+' : '') + c.toFixed(1), 480, H - 26, 22, '#ffd36a'); }
    this._text(`${app.state.focal} mm`, W - 16, 60, 18, '#fff', 'right');
  };

  // Exposure indicator: -3 to +3 with a marker (in M it shows the meter reading).
  Screen.prototype._scale = function (x0, y, r) {
    const x = this.x, w = 200;
    x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + w, y); x.stroke();
    for (let i = -3; i <= 3; i++) { const px = x0 + (i + 3) / 6 * w; x.beginPath(); x.moveTo(px, y - (i ? 5 : 9)); x.lineTo(px, y + (i ? 5 : 9)); x.stroke(); }
    const v = Math.max(-3.2, Math.min(3.2, r.error));
    const px = x0 + (v + 3) / 6 * w;
    x.fillStyle = Math.abs(r.error) > 3 ? '#ff5a4a' : '#ffd36a';
    x.beginPath(); x.moveTo(px, y - 6); x.lineTo(px - 6, y - 16); x.lineTo(px + 6, y - 16); x.closePath(); x.fill();
  };

  // Shortens text with … until it fits maxW pixels at the given size and weight.
  Screen.prototype._fit = function (s, maxW, size, weight) {
    const x = this.x; x.font = `${weight || 600} ${size}px ${FONT}`;
    if (x.measureText(s).width <= maxW) return s;
    let n = s.length - 1;
    while (n > 1 && x.measureText(s.slice(0, n).trimEnd() + '…').width > maxW) n--;
    return s.slice(0, n).trimEnd() + '…';
  };
  // Height of each icon in the column: shrinks only if a column would not fit (it can't with the icon data).
  Screen.prototype._entry = function () { return Math.min(ENTRY, Math.floor((H - TOP) / Math.max(1, this.groups().length))); };

  Screen.prototype._menu = function () {
    const x = this.x, u = this.ui, app = this.app, tabs = this.tabs(), tab = tabs[u.tab];
    const groups = this.groups(), gi = this.groupIndex(), X0 = SIDE + 8;
    x.fillStyle = '#0e0e0f'; x.fillRect(0, 0, W, H);
    // The icon column, as on the camera, with each icon's name under it (the camera shows the icons only).
    x.fillStyle = '#1b1b1d'; x.fillRect(0, 0, SIDE, H);
    const eh = this._entry(), k = eh / ENTRY;
    groups.forEach((g, i) => {
      const y = TOP + i * eh, sel = i === gi, bg = sel ? (u.col === 'tabs' ? ACCENT : '#3a3a3e') : '#1b1b1d';
      if (sel) { x.fillStyle = bg; x.fillRect(0, y, SIDE, eh - 4); }
      drawIcon(x, g.icon.id, SIDE / 2, y + 20 * k, 28 * k, '#fff', bg);
      this._text(this._fit(g.icon.label, SIDE - 6, 19 * k, 600), SIDE / 2, y + 44 * k, 19 * k, sel ? '#fff' : '#d0d0d4', 'center', 600);
    });
    if (!tab) return;
    // Under the wrench the camera first lists its folders, one per tab, titled SET UP. Inside a folder,
    // or in any other tab, the rows are the settings.
    const g = groups[gi], folders = this.nested() && u.col !== 'items';
    const rows = folders ? g.tabs : tab.items, cur = folders ? u.tab - this.firstTab(gi) : u.row;
    const pages = Math.max(1, Math.ceil(rows.length / ROWS)), page = Math.floor(cur / ROWS);
    // Like the camera, the title has the icon in front of it.
    const own = g && g.icon.id;
    if (own) drawIcon(x, own, X0 + 22, 24, 26, '#fff', '#0e0e0f');
    const tx = own ? X0 + 44 : X0 + 8, title = folders ? g.icon.title || g.icon.name : tab.name;
    this._text(this._fit(title, W - 70 - tx, 25, 700), tx, 24, 25, '#fff', 'left', 700);
    this._text(`${page + 1}/${pages}`, W - 16, 24, 20, '#aaa', 'right');
    x.fillStyle = '#333'; x.fillRect(X0, 46, W - X0, 1);
    rows.slice(page * ROWS, page * ROWS + ROWS).forEach((it, i) => {
      const y = 48 + i * 48, sel = page * ROWS + i === cur;
      if (sel) { x.fillStyle = u.col === (folders ? 'folders' : 'items') ? ACCENT : '#2c2c30'; x.fillRect(X0, y + 2, W - X0 - 4, 44); }
      // A highlighted folder shows ▶, as on the camera; a setting shows its value.
      const v = folders ? (sel ? '▶' : '') : app.valueOf(it), nx = X0 + 12;
      let right = W - 18;
      if (v) { // the value gets whatever the name leaves free, and at least 170 px
        x.font = `600 24px ${FONT}`;
        const room = Math.max(170, right - nx - x.measureText(it.name).width - 16);
        const vs = this._fit(v, room, 20, 500);
        this._text(vs, right, y + 24, 20, sel ? '#fff' : '#9fd0ff', 'right', 500);
        right -= x.measureText(vs).width + 16;
      }
      this._text(this._fit(it.name, right - nx, 24, 600), nx, y + 24, 24, '#fff', 'left', 600);
      // A yellow dot marks a setting the applied preset changes, and a folder that holds one.
      if (folders ? it.items.some(s => app.presetMark(s.id)) : app.presetMark(it.id)) { x.fillStyle = '#ffd36a'; x.beginPath(); x.arc(X0 + 5, y + 24, 3.5, 0, 7); x.fill(); }
    });
    x.fillStyle = '#1b1b1d'; x.fillRect(SIDE, H - 34, W - SIDE, 34);
    const help = u.open ? '▲▼ choose   OK set   BACK cancel'
      : u.col === 'tabs' ? '▲▼ pick an icon   ▶/OK go in   BACK exit'
      : u.col === 'folders' ? '▲▼ pick a folder   ▶/OK open   ◀ icons   BACK exit'
      : this.nested() ? '▲▼ move   ▶/OK open   ◀/BACK folders' : '▲▼ move   ◀ icons   ▶/OK open   BACK exit';
    this._text(help, X0 + 8, H - 17, 18, '#bbb', 'left', 500);
    if (u.open) this._options(tab.items[u.row]);
  };

  Screen.prototype._optFirst = function (n) { return Math.max(0, Math.min(n - 9, this.ui.opt - 4)); };
  Screen.prototype._optTop = function (n) { return Math.max(56, (H - Math.min(n, 9) * 40) / 2); };
  Screen.prototype._options = function (item) {
    const x = this.x, opts = item.options || [], cur = this.app.valueOf(item);
    const first = this._optFirst(opts.length), top = this._optTop(opts.length), n = Math.min(opts.length, 9);
    x.fillStyle = 'rgba(0,0,0,0.6)'; x.fillRect(SIDE, 0, W - SIDE, H);
    x.fillStyle = '#1e1e21'; x.fillRect(300, top - 8, W - 316, n * 40 + 16);
    opts.slice(first, first + 9).forEach((o, i) => {
      const y = top + i * 40, idx = first + i;
      if (idx === this.ui.opt) { x.fillStyle = ACCENT; x.fillRect(304, y, W - 324, 38); }
      this._text(o.name.length > 34 ? o.name.slice(0, 33) + '…' : o.name, 318, y + 19, 18, '#fff', 'left', 600);
      if (o.name === cur) this._text('✓', W - 30, y + 19, 18, '#7dff8a', 'right');
    });
  };

  Screen.prototype._q = function () {
    const x = this.x, app = this.app;
    x.fillStyle = 'rgba(0,0,0,0.72)'; x.fillRect(0, 0, W, H);
    this._text('Q MENU', 16, 20, 20, '#fff', 'left', 700);
    for (let i = 0; i < 16; i++) {
      const col = i < 8 ? 0 : 1, k = i % 8, row = Math.floor(k / 2), sub = k % 2;
      const px = col * W / 2 + sub * W / 4 + 6, py = 40 + row * 100;
      x.fillStyle = i === this.ui.q ? ACCENT : 'rgba(40,40,44,0.9)'; x.fillRect(px, py, W / 4 - 12, 92);
      this._text(Q_LABELS[i], px + 10, py + 22, 15, '#ddd', 'left', 600);
      const it = { id: Q_ITEMS[i] }; const v = app.valueOf(it) || '—';
      this._text(v.length > 14 ? v.slice(0, 13) + '…' : v, px + 10, py + 58, 18, '#fff', 'left', 700);
    }
  };

  Screen.prototype._play = function () {
    const x = this.x, app = this.app, s = app.shots[this.ui.play];
    if (!s) { this._text('No pictures yet: press the shutter button', W / 2, H / 2, 24, '#ccc', 'center'); this._text('▶ PLAYBACK', 16, 22, 18, '#fff'); return; }
    x.drawImage(s.img, 0, 0, W, H);
    if (this.ui.disp === 1) return;
    x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(0, 0, W, 40); x.fillRect(0, H - 44, W, 44);
    this._text(`▶ ${this.ui.play + 1}/${app.shots.length}`, 16, 20, 20, '#fff', 'left', 700);
    this._text(`${s.mode}   ${s.shutter}   F${s.n}   ISO ${s.iso}   ${s.focal} mm   ${s.comp ? (s.comp > 0 ? '+' : '') + s.comp.toFixed(1) + ' EV' : ''}`, 16, H - 22, 20, '#fff', 'left', 600);
    this._text('◀ ▶ browse   DEL delete', W - 16, 20, 16, '#ccc', 'right', 500);
  };

  Screen.prototype._movie = function () {
    const x = this.x;
    if (this.app.labCanvas) { x.globalAlpha = 0.45; x.drawImage(this.app.labCanvas, 0, 0, W, H); x.globalAlpha = 1; }
    x.strokeStyle = ACCENT; x.lineWidth = 4; x.strokeRect(8, 8, W - 16, H - 16);
    this._text('MOVIE', 24, 34, 24, ACCENT, 'left', 800);
    this._text('Movie mode is set on the STILL/MOVIE dial.', W / 2, H / 2 - 16, 24, '#fff', 'center');
    this._text('This trainer covers photos: turn it back to STILL.', W / 2, H / 2 + 18, 20, '#ddd', 'center', 500);
  };

  window.CameraScreen = Screen;
})();
