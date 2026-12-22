// Checks for exposure.js. Run: node trainer/app/exposure.test.js
require('./exposure.js');
const E = globalThis.Exposure;
let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log('FAIL', msg); } else console.log('ok  ', msg); };
const base = { shutterDial: 'A', apertureSwitch: 'A', aperture: 8, isoDial: '200', compDial: '0', focal: 18, sceneEV: 15 };

ok(E.mode(base) === 'P', 'both on A is P');
ok(E.mode({ ...base, shutterDial: '250X' }) === 'S', 'shutter set, aperture A is S');
ok(E.mode({ ...base, apertureSwitch: 'ring' }) === 'A', 'aperture set, shutter A is A');
ok(E.mode({ ...base, shutterDial: '125', apertureSwitch: 'ring' }) === 'M', 'both set is M');

ok(E.maxAperture(18) === 3.5 && E.maxAperture(135) === 5.6, 'wide open f/3.5 at 18 mm, f/5.6 at 135 mm');
ok(E.maxAperture(55) === 5, 'about f/5 at 55 mm');

// Sunny 16: f/16, 1/125 at ISO 100 is about right in bright sun (EV 15).
ok(Math.abs(E.error(15, 16, 1 / 125, 100)) < 0.1, 'sunny 16 rule lands on meter zero');

let r = E.solve(base);
ok(Math.abs(r.offTarget) < 0.35 && !r.warn.n && !r.warn.t, `P in sun: ${r.shutterLabel} f/${r.n} ISO ${r.iso}`);

r = E.solve({ ...base, apertureSwitch: 'ring', aperture: 3.5, focal: 135 });
ok(r.n === 5.6, 'aperture ring f/3.5 at 135 mm gives f/5.6');

r = E.solve({ ...base, apertureSwitch: 'ring', aperture: 8, compDial: '+1' });
ok(Math.abs(r.error - 1) < 0.35, `A mode +1 comp brightens one stop (${r.error.toFixed(2)})`);

r = E.solve({ ...base, shutterDial: '125', apertureSwitch: 'ring', aperture: 8, isoDial: '200', compDial: '+2', sceneEV: 15 });
ok(Math.abs(r.error - E.error(15, 8, 1 / 125, 200)) < 0.01, 'M with fixed ISO ignores exposure comp');

r = E.solve({ ...base, apertureSwitch: 'ring', aperture: 5.6, isoDial: 'A', autoIso: 'AUTO2', sceneEV: 8, focal: 50 });
ok(r.iso > 125 && r.t <= E.autoMinShutter(50) * 1.01, `auto ISO in dim light raises ISO (${r.iso}) to hold ${r.shutterLabel}`);
r = E.solve({ ...base, apertureSwitch: 'ring', aperture: 5.6, isoDial: 'A', autoIso: 'AUTO2', sceneEV: 4, focal: 50 });
ok(r.iso === 6400 && r.t > E.autoMinShutter(50), `too dark for the max: ISO stops at 6400, shutter drops to ${r.shutterLabel}`);

r = E.solve({ ...base, shutterDial: '8000', isoDial: '12800', sceneEV: 15 });
ok(r.warn.n, 'S mode beyond the lens range warns on aperture');

r = E.solve({ ...base, apertureSwitch: 'ring', aperture: 22, isoDial: '125', sceneEV: -2 });
ok(r.warn.t && r.t === 30, 'A mode in the dark stops at 30 s and warns');

const dof = E.depthOfField(135, 5.6, 4);
ok(dof.far - dof.near < 0.5, `135 mm f/5.6 at 4 m: shallow (${dof.near.toFixed(2)}–${dof.far.toFixed(2)} m)`);
const dof2 = E.depthOfField(18, 8, 4);
ok(dof2.far === Infinity, '18 mm f/8 at 4 m: sharp to infinity');

console.log(fails ? `${fails} failed` : 'all passed');
process.exit(fails ? 1 : 0);
