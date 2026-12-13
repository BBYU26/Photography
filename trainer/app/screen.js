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

  function Screen(canvas, app) {
    this.c = canvas; canvas.width = W; canvas.height = H;
    this.x = canvas.getContext('2d');
    this.app = app;
    this.ui = { mode: 'live', disp: 0, set: 'shooting', tab: 0, row: 0, col: 'items', open: false, opt: 0, q: 0, play: 0, flash: 0, vm: -1e9 };
  }
  Screen.Q_ITEMS = Q_ITEMS;

  // Tabs shown in the menu: the shooting tabs, then set-up and network (or the playback menu).
  Screen.prototype.tabs = function () {
    const M = (window.XT5 && XT5.menus) || {};
    if (this.ui.set === 'playback') return (M.playback ? M.playback.tabs : []);
    return [].concat(M.shooting ? M.shooting.tabs : [], M.setup ? M.setup.tabs : [], M.network ? M.network.tabs : []);
  };
  Screen.prototype.current = function () {
    const tabs = this.tabs(), t = tabs[this.ui.tab]; if (!t) return {};
    return { tab: t, item: t.items[this.ui.row] };
  };

  // Open the menu on a given item (used when a lesson or preset says "show me").
  Screen.prototype.goTo = function (id) {
    for (const set of ['shooting', 'playback']) {
      this.ui.set = set;
      const tabs = this.tabs();
      for (let ti = 0; ti < tabs.length; ti++) {
        const ri = tabs[ti].items.findIndex(it => it.id === id);
        if (ri >= 0) { Object.assign(this.ui, { mode: 'menu', tab: ti, row: ri, col: 'items', open: false }); return tabs[ti].items[ri]; }
      }
    }
    this.ui.set = 'shooting';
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
    if (btn === 'q') { u.mode = u.mode === 'q' ? 'live' : 'q'; return u.mode === 'q' ? this._qItem() : null; }
    if (btn === 'playback') { u.mode = u.mode === 'play' ? 'live' : 'play'; u.play = app.shots.length - 1; return null; }
    if (btn === 'delete' && u.mode === 'play' && app.shots.length) { app.shots.splice(u.play, 1); u.play = Math.min(u.play, app.shots.length - 1); return null; }
    if (btn === 'focus-stick' && u.mode !== 'menu' && u.mode !== 'q') { app.recentre && app.recentre(); return null; }
    const arrow = btn === 'selector' ? dir : null;
    if (u.mode === 'live') {
      if (btn === 'menu-ok' || btn === 'focus-stick') { u.mode = 'menu'; u.set = 'shooting'; u.open = false; return this.current().item; }
      if (btn === 'disp-back') { u.disp = (u.disp + 1) % 2; return null; }
      return null;
    }
    if (u.mode === 'play') {
      if (arrow === 'left') u.play = Math.max(0, u.play - 1);
      if (arrow === 'right') u.play = Math.min(app.shots.length - 1, u.play + 1);
      if (btn === 'menu-ok') { u.mode = 'menu'; u.set = 'playback'; u.tab = 0; u.row = 0; u.col = 'items'; return this.current().item; }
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
    // Menu.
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
    if (btn === 'disp-back') { u.mode = u.set === 'playback' ? 'play' : 'live'; u.set = 'shooting'; return null; }
    if (u.col === 'tabs') {
      if (arrow === 'up') { u.tab = (u.tab + tabs.length - 1) % tabs.length; u.row = 0; }
      if (arrow === 'down') { u.tab = (u.tab + 1) % tabs.length; u.row = 0; }
      if (arrow === 'right' || btn === 'menu-ok' || btn === 'focus-stick') u.col = 'items';
      return this.current().item;
    }
    if (arrow === 'up') { if (u.row === 0) { u.tab = (u.tab + tabs.length - 1) % tabs.length; u.row = tabs[u.tab].items.length - 1; } else u.row--; }
    if (arrow === 'down') { if (u.row >= tab.items.length - 1) { u.tab = (u.tab + 1) % tabs.length; u.row = 0; } else u.row++; }
    if (arrow === 'left') u.col = 'tabs';
    if ((arrow === 'right' || btn === 'menu-ok' || btn === 'focus-stick') && opts && opts.length) {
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
      if (px < 88) { const i = Math.floor((py - 8) / 36); const tabs = this.tabs(); if (i >= 0 && i < tabs.length) { u.tab = i; u.row = 0; u.col = 'items'; } return this.current().item; }
      if (py > 48 && py < 48 + ROWS * 48) {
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

  Screen.prototype._menu = function () {
    const x = this.x, u = this.ui, app = this.app, tabs = this.tabs(), tab = tabs[u.tab];
    x.fillStyle = '#0e0e0f'; x.fillRect(0, 0, W, H);
    // Tab column.
    x.fillStyle = '#1b1b1d'; x.fillRect(0, 0, 88, H);
    tabs.forEach((t, i) => {
      const y = 8 + i * 36;
      if (i === u.tab) { x.fillStyle = u.col === 'tabs' ? ACCENT : '#3a3a3e'; x.fillRect(0, y, 88, 34); }
      this._text(t.short.length > 10 ? t.short.slice(0, 9) + '…' : t.short, 7, y + 17, 17, '#eee', 'left', 600);
    });
    if (!tab) return;
    const pages = Math.ceil(tab.items.length / ROWS), page = Math.floor(u.row / ROWS);
    this._text(tab.name, 104, 24, 25, '#fff', 'left', 700);
    this._text(`${page + 1}/${pages}`, W - 16, 24, 20, '#aaa', 'right');
    x.fillStyle = '#333'; x.fillRect(96, 46, W - 96, 1);
    tab.items.slice(page * ROWS, page * ROWS + ROWS).forEach((it, i) => {
      const y = 48 + i * 48, sel = page * ROWS + i === u.row;
      if (sel) { x.fillStyle = u.col === 'items' ? ACCENT : '#2c2c30'; x.fillRect(96, y + 2, W - 100, 44); }
      const v = app.valueOf(it);
      const room = v ? 26 : 38;
      const name = it.name.length > room ? it.name.slice(0, room - 1) + '…' : it.name;
      this._text(name, 108, y + 24, 24, '#fff', 'left', 600);
      if (v) this._text(v.length > 14 ? v.slice(0, 13) + '…' : v, W - 18, y + 24, 20, sel ? '#fff' : '#9fd0ff', 'right', 500);
      if (app.presetMark(it.id)) { x.fillStyle = '#ffd36a'; x.beginPath(); x.arc(101, y + 24, 3.5, 0, 7); x.fill(); }
    });
    x.fillStyle = '#1b1b1d'; x.fillRect(88, H - 34, W - 88, 34);
    this._text(u.open ? '▲▼ choose   OK set   BACK cancel' : '▲▼ move   ◀ tabs   ▶/OK open   BACK exit', 104, H - 17, 18, '#bbb', 'left', 500);
    if (u.open) this._options(tab.items[u.row]);
  };

  Screen.prototype._optFirst = function (n) { return Math.max(0, Math.min(n - 9, this.ui.opt - 4)); };
  Screen.prototype._optTop = function (n) { return Math.max(56, (H - Math.min(n, 9) * 40) / 2); };
  Screen.prototype._options = function (item) {
    const x = this.x, opts = item.options || [], cur = this.app.valueOf(item);
    const first = this._optFirst(opts.length), top = this._optTop(opts.length), n = Math.min(opts.length, 9);
    x.fillStyle = 'rgba(0,0,0,0.6)'; x.fillRect(88, 0, W - 88, H);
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
