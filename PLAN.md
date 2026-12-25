# Learning the Fujifilm X-T5: plan

Status (13 Dec 2026): approved. Phase 1 is built and live at https://camera.bobbyyu.me. Added on request during the build: genre presets, a kit section, photo statistics, a Care tab, an effects-lab scene for each preset, and buttons for the official guides. From 13 Dec the work happens in Claude Code cloud sessions. Lessons 0 to 2 are written; lessons 3 to 11 are titles and goals, each written after the debrief of the one before. Bobby has done lessons 0 and 1 and is half-way through lesson 2. On 13 Dec, separate from the lessons, the trainer's menu got the camera's icons with their names, so the icons on the camera make sense. Next, after lesson 2: a debrief, then lesson 3 is written from it.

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

**How a debrief works.** Bobby's practice photos stay on his own devices, not in the repository. For a debrief, he opens the trainer's My photos tab and picks the folder. It reads the photos on his device and uploads nothing. He then shares a screenshot of the summary, and attaches a few photos if they need to be seen. Photos attached to a chat may have lost their settings data, so the settings are read from the My photos screenshot.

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
- The source of truth is files in this folder (`trainer/`). GitHub Pages publishes the page at https://camera.bobbyyu.me, so it opens on a phone next to the camera.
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

- **Presets** (tab "Presets"). One preset per kind of photography Bobby shoots, mapped onto the camera's seven custom-settings banks. The order is Bobby's (12 Dec): C1 street and travel, C2 wildlife (birds in flight and animals, so he can switch to it quickly), C3 landscape and architecture, C4 night and low light, C5 free (portraits until 24 Dec, see below), C6 close-ups of plants and flowers, C7 conferences and events. Animals and birds share a bank because they differ mainly in the dials, which banks don't store. In the menus only the subject type changes, and that is on the Q menu. Night has a hand-held and a tripod dial set. Each preset splits into dial rows (physical, not stored in a bank) and menu rows (saved in the bank), and every row has a reason and a tick box. "Apply to the trainer" sets the virtual camera so he can walk the menus. Since 19 Dec (from Bobby: a setting one preset set and another left out "just carries over") every preset gives a value for all the bank settings (31 rows since 24 Dec), and every dial set lists the focus lever and the OIS switch; `tools/check-data.js` enforces it. Settings the preset changed carry a gold dot. On 22 Dec the presets were checked against the settings of Bobby's first 70 logged photos (18 and 19 Dec). Five dim shots had stopped at ISO 3200, as slow as 1/8 s, so Bobby chose to raise AUTO2 to 6400 in C1, C5 and C6. The lab's AUTO2 is 6400 too, so it matches; the camera's own default is 3200. C4 was already at 12800, the most auto ISO allows. All 70 photos were taken with exposure compensation at −⅔, so C4 now says to turn that dial back to 0. C1 now says to switch to C4 after dark, and C4 says it suits dim interiors. C2 and C7 had no photos to check them against. On 24 Dec Bobby asked for focus that stays on the subject after a half-press, so C1, C2 and C7 now use AF MODE WIDE/TRACKING with the focus lever on C (C1 and C2 had ZONE; C1 and C7 had the lever on S). C6 keeps SINGLE POINT, because up close the exact spot in focus matters most. The same day Bobby asked for the menu settings grouped by the camera's sub-menus and in its order, so he can work down the list with the camera in hand. The page now does this from the menu files, whose order was checked against the manual's image quality, AF/MF and shooting pages; the ticks he had already made stay on their settings. Also on 24 Dec Bobby asked for FINE+RAW, lossless compressed RAW and JPEG in all seven, so each preset has IMAGE QUALITY, RAW RECORDING and SELECT JPEG/HEIF rows (the page shows them first, in the camera's order). C2 says what that costs: Fujifilm's specifications list 21 frames in a 15 fps burst with lossless RAW + JPEG, against 119 with JPEG alone.
- **Focus and pre-shot rows in the presets** (24 Dec). Bobby asked what AF POINT DISPLAY is, whether WRAP FOCUS POINT should be DISABLE and whether animals need PRE-SHOT. Every preset now sets AF POINT DISPLAY to ON, WRAP FOCUS POINT to DISABLE and PRE-SHOT to OFF. PRE-SHOT stays off in C2 because it needs the electronic shutter, which can bend fast wings; a tip there says how to turn it on for an animal sitting still or a bird about to take off. Bobby also couldn't change PHOTOMETRY in C1: the camera showed a face icon instead. The manual's metering page says the choice only takes effect with face and subject detection both off, so the PHOTOMETRY rows in C1, C2 and C7 now say it has no effect there and to just tick it. That note sits under the setting's name, because on a phone the "Why" column is off the side of the screen, and `tools/check-data.js` checks that it matches each preset's detection rows.
- **C5 is free** (24 Dec). Bobby doesn't expect to shoot many portraits and asked to leave C5 empty for something later, so don't fill it unless he asks. The Portraits preset is gone, and the Presets tab shows a "Free" tile for any bank without a preset. The other six keep their banks. Portraits go on C1, which already has face and eye detection and the same auto ISO; a tip there says what to change. The golden-hour portrait scene stays in the effects lab, without a preset. The old preset is in git history (`trainer/data/presets.js`, pull request 24 and earlier).
- **Kit** (tab "Kit", plus the filter on the 3D lens). Covers the Hoya Super Pro1 67 mm UV(0) filter, the 3 × NP-W235 batteries, the K&F Concept dual charger and the Neewer grip. The effects lab shows the filter's one visible downside: ghost reflections of bright lights at night.
- **My photos** (tab "My photos", and `tools/photo-stats.js`). Reads the settings in X-T5 JPEG, RAF and HEIF files from a folder, on the device, and charts them. It shows focal length, aperture, shutter, ISO, mode, film simulation, white balance, dynamic range, focus, drive, orientation and time of day, plus rules of thumb about lenses and about exposure compensation left on. "Download spreadsheet" (or `--csv`) gives one row per photo as a CSV file, made on the device; the browser itself keeps only the last summary. The reader decodes every field correctly on a real X-T5 sample (`reference/samples/`). RAF and HEIF reading is written from the format specifications and not yet tested on real files.
- **Care** (tab "Care", added 13 Dec). How to look after the camera:
  - after each outing
  - storing it
  - rain, cold, heat and sun
  - cleaning the screen, lens, filter, viewfinder and contacts
  - the sensor
  - a small care kit

  Each card says whether it comes from Fujifilm or is advice, and links its sources.
- **A lab scene for each preset** (added 13 Dec). Applying a preset opens its own scene in the effects lab, for example a city street for C1 or a conference talk for C7. The lab's sidebar groups the controls, and dragging a slider draws a quicker half-size picture.
- **Swapping C1 and C2** (24 Dec, on the Presets tab). Bobby asked for C1 and C2 on two quick buttons. The manual's list of button jobs has RECALL CUSTOM 1 SETTING (press for C1, press again for the settings from before) but nothing for C2 to C7, so the page shows how to load C2 and swap the two with Fn1, with SELECT CUSTOM SETTING on Fn2 for the other banks. It also lists the dials that differ between the two presets, because the buttons don't turn those.
- **Official guides** (added 13 Dec). Buttons in the top bar open the owner's manual and the quick start guide.
- **Menu icons** (added 13 Dec, separate from the lessons). The camera's MENU shows a column of icons, not tab names, so the trainer's menu now has the same icons in the same order, each with its name underneath. Highlight an icon (◀ from the menu, or tap it) and the card says what that tab is for and what each setting in it does, with a link to each one. The wrench holds the six set-up tabs, as on the camera, and the playback menu shows a shorter column: playback, wrench and network. Each item's card also shows which icon it sits under. The language item (言語/LANG.) was added to USER SETTING.
- **Set-up folders** (13 Dec, from Bobby's photo of the camera). The wrench now opens a list of six folders titled SET UP, as the camera does, instead of paging through six tabs. ▶ or MENU/OK opens a folder, ◀ or BACK goes back to the list, and each folder has its own card. Three folders took the camera's names: SOUND SET-UP, SCREEN SET-UP and SAVE DATA SET-UP.
- **The lab explains A** (16 Dec, from Bobby: "I pick a manual setting which is mediocre, I turn A on, and it makes it worse"). The auto maths was already right and copies the camera: auto ISO stops at the AUTO limit (800 for AUTO1), so switching ISO to A can make a picture darker than a high manual ISO did, and shutter A picks a slow shutter that can blur. So the maths stayed the same and the lab now says why. When the picture is more than ⅔ stop off, a box under the sliders says how far off it is (from the exposure compensation, when that is set), which A setting is stuck at a limit, which settings are set by hand, and what to change. A button puts all three on A. When the camera's shutter choice blurs the picture through shake or a moving subject that is in the picture, and the picture isn't also too dark, the box says so and how to keep it sharp. It only offers a source of light with at least a stop to give, and only suggests OIS when OIS alone would stop the shake. The box doesn't change while a slider is being dragged, and when it does change, the page (or the side panel) scrolls so that the control in use, such as the Zoom slider below the box, stays where it was. The ISO slider says "at limit" when auto ISO is at its limit. Changing scene keeps the manual settings, as Bobby chose, and the box flags a bad exposure instead.
- **The lab flags exposure compensation** (16 Dec, from Bobby: everything on A in the night city "doesn't seem to be working"). The auto maths was right: Exp. comp. was at −2⅔, so the camera made the picture 2⅔ stops darker, as asked. Nothing said so, and the setting is easy to leave behind: the Camera tab's dial is the same setting, and the trainer keeps it between visits. Now, when exposure compensation changes the picture by more than a stop, the "why" box says it is the cause and a button sets it back to ±0. The change is measured against the same settings at ±0, so the box says nothing where the dial does nothing (M with ISO set by hand) or where the camera is at a limit and can't follow it. Within half a stop of the dial, the box quotes the dial, since shutter, aperture and ISO move in ⅓ stops. Up to a stop stays quiet, so the night preset's −⅔ raises no flag. When the camera can follow the compensation only part of the way, the paragraph on the missed brightness starts "If you do want −3, …", so the two paragraphs read as two choices rather than opposite advice. The box blames the compensation only when the picture really is off the meter the dial's way. When the same settings at ±0 would miss that way too (a fast shutter at night), it says the compensation is part of why, and by how much ±0 would miss. The Exposure reading under the picture also says what the compensation is set to, wherever the camera follows it (not in M with ISO set by hand).
- **Shots to try in each lab scene** (16 Dec, from Bobby: "presets per scene … so if i want to capture the cars so they are not blurred"). Under each scene's description, "Try a shot" buttons set the lab for one goal, 19 in all:
  - City at night: sharp cars, light trails, hand-held street.
  - Park, the same three in every light: freeze the cyclist, soft background, sharp front to back.
  - Garden flowers: freeze the flower, show the garden.
  - Conference talk: sharp speaker, less grain.
  - Mountain lake: sharp front to back, freeze the splash, softer water.
  - Golden-hour portrait: soft background, person and place.
  - City street: freeze the walker, show the movement.
  - Lakeside wildlife: freeze the gull, deer on the ground.

  Each sets shutter, aperture, ISO, auto ISO limit, exposure compensation, zoom, focus and tripod, so it comes out the same whatever was set before. The UV filter stays as it is, so the ghosts in night scenes still follow it. It shows a note labelled as advice, plus how to set it on the camera; that line is written from the same settings. Where a C1–C7 preset covers the shot, the shot uses its dials; in a preset's scene, a shot on auto ISO uses that bank's AUTO limit (except "Less grain", whose point is AUTO1). Each was checked in the lab, and the notes say what it costs. Sharp cars at night needs ISO 12800 and is still 0.6 stop dark; 1/500 s would be 1.6 stops dark. Freezing the cyclist at night is 2 stops dark. Bright sun keeps the waterfall to 1/60 s, so the note mentions an ND filter, which isn't in the kit. The note changes only when a shot is pressed or the scene changes, so it never moves the sliders while one is dragged.

- **Creative shots** (tab "Creative", 24 Dec). Bobby had seen someone photograph Tokyo Tower, keep it on the screen and combine it with a second photo, and light streaks behind a person, and asked for "creative shots like these". Those two came first: double exposure (the camera's MULTI EXPOSURE) and light streaks. Three more in the same spirit were Claude's choice: light painting, panning and zoom burst. Each has a demo to play with, what to bring, the settings to copy, the steps, what the camera saves and what to set back afterwards.
  - The double exposure demo works like the camera: take shot 1, press MENU/OK, line shot 2 up over the ghost of shot 1, finish with DISP/BACK, then compare the four ways of blending.
  - Each shot starts from a preset Bobby already has (C4, or C1 for panning). It lists all the dials, because banks don't store them, and only the menu settings to change or check, in the camera's order. Nothing uses C5.
  - The settings are a list of cards rather than a table, so on a phone the reasons aren't off the side of the screen.
  - The effects lab has a new scene, Light streaks, with three shots to try. A second new scene, for panning, shows only in the Creative tab.
  - The double exposure, light painting and zoom burst demos are drawings of the idea. The other two are real effects-lab pictures, with this lens's optics.
  - The kit has no tripod or flash. Each shot that needs a steady camera offers a wall instead of a tripod, and none needs a flash.

## Check on the camera (things the manual text could not settle)

When Bobby checks one of these on the camera, update the 3D model or the explainer, and remove it from this list.

- The marked range on the exposure compensation dial, and where the lock buttons sit on the ISO and shutter speed dials.
- Where the white marks for the drive dial and the STILL/MOVIE dial are. The diagrams don't show them, so the 3D model puts both at the back, facing you; move them if the camera differs.
- The marks printed on the zoom ring (is 135 marked?), whether the aperture ring has f-numbers, and which side of the barrel the two switches are on.
- On-screen labels for IMAGE SIZE (L/M/S), RED EYE REMOVAL, the ACROS/MONOCHROME filter variants, the FACE/EYE and SUBJECT DETECTION sub-options, the volume levels, and the CONNECTION MODE spelling ("TETHERSHOOTING").
- The front command dial's default role in each mode, and the focus stick's default press and tilt roles.
- Whether USB CARD READER mounts the card on Linux (the manual covers only Windows and macOS).
- Which Neewer grip it is, and whether the battery door opens with it fitted.
- RECALL CUSTOM 1 SETTING on Fn1: whether, with C2 loaded, the second press brings C2 back (the manual only says it restores the previous settings), and whether that still works after the camera has been switched off and on. Also what SELECT CUSTOM SETTING shows when it is on a button; the manual doesn't say.
- MULTI EXPOSURE, which the manual leaves open: whether it goes back to OFF after a picture, whether FINE+RAW keeps the RAW of each separate shot, whether it is greyed out with the drive dial off S (the last two are what X-T5 owners report), and whether a custom-settings bank stores it.
- Panning with the XF18-135: whether the O.I.S. switch is better ON or OFF. The panning page says ON, as Fujifilm does for its GFX cameras; Canon says to switch it off, unless the lens has a special mode for panning. Nothing found is about this lens.
- Whether the filter has a front thread, and whether the lens hood fits over it at 18 mm.
- The set-up folders under the wrench: what the title says once you are inside a folder (the trainer shows the folder's name), whether ◀ and BACK both go back to the list of folders, and where ▲ and ▼ go past the first or last folder (the trainer runs on into the next icon's settings).
- In P with ISO on A: whether program shift (rear dial) can pick a shutter speed slower than MIN. SHUTTER SPEED while ISO is still below its limit. The lab lets it: its P mode raises ISO to suit the aperture the shifted program picked, then runs the shifted program again at that ISO, which closes the aperture and leaves the shutter only part of the way to the minimum.
- On T, whether the rear command dial steps in ⅓ stops between 2 and 4 seconds (2.5 s, 3 s). The lab's "Light trails" note says about 3 seconds would land on 0; the lab's own T choices are only 2, 4, 8, 15 and 30 seconds.
- The menu's icon column: whether a MY icon shows while MY MENU is empty, and whether firmware 4.32 still labels the language item 言語/LANG.
- Which of the presets' menu rows a custom-settings bank really stores (the bank's EDIT/CHECK list shows it). Check AF MODE first: C1, C2 and C7 rely on it for tracking, and the manual pages on custom settings, autofocus, the Q menu and saving settings don't say whether a bank stores it (read 24 Dec 2026). The manual doesn't say it for IMAGE QUALITY, RAW RECORDING, SELECT JPEG/HEIF, AF POINT DISPLAY, WRAP FOCUS POINT and PRE-SHOT either, but every preset uses the same values for those, so it makes no difference to the photos. Since 19 Dec every preset lists the same bank settings, so nothing carries over from one bank to the next (except PHOTOMETRY in C1, C2 and C7, where it has no effect); any row the bank turns out not to store should say so, like the "set once" rows.
- What the camera shows for PHOTOMETRY in C2 and C7. In C1 it shows a face icon and can't be changed (Bobby, 24 Dec). C7 also uses face detection, so it probably shows the same; C2 uses subject detection, and the manual doesn't say what appears.
- Whether ISO AUTO SETTING's AUTO1, AUTO2 and AUTO3 limits (maximum ISO and MIN. SHUTTER SPEED) are saved per bank or shared by all banks. The presets are written to work either way: C1 and C6 set AUTO2 the same way, and the S-mode banks (C2, C7) don't use AUTO3's minimum speed.

## Known issues (noted in reviews, not fixed yet)

- **Zoom dragging.** The lab caches layers by scene and focal length, so every step of the Zoom slider redraws the whole scene. In a software renderer a drag step took between 34 and 96 ms: close-up 96, landscape 71 and portrait 65, the rest under 50. A real graphics chip is faster. If Bobby finds Zoom sticky, fix it in the engine. In this projection, zooming is a pure scale about the centre of the frame, so during a drag the cached layers can be scaled, then redrawn sharp when he lets go.
- **Header height.** `--hdr` holds the header's height, which the Care headings and the phone lab picture sit under. It is measured only at load and on resize. If the Google Fonts swap changes the header's height after load, they could sit a few pixels off. This hasn't been reproduced. A `ResizeObserver` on the header would cover it.
- **Care scroll position.** A reload at a `#care/<section>` address scrolls to the top of that section, and so does coming back to the page from another site. It should keep the reader's place. This happens because `careAt` starts empty on a fresh load, and the scroll runs after the browser restores the position. Low severity; the fix is optional.
- **Moving subject out of the picture.** Zoomed in past about 45 mm in the park (55 mm for the waterfall, 95 mm for the night-city cars), the moving subject leaves the picture, but its row in the lab's readings still rates its blur. The "why" box already checks this with `lab.targetPoint(…).inFrame`; the row could do the same. The check uses one point on the subject, so part of it may still show.
- **Keyboard focus under the pinned picture.** In one column (narrower than 1000 px), the lab picture stays pinned under the header, and a control reached with Tab or Shift+Tab can sit hidden behind it, because the browser counts it as on screen. After the "Put shutter, aperture and ISO on A" button, focus moves to the shutter's A toggle and is scrolled clear, in both layouts; ordinary Tab doesn't do that. A `scroll-padding-top` matching the header and picture would fix it. It only affects a keyboard on a narrow window.
- **Red text on light pages.** The site's red links and small red labels have a contrast of about 3.7 to 1 on the light background; 4.5 to 1 is the usual minimum for small text. The Creative tab's links and tile labels use a darker red. The other tabs still have the old one.
- **RAF and HEIF files.** The My photos reader decodes X-T5 JPEGs correctly; it was tested on a real sample. RAF and HEIF reading was written from the format specifications and hasn't been tried on real files. The first time Bobby brings some, check the numbers against the camera.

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

None open. On 12 Dec Bobby chose GitHub Pages: the repository is public, and Pages publishes only `trainer/`, at https://camera.bobbyyu.me.
