window.XT5 = window.XT5 || {};
// Lessons. Each "show" opens the trainer on that thing: control:<id>, menu:<id>, view:<side>, care:<section>,
// lab:<setting>=<value>[&<setting>=<value>…] (or lab:all; see DATA-FORMAT.md). Lessons 3 onwards are written
// after the debrief of the one before.
XT5.lessons = [
  {
    n: 0, title: 'Day one',
    goal: 'Get the camera charged, set up and saving the right files before your first real shoot.',
    pixel: 'Your Pixel set itself up from your Google account and backed up every photo to the cloud. The X-T5 needs a few one-off choices, and photos stay on the SD card until you copy them off.',
    steps: [
      { text: 'Charge the batteries. Your dual charger does two at once; the camera also charges the battery inside it over USB-C (about 3 hours, camera switched off). Fujifilm recommends genuine NP-W235 batteries.', show: 'control:battery' },
      { text: 'Put an SD card in slot 1, behind the door on the grip side.', show: 'control:card-slots' },
      { text: 'Switch on with the collar round the shutter button, then set the language, date and time when asked.', show: ['menu:language', 'menu:date-time'] },
      { text: 'Format the card in the camera. It wipes the card and sets it up for this camera; do it once for every new card.', show: 'menu:format' },
      { text: 'Stop the camera from firing with no card in it, so you never lose a shot that was never saved.', show: 'menu:shoot-without-card' },
      { text: 'Save a RAW file with every picture: set IMAGE QUALITY to FINE+RAW. The JPEG is ready to share; the RAW lets you rescue and re-edit later.', show: 'menu:image-quality' },
      { text: 'Choose how RAW files are packed. LOSSLESS COMPRESSED keeps every detail in a smaller file (advice).', show: 'menu:raw-recording' },
      { text: 'Turn the diopter knob until the viewfinder text looks sharp to your eye. Pull it up to turn it, push it down to lock.', show: 'control:diopter' },
      { text: 'Check the firmware: switch on while holding DISP/BACK. You are on 4.32; the manual this trainer uses was written for 4.30.', show: 'control:disp-back' },
      { text: 'Screw the UV filter on the lens and fit the hood. See the Kit tab for what the filter does and when to take it off.', show: 'control:uv-filter' },
      { text: 'Read the Care tab once: where to keep the camera, which way up, how to clean the screen, lens and viewfinder, and what the weather sealing does and does not cover.', show: 'care:storage' }
    ],
    assignment: [
      'Put every dial on A: shutter speed dial on A, the lens aperture switch on A, ISO dial on A. The screen shows P: the camera decides everything, like your phone.',
      'Take 20 photos around home: near things, far things, a window, a lamp at night.',
      'Press ▶ to look through them, then copy them to the laptop: set CONNECTION MODE to USB CARD READER, plug in USB-C and switch on.'
    ],
    check: ['Did each shot save as a pair (.JPG and .RAF)?', 'Does the viewfinder text look sharp?', 'Open the My photos tab and pick the folder: does it read all 20?']
  },
  {
    n: 1, title: 'Body tour',
    goal: 'Know every control by name and find it with your thumb, without looking.',
    pixel: 'Your Pixel had one button and a touch screen. The X-T5 has around 40 controls, most with a single job, so once you know them you rarely need the menus.',
    steps: [
      { text: 'Look at the top: the ISO dial on the left, the shutter speed dial on the right, the exposure compensation dial on the far right corner. Those three plus the lens set the brightness of every photo.', show: 'view:top' },
      { text: 'The STILL/MOVIE dial sits under the shutter speed dial. Keep it on STILL: the camera has a whole separate set of menus for movies.', show: 'control:still-movie' },
      { text: 'The drive dial sits under the ISO dial: single shots (S), bursts (CL, CH), bracketing, HDR, filters and panorama. Leave it on S for now.', show: 'control:drive-dial' },
      { text: 'Viewfinder or screen: the eye sensor switches between them when you lift the camera to your eye. The VIEW MODE button, on the side of the viewfinder, chooses how that works. Press it a few times: on the 3D camera the picture moves between the back screen and the viewfinder.', show: 'control:view-mode' },
      { text: 'The screen tilts up for waist-level shots and down for holding the camera overhead.', show: 'control:lcd' },
      { text: 'MENU/OK opens the menus; the four selector buttons move round them; DISP/BACK goes back. Press MENU/OK now and walk through a few tabs on the trainer screen.', show: ['control:menu-ok', 'control:selector', 'control:disp-back'] },
      { text: 'Q opens the quick menu: 16 settings you change often, on one screen.', show: 'control:q' },
      { text: 'The focus stick moves the focus point around the frame. Press it to jump back to the centre.', show: 'control:focus-stick' },
      { text: 'The front and rear command dials do different jobs depending on the other dials. You meet them properly in lesson 2.', show: ['control:front-dial', 'control:rear-dial'] },
      { text: 'AF-ON, under your thumb, starts focusing without the shutter button. Half-pressing the shutter button still focuses too, until you turn SHUTTER AF off: then thumb focuses and finger only shoots ("back-button focus", lesson 4).', show: ['control:afon', 'menu:shutter-af'] },
      { text: 'AEL, just below the rear command dial, locks the exposure (the brightness) while you hold it, but not the focus. Point at the area whose brightness matters, hold AEL, then reframe and shoot (lesson 3).', show: 'control:ael' },
      { text: 'Fn1 and Fn2 are shortcut buttons you can give any job later (lesson 9).', show: ['control:fn1', 'control:fn2'] },
      { text: '▶ shows your pictures; the bin button deletes the one on screen.', show: ['control:playback', 'control:delete'] },
      { text: 'The left side has the ports behind two covers: USB-C for charging and copying photos and HDMI under the lower one, the microphone and remote release under the upper one.', show: 'control:ports' }
    ],
    assignment: [
      'With the camera off, hold it and find each of these without looking: shutter speed dial, ISO dial, exposure compensation dial, focus stick, Q, AFON, rear command dial, MENU/OK.',
      'Switch on and walk through every menu tab once (MENU/OK, then ◀ to the tab list). On the trainer, open the same tabs and read three items that surprise you.',
      'Take 10 photos using only the viewfinder, then 10 using only the tilted screen at waist height.'
    ],
    check: ['Which controls felt awkward to reach?', 'Which menu items do you want explained before the next lesson?']
  },
  {
    n: 2, title: 'The exposure dials',
    goal: 'Understand how the aperture, shutter speed and ISO dials pick the shooting mode, and what each one does to the picture.',
    pixel: 'The Pixel chose all three for every photo, then merged several frames to hide noise and blur. Here you decide which ones to set yourself, and the camera fills in the rest from a single exposure.',
    steps: [
      { text: 'Three things set how bright a photo is: how wide the lens opens (aperture), how long the shutter stays open (shutter speed), and how much the sensor boosts the signal (ISO). Each "stop" doubles or halves the light. Open the effects lab and try each one.', show: 'lab:all' },
      { text: 'The "A" rule. Aperture switch and shutter speed dial both on A: P mode. Only the aperture set by you: A mode. Only the shutter speed: S mode. Both: M. Turn the dials here and watch the letter in the top left of the screen.', show: 'control:shutter-dial' },
      { text: 'On this lens the ring does nothing until you slide the aperture mode switch from A to the ring symbol.', show: 'control:lens-aperture-switch' },
      { text: 'Aperture controls background blur. In the lab, focus on the person, zoom to 135 mm and compare f/5.6 with f/16.', show: 'lab:scene=sun&focus=subject&focal=135' },
      { text: 'Zooming in narrows the widest aperture: f/3.5 at 18 mm, about f/5.6 at 135 mm. The camera simply uses the widest it can.', show: 'control:lens-zoom-ring' },
      { text: 'Shutter speed freezes or smears movement. In the lab, focus on the cyclist and try 1/1000, 1/125 and 1/15.', show: 'lab:focus=cyclist' },
      { text: 'Slow speeds also blur the whole frame from your own hand shake. Turn OIS off in the lab at 135 mm and 1/30 to see it, then on again.', show: 'lab:support=hand&focal=135&shutterDial=30' },
      { text: 'ISO: A lets the camera choose (AUTO1, 2 or 3 set the limits); a number fixes it. Higher is brighter but grainier. Try ISO 12800 in the lab at night.', show: 'control:iso-dial' },
      { text: 'The ISO and shutter speed dials lock. Press the button on top to free them, press again to lock.', show: 'control:dial-lock' },
      { text: 'The rear command dial: in P it shifts between equal exposures (program shift); in S and M it fine-tunes the shutter speed in 1/3 steps.', show: 'control:rear-dial' },
      { text: 'A good everyday setting while you learn (advice): A mode with the ISO dial on A. You pick the aperture for the look you want, the camera keeps the shutter fast enough.', show: 'control:lens-aperture-ring' }
    ],
    assignment: [
      'Aperture: find something about 2–3 m away with a background far behind it. At 135 mm take f/5.6, f/8 and f/16. Repeat at 18 mm.',
      'Shutter: switch to S mode and photograph moving water or traffic at 1/1000, 1/60 and 1/8 (brace yourself on something for the slow one).',
      'ISO: indoors in the evening, photograph the same scene at ISO 200, 1600, 6400 and 12800.',
      'Mode drill: switch between P, A, S and M without looking at the top plate, checking the letter in the viewfinder.'
    ],
    check: ['Bring the photo sets back (use My photos, or plug the camera in and I will read the settings).', 'Which aperture gave the background you liked?', 'At what shutter speed did your own shake start to show at 135 mm?']
  },
  { n: 3, title: 'Getting exposure right', goal: 'Use exposure compensation, metering, the histogram and auto ISO limits to get the brightness you want first time.' },
  { n: 4, title: 'Focus', goal: 'Choose the right focus mode and AF area for still subjects, moving subjects, people, animals and birds.' },
  { n: 5, title: 'Drive dial and shutter', goal: 'Bursts, bracketing, HDR, panoramas, the self-timer, and when to use the silent electronic shutter.' },
  { n: 6, title: 'Image look I', goal: 'RAW versus JPEG, film simulations and white balance: how the camera turns light into colour.' },
  { n: 7, title: 'Image look II', goal: 'Dynamic range, highlight and shadow tone, colour, sharpness, clarity, grain and colour chrome, and saving your looks in C1–C7.' },
  { n: 8, title: 'Night and low light', goal: 'Hand-held low light with stabilisation and auto ISO, then tripod night shots with long exposures, LONG EXPOSURE NR and the self-timer: how slow you can go, and how to keep street lights from burning out.' },
  { n: 9, title: 'Make it yours', goal: 'Set up the Q menu, the function buttons, MY MENU and the touch screen around how you shoot.' },
  { n: 10, title: 'After the shot', goal: 'Playback, ratings, in-camera RAW conversion, sending to your phone and backing up.' },
  { n: 11, title: 'Optional: flash and movies', goal: 'The flash settings and the movie side of the camera, when you want them.' }
];
