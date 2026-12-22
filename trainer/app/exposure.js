// Exposure logic for the X-T5 trainer. Pure functions only (no DOM), so it can be
// tested with node: `node trainer/app/exposure.test.js`.
(function (root) {
  'use strict';

  // 1/3-stop scales. Labels follow the camera's display style.
  const SHUTTERS = [
    ['1/8000', 1 / 8000], ['1/6400', 1 / 6400], ['1/5000', 1 / 5000], ['1/4000', 1 / 4000],
    ['1/3200', 1 / 3200], ['1/2500', 1 / 2500], ['1/2000', 1 / 2000], ['1/1600', 1 / 1600],
    ['1/1250', 1 / 1250], ['1/1000', 1 / 1000], ['1/800', 1 / 800], ['1/640', 1 / 640],
    ['1/500', 1 / 500], ['1/400', 1 / 400], ['1/320', 1 / 320], ['1/250', 1 / 250],
    ['1/200', 1 / 200], ['1/160', 1 / 160], ['1/125', 1 / 125], ['1/100', 1 / 100],
    ['1/80', 1 / 80], ['1/60', 1 / 60], ['1/50', 1 / 50], ['1/40', 1 / 40], ['1/30', 1 / 30],
    ['1/25', 1 / 25], ['1/20', 1 / 20], ['1/15', 1 / 15], ['1/13', 1 / 13], ['1/10', 1 / 10],
    ['1/8', 1 / 8], ['1/6', 1 / 6], ['1/5', 1 / 5], ['1/4', 1 / 4], ['1/3', 1 / 3],
    ['1/2.5', 1 / 2.5], ['1/2', 1 / 2], ['1/1.6', 1 / 1.6], ['1/1.3', 1 / 1.3], ['1"', 1],
    ['1.3"', 1.3], ['1.6"', 1.6], ['2"', 2], ['2.5"', 2.5], ['3"', 3.2], ['4"', 4], ['5"', 5],
    ['6.5"', 6.5], ['8"', 8], ['10"', 10], ['13"', 13], ['15"', 15], ['20"', 20], ['25"', 25],
    ['30"', 30], ['1 min', 60], ['2 min', 120], ['4 min', 240], ['8 min', 480], ['15 min', 900]
  ];
  const APERTURES = [3.5, 4, 4.5, 5, 5.6, 6.4, 7.1, 8, 9, 10, 11, 13, 14, 16, 18, 20, 22];
  const ISOS = [64, 80, 100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600,
    2000, 2500, 3200, 4000, 5000, 6400, 8000, 10000, 12800, 25600, 51200];

  // Dial markings, in order round each dial. Shutter dial numbers are fractions of a second.
  const SHUTTER_DIAL = ['A', '8000', '4000', '2000', '1000', '500', '250X', '125', '60', '30',
    '15', '8', '4', '2', '1', 'T', 'B'];
  const ISO_DIAL = ['A', '12800', '10000', '8000', '6400', '5000', '4000', '3200', '2500', '2000',
    '1600', '1250', '1000', '800', '640', '500', '400', '320', '250', '200', '160', '125', 'C'];
  const COMP_DIAL = ['C', '+3', '+2⅔', '+2⅓', '+2', '+1⅔', '+1⅓', '+1', '+⅔', '+⅓', '0',
    '-⅓', '-⅔', '-1', '-1⅓', '-1⅔', '-2', '-2⅓', '-2⅔', '-3'];
  // Highest ISO each auto setting may use; base 125. AUTO1 and AUTO3 are the manual's defaults. AUTO2 is 6400
  // because the presets that use it (C1, C5, C6) set it so; the camera's own default is 3200.
  const AUTO_ISO = { AUTO1: 800, AUTO2: 6400, AUTO3: 12800 };
  const LENS = { minF: 18, maxF: 135, wideN: 3.5, teleN: 5.6, minN: 22 };
  const SENSOR_W = 23.5; // mm, APS-C
  const CROP = 1.5;

  const log2 = Math.log2;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const nearest = (list, x, key) => list.reduce((best, v) =>
    Math.abs(log2(key(v)) - log2(x)) < Math.abs(log2(key(best)) - log2(x)) ? v : best);

  // Widest aperture at a focal length. Fujifilm publishes only the ends (f/3.5 at 18 mm,
  // f/5.6 at 135 mm); the points between come from a third-party review (see
  // reference/lens-xf18-135.md), so treat them as approximate.
  const WIDE_OPEN = [[18, 3.5], [23, 4], [35, 4.3], [55, 5], [70, 5.3], [135, 5.6]];
  function maxAperture(focal) {
    const f = clamp(focal, LENS.minF, LENS.maxF);
    let i = 1; while (i < WIDE_OPEN.length - 1 && WIDE_OPEN[i][0] < f) i++;
    const [f0, n0] = WIDE_OPEN[i - 1], [f1, n1] = WIDE_OPEN[i];
    const n = n0 + (n1 - n0) * (Math.log(f / f0) / Math.log(f1 / f0));
    return APERTURES.filter(a => a >= n - 0.12)[0];
  }

  function compValue(label) {
    if (label === '0') return 0;
    const sign = label[0] === '-' ? -1 : 1;
    const body = label.slice(1);
    const whole = parseInt(body, 10) || 0;
    const frac = body.includes('⅓') ? 1 / 3 : body.includes('⅔') ? 2 / 3 : 0;
    return sign * (whole + frac);
  }

  function dialShutter(pos) {
    const map = { '8000': 1 / 8000, '4000': 1 / 4000, '2000': 1 / 2000, '1000': 1 / 1000,
      '500': 1 / 500, '250X': 1 / 250, '125': 1 / 125, '60': 1 / 60, '30': 1 / 30, '15': 1 / 15,
      '8': 1 / 8, '4': 1 / 4, '2': 1 / 2, '1': 1 };
    return map[pos];
  }

  function shutterIndex(t) { return SHUTTERS.indexOf(nearest(SHUTTERS, t, s => s[1])); }
  function shutterLabel(t) { return nearest(SHUTTERS, t, s => s[1])[0]; }
  function snapShutter(t) { return nearest(SHUTTERS, t, s => s[1])[1]; }
  function snapAperture(n) { return nearest(APERTURES, n, a => a); }
  function snapIso(s) { return nearest(ISOS, s, v => v); }

  // Shooting mode from the controls: the "A" positions decide it (manual: P, S, A and M Modes).
  function mode(st) {
    const shutterAuto = st.shutterDial === 'A';
    const apertureAuto = st.apertureSwitch === 'A';
    if (shutterAuto && apertureAuto) return 'P';
    if (apertureAuto) return 'S';
    if (shutterAuto) return 'A';
    return 'M';
  }

  // Slowest shutter speed auto ISO allows before raising ISO. The camera's AUTO setting picks it
  // itself; 1/(35mm-equivalent focal length) is a stand-in that behaves the same way.
  function autoMinShutter(focal) { return snapShutter(1 / (focal * CROP)); }

  // Exposure error in stops for given settings: 0 = what the meter calls correct,
  // positive = brighter (overexposed), negative = darker.
  function error(sceneEV, n, t, iso) {
    return sceneEV - (log2((n * n) / t) - log2(iso / 100));
  }

  // Solve what the camera does. `st` is the control state; returns the values used, which of
  // them the camera chose, warnings (shown red on the camera) and the resulting exposure error.
  function solve(st) {
    const m = mode(st);
    const focal = st.focal;
    const wide = maxAperture(focal);
    const comp = st.compDial === 'C' ? (st.compC || 0) : compValue(st.compDial);
    const useComp = true; // M ignores it unless ISO is automatic (handled below)
    const isoAuto = st.isoDial === 'A';
    const isoMax = isoAuto ? AUTO_ISO[st.autoIso || 'AUTO1'] : null;
    const longOk = m === 'S' || m === 'M';
    const tMax = longOk ? 900 : 30;
    const out = { mode: m, wideOpen: wide, auto: {}, warn: {}, comp: 0 };
    const ev = st.sceneEV;

    // Fixed values from the controls.
    let iso = isoAuto ? 125 : st.isoDial === 'C' ? (st.isoC || 640) : +st.isoDial;
    let n = st.apertureSwitch === 'A' ? null : Math.max(st.aperture, wide);
    let t = null;
    if (st.shutterDial === 'T') t = st.tTime || 2;
    else if (st.shutterDial === 'B') t = n ? (st.bTime || 4) : 30; // B with aperture A is fixed at 30 s
    else if (st.shutterDial !== 'A') {
      const i = shutterIndex(dialShutter(st.shutterDial)) + (st.shutterFine || 0);
      t = SHUTTERS[clamp(i, 0, SHUTTERS.length - 1)][1];
    }

    // What the camera aims for: meter zero plus exposure compensation.
    const target = (m === 'M' && !isoAuto) ? 0 : comp;
    out.comp = target;
    // Needed log2(N²/t) for a given ISO.
    const need = isoV => ev - target + log2(isoV / 100);

    if (m === 'P') {
      const plan = isoV => {
        const evv = need(isoV);
        let av = clamp((evv - 7) / 2 + 2 + (st.shift || 0) / 3, log2(wide * wide), log2(LENS.minN ** 2));
        let nn = snapAperture(Math.sqrt(2 ** av));
        let tt = (nn * nn) / 2 ** evv;
        return [nn, tt];
      };
      [n, t] = plan(iso);
      if (isoAuto && t > autoMinShutter(focal)) {
        // Raise ISO until the program reaches the minimum shutter speed, up to the maximum.
        const minT = autoMinShutter(focal);
        iso = clamp(100 * 2 ** (log2((n * n) / minT) - ev + target), 125, isoMax);
        iso = snapIso(iso);
        [n, t] = plan(iso);
      }
      out.auto = { n: true, t: true, iso: isoAuto };
    } else if (m === 'A') {
      t = (n * n) / 2 ** need(iso);
      if (isoAuto && t > autoMinShutter(focal)) {
        iso = snapIso(clamp(100 * 2 ** (log2((n * n) / autoMinShutter(focal)) - ev + target), 125, isoMax));
        t = (n * n) / 2 ** need(iso);
      }
      out.auto = { t: true, iso: isoAuto };
    } else if (m === 'S') {
      n = Math.sqrt(t * 2 ** need(iso));
      if (isoAuto && n < wide) {
        iso = snapIso(clamp(100 * 2 ** (log2((wide * wide) / t) - ev + target), 125, isoMax));
        n = Math.sqrt(t * 2 ** need(iso));
      }
      out.auto = { n: true, iso: isoAuto };
    } else {
      if (isoAuto) iso = snapIso(clamp(100 * 2 ** (log2((n * n) / t) - ev + target), 125, isoMax));
      out.auto = { iso: isoAuto };
    }

    // Clamp to what the lens and shutter can do; a clamped automatic value shows red.
    if (out.auto.n) {
      if (n < wide - 0.01 || n > LENS.minN + 0.01) out.warn.n = true;
      n = snapAperture(clamp(n, wide, LENS.minN));
    }
    if (out.auto.t) {
      if (t < 1 / 8000 || t > tMax) out.warn.t = true;
      t = snapShutter(clamp(t, 1 / 8000, tMax));
    }
    if (out.auto.iso) iso = snapIso(iso);

    out.n = n; out.t = t; out.iso = iso;
    out.error = error(ev, n, t, iso);       // actual brightness vs meter zero
    out.offTarget = out.error - target;     // how far the camera missed what it aimed for
    out.shutterLabel = st.shutterDial === 'B' && n ? 'B' : shutterLabel(t);
    out.isoLabel = (isoAuto ? 'A ' : '') + iso;
    out.focalEq = Math.round(focal * CROP);
    return out;
  }

  // Optics helpers for the effects lab. Distances in metres, focal length in mm.
  function blurDiscMm(focal, n, focusM, objM) {
    const f = focal, d = focusM * 1000, s = objM * 1000;
    if (!isFinite(s)) return (f * f) / (n * (d - f));
    return ((f * f) / (n * (d - f))) * Math.abs(s - d) / s;
  }

  // Depth of field limits for a circle of confusion of 0.02 mm (usual APS-C value).
  function depthOfField(focal, n, focusM) {
    const c = 0.02, f = focal, s = focusM * 1000;
    const H = (f * f) / (n * c) + f;
    const near = (s * (H - f)) / (H + s - 2 * f);
    const far = s >= H ? Infinity : (s * (H - f)) / (H - s);
    return { near: near / 1000, far: far / 1000, hyperfocal: H / 1000 };
  }

  // Slowest hand-held speed by the classic 1/(equivalent focal length) rule, before stabilisation.
  function safeHandheld(focal) { return 1 / (focal * CROP); }

  root.Exposure = {
    SHUTTERS, APERTURES, ISOS, SHUTTER_DIAL, ISO_DIAL, COMP_DIAL, AUTO_ISO, LENS, SENSOR_W, CROP,
    maxAperture, compValue, dialShutter, shutterLabel, snapShutter, snapAperture, snapIso, mode,
    autoMinShutter, error, solve, blurDiscMm, depthOfField, safeHandheld
  };
})(typeof window !== 'undefined' ? window : globalThis);
