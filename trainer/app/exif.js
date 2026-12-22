// Reads shooting settings from X-T5 photos (JPEG, RAF, HEIF) and summarises them.
// Only the start of each file is read, on this device; nothing is uploaded.
// Tag numbers and value tables: reference/fujifilm-exif-tags.md (from ExifTool's docs).
(function (root) {
  'use strict';

  // ---------- low-level readers ----------
  function view(buf) { return new DataView(buf); }
  function ascii(dv, off, len) { let s = ''; for (let i = 0; i < len && off + i < dv.byteLength; i++) { const c = dv.getUint8(off + i); if (!c) break; s += String.fromCharCode(c); } return s; }
  const SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8 };

  // Read one IFD. `base` is what value offsets are relative to; `le` is little-endian.
  function readIfd(dv, ifdOff, base, le, want) {
    const out = {};
    if (ifdOff + 2 > dv.byteLength) return out;
    const n = dv.getUint16(ifdOff, le);
    for (let i = 0; i < n; i++) {
      const e = ifdOff + 2 + i * 12; if (e + 12 > dv.byteLength) break;
      const tag = dv.getUint16(e, le); if (want && !want.has(tag)) continue;
      const type = dv.getUint16(e + 2, le), count = dv.getUint32(e + 4, le);
      const bytes = (SIZE[type] || 1) * count;
      const at = bytes <= 4 ? e + 8 : base + dv.getUint32(e + 8, le);
      if (at + Math.min(bytes, 64) > dv.byteLength) { out[tag] = { off: at, type, count, missing: true }; continue; }
      out[tag] = { off: at, type, count, value: value(dv, at, type, count, le) };
    }
    return out;
  }
  function value(dv, at, type, count, le) {
    const one = k => {
      const p = at + k * (SIZE[type] || 1);
      switch (type) {
        case 1: case 7: return dv.getUint8(p);
        case 6: return dv.getInt8(p);
        case 3: return dv.getUint16(p, le);
        case 8: return dv.getInt16(p, le);
        case 4: return dv.getUint32(p, le);
        case 9: return dv.getInt32(p, le);
        case 5: { const d = dv.getUint32(p + 4, le); return d ? dv.getUint32(p, le) / d : 0; }
        case 10: { const d = dv.getInt32(p + 4, le); return d ? dv.getInt32(p, le) / d : 0; }
        default: return null;
      }
    };
    if (type === 2) return ascii(dv, at, count).trim();
    if (type === 7 && count > 4) return { off: at, count };
    if (count === 1) return one(0);
    const arr = []; for (let k = 0; k < Math.min(count, 16); k++) arr.push(one(k)); return arr;
  }

  // ---------- containers ----------
  // Returns the file offset of the TIFF header inside a JPEG's Exif APP1 segment.
  function jpegTiff(dv, start) {
    if (dv.getUint16(start) !== 0xffd8) return -1;
    let p = start + 2;
    while (p + 4 < dv.byteLength) {
      if (dv.getUint8(p) !== 0xff) return -1;
      const marker = dv.getUint8(p + 1), len = dv.getUint16(p + 2);
      if (marker === 0xe1 && ascii(dv, p + 4, 4) === 'Exif') return p + 10;
      if (marker === 0xda || marker === 0xd9) return -1;
      p += 2 + len;
    }
    return -1;
  }

  // HEIF: find the Exif item through meta > iinf/iloc. Returns { offset, length } or null.
  function heifExif(dv) {
    let p = 0, meta = null;
    while (p + 8 <= dv.byteLength) {
      let size = dv.getUint32(p); const type = ascii(dv, p + 4, 4);
      if (size === 1) size = Number(dv.getBigUint64(p + 8));
      if (type === 'meta') { meta = [p + 12, p + size]; break; }
      if (size < 8) return null; p += size;
    }
    if (!meta) return null;
    let exifId = null, iloc = null;
    for (let q = meta[0]; q + 8 <= Math.min(meta[1], dv.byteLength);) {
      const size = dv.getUint32(q), type = ascii(dv, q + 4, 4);
      if (type === 'iinf') {
        const ver = dv.getUint8(q + 8); let r = q + 12 + (ver ? 4 : 2);
        while (r + 8 <= q + size) {
          const isz = dv.getUint32(r), iver = dv.getUint8(r + 8);
          const id = iver >= 3 ? dv.getUint32(r + 12) : dv.getUint16(r + 12);
          const itype = ascii(dv, r + 12 + (iver >= 3 ? 4 : 2) + 2, 4);
          if (itype === 'Exif') exifId = id;
          if (isz < 8) break; r += isz;
        }
      }
      if (type === 'iloc') iloc = q;
      if (size < 8) break; q += size;
    }
    if (exifId == null || iloc == null) return null;
    const ver = dv.getUint8(iloc + 8); let r = iloc + 12;
    const b1 = dv.getUint8(r), b2 = dv.getUint8(r + 1); r += 2;
    const offSz = b1 >> 4, lenSz = b1 & 15, baseSz = b2 >> 4, idxSz = ver ? b2 & 15 : 0;
    const rd = sz => { const v = sz === 8 ? Number(dv.getBigUint64(r)) : sz === 4 ? dv.getUint32(r) : sz === 2 ? dv.getUint16(r) : 0; r += sz; return v; };
    const count = ver < 2 ? rd(2) : rd(4);
    for (let i = 0; i < count; i++) {
      const id = ver < 2 ? rd(2) : rd(4);
      if (ver) rd(2); // construction method
      rd(2); const base = rd(baseSz); const ext = rd(2);
      let first = null;
      for (let k = 0; k < ext; k++) { if (idxSz) rd(idxSz); const o = rd(offSz), l = rd(lenSz); if (!first) first = { offset: base + o, length: l }; }
      if (id === exifId) return first;
    }
    return null;
  }

  // ---------- decoding ----------
  const FILM = { 0x0: 'PROVIA/STANDARD', 0x120: 'ASTIA/SOFT', 0x200: 'Velvia/VIVID', 0x400: 'Velvia/VIVID', 0x500: 'PRO Neg. Std', 0x501: 'PRO Neg. Hi', 0x600: 'CLASSIC CHROME', 0x700: 'ETERNA/CINEMA', 0x800: 'CLASSIC Neg.', 0x900: 'ETERNA BLEACH BYPASS', 0xa00: 'NOSTALGIC Neg.', 0xb00: 'REALA ACE' };
  const MONO = { 0x300: 'MONOCHROME', 0x301: 'MONOCHROME + R', 0x302: 'MONOCHROME + Ye', 0x303: 'MONOCHROME + G', 0x310: 'SEPIA', 0x500: 'ACROS', 0x501: 'ACROS + R', 0x502: 'ACROS + Ye', 0x503: 'ACROS + G' };
  const WB = { 0x0: 'AUTO', 0x1: 'WHITE PRIORITY', 0x2: 'AMBIENCE PRIORITY', 0x100: 'DAYLIGHT', 0x200: 'SHADE', 0x300: 'FLUORESCENT', 0x301: 'FLUORESCENT', 0x302: 'FLUORESCENT', 0x303: 'FLUORESCENT', 0x304: 'FLUORESCENT', 0x400: 'INCANDESCENT', 0x500: 'FLASH', 0x600: 'UNDERWATER', 0xf00: 'CUSTOM', 0xf01: 'CUSTOM', 0xf02: 'CUSTOM', 0xf03: 'CUSTOM', 0xf04: 'CUSTOM', 0xff0: 'COLOR TEMPERATURE' };
  const MODE_PM = { 0x6: 'P', 0x100: 'A', 0x200: 'S', 0x300: 'M' };
  const MODE_EP = { 1: 'M', 2: 'P', 3: 'A', 4: 'S' };
  const SHUTTER = { 0: 'Mechanical', 1: 'Electronic', 2: 'Electronic', 3: 'E-front curtain' };
  const DRIVE = { 0: 'Single', 1: 'CL burst', 2: 'CH burst' };
  const AFAREA = { 0: 'Single point', 1: 'Zone', 2: 'Wide/tracking' };
  const FOCUS = { 0: 'MF', 1: 'AF-S', 2: 'AF-C' };

  const IFD0 = new Set([0x010f, 0x0110, 0x0112, 0x0131, 0x8769]);
  const EXIF = new Set([0x829a, 0x829d, 0x8822, 0x8827, 0x9003, 0x9204, 0x9207, 0x9209, 0x920a, 0xa405, 0xa434, 0x927c]);
  const MAKER = new Set([0x1000, 0x1002, 0x1003, 0x1401, 0x1402, 0x1403, 0x140b, 0x102d, 0x1021, 0x1031, 0x1050, 0x1103, 0x1047, 0x104c, 0x1048, 0x104e, 0x1436, 0x4100, 0x1431, 0x1422, 0x104d]);

  function decodeTiff(dv, t) {
    const bo = ascii(dv, t, 2); if (bo !== 'II' && bo !== 'MM') return null;
    const le = bo === 'II';
    const i0 = readIfd(dv, t + dv.getUint32(t + 4, le), t, le, IFD0);
    const v = tag => i0[tag] && i0[tag].value;
    const rec = { make: v(0x010f) || '', model: v(0x0110) || '', orientation: v(0x0112) || 1, software: v(0x0131) || '' };
    if (!i0[0x8769]) return rec;
    const ex = readIfd(dv, t + i0[0x8769].value, t, le, EXIF);
    const e = tag => ex[tag] && ex[tag].value;
    Object.assign(rec, {
      t: e(0x829a), n: e(0x829d), iso: Array.isArray(e(0x8827)) ? e(0x8827)[0] : e(0x8827), date: e(0x9003) || '',
      comp: e(0x9204), metering: e(0x9207), flash: e(0x9209) != null ? (e(0x9209) & 1) === 1 : null,
      focal: e(0x920a), focal35: e(0xa405), lens: e(0xa434) || '', mode: MODE_EP[e(0x8822)] || null
    });
    const mn = ex[0x927c];
    if (mn && !mn.missing && ascii(dv, mn.off, 8) === 'FUJIFILM') {
      const base = mn.off, mIfd = base + dv.getUint32(base + 8, true);
      const m = readIfd(dv, mIfd, base, true, MAKER);
      const g = tag => m[tag] && m[tag].value;
      const sat = g(0x1003), fm = g(0x1401);
      rec.film = MONO[sat] || (fm != null ? (FILM[fm] || `Other (0x${fm.toString(16)})`) : null);
      rec.wb = g(0x1002) != null ? (WB[g(0x1002)] || 'Other') : null;
      const ddr = g(0x1403), autoDr = g(0x140b); // on AUTO the camera fills in 0x140b, not 0x1403
      rec.dr = ddr ? `DR${ddr}` : autoDr ? `AUTO (DR${autoDr})` : null;
      if (MODE_PM[g(0x1031)]) rec.mode = MODE_PM[g(0x1031)];
      const fs = g(0x102d);
      if (fs != null) { rec.focus = FOCUS[fs & 15] || null; rec.afArea = AFAREA[(fs >> 8) & 15] || null; }
      rec.shutter = SHUTTER[g(0x1050)] || null;
      const ds = g(0x1103); rec.drive = ds != null ? (DRIVE[ds & 0xff] || 'Other') : null;
      rec.grain = g(0x1047) ? 'On' : 'Off';
      rec.cce = g(0x1048) ? 'On' : 'Off';
      rec.redeveloped = g(0x1436) === 1;
      rec.faces = g(0x4100) || 0;
      rec.rating = g(0x1431) || 0;
      rec.quality = g(0x1000) || null;
    }
    return rec;
  }

  // read(start, length) -> Promise<ArrayBuffer>. Returns a record or null.
  async function readFile(read, name) {
    const head = await read(0, 262144), dv = view(head);
    if (dv.byteLength < 16) return null;
    let rec = null;
    if (ascii(dv, 0, 16) === 'FUJIFILMCCD-RAW ') {
      const jo = dv.getUint32(84);
      const jb = jo + 65536 <= head.byteLength ? head.slice(jo) : await read(jo, 131072);
      const jd = view(jb), t = jpegTiff(jd, 0);
      rec = t >= 0 ? decodeTiff(jd, t) : null;
    } else if (dv.getUint16(0) === 0xffd8) {
      const t = jpegTiff(dv, 0); rec = t >= 0 ? decodeTiff(dv, t) : null;
    } else if (ascii(dv, 4, 4) === 'ftyp') {
      const loc = heifExif(dv);
      if (loc) {
        const b = loc.offset + loc.length <= head.byteLength ? head.slice(loc.offset, loc.offset + loc.length) : await read(loc.offset, loc.length);
        const bd = view(b); rec = decodeTiff(bd, 4 + bd.getUint32(0));
      }
    }
    if (rec) rec.file = name;
    return rec;
  }

  // ---------- summary ----------
  const FOCAL_BINS = [[0, 20, '18 mm (wide end)'], [20, 28, '20–27 mm'], [28, 41, '28–40 mm'], [41, 66, '41–65 mm'], [66, 101, '66–100 mm'], [101, 130, '101–129 mm'], [130, 999, '135 mm (long end)']];
  const SHUTTER_BINS = [[0, 1 / 999, '1/1000 or faster'], [1 / 999, 1 / 249, '1/250–1/800'], [1 / 249, 1 / 59, '1/60–1/200'], [1 / 59, 1 / 14, '1/15–1/50'], [1 / 14, 1e9, 'Slower than 1/15']];
  const ISO_BINS = [[0, 401, '125–400'], [401, 1601, '500–1600'], [1601, 6401, '2000–6400'], [6401, 1e9, 'Above 6400']];
  const AP_BINS = [[0, 4.6, 'f/3.5–4.5'], [4.6, 7.2, 'f/5–7.1'], [7.2, 11.5, 'f/8–11'], [11.5, 99, 'f/13–22']];
  const PRIMES = [[20, 'XF18mmF1.4 R LM WR'], [28, 'XF23mmF1.4 R LM WR'], [41, 'XF33mmF1.4 R LM WR'], [70, 'XF56mmF1.2 R WR'], [999, 'XF90mmF2 R LM WR']];

  function count(list, key) { const m = {}; list.forEach(r => { const k = key(r); if (k != null) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); }
  function bins(list, key, B) { return B.map(([lo, hi, label]) => [label, list.filter(r => { const v = key(r); return v != null && v >= lo && v < hi; }).length]); }

  // One record per shot, oldest first. A FINE+RAW pair shares a file name and a time, and the JPEG is kept.
  // The time matters: file numbers start again, so two different shots can share a name.
  // Copies converted in the camera go first, so they can't stand in for the original.
  function shots(records) {
    const seen = new Map();
    records.forEach(r => { if (!r || r.redeveloped) return; const key = r.file.replace(/\.[^.]+$/, '').toUpperCase() + '|' + (r.date || ''); if (!seen.has(key) || /raf$/i.test(seen.get(key).file)) seen.set(key, r); });
    const order = r => (r.date || '') + '|' + r.file;
    return [...seen.values()].sort((a, b) => order(a) < order(b) ? -1 : 1);
  }

  // ---------- spreadsheet ----------
  const third = x => (Math.round(x * 3) / 3 > 0 ? '+' : '') + (Math.round(x * 3) / 3).toFixed(1);
  const upright = r => [5, 6, 7, 8].includes(r.orientation);
  const num = (x, d) => typeof x === 'number' && isFinite(x) ? +x.toFixed(d) : '';
  // "1/60 s", not "1/60": a spreadsheet would turn the bare fraction into a date.
  const shutterText = t => !(t > 0) ? '' : t >= 0.3 ? `${+t.toFixed(1)} s` : `1/${Math.round(1 / t)} s`;
  const COLUMNS = [
    ['File', r => r.file], ['Taken', r => (r.date || '').replace(/^(\d+):(\d+):/, '$1-$2-')],
    ['Mode', r => r.mode], ['Focal length (mm)', r => num(r.focal, 1)], ['Aperture (f/)', r => num(r.n, 1)],
    ['Shutter speed', r => shutterText(r.t)], ['Shutter (seconds)', r => num(r.t, 6)], ['ISO', r => r.iso],
    ['Exposure comp.', r => r.comp == null ? '' : num(+third(r.comp), 1)], ['Film simulation', r => r.film],
    ['White balance', r => r.wb], ['Dynamic range', r => r.dr], ['Focus mode', r => r.focus], ['AF area', r => r.afArea],
    ['Drive', r => r.drive], ['Shutter type', r => r.shutter], ['Flash', r => r.flash == null ? '' : r.flash ? 'Yes' : 'No'],
    ['Orientation', r => upright(r) ? 'Portrait (upright)' : 'Landscape'], ['Lens', r => r.lens], ['Camera', r => r.model]
  ];
  function csvCell(v) {
    if (typeof v === 'number') return String(v);
    let s = String(v == null ? '' : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // a file name must never run as a formula
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }
  function toCsv(records) {
    return [COLUMNS.map(c => c[0]), ...shots(records).map(r => COLUMNS.map(c => c[1](r)))].map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
  }

  function summarise(records) {
    const all = shots(records).filter(r => r.focal);
    const n = all.length, pct = x => n ? Math.round(100 * x / n) : 0;
    const dates = all.map(r => r.date).filter(Boolean).sort();
    const days = new Set(dates.map(d => d.slice(0, 10))).size;
    const wideOpen = all.filter(r => r.n && root.Exposure && r.n <= root.Exposure.maxAperture(r.focal) + 0.15).length;
    const s = {
      n, days, from: dates[0] || null, to: dates[dates.length - 1] || null,
      focal: bins(all, r => r.focal, FOCAL_BINS), aperture: bins(all, r => r.n, AP_BINS),
      shutter: bins(all, r => r.t, SHUTTER_BINS), iso: bins(all, r => r.iso, ISO_BINS),
      modes: count(all, r => r.mode || '?'), film: count(all, r => r.film), wb: count(all, r => r.wb), dr: count(all, r => r.dr),
      focus: count(all, r => r.focus), afArea: count(all, r => r.afArea), drive: count(all, r => r.drive), shutterType: count(all, r => r.shutter),
      comp: count(all, r => r.comp == null ? null : third(r.comp)),
      orientation: count(all, r => upright(r) ? 'Portrait (upright)' : 'Landscape'),
      hours: count(all, r => r.date ? r.date.slice(11, 13) + ':00' : null).sort((a, b) => a[0] < b[0] ? -1 : 1),
      lenses: count(all, r => r.lens || 'Unknown lens'), flash: all.filter(r => r.flash).length,
      wideShare: pct(all.filter(r => r.focal < 20).length), teleShare: pct(all.filter(r => r.focal >= 130).length),
      wideOpenShare: pct(wideOpen), highIsoShare: pct(all.filter(r => r.iso >= 3200).length), slowShare: pct(all.filter(r => r.t >= 1 / 30).length)
    };
    s.topFocal = (() => { const f = count(all, r => Math.round(r.focal)); return f.length ? +f[0][0] : null; })();
    // M is left out: with a fixed ISO the compensation dial does nothing there.
    s.compLeft = (() => {
      const auto = all.filter(r => r.mode !== 'M' && r.comp != null), top = count(auto, r => third(r.comp))[0];
      return auto.length >= 10 && +top[0] && top[1] >= auto.length * 0.6 ? { v: top[0], share: Math.round(100 * top[1] / auto.length) } : null;
    })();
    s.hints = hints(s);
    return s;
  }

  // Rules of thumb only: what the numbers suggest, not a shopping list.
  function hints(s) {
    const h = [];
    if (s.n < 150) h.push(`Only ${s.n} photos so far: these patterns firm up after a few hundred, so treat any lens idea as early.`);
    if (s.compLeft) h.push(`${s.compLeft.share}% of your P, A and S shots have exposure compensation at ${s.compLeft.v.replace('-', '−')}, which makes them ${+s.compLeft.v < 0 ? 'darker' : 'brighter'} than the camera would choose. The dial stays where you leave it, and choosing another custom setting (C1–C7) does not move it. Turn it back to 0 unless you meant it, as you might at night.`);
    if (s.wideShare >= 25) h.push(`${s.wideShare}% of your shots are at the 18 mm end, the widest this lens goes. A wider zoom such as the XF10-24mmF4 R OIS WR would fit more in, for landscapes, architecture and interiors.`);
    if (s.teleShare >= 25) h.push(`${s.teleShare}% are at 135 mm, the longest this lens goes. For animals and birds a longer zoom such as the XF70-300mmF4-5.6 R LM OIS WR reaches about twice as far.`);
    if (s.highIsoShare >= 20 && s.wideOpenShare >= 30) {
      const prime = PRIMES.find(([max]) => (s.topFocal || 35) < max)[1];
      h.push(`${s.highIsoShare}% of shots needed ISO 3200 or more, often with the lens wide open: you are short of light. A fast prime gathers 2–3 stops more; near your most-used focal length (${s.topFocal} mm) that would be the ${prime}.`);
    }
    if (s.slowShare >= 20) h.push(`${s.slowShare}% of shots are at 1/30 s or slower. Check those for shake or subject blur before raising the shutter speed in ISO AUTO SETTING.`);
    if (h.length <= 1 && s.n >= 150) h.push('Your focal lengths are spread across the zoom: the 18-135 covers how you shoot, so no lens gap stands out yet.');
    return h;
  }

  const api = { readFile, summarise, toCsv, decodeTiff, jpegTiff };
  root.Exif = api;

  // ---------- "My photos" view (browser only) ----------
  if (typeof document === 'undefined') return;
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'xt5-trainer-photos-v1';
  const PhotoStats = {
    mount(host) {
      host.innerHTML = `<h2>My photos</h2>
        <p class="lead">Pick a folder of your photos to see how you shoot: focal lengths, settings and film simulations. Only the settings stored at the start of each file are read, on this device. Nothing is uploaded.</p>
        <ol class="note"><li>On the camera: set NETWORK/USB SETTING › CONNECTION MODE to USB CARD READER, plug the USB-C cable into the laptop, then switch the camera on.</li><li>The card appears as a drive. Choose its DCIM folder below, or any folder you copied photos to.</li></ol>
        <div class="drop" id="pdrop"><p><label class="btn" for="pdir" style="display:inline-block">Choose a folder</label> <label class="btn ghost" for="pfiles" style="display:inline-block">Choose photos</label></p>
        <input type="file" id="pdir" webkitdirectory multiple hidden><input type="file" id="pfiles" multiple accept=".jpg,.jpeg,.raf,.hif,.heif" hidden>
        <p class="note">or drop photos here · JPEG, RAF and HEIF from the X-T5</p><p id="pprog" class="note" aria-live="polite"></p></div>
        <div id="pout"></div>`;
      const go = files => this.scan([...files].filter(f => /\.(jpe?g|raf|hif|heif)$/i.test(f.name)));
      host.querySelector('#pdir').addEventListener('change', e => go(e.target.files));
      host.querySelector('#pfiles').addEventListener('change', e => go(e.target.files));
      const d = host.querySelector('#pdrop');
      d.addEventListener('dragover', e => { e.preventDefault(); d.style.borderColor = 'var(--accent)'; });
      d.addEventListener('dragleave', () => { d.style.borderColor = ''; });
      d.addEventListener('drop', e => { e.preventDefault(); d.style.borderColor = ''; go(e.dataTransfer.files); });
      try { const last = JSON.parse(localStorage.getItem(KEY) || 'null'); if (last) this.show(last, true); } catch (e) { /* none saved */ }
    },
    async scan(files) {
      const prog = document.getElementById('pprog');
      if (!files.length) { prog.textContent = 'No JPEG, RAF or HEIF files found there.'; return; }
      const recs = []; let bad = 0;
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        try { const r = await readFile((s, l) => f.slice(s, s + l).arrayBuffer(), f.name); if (r) recs.push(r); else bad++; } catch (e) { bad++; }
        if (i % 10 === 0 || i === files.length - 1) prog.textContent = `Read ${i + 1} of ${files.length} files…`;
      }
      this.recs = recs;
      const s = summarise(recs); s.unreadable = bad; s.scanned = files.length;
      prog.textContent = `Read ${files.length} files: ${s.n} photos${bad ? `, ${bad} files without readable settings` : ''}.`;
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage may be unavailable */ }
      this.show(s);
    },
    show(s, old) {
      const out = document.getElementById('pout');
      if (!s.n) { out.innerHTML = '<p>No photos with shooting settings found.</p>'; return; }
      const hb = (rows) => { const max = Math.max(1, ...rows.map(r => r[1])); return `<div class="hbars">${rows.map(([k, v]) => `<div class="hb"><span>${esc(k)}</span><span class="t"><i style="width:${(v / max * 100).toFixed(0)}%"></i></span><span class="c">${v}</span></div>`).join('')}</div>`; };
      const block = (title, rows, note) => rows && rows.length ? `<div class="tile"><h3>${esc(title)}</h3>${hb(rows)}${note ? `<p class="note">${esc(note)}</p>` : ''}</div>` : '';
      const day = d => d ? d.slice(0, 10).replace(/:/g, '-') : '?';
      out.innerHTML = `${old ? '<p class="note">Your last scan, kept in this browser:</p>' : ''}
        <div class="grid" style="margin:16px 0"><div class="tile"><span class="big">${s.n}</span><p>photos over ${s.days} day${s.days === 1 ? '' : 's'}, ${esc(day(s.from))} to ${esc(day(s.to))}</p></div>
        <div class="tile"><span class="big">${s.topFocal || '?'} mm</span><p>your most-used focal length (like ${Math.round((s.topFocal || 0) * 1.5)} mm on full frame)</p></div>
        <div class="tile"><span class="big">${esc((s.film[0] || ['?'])[0])}</span><p>your most-used film simulation</p></div></div>
        ${s.hints.length ? `<div class="tile" style="margin-bottom:12px"><h3>What the numbers suggest <span class="note">rules of thumb, not advice to buy</span></h3><ul>${s.hints.map(h => `<li>${esc(h)}</li>`).join('')}</ul></div>` : ''}
        <div class="grid">
        ${block('Focal length', s.focal, `${s.wideShare}% at the wide end, ${s.teleShare}% at the long end.`)}
        ${block('Aperture', s.aperture, `${s.wideOpenShare}% taken with the lens wide open.`)}
        ${block('Shutter speed', s.shutter)}
        ${block('ISO', s.iso)}
        ${block('Exposure mode', s.modes)}
        ${block('Film simulation', s.film)}
        ${block('White balance', s.wb)}
        ${block('Dynamic range', s.dr)}
        ${block('Focus mode', s.focus)}
        ${block('AF area', s.afArea)}
        ${block('Drive', s.drive)}
        ${block('Exposure compensation', s.comp)}
        ${block('Orientation', s.orientation)}
        ${block('Time of day', s.hours)}
        ${block('Lens', s.lenses)}
        </div>
        <p style="margin-top:16px">${old ? '<span class="note">To download a spreadsheet, choose the folder again: this browser keeps only the summary.</span>' : '<button class="btn" id="prows">Copy every photo</button> <button class="btn ghost" id="pcsv">Download spreadsheet</button> <span class="note" id="prowsnote">Paste the copy into a chat with Claude to add it to your photo log. One row for each photo, for Google Sheets or Excel. Choose your whole photos folder to get every photo in one file. RAW files converted in the camera are left out.</span>'}</p>
        <p><button class="btn ghost" id="pcopy">Copy summary</button> <span class="note" id="pcopied">Paste it into a chat with Claude for a debrief.</span></p>`;
      const rows = document.getElementById('prows');
      if (rows) rows.addEventListener('click', () => {
        const note = document.getElementById('prowsnote');
        navigator.clipboard.writeText(toCsv(this.recs)).then(() => { note.textContent = 'Copied. Paste it into a chat with Claude.'; }, () => { note.textContent = 'Copy was blocked here. Use Download spreadsheet and attach the file instead.'; });
      });
      const csv = document.getElementById('pcsv');
      if (csv) csv.addEventListener('click', () => {
        // The first character (a byte order mark) tells Excel the file is UTF-8.
        const url = URL.createObjectURL(new Blob(['\ufeff' + toCsv(this.recs)], { type: 'text/csv;charset=utf-8' }));
        const a = document.createElement('a');
        a.href = url; a.download = `xt5-photos-${day(s.from)}-to-${day(s.to)}.csv`.replace(/\?/g, 'unknown');
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      });
      document.getElementById('pcopy').addEventListener('click', () => {
        const text = JSON.stringify({ ...s, hints: undefined, hintsText: s.hints }, null, 1);
        navigator.clipboard.writeText(text).then(() => { document.getElementById('pcopied').textContent = 'Copied.'; }, () => { document.getElementById('pcopied').textContent = 'Copy was blocked here; the numbers are all on this page.'; });
      });
    }
  };
  root.PhotoStats = PhotoStats;
})(typeof window !== 'undefined' ? window : globalThis);
