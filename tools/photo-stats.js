#!/usr/bin/env node
// Summarise X-T5 photos in a folder (same reader as the trainer's "My photos" view).
// Usage: node tools/photo-stats.js <folder> [--files | --csv]   (--files prints one line per photo, --csv a spreadsheet)
const fs = require('fs');
const path = require('path');
require('../trainer/app/exposure.js');
require('../trainer/app/exif.js');
const { Exif } = globalThis;

const dir = process.argv[2];
if (!dir) { console.error('Usage: node tools/photo-stats.js <folder> [--files | --csv]'); process.exit(2); }
const perFile = process.argv.includes('--files'), csv = process.argv.includes('--csv');

function walk(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) return walk(p);
    return /\.(jpe?g|raf|hif|heif)$/i.test(e.name) ? [p] : [];
  });
}

(async () => {
  const files = fs.statSync(dir).isDirectory() ? walk(dir) : [dir];
  const recs = [];
  for (const f of files) {
    const fd = fs.openSync(f, 'r');
    const read = async (start, len) => { const b = Buffer.alloc(len); const n = fs.readSync(fd, b, 0, len, start); return b.buffer.slice(b.byteOffset, b.byteOffset + n); };
    try {
      const r = await Exif.readFile(read, path.basename(f));
      if (r) recs.push(r);
      if (perFile) console.log(r ? JSON.stringify(r) : `${f}: no readable settings`);
    } finally { fs.closeSync(fd); }
  }
  if (csv) process.stdout.write(Exif.toCsv(recs));
  else if (!perFile) console.log(JSON.stringify(Exif.summarise(recs), null, 1));
})();
