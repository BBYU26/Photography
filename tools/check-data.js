#!/usr/bin/env node
// Checks that the trainer's data files agree with each other. Run: node tools/check-data.js
const path = require('path');
const T = p => path.join(__dirname, '..', 'trainer', p);
global.window = globalThis;
['data/controls.js', 'data/menu-shooting.js', 'data/menu-setup.js', 'data/menu-icons.js', 'data/lessons.js', 'data/presets.js', 'data/kit.js', 'data/care.js', 'app/exposure.js', 'app/lab.js'].forEach(f => require(T(f)));
// The lab's scenes: every app/scenes/*.js that index.html loads (registration needs no browser).
const html = require('fs').readFileSync(T('index.html'), 'utf8');
const sceneFiles = [...html.matchAll(/<script[^>]* src="(app\/scenes\/[a-z0-9-]+\.js)"[^>]*><\/script>/g)].map(m => m[1]);
const sceneIds = [], sceneFileErrors = [], focusGiven = {};
// A scene file on disk that index.html does not load would never appear in the lab.
require('fs').readdirSync(T('app/scenes')).filter(f => f.endsWith('.js')).forEach(f => { if (!sceneFiles.includes('app/scenes/' + f)) sceneFileErrors.push(`app/scenes/${f} is not loaded by index.html`); });
// The same for the data files: this script loads them itself, so it would not notice index.html dropping one.
const dataFileErrors = require('fs').readdirSync(T('data')).filter(f => f.endsWith('.js') && !html.includes(`<script src="data/${f}"></script>`)).map(f => `data/${f} is not loaded by index.html`);
const addScene = globalThis.Lab.addScene;
// addScene quietly falls back to the first target for a bad default focus: keep what the author wrote.
globalThis.Lab.addScene = def => { sceneIds.push(def.id); focusGiven[def.id] = def.focus; return addScene(def); };
sceneFiles.forEach(f => { try { require(T(f)); } catch (e) { sceneFileErrors.push(`${f}: ${e.message}`); } });
const src = require('fs').readFileSync(T('app/model.js'), 'utf8');
// View names come from model.js's VIEWS, so a new view can't silently drop parts from the check.
const views = [...src.match(/const VIEWS = \{([\s\S]*?)\n  \};/)[1].matchAll(/\b([a-z]+): \[/g)].map(m => m[1]);
const faceSrc = src.match(/const PART_FACE = \{([\s\S]*?)\n  \};/)[1];
const viewAlt = views.join('|');
const faceIds = [...faceSrc.matchAll(new RegExp(`'([a-z0-9-]+)': '(?:${viewAlt})'|\\b([a-z0-9]+): '(?:${viewAlt})'`, 'g'))].map(m => m[1] || m[2]);
const badFaces = [...faceSrc.matchAll(/: '([a-z]+)'/g)].map(m => m[1]).filter(v => !views.includes(v));
const screenSrc = require('fs').readFileSync(T('app/screen.js'), 'utf8');
const qIds = JSON.parse(screenSrc.match(/const Q_ITEMS = (\[[^\]]+\])/)[1].replace(/'/g, '"'));

const X = globalThis.XT5, E = globalThis.Exposure;
let errors = 0, warnings = 0;
const err = m => { errors++; console.log('ERROR', m); };
const warn = m => { warnings++; console.log('warn ', m); };

const controls = new Set(X.controls.map(c => c.id));
const kit = new Set(X.kit.map(k => k.id));
const careIds = new Set(X.care ? X.care.sections.map(s => s.id) : []);
if (X.care && careIds.size !== X.care.sections.length) err('care: two sections share an id');
const items = {};
for (const m of Object.values(X.menus)) for (const t of m.tabs) for (const it of t.items) {
  if (items[it.id]) err(`duplicate menu id ${it.id}`);
  items[it.id] = it;
  if (!it.what) err(`menu ${it.id} has no "what"`);
}

// The menu's icon column (data/menu-icons.js): every tab sits under exactly one icon, every icon is drawn
// by drawIcon in app/screen.js, and each column fits the screen's height.
const MI = X.menuIcons;
if (!MI) err('data/menu-icons.js: XT5.menuIcons is missing');
else {
  const allTabs = Object.values(X.menus).flatMap(m => m.tabs), tabIds = new Set(allTabs.map(t => t.id));
  const iconIds = MI.icons.map(ic => ic.id), under = {};
  const drawBody = screenSrc.match(/function drawIcon[\s\S]*?\n  }\n/);
  const drawn = drawBody ? [...drawBody[0].matchAll(/^\s*case '([a-z-]+)':/gm)].map(m => m[1]) : [];
  if (!drawBody) err('app/screen.js: drawIcon not found, so the menu icons can\'t be checked');
  const sizes = screenSrc.match(/const SIDE = \d+, ENTRY = (\d+), TOP = (\d+);/);
  if (!sizes) err('app/screen.js: the SIDE, ENTRY, TOP line has changed shape; update check-data.js');
  const fits = sizes ? Math.floor((480 - +sizes[2]) / +sizes[1]) : Infinity;
  // An icon holding several tabs opens a list of folders, one per tab, which must fit one page of rows.
  const rows = screenSrc.match(/const ROWS = (\d+);/);
  if (!rows) err('app/screen.js: the ROWS line has changed shape; update check-data.js');
  MI.icons.forEach(ic => {
    if (iconIds.indexOf(ic.id) !== iconIds.lastIndexOf(ic.id)) err(`menu icon ${ic.id} is listed twice`);
    if (!ic.label || !ic.look) err(`menu icon ${ic.id} needs a label and a look`);
    if (!drawn.includes(ic.id)) err(`menu icon ${ic.id} has no drawing in app/screen.js drawIcon`);
    if (ic.tabs.length > 1 && (!ic.name || !ic.title || !ic.what || !ic.manual)) err(`menu icon ${ic.id} holds several tabs, so it needs a name, a title, a what and a manual link`);
    if (rows && ic.tabs.length > +rows[1]) err(`menu icon ${ic.id} holds ${ic.tabs.length} folders; one page of the screen fits ${rows[1]}`);
    if (!Object.values(MI.columns).some(col => col.includes(ic.id))) err(`menu icon ${ic.id} is in no column`);
    ic.tabs.forEach(t => {
      if (!tabIds.has(t)) err(`menu icon ${ic.id} names unknown tab ${t}`);
      if (under[t]) err(`menu tab ${t} is under two icons (${under[t]} and ${ic.id})`);
      under[t] = ic.id;
    });
  });
  Object.entries(MI.columns).forEach(([k, col]) => {
    col.forEach((id, i) => {
      if (!iconIds.includes(id)) err(`menu column ${k} names unknown icon ${id}`);
      if (col.indexOf(id) !== i) err(`menu column ${k} lists icon ${id} twice`);
    });
    if (col.length > fits) err(`menu column ${k} has ${col.length} icons; the screen fits ${fits}`);
  });
  allTabs.forEach(t => {
    if (!under[t.id]) err(`menu tab ${t.id} is under no icon, so the camera screen never shows it`);
    if (!t.what) err(`menu tab ${t.id} has no "what"`);
  });
}

faceIds.forEach(id => { if (!controls.has(id) && !kit.has(id)) err(`3D part ${id} has no explainer`); });
X.controls.forEach(c => { if (!faceIds.includes(c.id)) err(`control ${c.id} is not a 3D part`); });
qIds.forEach(id => { if (!items[id]) err(`Q menu item ${id} not in the menus`); });

badFaces.forEach(v => err(`PART_FACE names view ${v}, which VIEWS doesn't have`));
// One check for every "Show me" link (lesson steps and care items), so both reject the same mistakes.
// Lab links set one or more settings: lab:focal=135, lab:scene=sun&focus=subject&focal=135, or lab:all.
const SCN = () => globalThis.Lab.SCENES, bool = v => v === 'true' || v === 'false';
const labVal = {
  scene: v => SCN().some(s => s.id === v), focus: v => SCN().some(s => s.targets[v]),
  focal: v => /^\d+$/.test(v) && +v >= 18 && +v <= 135, support: v => v === 'hand' || v === 'tripod', ois: bool, filter: bool,
  shutterDial: v => E.SHUTTER_DIAL.includes(v), aperture: v => E.APERTURES.includes(+v), isoDial: v => E.ISO_DIAL.includes(v), compDial: v => E.COMP_DIAL.includes(v)
};
function checkShow(show, at) {
  if (typeof show !== 'string') return err(`${at}: a show link must be text`);
  const i = show.indexOf(':'), kind = show.slice(0, i), id = show.slice(i + 1);
  if (i < 1 || !['control', 'menu', 'view', 'lab', 'kit', 'care'].includes(kind) || !id) return err(`${at}: bad show link ${show}`);
  if (kind === 'care' && !careIds.has(id)) err(`${at}: unknown care section ${id}`);
  if ((kind === 'control' || kind === 'kit') && !controls.has(id) && !kit.has(id)) err(`${at}: unknown control ${id}`);
  if (kind === 'menu' && !items[id]) err(`${at}: unknown menu item ${id}`);
  if (kind === 'view' && !views.includes(id)) err(`${at}: unknown view ${id}`);
  if (kind === 'lab' && id !== 'all') {
    const kv = id.split('&').map(p => p.split('='));
    kv.forEach(([k, v]) => { if (!Object.hasOwn(labVal, k)) err(`${at}: unknown lab setting ${k}`); else if (v == null || !labVal[k](v)) err(`${at}: lab setting ${k}=${v} is not a valid value`); });
    const sc = kv.find(p => p[0] === 'scene'), fo = kv.find(p => p[0] === 'focus');
    if (sc && fo && labVal.scene(sc[1]) && !globalThis.Lab.scene(sc[1]).targets[fo[1]]) err(`${at}: scene ${sc[1]} has no focus target ${fo[1]}`);
  }
}
X.lessons.forEach(l => {
  // Step ticks are keyed by the step's text, so two identical steps in one lesson would share a tick.
  const texts = (l.steps || []).map(s => s.text);
  texts.forEach((t, i) => { if (!t) err(`lesson ${l.n}: step ${i} has no text`); else if (texts.indexOf(t) !== i) err(`lesson ${l.n}: step ${i} repeats an earlier step's text`); });
  (l.steps || []).forEach(s => [].concat(s.show || []).forEach(show => checkShow(show, `lesson ${l.n}`)));
});

const dialValues = { 'shutter-dial': E.SHUTTER_DIAL, 'iso-dial': E.ISO_DIAL, 'exp-comp-dial': E.COMP_DIAL, 'drive-dial': ['PANO', 'ADV.', 'BKT', 'CH', 'CL', 'S', 'HDR'], 'focus-mode': ['S', 'C', 'M'], 'lens-ois-switch': ['ON', 'OFF'], 'lens-aperture-switch': ['A', 'Ring'] };
const banks = X.presets.map(p => p.bank);
banks.forEach((b, i) => { if (banks.indexOf(b) !== i) err(`bank ${b} is used by more than one preset`); if (!/^C[1-7]$/.test(b)) err(`bank ${b} is not C1–C7`); });
// The Presets page groups a preset's menu rows under the photo menu's tabs, so a row from any other menu wouldn't show.
const photoTabs = MI ? MI.columns.shooting.flatMap(id => MI.icons.filter(ic => ic.id === id).flatMap(ic => ic.tabs)) : [];
const photoItems = new Set(Object.values(X.menus).flatMap(m => m.tabs).filter(t => photoTabs.includes(t.id)).flatMap(t => t.items.map(it => it.id)));
X.presets.forEach(p => {
  p.dials.concat(p.altDials ? p.altDials.dials : []).forEach(d => {
    if (!controls.has(d.control)) err(`preset ${p.id}: unknown control ${d.control}`);
    if (dialValues[d.control] && !dialValues[d.control].includes(d.v)) err(`preset ${p.id}: ${d.control} has no position ${d.v}`);
  });
  p.menu.forEach(m => {
    const it = items[m.id];
    if (!it) { err(`preset ${p.id}: unknown menu item ${m.id}`); return; }
    if (!photoItems.has(m.id)) err(`preset ${p.id}: ${m.id} is not in the photo menu, so the Presets page would not show it`);
    const names = (it.options || []).map(o => o.name);
    if (names.length && !names.includes(m.v) && !names.some(n => m.v.startsWith(n))) warn(`preset ${p.id}: ${m.id} = "${m.v}" is not one of: ${names.join(' | ')}`);
  });
});
// A bank saves whatever the camera is set to, so a setting one preset changes and another leaves out
// carries over into the other bank. Every preset therefore lists every bank setting any preset lists,
// each once (the drive setting once per burst position), and every dial set lists the same dials.
const bankKey = m => m.id === 'drive-setting' ? `${m.id} ${m.v.split(' ')[0]}` : m.id;
const bankKeys = new Set(X.presets.flatMap(p => p.menu.filter(m => !m.once).map(bankKey)));
const DIALS_EVERYWHERE = ['shutter-dial', 'lens-aperture-switch', 'iso-dial', 'exp-comp-dial', 'drive-dial', 'focus-mode', 'lens-ois-switch'];
X.presets.forEach(p => {
  const keys = p.menu.filter(m => !m.once).map(bankKey);
  bankKeys.forEach(k => { if (!keys.includes(k)) err(`preset ${p.id}: no value for ${k}, so it would carry over from another bank`); });
  keys.forEach((k, i) => { if (keys.indexOf(k) !== i) err(`preset ${p.id}: ${k} is listed twice`); });
  [p.dials].concat(p.altDials ? [p.altDials.dials] : []).forEach(list => DIALS_EVERYWHERE.forEach(c => {
    if (!list.some(d => d.control === c)) err(`preset ${p.id}: a dial set has no row for ${c}`);
  }));
  // PHOTOMETRY only takes effect with face and subject detection both off (Fujifilm's metering page), so its row
  // says so exactly when one of them is on.
  const ph = p.menu.find(m => m.id === 'photometry');
  const detects = p.menu.some(m => /^(face-eye|subject)-detection-setting$/.test(m.id) && !m.v.startsWith('OFF'));
  if (ph && detects !== !!ph.note) err(`preset ${p.id}: the photometry row ${detects ? 'needs a note, because it has no effect with face or subject detection on' : 'has a note, but face and subject detection are both off'}`);
});
// The "swap two banks" guide: two banks that have presets, and buttons that exist.
if (X.presetSwitch) {
  const s = X.presetSwitch;
  if (s.banks.length !== 2 || s.banks.some(b => !banks.includes(b))) err(`presetSwitch: banks must be two banks that have a preset, not ${s.banks.join(', ')}`);
  s.buttons.forEach(b => { if (!controls.has(b.control)) err(`presetSwitch: unknown control ${b.control}`); });
}

// Lab scenes: unique ids, sensible layers and targets, and every preset points at a real scene.
sceneFileErrors.forEach(m => err(`scene file ${m}`));
dataFileErrors.forEach(m => err(m));
const SC = globalThis.Lab.SCENES;
sceneIds.forEach((id, i) => { if (sceneIds.indexOf(id) !== i) err(`scene id ${id} is registered twice`); });
SC.forEach(s => {
  const at = `scene ${s.id}`;
  if (!s.name || typeof s.ev !== 'number') err(`${at}: needs a name and a number ev`);
  if (!s.layers.length) err(`${at}: has no layers`);
  const lids = s.layers.map(L => L.id);
  s.layers.forEach(L => { if (!L.id || !(L.Z > 0) || typeof L.draw !== 'function') err(`${at}: layer ${L.id} needs an id, Z > 0 and a draw function`); if (L.target && !s.targets[L.target]) err(`${at}: layer ${L.id} targets unknown ${L.target}`); });
  lids.forEach((id, i) => { if (lids.indexOf(id) !== i) err(`${at}: two layers called ${id}`); });
  const T2 = Object.entries(s.targets || {});
  if (!T2.length) err(`${at}: has no focus targets`);
  T2.forEach(([k, t]) => {
    if (!t.label || !Array.isArray(t.at) || t.at.length !== 3 || !(t.at[2] > 0)) return err(`${at}: target ${k} needs a label and at [X, Y, Z > 0]`);
    if (t.at[2] < 0.45) err(`${at}: target ${k} is nearer than the lens can focus (0.45 m)`);
    // The distance in the label is what the learner reads; it must be the distance the lab focuses at.
    const d = /\((?:about )?([\d.]+) (m|km)\)/.exec(t.label);
    if (d && Math.abs(+d[1] * (d[2] === 'km' ? 1000 : 1) - t.at[2]) > 0.1 * t.at[2]) err(`${at}: target ${k} says ${d[1]} ${d[2]} but focuses at ${t.at[2]} m`);
    // Tapping the picture finds a target through a layer (same id, or the layer's target field).
    if (!s.layers.some(L => L.id === k || L.target === k)) warn(`${at}: no layer maps to target ${k}, so tapping the picture never selects it`);
  });
  if (!s.targets[focusGiven[s.id]]) err(`${at}: default focus ${focusGiven[s.id]} is not a target`);
  if (s.moving && !lids.includes(s.moving.layer)) err(`${at}: moving layer ${s.moving.layer} is not a layer`);
  else if (s.moving && !s.layers.find(L => L.id === s.moving.layer).motion) err(`${at}: moving layer ${s.moving.layer} has no motion, so its read-out would never move`);
  s.layers.forEach(L => { if (L.motion && !(L.motion.v > 0)) err(`${at}: layer ${L.id} has motion without a speed v`); if (L.motion && L.motion.max != null && !(L.motion.max > 0)) err(`${at}: layer ${L.id} motion max must be a positive number of metres`); });
  if (s.preset && !X.presets.some(p => p.id === s.preset)) err(`${at}: preset ${s.preset} does not exist`);
});
X.presets.forEach(p => { if (p.scene && !SC.some(s => s.id === p.scene)) err(`preset ${p.id}: scene ${p.scene} does not exist`); });

// Care: every item says who the advice is from and links at least one source.
const FUJI = /^https:\/\/([a-z0-9-]+\.)*(fujifilm-x\.com|fujifilm-dsc\.com|fujifilm\.com)\//;
const text = v => typeof v === 'string' && v.trim() !== '', texts = v => Array.isArray(v) && v.every(text);
if (X.care && !text(X.care.intro)) err('care: needs an intro');
(X.care ? X.care.sections : []).forEach(s => {
  // The id goes in the address (#care/<id>), so keep it to plain lowercase words.
  if (!/^[a-z0-9-]+$/.test(s.id || '')) err(`care section ${s.id}: id must be lowercase letters, digits and dashes`);
  if (!text(s.title)) err(`care section ${s.id}: needs a title`);
  if (s.summary != null && !text(s.summary)) err(`care section ${s.id}: summary must be text`);
  if (!Array.isArray(s.items) || !s.items.length) return err(`care section ${s.id}: needs a list of items`);
  s.items.forEach((it, i) => {
    const at = `care ${s.id} item ${i} (${it.title || 'untitled'})`;
    if (!text(it.title) || !text(it.text)) err(`${at}: needs a title and text`);
    ['steps', 'avoid'].forEach(k => { if (it[k] != null && !texts(it[k])) err(`${at}: ${k} must be a list of text`); });
    if (!['fujifilm', 'advice'].includes(it.from)) err(`${at}: "from" must be fujifilm or advice`);
    if (!Array.isArray(it.sources) || !it.sources.length) return err(`${at}: has no source`);
    it.sources.forEach(src => { if (!src || !text(src.label) || !/^https:\/\//.test(src.url || '')) err(`${at}: source needs a label and an https url`); });
    if (it.from === 'fujifilm' && !it.sources.some(src => src && FUJI.test(src.url || ''))) err(`${at}: says "Fujifilm says" but cites no Fujifilm page`);
    if (it.show != null) checkShow(it.show, at);
  });
});
if (!X.care) err('data/care.js did not load');

console.log(`${Object.keys(items).length} menu items, ${controls.size} controls, ${X.lessons.length} lessons, ${X.presets.length} presets, ${X.kit.length} kit entries, ${X.care ? X.care.sections.length : 0} care sections`);
console.log(errors ? `${errors} errors, ${warnings} warnings` : `no errors, ${warnings} warnings`);
process.exit(errors ? 1 : 0);
