window.XT5 = window.XT5 || {};
// Genre presets: starting points (advice), each for one of the custom-settings banks C1–C7. A bank with no
// preset shows as free on the page: C5 is empty on purpose, kept for something Bobby picks later (24 Dec 2026).
// dials: physical controls (not stored in banks). menu: settings to save in the bank;
// rows with once: true are set-up items you set once (they are not part of a bank).
// A row's note is a few words shown under the setting's name, where a phone shows it without scrolling sideways.
// Option names follow the menu data; combined values (e.g. "SUBJECT DETECTION ON: BIRD") name the sub-choice.
// Every preset gives a value for every bank setting that any preset lists, and every dial set lists the same
// dials: a bank saves whatever the camera is set to, so a setting left out would carry over from the last bank.
// tools/check-data.js checks this.
// New rows go at the end of a list, because the tick boxes are keyed by row number. The order here doesn't show:
// the page groups the menu rows by menu tab, in the camera's order.
XT5.presets = [
  {
    id: 'landscape', name: 'Landscape and architecture', bank: 'C3', scene: 'landscape',
    summary: 'Everything sharp from front to back, rich colour, and bright skies kept from turning white.',
    dials: [
      { control: 'shutter-dial', v: 'A', why: 'A mode: you choose the aperture, the camera matches the shutter speed.' },
      { control: 'lens-aperture-switch', v: 'Ring', set: 'ring', why: 'So the aperture ring sets the f-number.' },
      { control: 'lens-aperture-ring', v: 'f/8', set: 8, why: 'f/8 to f/11 keeps near and far sharp and is where most lenses are at their sharpest.' },
      { control: 'iso-dial', v: '250', why: 'Low ISO for clean detail; 250 is the lowest that allows DYNAMIC RANGE 200%.' },
      { control: 'exp-comp-dial', v: '0', why: 'Start here; turn to -⅓ or -⅔ if a bright sky loses its colour.' },
      { control: 'drive-dial', v: 'S', why: 'One frame at a time.' },
      { control: 'focus-mode', v: 'S', why: 'Nothing moves, so focus once and lock.' },
      { control: 'lens-ois-switch', v: 'ON', why: 'Stabilisation for hand-held shots. On a tripod at dusk, turn it OFF (advice).' }
    ],
    menu: [
      { id: 'film-simulation', v: 'Velvia/VIVID', why: 'Saturated greens and blues for nature. For buildings try CLASSIC CHROME or PROVIA/STANDARD.' },
      { id: 'dynamic-range', v: '200%', why: 'Holds detail in bright skies and highlights (needs ISO 250 or more).' },
      { id: 'color-chrome-effect', v: 'WEAK', why: 'Keeps tone and texture in strongly coloured areas such as foliage and flowers.' },
      { id: 'color-chrome-fx-blue', v: 'WEAK', why: 'Deeper, richer blue skies and water.' },
      { id: 'high-iso-nr', v: '-2', why: 'Less noise smoothing keeps fine detail in leaves and stonework; at ISO 250 there is little noise to remove.' },
      { id: 'af-mode', v: 'SINGLE POINT', why: 'You choose exactly what is in focus, usually about a third of the way into the scene.' },
      { id: 'photometry', v: 'MULTI', why: 'Reads the whole scene; fine for most landscapes.' },
      { id: 'shutter-type', v: 'MECHANICAL SHUTTER', why: 'Reliable and free of the distortion an electronic shutter can add.' },
      { id: 'electronic-level-setting', v: '2D', once: true, why: 'Shows a level line so horizons and buildings come out straight.' },
      { id: 'framing-guideline', v: 'GRID 9', once: true, why: 'Rule-of-thirds grid for placing the horizon.' },
      { id: 'white-balance', v: 'AUTO', why: 'Natural colour in daylight. AMBIENCE PRIORITY keeps the warmth of golden hour.' },
      { id: 'grain-effect', v: 'OFF', why: 'Clean files for fine detail.' },
      { id: 'smooth-skin-effect', v: 'OFF', why: 'Only for portraits.' },
      { id: 'long-exposure-nr', v: 'ON', why: 'Only acts on long exposures, such as dusk shots on a tripod. It makes the camera wait as long again after each one.' },
      { id: 'iso-auto-setting', v: 'AUTO1', why: 'Only used if you turn the ISO dial to A: it keeps ISO low (up to 800).' },
      { id: 'flickerless-ss-setting', v: 'OFF', why: 'Only works in S and M, and only matters under flickering lights such as LEDs.' },
      { id: 'face-eye-detection-setting', v: 'OFF', why: 'You choose the focus point; a passer-by\'s face shouldn\'t take it.' },
      { id: 'subject-detection-setting', v: 'OFF', why: 'Nothing to track in a still scene.' },
      { id: 'af-c-custom-settings', v: 'SET 1 MULTI PURPOSE', why: 'Only used with the focus lever on C. SET 1 is the all-round choice.' },
      { id: 'pre-af', v: 'OFF', why: 'Saves battery.' },
      { id: 'af-mf', v: 'OFF', why: 'Not needed for distant scenes; it is on in the close-ups bank (C6).' },
      { id: 'mf-assist', v: 'FOCUS PEAK HIGHLIGHT', why: 'Only shows when you focus by hand: the sharpest edges light up.' },
      { id: 'af-illuminator', v: 'OFF', why: 'The lamp is for subjects close by, not a distant view (advice).' },
      { id: 'drive-setting', v: 'CH HIGH SPEED BURST: 15fps', why: 'Only used on the CH position. The same rate as in the other banks.' },
      { id: 'drive-setting', v: 'CL LOW SPEED BURST: 5.0fps', why: 'Only used on the CL position. The same rate as in the other banks.' },
      { id: 'self-timer', v: 'OFF', why: 'Set 2 SEC for tripod shots at dusk, then back to OFF.' },
      { id: 'is-mode', v: 'CONTINUOUS', why: 'A steady view hand-held. On a tripod, turn the lens\'s OIS switch off, which overrides this.' },
      { id: 'image-quality', v: 'FINE+RAW', why: 'Two files per shot: a JPEG to share, and a RAW that lets you recover a bright sky or dark ground later.' },
      { id: 'raw-recording', v: 'LOSSLESS COMPRESSED', why: 'The same quality as UNCOMPRESSED in smaller files.' },
      { id: 'select-jpeg-heif', v: 'JPEG', why: 'The picture saved beside the RAW. JPEG opens on everything; HEIF doesn\'t.' },
      { id: 'af-point-display', v: 'ON', why: 'Only matters in ZONE and WIDE/TRACKING, so it changes nothing with SINGLE POINT. The same value as in the other banks.' },
      { id: 'wrap-focus-point', v: 'DISABLE', why: 'The focus frame stops at the edge of the screen instead of jumping to the other side.' },
      { id: 'pre-shot', v: 'OFF', why: 'Saves frames from just before you press all the way, which a still scene doesn\'t need. It only works with ELECTRONIC SHUTTER on the CH position.' }
    ],
    tips: ['Golden hour (the hour after sunrise and before sunset) gives the warmest light.', 'For buildings keep the camera level so vertical lines stay vertical; step back and zoom in rather than tilting up.', 'At dusk use a tripod and the 2-second self-timer, and take the UV filter off if there are bright lights in the frame.']
  },
  {
    id: 'wildlife', name: 'Wildlife: birds and animals', bank: 'C2', scene: 'wildlife',
    summary: 'One bank for birds in flight and animals on the ground: tracking autofocus, bursts and auto ISO. Birds and animals need different dials, so there are two dial sets; in the menus only the subject type changes.',
    dials: [
      { control: 'shutter-dial', v: '2000', why: 'S mode at 1/2000 s freezes wing beats.' },
      { control: 'lens-aperture-switch', v: 'A', why: 'The camera opens the aperture as needed.' },
      { control: 'iso-dial', v: 'A', why: 'Auto ISO covers the light that 1/2000 s takes away.' },
      { control: 'exp-comp-dial', v: '+⅔', why: 'A bright sky fools the meter into making the bird too dark; +⅔ to +1 corrects it.' },
      { control: 'drive-dial', v: 'CH', why: 'Fast bursts (15 fps, saved in the bank) catch the best wing position.' },
      { control: 'focus-mode', v: 'C', why: 'Tracking (AF MODE below) needs C: focus stays on the bird for as long as you hold the half-press.' },
      { control: 'lens-ois-switch', v: 'ON', why: 'Steadies the view at 135 mm so the bird is easier to follow.' }
    ],
    dialsTitle: 'Birds in flight',
    altDials: {
      title: 'Animals on the ground',
      dials: [
        { control: 'shutter-dial', v: '500', why: 'S mode at 1/500 s freezes walking and running animals.' },
        { control: 'lens-aperture-switch', v: 'A', why: 'The camera picks the aperture to match.' },
        { control: 'iso-dial', v: 'A', why: 'Auto ISO keeps the shutter at 1/500 as the light drops.' },
        { control: 'exp-comp-dial', v: '0', why: 'Add +⅓ to +⅔ for a dark animal, take some off for a white one.' },
        { control: 'drive-dial', v: 'CL', why: 'Slower bursts (5 fps, also saved in the bank) for a choice of pose and eye contact.' },
        { control: 'focus-mode', v: 'C', why: 'Continuous focus keeps tracking as the animal moves.' },
        { control: 'lens-ois-switch', v: 'ON', why: 'Steadies the view at 135 mm.' }
      ]
    },
    menu: [
      { id: 'iso-auto-setting', v: 'AUTO3', why: 'Up to ISO 12800 so the shutter speed never drops: some grain beats a blurred subject.' },
      { id: 'subject-detection-setting', v: 'SUBJECT DETECTION ON: BIRD', why: 'Finds a bird\'s eye and head, even small in the frame. For animals switch the type to ANIMAL: it is on the Q menu, one tap away.' },
      { id: 'af-mode', v: 'WIDE/TRACKING', why: 'With the focus lever on C this is tracking: half-press on the subject, keep holding, and the focus follows it around the frame. If it grabs branches or the background instead, switch to ZONE.' },
      { id: 'af-c-custom-settings', v: 'SET 5 FOR ERRATICALLY MOVING & ACCEL./DECEL. SUBJECT', why: 'Made for subjects that change speed and direction suddenly. For an animal behind grass or branches, SET 2 holds on better.' },
      { id: 'drive-setting', v: 'CH HIGH SPEED BURST: 15fps', why: 'The fastest rate with the mechanical shutter, for the CH position.' },
      { id: 'drive-setting', v: 'CL LOW SPEED BURST: 5.0fps', why: 'The rate for the CL position: enough for animals without filling the card.' },
      { id: 'film-simulation', v: 'PROVIA/STANDARD', why: 'True-to-life fur and feather colour.' },
      { id: 'shutter-type', v: 'MECHANICAL SHUTTER', why: 'The electronic shutter can bend fast-moving wings and legs. Use ELECTRONIC SHUTTER only for skittish animals that startle at the sound, or for PRE-SHOT.' },
      { id: 'pre-af', v: 'OFF', why: 'Saves battery; you will be half-pressing anyway.' },
      { id: 'is-mode', v: 'CONTINUOUS', why: 'A steadier viewfinder at 135 mm makes it easier to follow the subject.' },
      { id: 'white-balance', v: 'AUTO', why: 'True colour as the light changes through the day.' },
      { id: 'dynamic-range', v: 'AUTO', why: 'Protects a bright sky behind the subject where it can.' },
      { id: 'color-chrome-effect', v: 'WEAK', why: 'Keeps texture in brightly coloured feathers.' },
      { id: 'color-chrome-fx-blue', v: 'OFF', why: 'Leaves the sky\'s blue as it is, so it doesn\'t pull the eye from the subject.' },
      { id: 'grain-effect', v: 'OFF', why: 'High ISO already adds grain.' },
      { id: 'smooth-skin-effect', v: 'OFF', why: 'Only for portraits.' },
      { id: 'high-iso-nr', v: '0', why: 'The standard noise smoothing, for the high ISOs that fast shutter speeds need.' },
      { id: 'long-exposure-nr', v: 'OFF', why: 'Not needed at fast shutter speeds.' },
      { id: 'photometry', v: 'MULTI', note: 'no effect here: just tick it', why: 'It has no effect while subject detection is on, so there is nothing to set. Correct for a bright sky with the exposure compensation dial.' },
      { id: 'flickerless-ss-setting', v: 'OFF', why: 'Only works in S and M, and only matters under flickering lights such as LEDs.' },
      { id: 'face-eye-detection-setting', v: 'OFF', why: 'Subject detection is on instead: turning one on turns the other off.' },
      { id: 'af-mf', v: 'OFF', why: 'Keeps your hand off the focus ring while tracking.' },
      { id: 'mf-assist', v: 'FOCUS PEAK HIGHLIGHT', why: 'Only shows when you focus by hand: the sharpest edges light up.' },
      { id: 'af-illuminator', v: 'OFF', why: 'The lamp is for subjects close by, and it can startle animals (advice).' },
      { id: 'self-timer', v: 'OFF', why: 'Every shot is taken the moment you press.' },
      { id: 'image-quality', v: 'FINE+RAW', why: 'Two files per shot: a JPEG to share, and a RAW you can crop and brighten later. The cost is a shorter burst: Fujifilm lists 21 frames at 15 fps (about a second and a half), against 119 with JPEG alone. Press in short bursts, or set FINE for a day of birds in flight.' },
      { id: 'raw-recording', v: 'LOSSLESS COMPRESSED', why: 'The same quality as UNCOMPRESSED in smaller files.' },
      { id: 'select-jpeg-heif', v: 'JPEG', why: 'The picture saved beside the RAW. JPEG opens on everything; HEIF doesn\'t.' },
      { id: 'af-point-display', v: 'ON', why: 'In WIDE/TRACKING and ZONE it also shows the focus points that aren\'t in use, so you can line your subject up with them. The ones in use are green. If the extra points get in the way of a small bird, set it to OFF.' },
      { id: 'wrap-focus-point', v: 'DISABLE', why: 'The focus frame stops at the edge of the screen instead of jumping to the other side.' },
      { id: 'pre-shot', v: 'OFF', why: 'Saves frames from just before you press all the way. It needs ELECTRONIC SHUTTER, which can bend fast wings and legs, so it is off here. For a still animal or a perched bird, the last tip in this preset says how to use it.' }
    ],
    tips: ['Pick a bird up in the viewfinder early and follow it before you press; shoot short bursts as it turns towards you.', 'For animals, get down to their eye level and focus on the eye.', 'Keep AFON or the half-pressed shutter held to keep tracking.', '135 mm is short for small birds: crop afterwards, and note how often you wish you had more reach (the My photos tab counts this).', 'Optional, for an animal sitting still or a bird about to take off: PRE-SHOT also saves frames from just before you press all the way. In SHOOTING SETTING, set SHUTTER TYPE to ELECTRONIC SHUTTER and PRE-SHOT to ON, then turn the drive dial to CH. Hold the half-press while you wait, and press all the way when it moves. Bursts run at 13 fps instead of 15, and fast wings can look bent. Afterwards set PRE-SHOT to OFF and SHUTTER TYPE to MECHANICAL SHUTTER, and for animals turn the drive dial back to CL.']
  },
  {
    id: 'night', name: 'Night and low light', bank: 'C4', scene: 'nightcity',
    summary: 'City streets, lit buildings and dusk skies: hand-held with the lens wide open and auto ISO, or on a tripod with low ISO and long exposures. The bank is the same for both; only the dials change.',
    dialsTitle: 'Hand-held',
    dials: [
      { control: 'shutter-dial', v: 'A', why: 'A mode: you set the aperture, the camera finds the shutter speed.' },
      { control: 'lens-aperture-switch', v: 'Ring', set: 'ring', why: 'So the aperture ring sets the f-number.' },
      { control: 'lens-aperture-ring', v: 'f/3.5 (widest)', set: 3.5, why: 'The widest opening lets in the most light. Zoomed in, the lens can only open to about f/5.6.' },
      { control: 'lens-zoom-ring', v: '18 mm', set: 18, why: 'The wide end opens widest (f/3.5) and is the easiest to hold steady.' },
      { control: 'iso-dial', v: 'A', why: 'Auto ISO, with limits saved in the bank.' },
      { control: 'exp-comp-dial', v: '-⅔', why: 'Night should look dark: the meter tries to make it grey and burns out the lights. Take off ⅔ to 1 stop. Turn it back to 0 when you finish: the bank doesn\'t store this dial, so your daytime photos would come out dark too.' },
      { control: 'drive-dial', v: 'S', why: 'Take two or three frames of each scene by hand; one is usually sharpest.' },
      { control: 'lens-ois-switch', v: 'ON', why: 'Stabilisation lets you hold much slower speeds (Fujifilm rates the lens at 5 stops).' },
      { control: 'focus-mode', v: 'S', why: 'Focus once on a lit edge, then shoot. If autofocus keeps hunting, switch to M and focus by hand.' }
    ],
    altDials: {
      title: 'On a tripod',
      dials: [
        { control: 'shutter-dial', v: 'T', why: 'Choose a long exposure (seconds to minutes) with the rear command dial. Or leave it on A: the camera goes up to 30 s.' },
        { control: 'lens-aperture-switch', v: 'Ring', set: 'ring', why: 'So the aperture ring sets the f-number.' },
        { control: 'lens-aperture-ring', v: 'f/8', set: 8, why: 'Sharp front to back, and street lights become small stars.' },
        { control: 'iso-dial', v: '125', why: 'The lowest ISO for the cleanest picture: the tripod gives you all the time you need.' },
        { control: 'exp-comp-dial', v: '0', why: 'In M (T) the exposure scale guides you; aim a little below 0.' },
        { control: 'drive-dial', v: 'S', why: 'One long exposure at a time.' },
        { control: 'lens-ois-switch', v: 'OFF', why: 'On a tripod, stabilisation has nothing to correct and can add slight blur (advice).' },
        { control: 'focus-mode', v: 'S', why: 'Focus once on a lit edge; on a tripod it stays put. If autofocus keeps hunting, switch to M.' }
      ]
    },
    menu: [
      { id: 'iso-auto-setting', v: 'AUTO3 (MIN. SHUTTER SPEED 1/30)', why: 'Up to ISO 12800, holding 1/30 s: with the lens\'s stabilisation that is sharp for still scenes. People walking need 1/125.' },
      { id: 'long-exposure-nr', v: 'ON', why: 'Cleans up the speckled noise of long exposures. It makes the camera wait as long again after each long shot.' },
      { id: 'high-iso-nr', v: '0', why: 'The standard level of noise smoothing for the high ISOs of hand-held night shots.' },
      { id: 'dynamic-range', v: 'AUTO', why: 'Lets the camera protect bright lights against a dark sky where it can.' },
      { id: 'white-balance', v: 'AMBIENCE PRIORITY', why: 'Keeps the warm glow of street lights instead of neutralising it.' },
      { id: 'film-simulation', v: 'PROVIA/STANDARD', why: 'Clean, natural night colour. For a moody, filmic night try ETERNA/CINEMA or CLASSIC Neg.' },
      { id: 'shutter-type', v: 'MECHANICAL SHUTTER', why: 'The electronic shutter can show banding under LED and street lights, and Bulb with it is fixed at 1 s.' },
      { id: 'af-mode', v: 'SINGLE POINT', why: 'Put the point on a lit edge or a light: autofocus needs some contrast in the dark.' },
      { id: 'af-illuminator', v: 'ON', why: 'The small lamp helps autofocus in the dark. Turn it off around people.' },
      { id: 'mf-assist', v: 'FOCUS PEAK HIGHLIGHT', why: 'If autofocus gives up, focus by hand on a light and watch the highlight.' },
      { id: 'self-timer', v: '2 SEC', why: 'On a tripod, the 2-second delay stops your finger shaking the camera. Set it back to OFF for hand-held shots.' },
      { id: 'color-chrome-effect', v: 'WEAK', why: 'Keeps texture in bright neon and coloured signs.' },
      { id: 'color-chrome-fx-blue', v: 'OFF', why: 'Leaves the blue-hour sky as it is.' },
      { id: 'grain-effect', v: 'OFF', why: 'High ISO already adds grain.' },
      { id: 'smooth-skin-effect', v: 'OFF', why: 'Only for portraits.' },
      { id: 'photometry', v: 'MULTI', why: 'Reads the whole scene. Hand-held, the −⅔ on the dial keeps it looking like night; on a tripod, follow the exposure scale.' },
      { id: 'flickerless-ss-setting', v: 'OFF', why: 'Only works in S and M, and only matters under flickering lights such as LEDs.' },
      { id: 'face-eye-detection-setting', v: 'OFF', why: 'You put the focus point on a lit edge yourself.' },
      { id: 'subject-detection-setting', v: 'OFF', why: 'Nothing to track.' },
      { id: 'af-c-custom-settings', v: 'SET 1 MULTI PURPOSE', why: 'Only used with the focus lever on C. SET 1 is the all-round choice.' },
      { id: 'pre-af', v: 'OFF', why: 'Saves battery on a long evening.' },
      { id: 'af-mf', v: 'OFF', why: 'If autofocus gives up, switch the focus lever to M instead.' },
      { id: 'drive-setting', v: 'CH HIGH SPEED BURST: 15fps', why: 'Only used on the CH position. The same rate as in the other banks.' },
      { id: 'drive-setting', v: 'CL LOW SPEED BURST: 5.0fps', why: 'Only used on the CL position. The same rate as in the other banks.' },
      { id: 'is-mode', v: 'CONTINUOUS', why: 'A steady view hand-held. On a tripod, the lens\'s OIS switch (OFF) overrides this.' },
      { id: 'image-quality', v: 'FINE+RAW', why: 'Two files per shot: a JPEG to share, and a RAW that lets you lift dark shadows or change the colour of street lights later.' },
      { id: 'raw-recording', v: 'LOSSLESS COMPRESSED', why: 'The same quality as UNCOMPRESSED in smaller files.' },
      { id: 'select-jpeg-heif', v: 'JPEG', why: 'The picture saved beside the RAW. JPEG opens on everything; HEIF doesn\'t.' },
      { id: 'af-point-display', v: 'ON', why: 'Only matters in ZONE and WIDE/TRACKING, so it changes nothing with SINGLE POINT. The same value as in the other banks.' },
      { id: 'wrap-focus-point', v: 'DISABLE', why: 'The focus frame stops at the edge of the screen instead of jumping to the other side.' },
      { id: 'pre-shot', v: 'OFF', why: 'Saves frames from just before you press all the way. It only works with ELECTRONIC SHUTTER on the CH position, and this bank uses neither.' }
    ],
    tips: ['Blue hour, the 20–40 minutes after sunset, gives a deep blue sky instead of black.', 'Take the UV filter off when street lights or a bright moon are in the frame: it causes ghost reflections (see the Kit tab).', 'Hand-held at 18 mm with stabilisation you can often get sharp shots at 1/8 s or slower: brace against a wall and press gently.', 'Your Pixel\'s Night Sight merged many frames into one. The X-T5 records a single exposure, so a tripod (or a steady surface) does that job instead.', 'The hand-held dials also suit dim interiors such as museums. Turn the exposure compensation dial to 0 there, because the room shouldn\'t look like night, and set AF ILLUMINATOR to OFF around people.']
  },
  {
    id: 'street', name: 'Street and travel', bank: 'C1', scene: 'street',
    summary: 'Ready for anything as you walk: enough depth of field, a quick shutter and a filmic look.',
    dials: [
      { control: 'shutter-dial', v: 'A', why: 'A mode with auto ISO handles changing light street to street.' },
      { control: 'lens-aperture-switch', v: 'Ring', set: 'ring', why: 'So the aperture ring sets the f-number.' },
      { control: 'lens-aperture-ring', v: 'f/8', set: 8, why: 'Enough depth of field that people at different distances stay sharp.' },
      { control: 'iso-dial', v: 'A', why: 'Auto ISO with a minimum shutter speed (menu below) keeps walking people sharp.' },
      { control: 'exp-comp-dial', v: '0', why: 'Adjust for dark alleys or bright squares as you go.' },
      { control: 'drive-dial', v: 'S', why: 'Single frames; CL for a moment that is unfolding.' },
      { control: 'focus-mode', v: 'C', why: 'Tracking (AF MODE below) needs C: half-press on someone, keep holding, and the focus stays on them while they walk or you move the camera. Turn it back to S for the banks that list S.' },
      { control: 'lens-ois-switch', v: 'ON', why: 'Stabilisation helps in dim streets and at 135 mm.' }
    ],
    menu: [
      { id: 'iso-auto-setting', v: 'AUTO2 (MAX. SENSITIVITY 6400, MIN. SHUTTER SPEED 1/250)', why: 'Up to ISO 6400 while keeping 1/250 s, fast enough for people walking. On a new camera MAX. SENSITIVITY is 3200 and MIN. SHUTTER SPEED is AUTO, so set both.' },
      { id: 'film-simulation', v: 'CLASSIC CHROME', why: 'Muted colour and strong shadows, a classic street look. CLASSIC Neg. is a punchier alternative.' },
      { id: 'grain-effect', v: 'WEAK, SMALL', why: 'A touch of film grain suits the look; leave it off if you prefer clean files.' },
      { id: 'color-chrome-effect', v: 'WEAK', why: 'Keeps texture in bright signs and painted walls.' },
      { id: 'dynamic-range', v: 'AUTO', why: 'Lets the camera protect highlights in harsh sun and shade.' },
      { id: 'face-eye-detection-setting', v: 'FACE DETECTION ON: EYE AUTO', why: 'Picks out people in a busy frame.' },
      { id: 'af-mode', v: 'WIDE/TRACKING', why: 'With the focus lever on C this is tracking: the focus frame follows the person you half-pressed on. With the lever on S it is WIDE: the camera picks the subject and doesn\'t follow it.' },
      { id: 'white-balance', v: 'AUTO', why: 'Handles sun, shade and shop lights as you walk.' },
      { id: 'color-chrome-fx-blue', v: 'OFF', why: 'Leaves blues as they are.' },
      { id: 'smooth-skin-effect', v: 'OFF', why: 'Only for portraits.' },
      { id: 'high-iso-nr', v: '0', why: 'The standard noise smoothing.' },
      { id: 'long-exposure-nr', v: 'OFF', why: 'Not needed at street shutter speeds.' },
      { id: 'photometry', v: 'MULTI', note: 'no effect here: just tick it', why: 'It has no effect while face detection is on, so there is nothing to set: the camera shows a face icon here instead. When it finds a face, it usually sets the exposure for that face. If you turn face detection off, use MULTI: it reads the whole scene.' },
      { id: 'shutter-type', v: 'MECHANICAL SHUTTER', why: 'Reliable under any light. In quiet places switch to ELECTRONIC SHUTTER (see the tips below).' },
      { id: 'flickerless-ss-setting', v: 'OFF', why: 'Only works in S and M, and only matters under flickering lights such as LEDs.' },
      { id: 'subject-detection-setting', v: 'OFF', why: 'Face detection is on instead: turning one on turns the other off.' },
      { id: 'af-c-custom-settings', v: 'SET 1 MULTI PURPOSE', why: 'Tunes the tracking. SET 1 is the all-round choice; if the focus jumps to people crossing in front, try SET 2.' },
      { id: 'pre-af', v: 'OFF', why: 'Saves battery on a long walk.' },
      { id: 'af-mf', v: 'OFF', why: 'Not needed when you shoot quickly.' },
      { id: 'mf-assist', v: 'FOCUS PEAK HIGHLIGHT', why: 'Only shows when you focus by hand: the sharpest edges light up.' },
      { id: 'af-illuminator', v: 'OFF', why: 'Stay discreet: no lamp lighting up as you focus.' },
      { id: 'drive-setting', v: 'CH HIGH SPEED BURST: 15fps', why: 'Only used on the CH position. The same rate as in the other banks.' },
      { id: 'drive-setting', v: 'CL LOW SPEED BURST: 5.0fps', why: 'For the CL position, when a moment is unfolding.' },
      { id: 'self-timer', v: 'OFF', why: 'Every shot is taken the moment you press.' },
      { id: 'is-mode', v: 'CONTINUOUS', why: 'A steady view while you frame.' },
      { id: 'image-quality', v: 'FINE+RAW', why: 'Two files per shot: a JPEG with the CLASSIC CHROME look, ready to share, and a RAW if you want a different look later.' },
      { id: 'raw-recording', v: 'LOSSLESS COMPRESSED', why: 'The same quality as UNCOMPRESSED in smaller files.' },
      { id: 'select-jpeg-heif', v: 'JPEG', why: 'The picture saved beside the RAW. JPEG opens on everything; HEIF doesn\'t.' },
      { id: 'af-point-display', v: 'ON', why: 'In WIDE/TRACKING and ZONE it also shows the focus points that aren\'t in use, so you can line your subject up with them. The ones in use are green. If the extra points distract you, set it to OFF.' },
      { id: 'wrap-focus-point', v: 'DISABLE', why: 'The focus frame stops at the edge of the screen instead of jumping to the other side.' },
      { id: 'pre-shot', v: 'OFF', why: 'Saves frames from just before you press all the way. It only works with ELECTRONIC SHUTTER on the CH position, and this bank uses neither.' }
    ],
    tips: ['Travel: 18 mm for streets and buildings, 135 mm to pick out details and faces from a distance.', 'For quiet places switch SHUTTER TYPE to ELECTRONIC SHUTTER (silent), but watch for banding under LED lights.', 'Keep the camera on and the lens cap off as you walk; be respectful when photographing people.', 'After dark, switch to Night and low light (C4) and turn the dials to its hand-held settings: f/8 lets in too little light for a dark street. For people walking, set SELF-TIMER to OFF and raise MIN. SHUTTER SPEED (in ISO AUTO SETTING, AUTO3) from 1/30 to 1/125.', 'To follow someone, put the focus frame on them, half-press and keep holding. Letting go stops the tracking. If the camera keeps choosing a different face, set FACE/EYE DETECTION SETTING to OFF. If tracking keeps losing your subject, set AF MODE to SINGLE POINT.', 'Portraits: this bank works for them too. Zoom to 80–135 mm, then turn the aperture ring until the f-number stops going down (about f/5.6 at that zoom). Keep the background well behind the person so that it blurs. For a softer look on skin, set FILM SIMULATION to PRO Neg. Std. Afterwards, turn the ring back to f/8 and FILM SIMULATION back to CLASSIC CHROME.']
  },
  {
    id: 'closeup', name: 'Close-ups of plants and flowers', bank: 'C6', scene: 'closeup',
    summary: 'As close as the lens allows, with precise focus and colour that keeps texture in bright petals.',
    dials: [
      { control: 'shutter-dial', v: 'A', why: 'A mode: depth of field matters most up close.' },
      { control: 'lens-aperture-switch', v: 'Ring', set: 'ring', why: 'So the aperture ring sets the f-number.' },
      { control: 'lens-aperture-ring', v: 'f/8', set: 8, why: 'Up close the sharp zone is a few millimetres deep; f/8 to f/11 widens it.' },
      { control: 'lens-zoom-ring', v: '135 mm', set: 135, why: 'At 135 mm and about 45 cm away the flower is as big as this lens can make it.' },
      { control: 'iso-dial', v: 'A', why: 'Auto ISO raises the ISO to keep the shutter fast, for a flower that may move.' },
      { control: 'exp-comp-dial', v: '0', why: 'Take some off for white or bright yellow petals.' },
      { control: 'drive-dial', v: 'S', why: 'One careful frame at a time.' },
      { control: 'focus-mode', v: 'S', why: 'Focus on one point, then fine-tune by hand (AF+MF below).' },
      { control: 'lens-ois-switch', v: 'ON', why: 'At 135 mm and close up, small shakes look big; stabilisation steadies them. OFF on a tripod.' }
    ],
    menu: [
      { id: 'af-mode', v: 'SINGLE POINT', why: 'Put the point exactly on the part that must be sharp (a stamen, a drop of water).' },
      { id: 'af-mf', v: 'ON', why: 'After autofocus you can turn the focus ring to fine-tune.' },
      { id: 'mf-assist', v: 'FOCUS PEAK HIGHLIGHT', why: 'Outlines the sharpest edges in colour while you fine-tune.' },
      { id: 'film-simulation', v: 'Velvia/VIVID', why: 'Rich colour for petals and leaves.' },
      { id: 'color-chrome-effect', v: 'STRONG', why: 'Stops saturated reds and yellows turning into flat blobs of colour.' },
      { id: 'iso-auto-setting', v: 'AUTO2 (MAX. SENSITIVITY 6400, MIN. SHUTTER SPEED 1/250)', why: 'Flowers sway: 1/250 s keeps slow movement small, but a breeze needs a faster shutter (try Garden flowers in the effects lab). Set both values, the same as in C1.' },
      { id: 'white-balance', v: 'AUTO', why: 'Natural petal colour in sun and shade.' },
      { id: 'dynamic-range', v: 'AUTO', why: 'Protects white and pale petals in bright sun where it can.' },
      { id: 'color-chrome-fx-blue', v: 'OFF', why: 'Leaves blue flowers as they are.' },
      { id: 'grain-effect', v: 'OFF', why: 'Clean files for fine detail in petals.' },
      { id: 'smooth-skin-effect', v: 'OFF', why: 'Only for portraits.' },
      { id: 'high-iso-nr', v: '0', why: 'The standard noise smoothing.' },
      { id: 'long-exposure-nr', v: 'OFF', why: 'Not needed at close-up shutter speeds.' },
      { id: 'photometry', v: 'MULTI', why: 'Reads the whole frame; take some off with the dial for white petals.' },
      { id: 'shutter-type', v: 'MECHANICAL SHUTTER', why: 'Reliable, and the electronic shutter can bend a flower moving in the breeze.' },
      { id: 'flickerless-ss-setting', v: 'OFF', why: 'Only works in S and M, and only matters under flickering lights such as LEDs.' },
      { id: 'face-eye-detection-setting', v: 'OFF', why: 'No faces here: you place the focus point yourself.' },
      { id: 'subject-detection-setting', v: 'OFF', why: 'Nothing to track.' },
      { id: 'af-c-custom-settings', v: 'SET 1 MULTI PURPOSE', why: 'Only used with the focus lever on C. SET 1 is the all-round choice.' },
      { id: 'pre-af', v: 'OFF', why: 'Saves battery.' },
      { id: 'af-illuminator', v: 'ON', why: 'Up close, the lamp can help autofocus in deep shade (advice).' },
      { id: 'drive-setting', v: 'CH HIGH SPEED BURST: 15fps', why: 'Only used on the CH position. The same rate as in the other banks.' },
      { id: 'drive-setting', v: 'CL LOW SPEED BURST: 5.0fps', why: 'Only used on the CL position. The same rate as in the other banks.' },
      { id: 'self-timer', v: 'OFF', why: 'Set 2 SEC on a tripod (see the tips below), then back to OFF.' },
      { id: 'is-mode', v: 'CONTINUOUS', why: 'A steady view at 135 mm while you fine-tune focus.' },
      { id: 'image-quality', v: 'FINE+RAW', why: 'Two files per shot: a JPEG to share, and a RAW to tone down a petal whose colour came out too strong.' },
      { id: 'raw-recording', v: 'LOSSLESS COMPRESSED', why: 'The same quality as UNCOMPRESSED in smaller files.' },
      { id: 'select-jpeg-heif', v: 'JPEG', why: 'The picture saved beside the RAW. JPEG opens on everything; HEIF doesn\'t.' },
      { id: 'af-point-display', v: 'ON', why: 'Only matters in ZONE and WIDE/TRACKING, so it changes nothing with SINGLE POINT. The same value as in the other banks.' },
      { id: 'wrap-focus-point', v: 'DISABLE', why: 'The focus frame stops at the edge of the screen instead of jumping to the other side.' },
      { id: 'pre-shot', v: 'OFF', why: 'Saves frames from just before you press all the way. It only works with ELECTRONIC SHUTTER on the CH position, and this bank uses neither.' }
    ],
    tips: ['Overcast light or shade is kinder to flowers than harsh sun.', 'Move your feet, not the zoom: at 135 mm get as close as the camera will still focus.', 'On a still day, use a tripod and the 2-second self-timer.']
  },
  {
    id: 'events', name: 'Conferences and events', bank: 'C7', scene: 'events',
    summary: 'Silent shutter, a speed that freezes gestures, and auto ISO high enough for dim halls.',
    dials: [
      { control: 'shutter-dial', v: '250X', why: 'S mode at 1/250 s freezes speakers\' gestures at 135 mm.' },
      { control: 'lens-aperture-switch', v: 'A', why: 'The camera will open the lens fully in a dim hall.' },
      { control: 'iso-dial', v: 'A', why: 'Auto ISO does the rest.' },
      { control: 'exp-comp-dial', v: '0', why: 'Take off ⅔ for a spotlit speaker against a dark stage; add some if bright slides are behind them.' },
      { control: 'drive-dial', v: 'CL', why: 'Two or three frames per moment so you get one without blinking or mid-word.' },
      { control: 'focus-mode', v: 'C', why: 'Tracking (AF MODE below) needs C: keep holding the half-press and the focus stays on the speaker as they walk or you move the camera. Turn it back to S for the banks that list S.' },
      { control: 'lens-ois-switch', v: 'ON', why: 'Steadies the view at 135 mm from the back of the hall.' }
    ],
    menu: [
      { id: 'shutter-type', v: 'ELECTRONIC SHUTTER', why: 'Completely silent, so you do not disturb the room.' },
      { id: 'flickerless-ss-setting', v: 'ON', why: 'Electronic shutter plus LED lighting can put dark bands across the frame; this lets you tune the speed to the lights.' },
      { id: 'iso-auto-setting', v: 'AUTO3', why: 'Halls are dim: up to ISO 12800.' },
      { id: 'face-eye-detection-setting', v: 'FACE DETECTION ON: EYE AUTO', why: 'Locks on to speakers and panellists.' },
      { id: 'film-simulation', v: 'PRO Neg. Std', why: 'Gentle contrast and good skin under mixed lighting.' },
      { id: 'white-balance', v: 'AUTO', why: 'Handles mixed stage and room light; try WHITE PRIORITY if faces look orange.' },
      { id: 'af-illuminator', v: 'OFF', why: 'No lamp shining at speakers.' },
      { id: 'es-shutter-volume', v: 'Mute', once: true, why: 'No fake shutter sound.' },
      { id: 'af-beep-vol', v: 'Mute', once: true, why: 'No focus beep.' },
      { id: 'operation-vol', v: 'Mute', once: true, why: 'No button sounds.' },
      { id: 'dynamic-range', v: 'AUTO', why: 'Protects bright slides and spotlights where it can.' },
      { id: 'color-chrome-effect', v: 'OFF', why: 'Little strong colour to protect on a stage.' },
      { id: 'color-chrome-fx-blue', v: 'OFF', why: 'Leaves blues as they are.' },
      { id: 'grain-effect', v: 'OFF', why: 'High ISO already adds grain.' },
      { id: 'smooth-skin-effect', v: 'OFF', why: 'Faces are small in the frame; leave it off.' },
      { id: 'high-iso-nr', v: '0', why: 'The standard noise smoothing, for the high ISOs of dim halls.' },
      { id: 'long-exposure-nr', v: 'OFF', why: 'It has no effect with the electronic shutter anyway.' },
      { id: 'photometry', v: 'MULTI', note: 'no effect here: just tick it', why: 'It has no effect while face detection is on, so there is nothing to set (the camera may show a face icon here instead). When it finds the speaker\'s face, it usually sets the exposure for that face.' },
      { id: 'af-mode', v: 'WIDE/TRACKING', why: 'With the focus lever on C this is tracking: the focus frame follows the speaker around the stage. With the lever on S it is WIDE: the camera picks the subject and doesn\'t follow it.' },
      { id: 'subject-detection-setting', v: 'OFF', why: 'Face detection is on instead: turning one on turns the other off.' },
      { id: 'af-c-custom-settings', v: 'SET 1 MULTI PURPOSE', why: 'Tunes the tracking. SET 1 is the all-round choice; if the focus jumps to heads passing in front, try SET 2.' },
      { id: 'pre-af', v: 'OFF', why: 'Saves battery over a long day.' },
      { id: 'af-mf', v: 'OFF', why: 'Not needed: face detection does the fine focusing.' },
      { id: 'mf-assist', v: 'FOCUS PEAK HIGHLIGHT', why: 'Only shows when you focus by hand: the sharpest edges light up.' },
      { id: 'drive-setting', v: 'CH HIGH SPEED BURST: 15fps', why: 'Only used on the CH position, which this bank doesn\'t use.' },
      { id: 'drive-setting', v: 'CL LOW SPEED BURST: 5.0fps', why: 'The CL position you use here: a few frames for each gesture.' },
      { id: 'self-timer', v: 'OFF', why: 'Every shot is taken the moment you press.' },
      { id: 'is-mode', v: 'CONTINUOUS', why: 'A steady view at 135 mm.' },
      { id: 'image-quality', v: 'FINE+RAW', why: 'Two files per shot: a JPEG to send the same day, and a RAW to correct faces that stage lights turned orange.' },
      { id: 'raw-recording', v: 'LOSSLESS COMPRESSED', why: 'The same quality as UNCOMPRESSED in smaller files.' },
      { id: 'select-jpeg-heif', v: 'JPEG', why: 'The picture saved beside the RAW. JPEG opens on everything; HEIF doesn\'t.' },
      { id: 'af-point-display', v: 'ON', why: 'In WIDE/TRACKING and ZONE it also shows the focus points that aren\'t in use, so you can line your subject up with them. The ones in use are green. If the extra points distract you, set it to OFF.' },
      { id: 'wrap-focus-point', v: 'DISABLE', why: 'The focus frame stops at the edge of the screen instead of jumping to the other side.' },
      { id: 'pre-shot', v: 'OFF', why: 'Saves frames from just before you press all the way. It only works on the CH position, and this bank uses CL.' }
    ],
    tips: ['If you see banding, set the shutter speed to 1/100 or 1/50 (where the mains is 50 Hz) or use FLICKERLESS S.S. SETTING to match the lights.', 'Work from the side aisles and the back; 135 mm reaches the stage from there.', 'Check with the organisers before the event what is allowed.', 'Autofocus is slower in a dim hall. If tracking keeps hunting or losing the speaker, set AF MODE to SINGLE POINT and turn the focus lever to S.']
  }
];

// Swapping two banks from the function buttons. The page works out which dials to turn from the two presets'
// own dial rows (the first dial set of each), so they aren't listed here.
XT5.presetSwitch = {
  banks: ['C1', 'C2'],
  title: 'Swap Street (C1) and Wildlife (C2) with one button',
  intro: 'The X-T5 has a button job that jumps to C1 and back again, but it has none for C2. So load C2 first: each press of Fn1 should then swap Wildlife for Street, or Street for Wildlife (step 6 is a quick test). Fn2 is there to pick any other bank.',
  buttons: [
    { control: 'fn1', v: 'RECALL CUSTOM 1 SETTING', why: 'One press for Street, one more to go back. It is right by the shutter button, so your finger is already there. It replaces FACE DETECTION ON/OFF, which each preset sets for itself.' },
    { control: 'fn2', v: 'SELECT CUSTOM SETTING', why: 'For loading C2 at the start, and for any other bank. It replaces DRIVE SETTING, which stays in the SHOOTING SETTING menu.' }
  ],
  steps: [
    'Save Street in C1 and Wildlife in C2 first, as described further down this page.',
    'Hold DISP/BACK until the list of buttons appears. BUTTON/DIAL SETTING › FUNCTION (Fn) SETTING opens the same list.',
    'Choose Fn1 and press MENU/OK, then choose RECALL CUSTOM 1 SETTING and press MENU/OK. Do the same for Fn2 with SELECT CUSTOM SETTING.',
    'Load C2 with Fn2, or from the first tile of the Q menu. Do this at the start of each outing, because Fn1 goes back to whatever was loaded before it.',
    'Press Fn1 for Street. Press it again for Wildlife.',
    'Try it at home first: load C2, press Fn1 twice and check that Wildlife is back. The manual says the second press restores the settings you had before, but it doesn\'t mention C2 by name.'
  ],
  dialsNote: 'The buttons change the menu settings only. These dials and switches differ between the two presets, so turn them as you swap. Do the shutter speed dial first: left on A, a flying bird will probably blur, and left on 2000, a dim street comes out dark or grainy. Then do the rest, and don\'t forget exposure compensation: left on +⅔, every street photo comes out too bright. For animals on the ground, use that set of dials from the Wildlife preset instead.',
  manual: 'shortcuts/function_buttons/'
};

XT5.presetNotes = [
  'Set the menu settings of one preset on the camera (the trainer\'s checklist helps). The list is in the same order as the camera\'s menus, so you can work down both together. Set every row, even ones that look unchanged: a bank saves whatever the camera is set to, so a setting you skip keeps the value from the last bank you made. Every preset lists the same settings for that reason. The one exception is PHOTOMETRY in C1, C2 and C7: it has no effect while face or subject detection is on, so just tick it there.',
  'Go to IMAGE QUALITY SETTING › EDIT/SAVE CUSTOM SETTING, choose CREATE NEW for the bank (C1 to C7) and confirm. The camera saves its current settings there.',
  'Rename the bank with EDIT CUSTOM NAME so it shows "STREET" and not "CUSTOM 1".',
  'Recall a bank from the first tile of the Q menu, or from IMAGE QUALITY SETTING › SELECT CUSTOM SETTING.',
  'Consider AUTO UPDATE CUSTOM SETTING › DISABLE (advice): then a setting you change in the field doesn\'t silently overwrite the saved bank.',
  'Banks hold menu settings, not the dials. Turn the dials to match each time; the dial rows in each preset list them.',
  'Check the bank\'s EDIT/CHECK list on the camera to see exactly which settings a bank holds. Look for AF MODE in particular: Fujifilm\'s manual doesn\'t say whether a bank saves it. If it isn\'t in the list, set it by hand from the Q menu when you change banks: WIDE/TRACKING for C1, C2 and C7, SINGLE POINT for C3, C4 and C6.'
];
