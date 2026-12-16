window.XT5 = window.XT5 || {};
// Genre presets: starting points (advice), one per custom-settings bank C1–C7.
// dials: physical controls (not stored in banks). menu: settings to save in the bank;
// rows with once: true are set-up items you set once (they are not part of a bank).
// Option names follow the menu data; combined values (e.g. "SUBJECT DETECTION ON: BIRD") name the sub-choice.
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
      { control: 'focus-mode', v: 'S', why: 'Nothing moves, so focus once and lock.' }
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
      { id: 'framing-guideline', v: 'GRID 9', once: true, why: 'Rule-of-thirds grid for placing the horizon.' }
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
      { control: 'focus-mode', v: 'C', why: 'Continuous focus for a subject that never stops.' }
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
        { control: 'focus-mode', v: 'C', why: 'Continuous focus keeps tracking as the animal moves.' }
      ]
    },
    menu: [
      { id: 'iso-auto-setting', v: 'AUTO3', why: 'Up to ISO 12800 so the shutter speed never drops: some grain beats a blurred subject.' },
      { id: 'subject-detection-setting', v: 'SUBJECT DETECTION ON: BIRD', why: 'Finds a bird\'s eye and head, even small in the frame. For animals switch the type to ANIMAL: it is on the Q menu, one tap away.' },
      { id: 'af-mode', v: 'ZONE', why: 'A box of focus points that is easier to keep on a moving subject than a single point.' },
      { id: 'af-c-custom-settings', v: 'SET 5 FOR ERRATICALLY MOVING & ACCEL./DECEL. SUBJECT', why: 'Made for subjects that change speed and direction suddenly. For an animal behind grass or branches, SET 2 holds on better.' },
      { id: 'drive-setting', v: 'CH HIGH SPEED BURST: 15fps', why: 'The fastest rate with the mechanical shutter, for the CH position.' },
      { id: 'drive-setting', v: 'CL LOW SPEED BURST: 5.0fps', why: 'The rate for the CL position: enough for animals without filling the card.' },
      { id: 'film-simulation', v: 'PROVIA/STANDARD', why: 'True-to-life fur and feather colour.' },
      { id: 'shutter-type', v: 'MECHANICAL SHUTTER', why: 'The electronic shutter can bend fast-moving wings and legs. Use ELECTRONIC SHUTTER only for skittish animals that startle at the sound.' },
      { id: 'pre-af', v: 'OFF', why: 'Saves battery; you will be half-pressing anyway.' },
      { id: 'is-mode', v: 'CONTINUOUS', why: 'A steadier viewfinder at 135 mm makes it easier to follow the subject.' }
    ],
    tips: ['Pick a bird up in the viewfinder early and follow it before you press; shoot short bursts as it turns towards you.', 'For animals, get down to their eye level and focus on the eye.', 'Keep AFON or the half-pressed shutter held to keep tracking.', '135 mm is short for small birds: crop afterwards, and note how often you wish you had more reach (the My photos tab counts this).']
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
      { control: 'exp-comp-dial', v: '-⅔', why: 'Night should look dark: the meter tries to make it grey and burns out the lights. Take off ⅔ to 1 stop.' },
      { control: 'drive-dial', v: 'S', why: 'Take two or three frames of each scene by hand; one is usually sharpest.' },
      { control: 'lens-ois-switch', v: 'ON', why: 'Stabilisation lets you hold much slower speeds (Fujifilm rates the lens at 5 stops).' }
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
        { control: 'lens-ois-switch', v: 'OFF', why: 'On a tripod, stabilisation has nothing to correct and can add slight blur (advice).' }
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
      { id: 'self-timer', v: '2 SEC', why: 'On a tripod, the 2-second delay stops your finger shaking the camera. Set it back to OFF for hand-held shots.' }
    ],
    tips: ['Blue hour, the 20–40 minutes after sunset, gives a deep blue sky instead of black.', 'Take the UV filter off when street lights or a bright moon are in the frame: it causes ghost reflections (see the Kit tab).', 'Hand-held at 18 mm with stabilisation you can often get sharp shots at 1/8 s or slower: brace against a wall and press gently.', 'Your Pixel\'s Night Sight merged many frames into one. The X-T5 records a single exposure, so a tripod (or a steady surface) does that job instead.']
  },
  {
    id: 'portrait', name: 'Portraits', bank: 'C5', scene: 'portrait',
    summary: 'Soft background, flattering skin tones and focus that locks on the nearest eye.',
    dials: [
      { control: 'shutter-dial', v: 'A', why: 'A mode: you control the background blur through the aperture.' },
      { control: 'lens-aperture-switch', v: 'Ring', set: 'ring', why: 'So the aperture ring sets the f-number.' },
      { control: 'lens-aperture-ring', v: 'f/3.5 (widest)', set: 3.5, why: 'The widest opening blurs the background most; the lens limits it to about f/5.6 when zoomed in, which is fine.' },
      { control: 'lens-zoom-ring', v: '80–135 mm', set: 135, why: 'A longer zoom from further away flatters faces and blurs the background more.' },
      { control: 'iso-dial', v: 'A', why: 'Auto ISO keeps the shutter fast enough for a sharp face.' },
      { control: 'exp-comp-dial', v: '0', why: 'Try +⅓ for bright, airy skin tones.' },
      { control: 'drive-dial', v: 'S', why: 'One frame at a time; CL if they are laughing or moving.' },
      { control: 'focus-mode', v: 'S', why: 'Lock focus on the eye; switch to C for children.' }
    ],
    menu: [
      { id: 'face-eye-detection-setting', v: 'FACE DETECTION ON: EYE AUTO', why: 'Finds faces and focuses on the nearer eye.' },
      { id: 'film-simulation', v: 'PRO Neg. Std', why: 'Soft contrast and natural skin. Try ASTIA/SOFT for brighter colour or CLASSIC Neg. for a moody look.' },
      { id: 'smooth-skin-effect', v: 'WEAK', why: 'A gentle smoothing of skin texture in the JPEG (the RAW is untouched).' },
      { id: 'white-balance', v: 'AUTO', why: 'Fine in most light; AMBIENCE PRIORITY keeps the warmth of evening light.' },
      { id: 'iso-auto-setting', v: 'AUTO2', why: 'Up to ISO 3200 indoors without too much grain.' },
      { id: 'af-mode', v: 'SINGLE POINT', why: 'Used when no face is found; face detection takes over when it finds one.' }
    ],
    tips: ['Put distance between the person and the background: the further away the background, the softer it gets.', 'Open shade or a bright overcast day gives the softest light on faces.', 'Focus on the eye nearest to you.']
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
      { control: 'focus-mode', v: 'S', why: 'Quick focus and shoot; C if you follow someone walking.' }
    ],
    menu: [
      { id: 'iso-auto-setting', v: 'AUTO2 (MIN. SHUTTER SPEED 1/250)', why: 'Up to ISO 3200 while keeping 1/250 s, fast enough for people walking.' },
      { id: 'film-simulation', v: 'CLASSIC CHROME', why: 'Muted colour and strong shadows, a classic street look. CLASSIC Neg. is a punchier alternative.' },
      { id: 'grain-effect', v: 'WEAK, SMALL', why: 'A touch of film grain suits the look; leave it off if you prefer clean files.' },
      { id: 'color-chrome-effect', v: 'WEAK', why: 'Keeps texture in bright signs and painted walls.' },
      { id: 'dynamic-range', v: 'AUTO', why: 'Lets the camera protect highlights in harsh sun and shade.' },
      { id: 'face-eye-detection-setting', v: 'FACE DETECTION ON: EYE AUTO', why: 'Picks out people in a busy frame.' },
      { id: 'af-mode', v: 'ZONE', why: 'Quicker than a single point when things happen fast.' }
    ],
    tips: ['Travel: 18 mm for streets and buildings, 135 mm to pick out details and faces from a distance.', 'For quiet places switch SHUTTER TYPE to ELECTRONIC SHUTTER (silent), but watch for banding under LED lights.', 'Keep the camera on and the lens cap off as you walk; be respectful when photographing people.']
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
      { control: 'focus-mode', v: 'S', why: 'Focus on one point, then fine-tune by hand (AF+MF below).' }
    ],
    menu: [
      { id: 'af-mode', v: 'SINGLE POINT', why: 'Put the point exactly on the part that must be sharp (a stamen, a drop of water).' },
      { id: 'af-mf', v: 'ON', why: 'After autofocus you can turn the focus ring to fine-tune.' },
      { id: 'mf-assist', v: 'FOCUS PEAK HIGHLIGHT', why: 'Outlines the sharpest edges in colour while you fine-tune.' },
      { id: 'film-simulation', v: 'Velvia/VIVID', why: 'Rich colour for petals and leaves.' },
      { id: 'color-chrome-effect', v: 'STRONG', why: 'Stops saturated reds and yellows turning into flat blobs of colour.' },
      { id: 'iso-auto-setting', v: 'AUTO2 (MIN. SHUTTER SPEED 1/250)', why: 'Flowers sway: 1/250 s keeps slow movement small, but a breeze needs a faster shutter (try Garden flowers in the effects lab).' }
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
      { control: 'focus-mode', v: 'S', why: 'Speakers mostly stand still; face detection does the work.' }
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
      { id: 'operation-vol', v: 'Mute', once: true, why: 'No button sounds.' }
    ],
    tips: ['If you see banding, set the shutter speed to 1/100 or 1/50 (where the mains is 50 Hz) or use FLICKERLESS S.S. SETTING to match the lights.', 'Work from the side aisles and the back; 135 mm reaches the stage from there.', 'Check with the organisers before the event what is allowed.']
  }
];

XT5.presetNotes = [
  'Set the menu settings of one preset on the camera (the trainer\'s checklist helps).',
  'Go to IMAGE QUALITY SETTING › EDIT/SAVE CUSTOM SETTING, choose CREATE NEW for the bank (C1 to C7) and confirm. The camera saves its current settings there.',
  'Rename the bank with EDIT CUSTOM NAME so it shows "STREET" and not "CUSTOM 1".',
  'Recall a bank from the first tile of the Q menu, or from IMAGE QUALITY SETTING › SELECT CUSTOM SETTING.',
  'For a fast switch (say from street to birds), give SELECT CUSTOM SETTING to a function button in BUTTON/DIAL SETTING › FUNCTION (Fn) SETTING (advice). Remember to turn the dials too: a bank changes the menus, not the dials.',
  'Consider AUTO UPDATE CUSTOM SETTING › DISABLE (advice): then a setting you change in the field doesn\'t silently overwrite the saved bank.',
  'Banks hold menu settings, not the dials. Turn the dials to match each time; the dial rows in each preset list them.',
  'Check the bank\'s EDIT/CHECK list on the camera to see exactly which settings a bank holds.'
];
