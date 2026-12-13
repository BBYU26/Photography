# Learning the Fujifilm X-T5: plan

Status (13 Dec 2026): approved. Phase 1 is built and live at https://camera.bobbyyu.me. A private copy is also on claude.ai. Added on request during the build: genre presets, a kit section, photo statistics, a Care tab, an effects-lab scene for each preset, and buttons for the official guides. From 13 Dec the work happens in Claude Code cloud sessions (see HANDOVER.md). Next: Bobby does lesson 0, then we debrief and write lesson 3.

Decisions: photos first, movies later. Explainers are simplified in my own words and link to the official pages. Firmware 4.32 (the manual covers 4.30). The trainer is a static web page, not a desktop program.

## Gear

| | |
| --- | --- |
| Body | Fujifilm X-T5: 40 MP APS-C sensor (1.5× crop), in-body stabilisation, dial-based controls |
| Lens | XF18-135mm F3.5-5.6 R LM OIS WR: 27–206 mm full-frame equivalent; widest aperture f/3.5 at 18 mm, narrowing to f/5.6 at 135 mm; optical stabilisation (OIS); weather-resistant (WR) |
| Before | Google Pixel 8 Pro |

## Approach

We learn the camera in short lessons. Each lesson has three parts:

1. **Learn it in the trainer**: an interactive page (below) where the controls for that lesson are explained and can be tried.
2. **Shoot it**: a 10–20 minute assignment with the real camera that uses only what the lesson covered.
3. **Debrief**: Bobby brings back photos or questions, and the next lesson's content is written from there.

Each lesson opens with a "what your Pixel did for you here" bridge. The Pixel decided most things on its own and merged several frames into each photo (HDR+, Night Sight). The X-T5 records one exposure and lets you choose every setting, so the bridge says which choice used to be automatic.

## The trainer (one web page)

The trainer has three views that work together.

**3D camera.** A model of the X-T5 with the 18-135 attached, built from simple shapes. It is recognisable but not photorealistic, and carries no Fujifilm logos. You can rotate and zoom it. Clicking any control opens a card that explains what the control does, what its positions are, what it changes in the photo, and a suggested starting setting, with a link to the manual page. The dials turn, and the camera's screen reacts. For example, setting the shutter speed dial to A and the aperture to f/8 shows "A mode" and what the camera now decides for you.

**Working menu.** The model's screen shows the real menu structure: the same tabs and item names as the X-T5 manual, navigated with the virtual MENU/OK, DISP/BACK and focus stick, or by clicking. Every item gets an explainer card: what it does, the options, the visible effect, and a starting setting. All item names are there from day one. Each lesson fills in the explainers for its own items, and items not covered yet are marked with the lesson that covers them.

**Effects lab.** A simulated scene shows how each setting changes the picture:
- aperture: depth of field (background blur)
- shutter speed: motion blur on a moving subject, and camera shake
- ISO: noise
- exposure compensation: brighter or darker picture
- focal length: framing and perspective, from 18 to 135 mm
- later: white balance, film simulations, dynamic range and tone

The blur and exposure use real optics maths for this sensor and lens (APS-C, the 18–135's actual aperture limits), so the numbers mean the same as on the camera. The scene itself is stylised. Film-simulation previews will be approximations, labelled as such: the real comparison is on the camera.

**Practical details.**
- The source of truth is files in this folder (`trainer/`). GitHub Pages publishes the page at https://camera.bobbyyu.me, so it opens on a phone next to the camera. A private claude.ai copy exists too.
- Explainer text lives in a data file separate from the 3D and menu code, so adding a lesson only adds content.
- Lesson progress is saved in the browser.

## Lessons

| # | Lesson | Covers |
| --- | --- | --- |
| 0 | Day one | Charge, card in slot 1, FORMAT, DATE/TIME, IMAGE QUALITY (FINE+RAW), firmware version, diopter |
| 1 | Body tour | Every physical control on the 3D model; STILL/MOVIE switch; EVF vs LCD and the eye sensor; VIEW MODE; DISP/BACK |
| 2 | The exposure dials | Aperture ring and aperture switch, shutter speed dial, sensitivity (ISO) dial, and how their "A" positions make P, A, S or M mode; front and rear command dials; the zoom's changing maximum aperture |
| 3 | Getting exposure right | Exposure compensation dial, PHOTOMETRY (metering), histogram, AEL, ISO AUTO SETTING |
| 4 | Focus | Focus mode selector (S/C/M), FOCUS AREA, AF MODE, focus stick, FACE/EYE and SUBJECT DETECTION, AFON (back-button focus), MF ASSIST |
| 5 | Drive dial | S, CL, CH, BKT, HDR, ADV. (advanced filters), panorama; SHUTTER TYPE; SELF-TIMER |
| 6 | Image look I | RAW vs JPEG/HEIF, FILM SIMULATION, WHITE BALANCE |
| 7 | Image look II | DYNAMIC RANGE, TONE CURVE, COLOR, SHARPNESS, CLARITY, GRAIN EFFECT, COLOR CHROME; saving looks as custom settings (C1–C7) |
| 8 | Night and low light | Lens OIS and IS MODE, slowest safe hand-held speed, auto ISO limits, tripod long exposures (T and B), LONG EXPOSURE NR, self-timer, keeping lights from burning out |
| 9 | Make it yours | Q menu, Fn buttons, MY MENU, touch screen, dial lock |
| 10 | After the shot | Playback, RATING, in-camera RAW CONVERSION, transfer to phone, backup |
| 11 | Optional | Movie mode; flash |

## Added during the build

- **Presets** (tab "Presets"). One preset per kind of photography Bobby shoots, mapped onto the camera's seven custom-settings banks. The order is Bobby's (12 Dec): C1 street and travel, C2 wildlife (birds in flight and animals, so he can switch to it quickly), C3 landscape and architecture, C4 night and low light, C5 portraits, C6 close-ups of plants and flowers, C7 conferences and events. Animals and birds share a bank because they differ mainly in the dials, which banks don't store. In the menus only the subject type changes, and that is on the Q menu. Night has a hand-held and a tripod dial set. Each preset splits into dial rows (physical, not stored in a bank) and menu rows (saved in the bank), and every row has a reason and a tick box. "Apply to the trainer" sets the virtual camera so he can walk the menus. Settings the preset changed carry a gold dot.
- **Kit** (tab "Kit", plus the filter on the 3D lens). Covers the Hoya Super Pro1 67 mm UV(0) filter, the 3 × NP-W235 batteries, the K&F Concept dual charger and the Neewer grip. The effects lab shows the filter's one visible downside: ghost reflections of bright lights at night.
- **My photos** (tab "My photos", and `tools/photo-stats.js`). Reads the settings in X-T5 JPEG, RAF and HEIF files from a folder, on the device, and charts them. It shows focal length, aperture, shutter, ISO, mode, film simulation, white balance, dynamic range, focus, drive, orientation and time of day, plus rules of thumb about lenses. The reader decodes every field correctly on a real X-T5 sample (`reference/samples/`). RAF and HEIF reading is written from the format specifications and not yet tested on real files.
- **Care** (tab "Care", added 13 Dec). How to look after the camera:
  - after each outing
  - storing it
  - rain, cold, heat and sun
  - cleaning the screen, lens, filter, viewfinder and contacts
  - the sensor
  - a small care kit

  Each card says whether it comes from Fujifilm or is advice, and links its sources.
- **A lab scene for each preset** (added 13 Dec). Applying a preset opens its own scene in the effects lab, for example a city street for C1 or a conference talk for C7. The lab's sidebar groups the controls, and dragging a slider draws a quicker half-size picture.
- **Official guides** (added 13 Dec). Buttons in the top bar open the owner's manual and the quick start guide.

## Check on the camera (things the manual text could not settle)

- The marked range on the exposure compensation dial, and where the lock buttons sit on the ISO and shutter speed dials.
- Where the white marks for the drive dial and the STILL/MOVIE dial are. The diagrams don't show them, so the 3D model puts both at the back, facing you; move them if the camera differs.
- The marks printed on the zoom ring (is 135 marked?), whether the aperture ring has f-numbers, and which side of the barrel the two switches are on.
- On-screen labels for IMAGE SIZE (L/M/S), RED EYE REMOVAL, the ACROS/MONOCHROME filter variants, the FACE/EYE and SUBJECT DETECTION sub-options, the volume levels, and the CONNECTION MODE spelling ("TETHERSHOOTING").
- The front command dial's default role in each mode, and the focus stick's default press and tilt roles.
- Whether USB CARD READER mounts the card on Linux (the manual covers only Windows and macOS).
- Which Neewer grip it is, and whether the battery door opens with it fitted.
- Whether the filter has a front thread, and whether the lens hood fits over it at 18 mm.

## Build phases

- **Phase 1**: the 3D body with every control clickable and explained; working exposure dials with live P/A/S/M feedback; the effects lab for aperture, shutter, ISO, exposure compensation and focal length; the full menu tree (all names); explainers for lessons 0–2.
- **Later phases**: one per lesson, adding that lesson's menu explainers and any lab effect it needs.

## Accuracy rules

- Every explainer is written in my own words from the official manual page for that item, and links to it. Nothing is copied verbatim.
- Advice that isn't in the manual (suggested starting settings, rules of thumb) is labelled as advice.
- The menu is checked against the firmware version on Bobby's camera, because firmware updates add menu items.

## Sources

- Owner's manual (HTML): https://fujifilm-dsc.com/en/manual/x-t5/index.html
  - Parts of the camera: https://fujifilm-dsc.com/en/manual/x-t5/about_this_camera/parts/
  - Menu list: https://fujifilm-dsc.com/en/manual/x-t5/introduction/menu_list/
  - Firmware updates (how to check your version): https://fujifilm-dsc.com/en/manual/x-t5/technical_notes/firmware_version/
- Quick start guide: https://www.fujifilm-x.com/en-gb/learning-centre/quick-start-guide-fujifilm-x-t5/

## Open questions for Bobby

None open. GitHub Pages as well as the private link was answered on 12 Dec: yes. The repository is public, and Pages publishes only `trainer/`, at https://camera.bobbyyu.me.
