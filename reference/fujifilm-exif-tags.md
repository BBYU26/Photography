# Fujifilm X-T5 EXIF / MakerNote reference for a hand-written reader

Compiled 2026-12-12. Camera: Fujifilm X-T5 (firmware 4.32), XF18-135mm. Goal: read only the first ~256 KB of each
JPEG / HIF / RAF.

Provenance: tables marked "verbatim" were copied from the pages fetched on 2026-12-12:
- ExifTool FujiFilm tags (note the capital F: `https://exiftool.org/TagNames/FUJIFILM.html` returns 404 for scripted clients, `https://exiftool.org/TagNames/FujiFilm.html` works)
- ExifTool EXIF tags: https://exiftool.org/TagNames/EXIF.html (page says "Last revised Nov 19, 2026")
- libopenraw RAF notes: https://libopenraw.pages.freedesktop.org/formats/raf/

Everything under "Verified on the sample" was checked by parsing the real X-T5 file in `samples/` with a throwaway script.
Statements tagged (unfetched) come from the TIFF 6.0 / Exif spec as I know it and were not re-fetched.

---

## 1. Standard EXIF / TIFF basics

### 1.1 JPEG framing (verified on sample)
- SOI `FF D8`, then APP1 `FF E1`, 2-byte big-endian length, then `Exif\0\0` (6 bytes), then the TIFF header.
- On the X-T5 sample: APP1 marker at file offset 2, `Exif\0\0` at 6, TIFF header at 12, MakerNote at file offset 2280 (about 1284 bytes). Everything needed sits in the first ~4 KB.
- Every offset in the main EXIF IFDs is relative to the TIFF header (the byte of `II`/`MM`), not to the file start.

### 1.2 TIFF header and IFDs (unfetched, TIFF 6.0 / Exif 2.3 spec: https://www.cipa.jp/std/documents/e/DC-008-Translation-2019-E.pdf)
- Bytes 0-1: byte order mark. `II` (49 49) = little-endian, `MM` (4D 4D) = big-endian. Bytes 2-3: the number 42. Bytes 4-7: offset of IFD0 (usually 8). X-T5 JPEG sample: `II`, IFD0 at 8.
- IFD = 2-byte entry count, then count x 12-byte entries, then a 4-byte offset to the next IFD (0 = none).
- Entry (12 bytes): tag u16, type u16, count u32, value/offset u32.
- If type size x count is 4 bytes or less, the value sits inline in the last 4 bytes (left-justified in file order; for a SHORT in big-endian files that means the first two bytes). Otherwise those 4 bytes are an offset from the TIFF header.
- Types and sizes: 1 BYTE (1), 2 ASCII (1, NUL-terminated, count includes the NUL), 3 SHORT (2), 4 LONG (4), 5 RATIONAL (8: u32 numerator, u32 denominator), 6 SBYTE (1), 7 UNDEFINED (1), 8 SSHORT (2), 9 SLONG (4), 10 SRATIONAL (8: s32/s32), 11 FLOAT (4), 12 DOUBLE (8).
- ExifIFD is reached via IFD0 tag 0x8769 (type LONG, offset from TIFF header).
- DateTimeOriginal is `YYYY:MM:DD HH:MM:SS` + NUL (20 bytes), local time, no time zone.

### 1.3 Tags (IDs and IFD from ExifTool EXIF page, verbatim where tables are given)

| Tag | ID | IFD | Type | Notes |
|---|---|---|---|---|
| Make | 0x010f | IFD0 | string | "FUJIFILM" on the sample |
| Model | 0x0110 | IFD0 | string | "X-T5" on the sample |
| Orientation | 0x0112 | IFD0 | int16u | table below |
| ExifOffset (ExifIFD pointer) | 0x8769 | IFD0 | LONG | |
| ExposureTime | 0x829a | ExifIFD | rational64u | seconds, e.g. 10/270 = 1/27 s |
| FNumber | 0x829d | ExifIFD | rational64u | e.g. 400/100 = f/4 |
| ExposureProgram | 0x8822 | ExifIFD | int16u | table below |
| ISO (PhotographicSensitivity, ISOSpeedRatings) | 0x8827 | ExifIFD | int16u[n] | max 65535 |
| DateTimeOriginal | 0x9003 | ExifIFD | string | |
| ExposureBiasValue (ExposureCompensation) | 0x9204 | ExifIFD | rational64s (SRATIONAL) | -67/100 = -0.67 EV |
| MeteringMode | 0x9207 | ExifIFD | int16u | table below |
| Flash | 0x9209 | ExifIFD | int16u | bit field, below |
| FocalLength | 0x920a | ExifIFD | rational64u | mm, e.g. 1840/100 = 18.4 mm |
| MakerNote | 0x927c | ExifIFD | undef | the Fujifilm block, section 2 |
| WhiteBalance | 0xa403 | ExifIFD | int16u | 0 = Auto, 1 = Manual (this is the EXIF one, not the MakerNote one) |
| FocalLengthIn35mmFormat (EXIF name FocalLengthIn35mmFilm) | 0xa405 | ExifIFD | int16u | 28 on the sample for 18.4 mm |
| LensModel | 0xa434 | ExifIFD | string | "XF16-80mmF4 R OIS WR" on the sample |
| LensMake | 0xa433 | ExifIFD | string | "FUJIFILM" |

Orientation (verbatim): 1 = Horizontal (normal); 2 = Mirror horizontal; 3 = Rotate 180; 4 = Mirror vertical;
5 = Mirror horizontal and rotate 270 CW; 6 = Rotate 90 CW; 7 = Mirror horizontal and rotate 90 CW; 8 = Rotate 270 CW.

ExposureProgram (verbatim): 0 = Not Defined; 1 = Manual; 2 = Program AE; 3 = Aperture-priority AE;
4 = Shutter speed priority AE; 5 = Creative (Slow speed); 6 = Action (High speed); 7 = Portrait; 8 = Landscape; 9 = Bulb
(9 is not standard EXIF). Caution: the sample reads 2 (Program AE). Do not rely on this tag alone for "which mode he shoots in" on Fuji; compare with MakerNote PictureMode 0x1031 (0x100 = Aperture-priority AE, 0x200 = Shutter priority, 0x300 = Manual, 0x6 = Program AE) once you have your own files.

MeteringMode (verbatim): 0 = Unknown; 1 = Average; 2 = Center-weighted average; 3 = Spot; 4 = Multi-spot;
5 = Multi-segment; 6 = Partial; 255 = Other.

Flash (bit field; ExifTool lists the combinations, these are the standard bit meanings, unfetched): bit 0 (0x01) = flash fired;
bits 1-2 = return light (0 none, 2 = return not detected, 3 = return detected); bits 3-4 = mode (0 unknown, 1 compulsory on, 2 compulsory off, 3 auto);
bit 5 (0x20) = no flash function; bit 6 (0x40) = red-eye reduction. "Fired" test: `(value & 1) === 1`.
ExifTool combinations (verbatim): 0x0 No Flash; 0x1 Fired; 0x5 Fired, Return not detected; 0x7 Fired, Return detected; 0x8 On, Did not fire;
0x9 On, Fired; 0x10 Off, Did not fire; 0x18 Auto, Did not fire; 0x19 Auto, Fired; 0x20 No flash function; 0x30 Off, No flash function;
0x41 Fired, Red-eye reduction; 0x59 Auto, Fired, Red-eye reduction (and further return-light variants).

---

## 2. Fujifilm MakerNote

### 2.1 Header layout (verified on the sample; matches ExifTool behaviour)
```
offset 0..7   ASCII "FUJIFILM"            (46 55 4A 49 46 49 4C 4D)
offset 8..11  uint32 LITTLE-endian = 12   offset of the IFD, from the start of the MakerNote ("F" of FUJIFILM)
offset 12..   IFD: uint16 LE entry count (0x4B = 75 on the sample), then 12-byte entries, then a 4-byte next-IFD offset
```
- The MakerNote is ALWAYS little-endian, whatever the outer TIFF byte order. Entry layout is the same as a normal IFD (tag u16, type u16, count u32, value/offset u32), all LE.
- Offsets for values larger than 4 bytes are relative to the start of the MakerNote (the "F" of "FUJIFILM"), NOT to the TIFF header. Verified: base = MakerNote start decoded the 48-byte serial string at 0x0010, the "FINE" string at 0x1000 and "X-T5_0200" at 0x1447 correctly.
- The MakerNote's own location comes from ExifIFD tag 0x927c: its u32 value is an offset from the TIFF header, count is its byte length.
- Values of 4 bytes or fewer are inline in the entry (a SHORT occupies the first 2 of the 4 bytes).
- Tag IDs are sorted ascending; sample has 75 entries.

### 2.2 Tags (IDs and value tables copied verbatim from ExifTool FujiFilm page; "Writable" column = storage type)

Where ExifTool gives no values, this file says "none listed".

**0x1000 Quality** string, none listed. Sample: `"FINE   "` (8 bytes, trailing spaces/NUL; trim). Other strings seen on Fuji cameras (e.g. "NORMAL") are not documented by ExifTool: unconfirmed.

**0x1001 Sharpness** int16u
0x0 = -4 (softest); 0x1 = -3 (very soft); 0x2 = -2 (soft); 0x3 = 0 (normal); 0x4 = +2 (hard); 0x5 = +3 (very hard); 0x6 = +4 (hardest);
0x82 = -1 (medium soft); 0x84 = +1 (medium hard); 0x8000 = Film Simulation; 0xffff = n/a

**0x1002 WhiteBalance** int16u
0x0 = Auto; 0x1 = Auto (white priority); 0x2 = Auto (ambiance priority); 0x100 = Daylight; 0x200 = Cloudy; 0x300 = Daylight Fluorescent;
0x301 = Day White Fluorescent; 0x302 = White Fluorescent; 0x303 = Warm White Fluorescent; 0x304 = Living Room Warm White Fluorescent;
0x400 = Incandescent; 0x500 = Flash; 0x600 = Underwater; 0xf00 = Custom; 0xf01 = Custom2; 0xf02 = Custom3; 0xf03 = Custom4; 0xf04 = Custom5; 0xff0 = Kelvin

**0x1003 Saturation** int16u (this is where the monochrome / Acros / sepia variants show up)
0x0 = 0 (normal); 0x80 = +1 (medium high); 0xc0 = +3 (very high); 0xe0 = +4 (highest); 0x100 = +2 (high); 0x180 = -1 (medium low); 0x200 = Low;
0x300 = None (B&W); 0x301 = B&W Red Filter; 0x302 = B&W Yellow Filter; 0x303 = B&W Green Filter; 0x310 = B&W Sepia;
0x400 = -2 (low); 0x4c0 = -3 (very low); 0x4e0 = -4 (lowest);
0x500 = Acros; 0x501 = Acros Red Filter; 0x502 = Acros Yellow Filter; 0x503 = Acros Green Filter; 0x8000 = Film Simulation

**0x1004 Contrast** int16u: 0x0 = Normal; 0x80 = Medium High; 0x100 = High; 0x180 = Medium Low; 0x200 = Low; 0x8000 = Film Simulation
(0x1006 is a second "Contrast": 0x0 Normal, 0x100 High, 0x300 Low.)

**0x1005 ColorTemperature** int16u, none listed. Presumably Kelvin, but ExifTool says nothing about when it is valid: unconfirmed.

**0x100a WhiteBalanceFineTune** int32s[2], note: "newer cameras should divide these values by 20". Sample: [0, 0]. (Red, blue shift order is not stated by ExifTool: unconfirmed.)

**0x100b NoiseReduction** int16u: 0x40 = Low; 0x80 = Normal; 0x100 = n/a (older cameras; sample reads 0x100).
**0x100e NoiseReduction** int16u (newer cameras; sample reads 0):
0x0 = 0 (normal); 0x100 = +2 (strong); 0x180 = +1 (medium strong); 0x1c0 = +3 (very strong); 0x1e0 = +4 (strongest);
0x200 = -2 (weak); 0x280 = -1 (medium weak); 0x2c0 = -3 (very weak); 0x2e0 = -4 (weakest)

**0x100f Clarity** int32s: -5000 = -5; -4000 = -4; -3000 = -3; -2000 = -2; -1000 = -1; 0 = 0; 1000 = 1; 2000 = 2; 3000 = 3; 4000 = 4; 5000 = 5

**0x1020 Macro** int16u: 0 = Off; 1 = On

**0x1021 FocusMode** int16u: 0 = Auto; 1 = Manual; 65535 = Movie

**0x1022 AFMode** int16u (note in ExifTool: "No" for manual and some AF-multi focus modes):
0 = No; 1 = Single Point; 256 = Zone; 512 = Wide/Tracking

**0x1023 FocusPixel** int16u[2] (x, y of focus point; sample [3862, 2035] on a ~7728 x 5152 image: coordinates, not a table)

**0x102b PrioritySettings** (int16u, bit-packed): AF-SPriority = val & 0xf; AF-CPriority = (val >> 4) & 0xf; each 1 = Release, 2 = Focus.

**0x102d FocusSettings** (int32u, bit-packed; this gives FocusMode2 and the AF area mode on recent cameras):
- FocusMode2 = val & 0xf: 0 = AF-M; 1 = AF-S; 2 = AF-C
- PreAF = (val >> 4) & 0xf: 0 = Off; 1 = On
- AFAreaMode = (val >> 8) & 0xf: 0 = Single Point; 1 = Zone; 2 = Wide/Tracking
- AFAreaPointSize = (val >> 12) & 0xf: ExifTool lists only "0 = n/a" (the sample has 3 here, so non-zero values are real sizes with no table)
- AFAreaZoneSize = (val >> 16) & 0xff: ExifTool lists only "0 = n/a"

**0x102e AFCSettings** (int32u): AF-CSetting 0x102 = Set 1 (multi-purpose); 0x203 = Set 2 (ignore obstacles); 0x122 = Set 3 (accelerating subject); 0x010 = Set 4 (suddenly appearing subject); 0x123 = Set 5 (erratic motion). Sub-fields: AF-CTrackingSensitivity = val & 0xf; AF-CSpeedTrackingSensitivity = (val >> 4) & 0xf; AF-CZoneAreaSwitching = (val >> 8) & 0xf (0 = Front; 1 = Auto; 2 = Center).

**0x1031 PictureMode** int16u:
0x0 = Auto; 0x1 = Portrait; 0x2 = Landscape; 0x3 = Macro; 0x4 = Sports; 0x5 = Night Scene; 0x6 = Program AE; 0x7 = Natural Light; 0x8 = Anti-blur;
0x9 = Beach & Snow; 0xa = Sunset; 0xb = Museum; 0xc = Party; 0xd = Flower; 0xe = Text; 0xf = Natural Light & Flash; 0x10 = Beach; 0x11 = Snow;
0x12 = Fireworks; 0x13 = Underwater; 0x14 = Portrait with Skin Correction; 0x16 = Panorama; 0x17 = Night (tripod); 0x18 = Pro Low-light;
0x19 = Pro Focus; 0x1a = Portrait 2; 0x1b = Dog Face Detection; 0x1c = Cat Face Detection; 0x30 = HDR; 0x40 = Advanced Filter;
0x100 = Aperture-priority AE; 0x200 = Shutter speed priority AE; 0x300 = Manual

**0x1032 ExposureCount** int16u, "number of exposures used for this image" (1 on the sample); no value table.

**0x1040 ShadowTone** int32s: -64 = +4 (hardest); -48 = +3 (very hard); -32 = +2 (hard); -16 = +1 (medium hard); 0 = 0 (normal); 16 = -1 (medium soft); 32 = -2 (soft)
**0x1041 HighlightTone** int32s: same table as ShadowTone (ExifTool documents only -64 ... 32; any other value is undocumented: unconfirmed).

**0x1047 GrainEffectRoughness** int32s: 0 = Off; 16 = Weak/Small; 32 = Weak; 48 = Strong/Small; 64 = Strong
**0x104c GrainEffectSize** int16u: 0 = Off; 16 = Small; 32 = Large
**0x1048 ColorChromeEffect** int32s: 0 = Off; 32 = Weak; 64 = Strong
**0x104e ColorChromeFXBlue** int32s: 0 = Off; 32 = Weak; 64 = Strong
**0x1049 BWAdjustment** int8s (positive warm, negative cool); **0x104b BWMagentaGreen** int8s (positive green, negative magenta)

**0x104d CropMode** int16u: 0 = n/a; 1 = Full-frame on GFX; 2 = Sports Finder Mode; 4 = Electronic Shutter 1.25x Crop; 8 = Digital Tele-Conv

**0x1050 ShutterType** int16u: 0 = Mechanical; 1 = Electronic; 2 = Electronic (long shutter speed); 3 = Electronic Front Curtain

**0x1100 AutoBracketing** int16u: X-T3 only: 0 = Off; 1 = On; 2 = Pre-shot. Other models: 0 = Off; 1 = On; 2 = No flash & flash; 6 = Pixel Shift
**0x1102 WhiteBalanceBracketing** int16u: 0x1ff = +/- 1; 0x2ff = +/- 2; 0x3ff = +/- 3

**0x1103 DriveSettings** (int32u, bit-packed; the single / continuous tag): DriveMode = val & 0xff: 0 = Single; 1 = Continuous Low; 2 = Continuous High. DriveSpeed = (val >> 24) & 0xff: 0 = n/a (no other values listed). Sample value 0 = Single. ExifTool has no value for bracketing here; use AutoBracketing 0x1100 for that (and it is documented per model, so the X-T5 meaning is unconfirmed).

**0x1210 ColorMode** int16u: 0x0 = Standard; 0x10 = Chrome; 0x30 = B & W (older cameras)

**0x1400 DynamicRange** int16u: 1 = Standard; 3 = Wide

**0x1401 FilmMode** int16u (the film simulation):
0x0 = F0/Standard (Provia)
0x100 = F1/Studio Portrait
0x110 = F1a/Studio Portrait Enhanced Saturation
0x120 = F1b/Studio Portrait Smooth Skin Tone (Astia)
0x130 = F1c/Studio Portrait Increased Sharpness
0x200 = F2/Fujichrome (Velvia)
0x300 = F3/Studio Portrait Ex
0x400 = F4/Velvia
0x500 = Pro Neg. Std
0x501 = Pro Neg. Hi
0x600 = Classic Chrome
0x700 = Eterna
0x800 = Classic Negative
0x900 = Bleach Bypass
0xa00 = Nostalgic Neg
0xb00 = Reala ACE
0xc00 = Forte Chrome

Name mapping for Bobby's list: "Eterna Bleach Bypass" = 0x900 (ExifTool prints just "Bleach Bypass"); "Nostalgic Neg." = 0xa00 (ExifTool spells it "Nostalgic Neg", no full stop); "Reala ACE" = 0xb00; "Classic Negative" = 0x800 (Fuji marketing: "Classic Neg."). The table has no entries for Acros, Monochrome, Sepia, Eterna Cinema, Astia as a separate value (Astia = 0x120 only), so: monochrome family appears via Saturation 0x1003 (0x300-0x310 B&W, 0x500-0x503 Acros) and what FilmMode shows alongside them is NOT documented. UNCONFIRMED: I had no Acros / B&W X-T5 file to test; check one before trusting the combination. Also unconfirmed whether the X-T5 emits exactly these values for every simulation (e.g. Eterna Cinema vs Eterna, Nostalgic Neg, Reala ACE on firmware 4.32); only 0x0 (Provia) and 0x200 (Velvia) were seen on real files (section 4).

**0x1402 DynamicRangeSetting** int16u: 0x0 = Auto; 0x1 = Manual; 0x100 = Standard (100%); 0x200 = Wide1 (230%); 0x201 = Wide2 (400%); 0x8000 = Film Simulation
**0x1403 DevelopmentDynamicRange** int16u, no table. Sample: 100. Presumed to be the actual DR percentage (100 / 200 / 400): inference from the sample only, unconfirmed.
(0x140b AutoDynamicRange int16u, no table.)

**0x1422 ImageStabilization** int16u[3]. Value 0: 0 = None; 1 = Optical; 2 = Sensor-shift; 3 = OIS Lens; 258 = IBIS/OIS + DIS; 512 = Digital. Value 1: 0 = Off; 1 = On (mode 1, continuous); 2 = On (mode 2, shooting only). Third element: no table. Sample [3, 1, 0] = OIS Lens, On (mode 1). Note the lens in the sample has OIS; the XF18-135 also has OIS, so expect 3 / (1 or 2) there; with IBIS in the body it may differ (258 etc.): unconfirmed.

**0x1425 SceneRecognition** int16u: 0x0 = Unrecognized; 0x100 = Portrait Image; 0x103 = Night Portrait; 0x105 = Backlit Portrait; 0x200 = Landscape Image; 0x300 = Night Scene; 0x400 = Macro

**0x1431 Rating** int32u, no table (star rating set in camera; absent from both X-T5 files examined, so it appears only when a rating was set).

**0x1436 ImageGeneration** int16u: 0 = Original Image; 1 = Re-developed from RAW (sample 0). Use this to ignore in-camera RAW conversions.
**0x1438 ImageCount** int16u (shutter-count-like counter, "may reset to 0 when new firmware is installed"; sample 8571).

**0x4100 FacesDetected** int16u, no table (0 on the sample). **0x4103 FacePositions** int16u[n] (left, top, right, bottom per face). **0x4200 NumFaceElements** int16u. **0x4201 FaceElementTypes** int8u[n]: 1 = Face; 2 = Left Eye; 3 = Right Eye; 7 = Body; 8 = Head; 9 = Both Eyes; 11 = Bike; 12 = Body of Car; 13 = Front of Car; 14 = Animal Body; 15 = Animal Head; 16 = Animal Face; 17 = Animal Left Eye; 18 = Animal Right Eye; 19 = Bird Body; 20 = Bird Head; 21 = Bird Left Eye; 22 = Bird Right Eye; 23 = Aircraft Body; 25 = Aircraft Cockpit; 26 = Train Front; 27 = Train Cockpit; 28 = Animal Head (28); 29 = Animal Body (29).

Other handy ones (no value tables unless shown): 0x1404 MinFocalLength, 0x1405 MaxFocalLength, 0x1406 MaxApertureAtMinFocal, 0x1407 MaxApertureAtMaxFocal (all rational; lens limits: sample 16 and 80 mm, f/4); 0x1447 FujiModel string ("X-T5_0200"); 0x144a/b/c WBRed/Green/Blue int16u; 0x144d RollAngle; 0x0010 InternalSerialNumber string.

ExifTool does not mark any of the above as "unknown" on this page; the unconfirmed items are the ones flagged "unconfirmed" in this file.

---

## 3. Container layouts

### 3.1 RAF (source: libopenraw page above; ExifTool RAFHeader indices; arithmetic checked)
Everything in the RAF header is BIG-endian ("Byte order is Motorola (Big Endian)").
```
0   .. 15   magic "FUJIFILMCCD-RAW " (16 bytes, with trailing space)
16  .. 19   format version "0201"
20  .. 27   8 bytes camera id (e.g. FF389501)
28  .. 59   32-byte camera model string, NUL-terminated
60  .. 63   directory version (ExifTool: FirmwareVersion at index 60, 4 chars, e.g. "0100")
64  .. 83   20 bytes unknown
84  .. 87   embedded JPEG offset  (uint32 BE)
88  .. 91   embedded JPEG length  (uint32 BE)
92  .. 95   meta container offset (uint32 BE)
96  .. 99   meta container length
100 .. 103  CFA (raw data) offset
104 .. 107  CFA length
108 ..      ExifTool: RAFCompression at index 108 (0 = Uncompressed, 2 = Lossless, 3 = Lossy)
```
- The 84/88 positions are my own arithmetic from libopenraw's field order (16+4+8+32+4+20 = 84); ExifTool's FirmwareVersion at 60 and RAFCompression at 108 fit the same layout, and a search result for the exifprobe source gave `RAF_JPEGLOC 84`. I did not test on a real RAF: treat as high confidence, not verified.
- The embedded JPEG is a normal Exif JFIF (thumbnail + preview). Read the JPEG at that offset with the same APP1 / TIFF / MakerNote logic. All TIFF/MakerNote offsets stay relative to the TIFF header inside that embedded JPEG, not to the RAF file start.
- Reading only the first 256 KB works only if jpegOffset + about 4 KB < 262144. The JPEG offset is small (the header is a few hundred bytes), so this should hold: confirm by checking `jpegOffset + 4096 <= bytesRead`, otherwise read more.
- RAF may also hold XMP in the JPEG (used for the in-camera Rating).

### 3.2 HEIF / .HIF from Fujifilm (outline only; general ISOBMFF/HEIF method from reader source code, not verified on a Fujifilm file)
1. File starts with an `ftyp` box (size u32 BE, type, brand e.g. `heic`/`mif1`). Boxes: size u32 BE, 4-char type; size 1 means a 64-bit size follows; size 0 means "to end of file".
2. Find the top-level `meta` box (a FullBox: 4 bytes version/flags after the header). It is normally right after `ftyp`, so inside the first 256 KB, but it can be preceded by other boxes: walk the boxes.
3. Inside `meta`: `iinf` holds `infe` entries; find the entry whose item_type is `Exif` and note its item_ID.
4. `iloc` maps item_ID to (offset, length) (offsets relative to file start for construction_method 0; use the item's extents). The offset can point far into `mdat`, possibly beyond 256 KB: check offset + length against bytes available.
5. Exif item payload: first 4 bytes (uint32 BE) = exif_tiff_header_offset, i.e. bytes to skip before the TIFF header; then `II`/`MM` TIFF header. Skip 4 + that value. Some readers (libavif) instead just scan for `II*\0` / `MM\0*`.
- Sources: https://sources.debian.org/src/python-exif/3.0.0-1/exifread/heic.py , https://docs.rs/kamadak-exif/0.6.1/src/exif/isobmff.rs.html , https://aomedia.googlesource.com/libavif/+/refs/heads/main/src/exif.c , normative: ISO/IEC 23008-12.
- UNCONFIRMED for Fuji: whether Fuji HIF stores `Exif` data within 256 KB, and whether its MakerNote header is the same "FUJIFILM" form. No Fuji .HIF was available to test.

---

## 4. Test sample (verified on the actual bytes)

File: `reference/samples/xt5-austria-pavilion-expo2025-first256k.jpg`
- First 262144 bytes only, fetched with `curl -r 0-262143` (HTTP 206, `content-range: bytes 0-262143/17007588`), generic User-Agent. Truncated JPEG: it will not decode as an image past the cut, treat as bytes.
- SHA-256 of the truncated file: `31508edcd17861205261c731b43feb8a5cd7f1433d836e96f7c623a7e405dde9`
- Source page: https://commons.wikimedia.org/wiki/File:Austria_Pavilion_at_Expo_2025_at_night_-_2025-04-14.JPG
- Original file: https://upload.wikimedia.org/wikipedia/commons/3/3b/Austria_Pavilion_at_Expo_2025_at_night_-_2025-04-14.JPG
- Author on page: User:Wvdp. Licence: CC0 1.0 (public domain dedication). Total size 17,007,588 bytes.
- Is it straight out of camera? The Software tag is the camera's own "Digital Camera X-T5 Ver4.21" and the MakerNote is intact, which suggests an unedited camera JPEG, but the Commons page does not state it.
- IMPORTANT: the Commons page shows camera/exposure data but does NOT show the film simulation. The film simulation below is decoded by me from the file's MakerNote bytes, not from the page.

Expected values (my parse of the file bytes; page values cross-checked where the page shows them):

| Field | Raw | Meaning |
|---|---|---|
| Make / Model | "FUJIFILM" / "X-T5" | |
| Software (IFD0 0x0131) | "Digital Camera X-T5 Ver4.21" | firmware 4.21 |
| Orientation | 1 | Horizontal |
| DateTimeOriginal | "2025:04:14 19:07:19" | page shows 19:07:00 (UTC+09:00), page rounds |
| ExposureTime | 10/270 | 1/27 s |
| FNumber | 400/100 | f/4.0 |
| ISO | 1000 | |
| ExposureBiasValue | -67/100 | -0.67 EV |
| ExposureProgram | 2 | Program AE (see caution in 1.3) |
| MeteringMode | 5 | Multi-segment |
| Flash | 0 | No flash |
| FocalLength | 1840/100 | 18.4 mm |
| FocalLengthIn35mmFormat | 28 | |
| WhiteBalance (EXIF) | 0 | Auto |
| LensModel | "XF16-80mmF4 R OIS WR" | |
| MakerNote offset in file | 2280 | `FUJIFILM`, IFD offset 12, 75 entries |
| MM 0x1000 Quality | "FINE   " | |
| MM 0x1001 Sharpness | 3 | 0 (normal) |
| MM 0x1002 WhiteBalance | 1 | Auto (white priority) |
| MM 0x1003 Saturation | 0 | 0 (normal) |
| MM 0x1401 FilmMode | 512 (0x200) | F2/Fujichrome (Velvia), i.e. Velvia |
| MM 0x1400 DynamicRange | 1 | Standard |
| MM 0x1402 DynamicRangeSetting | 1 | Manual |
| MM 0x1403 DevelopmentDynamicRange | 100 | DR100 |
| MM 0x1021 FocusMode | 0 | Auto |
| MM 0x1022 AFMode | 1 | Single Point |
| MM 0x102d FocusSettings | 12289 (0x3001) | AF-S, PreAF off, Single Point, point size code 3 |
| MM 0x102b PrioritySettings | 18 (0x12) | AF-S: Focus (2); AF-C: Release (1) |
| MM 0x1031 PictureMode | 6 | Program AE |
| MM 0x1032 ExposureCount | 1 | |
| MM 0x1050 ShutterType | 0 | Mechanical |
| MM 0x1047 / 0x104c GrainEffect Roughness / Size | 0 / 0 | Off / Off |
| MM 0x1048 / 0x104e ColorChrome / FX Blue | 0 / 0 | Off / Off |
| MM 0x1422 ImageStabilization | [3, 1, 0] | OIS Lens, On (mode 1) |
| MM 0x1103 DriveSettings | 0 | Single |
| MM 0x4100 FacesDetected | 0 | |
| MM 0x1436 ImageGeneration | 0 | Original Image |
| MM 0x1438 ImageCount | (not recorded; present) | |
| MM 0x1431 Rating | absent | |

A second CC0 X-T5 file (Provia, F0, firmware 4.10, f/5.6, 1/400, ISO 125, 16 mm, AF-S + Wide/Tracking via 0x102d = 513) was used to cross-check, but only the Velvia one was kept. Its source: https://commons.wikimedia.org/wiki/File:Kaatsbaan_1,_Brielle_-_(2025-03-02).jpg (CC0). Download it the same way if a Provia test case is wanted.

Gap: neither sample is monochrome/Acros, Classic Neg, Eterna etc., so those mappings stay untested. The real X-T5 files from Bobby's own card should be used to confirm them.
