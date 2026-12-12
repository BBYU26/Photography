#!/usr/bin/env node
// Checks that the trainer's data files agree with each other. Run: node tools/check-data.js
const path = require('path');
const T = p => path.join(__dirname, '..', 'trainer', p);
global.window = globalThis;
['data/controls.js', 'data/menu-shooting.js', 'data/menu-setup.js', 'data/lessons.js', 'data/presets.js', 'data/kit.js', 'app/exposure.js'].forEach(f => require(T(f)));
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
const items = {};
for (const m of Object.values(X.menus)) for (const t of m.tabs) for (const it of t.items) {
  if (items[it.id]) err(`duplicate menu id ${it.id}`);
  items[it.id] = it;
  if (!it.what) err(`menu ${it.id} has no "what"`);
}

faceIds.forEach(id => { if (!controls.has(id) && !kit.has(id)) err(`3D part ${id} has no explainer`); });
X.controls.forEach(c => { if (!faceIds.includes(c.id)) err(`control ${c.id} is not a 3D part`); });
qIds.forEach(id => { if (!items[id]) err(`Q menu item ${id} not in the menus`); });

badFaces.forEach(v => err(`PART_FACE names view ${v}, which VIEWS doesn't have`));
const labKeys = ['scene', 'focal', 'focus', 'support', 'shutterDial', 'aperture', 'isoDial', 'compDial', 'filter', 'ois'];
X.lessons.forEach(l => {
  // Step ticks are keyed by the step's text, so two identical steps in one lesson would share a tick.
  const texts = (l.steps || []).map(s => s.text);
  texts.forEach((t, i) => { if (!t) err(`lesson ${l.n}: step ${i} has no text`); else if (texts.indexOf(t) !== i) err(`lesson ${l.n}: step ${i} repeats an earlier step's text`); });
  (l.steps || []).forEach(s => [].concat(s.show || []).forEach(show => {
    const [kind, id] = String(show).split(':');
    if (!['control', 'menu', 'view', 'lab', 'kit'].includes(kind) || !id) return err(`lesson ${l.n}: bad show link ${show}`);
    if ((kind === 'control' || kind === 'kit') && !controls.has(id) && !kit.has(id)) err(`lesson ${l.n}: unknown control ${id}`);
    if (kind === 'menu' && !items[id]) err(`lesson ${l.n}: unknown menu item ${id}`);
    if (kind === 'view' && !views.includes(id)) err(`lesson ${l.n}: unknown view ${id}`);
    if (kind === 'lab' && id !== 'all' && !labKeys.includes(id.split('=')[0])) err(`lesson ${l.n}: unknown lab setting ${id}`);
  }));
});

const dialValues = { 'shutter-dial': E.SHUTTER_DIAL, 'iso-dial': E.ISO_DIAL, 'exp-comp-dial': E.COMP_DIAL, 'drive-dial': ['PANO', 'ADV.', 'BKT', 'CH', 'CL', 'S', 'HDR'], 'focus-mode': ['S', 'C', 'M'], 'lens-ois-switch': ['ON', 'OFF'], 'lens-aperture-switch': ['A', 'Ring'] };
const banks = X.presets.map(p => p.bank);
banks.forEach((b, i) => { if (banks.indexOf(b) !== i) err(`bank ${b} is used by more than one preset`); if (!/^C[1-7]$/.test(b)) err(`bank ${b} is not C1–C7`); });
X.presets.forEach(p => {
  p.dials.concat(p.altDials ? p.altDials.dials : []).forEach(d => {
    if (!controls.has(d.control)) err(`preset ${p.id}: unknown control ${d.control}`);
    if (dialValues[d.control] && !dialValues[d.control].includes(d.v)) err(`preset ${p.id}: ${d.control} has no position ${d.v}`);
  });
  p.menu.forEach(m => {
    const it = items[m.id];
    if (!it) { err(`preset ${p.id}: unknown menu item ${m.id}`); return; }
    const names = (it.options || []).map(o => o.name);
    if (names.length && !names.includes(m.v) && !names.some(n => m.v.startsWith(n))) warn(`preset ${p.id}: ${m.id} = "${m.v}" is not one of: ${names.join(' | ')}`);
  });
});

console.log(`${Object.keys(items).length} menu items, ${controls.size} controls, ${X.lessons.length} lessons, ${X.presets.length} presets, ${X.kit.length} kit entries`);
console.log(errors ? `${errors} errors, ${warnings} warnings` : `no errors, ${warnings} warnings`);
process.exit(errors ? 1 : 0);
