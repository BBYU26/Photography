// Checks the My photos summary and spreadsheet. Run: node trainer/app/exif.test.js
const assert = require('assert');
require('./exposure.js');
require('./exif.js');
const { Exif } = globalThis;

const shot = (file, o) => ({ file, date: '2026:12:18 20:40:03', model: 'X-T5', lens: 'XF18-135mmF3.5-5.6R LM OIS WR', orientation: 1, focal: 18, n: 3.5, t: 1 / 60, iso: 6400, comp: -0.67, mode: 'P', film: 'PROVIA/STANDARD', flash: false, ...o });
const rows = recs => Exif.toCsv(recs).trim().split('\r\n');

// A FINE+RAW pair is one shot, and the JPEG is the one kept, whichever is read first.
assert.deepStrictEqual(rows([shot('DSCF0001.RAF'), shot('DSCF0001.JPG')]).slice(1).map(r => r.split(',')[0]), ['DSCF0001.JPG']);
assert.strictEqual(Exif.summarise([shot('DSCF0001.JPG'), shot('DSCF0001.RAF')]).n, 1);
// Two different shots that share a file name both count.
assert.strictEqual(Exif.summarise([shot('DSCF0001.JPG'), shot('DSCF0001.JPG', { date: '2026:12:19 13:00:00' })]).n, 2);

// A copy converted in the camera is left out, and doesn't hide the RAW file it came from.
assert.deepStrictEqual(rows([shot('DSCF0002.RAF'), shot('DSCF0002.JPG', { redeveloped: true })]).slice(1).map(r => r.split(',')[0]), ['DSCF0002.RAF']);
// A photo with no focal length still gets a row.
assert.strictEqual(rows([shot('A.JPG', { focal: 0 })]).length, 2);

// Values a spreadsheet can read: real dates, numbers, and shutter speeds that don't turn into dates.
const [head, first] = rows([shot('DSCF0001.JPG')]).map(r => r.split(','));
const cell = name => first[head.indexOf(name)];
assert.strictEqual(cell('Taken'), '2026-12-18 20:40:03');
assert.strictEqual(cell('Shutter speed'), '1/60 s');
assert.strictEqual(cell('Exposure comp.'), '-0.7');
assert.strictEqual(cell('ISO'), '6400');
assert.strictEqual(rows([shot('A.JPG', { t: 2.5 })])[1].includes(',2.5 s,'), true);
// Missing settings leave blanks, and a file name can't become a formula or break a row.
assert.strictEqual(rows([shot('A.JPG', { t: undefined, n: undefined, comp: undefined, iso: undefined })])[1].split(',').length, head.length);
assert.ok(rows([shot('=1+1,"x".JPG')])[1].startsWith('"\'=1+1,""x"".JPG",'));

// Compensation left on is pointed out; at 0, or on only a few shots, it isn't.
const many = f => Array.from({ length: 20 }, (_, i) => shot(`DSCF${1000 + i}.JPG`, { comp: f(i) }));
const warns = recs => Exif.summarise(recs).hints.some(h => h.includes('exposure compensation'));
assert.ok(warns(many(() => -0.67)));
assert.ok(warns(many(() => 0.33)));
assert.ok(!warns(many(() => 0)));
assert.ok(!warns(many(() => -0.67).map(r => ({ ...r, mode: 'M' }))));
assert.ok(!warns(many(i => i < 5 ? -0.67 : 0)));
console.log('exif.test.js: all passed');
