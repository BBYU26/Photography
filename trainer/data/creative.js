window.XT5 = window.XT5 || {};

// The Creative tab: a few shots that don't look like ordinary photos, each with a demo (app/creative.js), the
// settings to copy and the steps to follow with the camera in hand. Format: DATA-FORMAT.md, "creative.js".
// Everything here is advice except the steps marked from: 'fujifilm', which come from the Fujifilm page the
// shot links to. Checked December 2026.
(function () {
  const S = {
    multi: { label: 'X-T5 manual: Multiple Exposures', url: 'https://fujifilm-dsc.com/en/manual/x-t5/taking_photo/multi-exp/' },
    long: { label: 'X-T5 manual: P, S, A and M (long exposures)', url: 'https://fujifilm-dsc.com/en/manual/x-t5/taking_photo/shooting_mode/' },
    multiHow: { label: 'Fujifilm: understanding multiple exposures', url: 'https://www.fujifilm-x.com/en-gb/learning-centre/understanding-multiple-exposure-photography/' },
    multiIdeas: { label: 'Fujifilm: creating with multiple exposures', url: 'https://www.fujifilm-x.com/en-gb/learning-centre/creating-with-multiple-exposures/' },
    multiRaw: { label: 'DPReview forum: multiple exposure on X-T5', url: 'https://www.dpreview.com/forums/threads/multiple-exposure-on-x-t5.4814632/latest' },
    multiGrey: { label: 'Fuji X Forum: multi exposure on X-T5', url: 'https://www.fuji-x-forum.com/topic/41744-problem-with-multi-exposure-on-xt5' },
    panFuji: { label: 'Fujifilm: top tips for panning action', url: 'https://www.fujifilm-x.com/en-us/?p=73528' },
    panIbis: { label: 'Fujifilm: stabilisation in GFX cameras', url: 'https://www.fujifilm-x.com/en-gb/learning-centre/the-benefits-of-gfx-ibis/' },
    panCanon: { label: 'Canon: better camera panning', url: 'https://www.canon.co.uk/get-inspired/tips-and-techniques/action-panning/' },
    portraits: { label: 'SLR Lounge: long exposure portraits', url: 'https://www.slrlounge.com/long-exposure-portraits/' },
    ideas: { label: 'Fstoppers: long exposure portrait ideas', url: 'https://fstoppers.com/portraits/long-exposure-portraits-6-creative-ideas-try-your-next-shoot-618694' },
    paint: { label: 'Canon: light painting for beginners', url: 'https://www.canon.co.uk/get-inspired/tips-and-techniques/light-painting-photography/' },
    zoom: { label: 'Photography Mad: zoom burst photos', url: 'https://www.photographymad.com/pages/view/how-to-take-stunning-zoom-burst-photos' },
    zoomDps: { label: 'Digital Photography School: zoom burst', url: 'https://digital-photography-school.com/create-dynamic-zoom-burst-photograph' },
    pixel: { label: 'Google: Motion mode on Pixel', url: 'https://support.google.com/pixelcamera/answer/14106982?hl=en-GB' }
  };

  XT5.creative = {
    intro: 'Photos that show something your eye never saw: two moments in one picture, or a few seconds of movement drawn as light. Pick one, play with the demo, then copy the settings to your camera. Each starts from a preset you already have, so there are few menus to change.',
    shots: [
      {
        id: 'double', name: 'Double exposure', demo: 'double',
        kicker: 'Two photos in one',
        summary: 'Photograph the tower. It stays on the screen as a ghost while you line up your friend, and the camera blends the two into one picture.',
        need: ['Something lit against a dark sky', 'A friend', 'No tripod needed'],
        pixel: 'The Pixel\'s camera app has nothing like this: you would combine two photos in an editing app afterwards. The X-T5 does it as you shoot, so you can place the second photo by eye.',
        base: 'night',
        dials: [
          { control: 'shutter-dial', v: 'A', why: 'You set the aperture, the camera finds the shutter speed for each shot.' },
          { control: 'lens-aperture-switch', v: 'Ring', why: 'So the aperture ring sets the f-number.' },
          { control: 'lens-aperture-ring', v: 'f/3.5 (widest)', why: 'Lets in the most light, so you can hold the camera by hand.' },
          { control: 'lens-zoom-ring', v: '18 mm', note: 'or zoom in to fit the tower', why: 'The lens opens widest at 18 mm. Zoomed in, it lets in less light.' },
          { control: 'iso-dial', v: 'A', why: 'Auto ISO, with the limits saved in the bank.' },
          { control: 'exp-comp-dial', v: '-⅔', why: 'Keeps the sky dark. The darker it is, the better the second photo shows there.' },
          { control: 'drive-dial', v: 'S', why: 'One photo per press. X-T5 owners report that MULTI EXPOSURE is greyed out on the other positions.' },
          { control: 'focus-mode', v: 'S', why: 'Focuses afresh for each of the two shots.' },
          { control: 'lens-ois-switch', v: 'ON', why: 'You are holding the camera by hand.' }
        ],
        menu: [
          { id: 'self-timer', v: 'OFF', why: 'C4 has a 2-second delay for tripod shots. You don\'t need it here.' },
          { id: 'multi-exposure', v: 'ON › BRIGHT', why: 'BRIGHT keeps the brighter of the two shots at every point, so lit things show and dark sky disappears.' }
        ],
        steps: [
          { text: 'Frame the tower on one side, with plain dark sky on the other side for your friend. Move the focus point onto a lit edge of the tower, then press the shutter.' },
          { text: 'Press MENU/OK. The tower stays on the screen, faintly, on top of what the camera sees now. (◀ takes the tower again. DISP/BACK would stop here with one photo.)', from: 'fujifilm' },
          { text: 'Stand your friend under a street lamp with something dark behind them. Move until their face sits in the dark sky beside the tower, put the focus point on their face, and press the shutter.' },
          { text: 'Look at the two together. ◀ takes the second photo again. DISP/BACK finishes and makes the picture. (MENU/OK would add another photo, up to nine.)', from: 'fujifilm' }
        ],
        tips: [
          'The person-shaped version: choose ON › ADDITIVE. First photograph someone side-on against a bright sky, so they come out black. Then photograph the tower, flowers or a street, which fills the black shape.',
          'ADDITIVE adds the light of both shots, so two normal exposures come out too bright. For two shots, try the exposure compensation dial at -1.',
          'Bright things win in BRIGHT. Lit windows show through a dark coat, so keep your friend over plain sky.',
          'You can zoom or turn the camera upside down between the two shots.'
        ],
        saved: 'The finished picture is a JPEG. The manual doesn\'t say what happens to the RAW files. X-T5 owners report that with FINE+RAW, which all your presets use, the camera also keeps the RAW of each separate shot.',
        after: 'Set MULTI EXPOSURE to OFF and turn the exposure compensation dial back to 0. For your next tripod shot with C4, set SELF-TIMER back to 2 SEC.',
        sources: [S.multi, S.multiHow, S.multiIdeas, S.multiRaw, S.multiGrey]
      },
      {
        id: 'streaks', name: 'Light streaks behind someone', demo: 'streaks', lab: 'streaks',
        kicker: 'Slow shutter, still person',
        summary: 'Your friend stands still while cars and buses pass behind them. The shutter stays open for a second, so the lights turn into lines and your friend stays sharp.',
        need: ['A busy road after dark', 'A friend who can stand still', 'A tripod, or a wall to rest the camera on'],
        pixel: 'This is Long Exposure in the Pixel\'s Motion mode. The Pixel chose the time for you; here you choose how long the lines get.',
        base: 'night',
        dials: [
          { control: 'shutter-dial', v: '1', note: 'one second, at the slow end of the dial', why: 'Long enough for a car to cross the picture, short enough for most people to stand still.' },
          { control: 'lens-aperture-switch', v: 'Ring', why: 'So the aperture ring sets the f-number.' },
          { control: 'lens-aperture-ring', v: 'f/5.6', why: 'The right brightness for a lit street at one second. Turn to f/8 if the picture is too bright.' },
          { control: 'lens-zoom-ring', v: '35 mm', why: 'Shows your friend from the waist up, with the road behind.' },
          { control: 'iso-dial', v: '200', why: 'Low, for a clean picture. Turn it up to 400 if the picture is too dark.' },
          { control: 'exp-comp-dial', v: '0', why: 'It does nothing while you set shutter, aperture and ISO yourself.' },
          { control: 'drive-dial', v: 'S', why: 'One photo at a time.' },
          { control: 'focus-mode', v: 'S', why: 'Focuses once on their face, then holds.' },
          { control: 'lens-ois-switch', v: 'OFF', why: 'On a tripod there is no shake to correct.' }
        ],
        menu: [
          { id: 'self-timer', v: '2 SEC', why: 'So your finger isn\'t shaking the camera when the shutter opens. C4 sets it, but the timer goes back to OFF when you switch the camera off, so check it.' }
        ],
        steps: [
          { text: 'Find a road with steady traffic. Buses are best, because their lights are high up. Both of you stay on the pavement, well back from the kerb.' },
          { text: 'Put the camera on the tripod. Stand your friend two or three metres in front of it with the road behind them, and a street lamp or a shop window lighting their face.' },
          { text: 'Put the focus point on their face and half-press the shutter button to focus.' },
          { text: 'Ask them to breathe out and stand like a statue. Press the shutter about two seconds before the traffic reaches them, because of the timer.' },
          { text: 'Check the picture. For longer lines, turn the shutter dial to T, choose 2 seconds with the rear command dial and close the aperture to f/8. If their face is soft, turn the shutter dial to 2, which means 1/2 second, keep the aperture at f/5.6 and turn the ISO dial to 400.' }
        ],
        tips: [
          'No tripod? Rest the camera on a wall. Or hold it: shutter dial on 8 (1/8 second), the aperture ring fully open, ISO on A, the O.I.S. switch ON and SELF-TIMER on OFF. The streaks are shorter.',
          'White lines come from cars driving towards you, red lines from cars driving away. A road with both gives you two colours.',
          'Take ten. Traffic and people are never the same twice.'
        ],
        saved: 'A normal photo: a JPEG and a RAW. LONG EXPOSURE NR is ON in C4, so the camera may be busy for a moment after each shot.',
        after: 'Before you shoot by hand again: SELF-TIMER to OFF, shutter dial and ISO dial back to A, aperture ring back to its widest, O.I.S. switch ON.',
        sources: [S.long, S.portraits, S.ideas, S.pixel]
      },
      {
        id: 'paint', name: 'Light painting', demo: 'paint',
        kicker: 'Draw with a torch',
        summary: 'In a dark place, someone draws in the air with a torch while the shutter stays open. The camera records the line but not the person drawing it.',
        need: ['A dark place', 'A torch, or a phone\'s light', 'A tripod, or a wall to rest the camera on', 'A friend to stand still, if you like'],
        pixel: 'The Pixel decides how long to collect light. Here you hold the shutter open for as long as the drawing takes.',
        base: 'night',
        dials: [
          { control: 'shutter-dial', v: 'T', note: 'then turn the rear command dial to 15 seconds', why: 'Time to finish a drawing without rushing.' },
          { control: 'lens-aperture-switch', v: 'Ring', why: 'So the aperture ring sets the f-number.' },
          { control: 'lens-aperture-ring', v: 'f/8', why: 'Keeps the background dark and the line from glowing too much. If the line looks fat and white, try f/11.' },
          { control: 'lens-zoom-ring', v: '18 mm', why: 'Room for a big drawing.' },
          { control: 'iso-dial', v: '125', why: 'The torch is bright, so it needs very little.' },
          { control: 'exp-comp-dial', v: '0', why: 'It does nothing while you set shutter, aperture and ISO yourself.' },
          { control: 'drive-dial', v: 'S', why: 'One photo at a time.' },
          { control: 'focus-mode', v: 'S', note: 'then M once it is focused', why: 'Autofocus can\'t see in the dark, so focus once with the torch on and then lock it.' },
          { control: 'lens-ois-switch', v: 'OFF', why: 'On a tripod there is no shake to correct.' }
        ],
        menu: [
          { id: 'self-timer', v: '2 SEC', why: 'So your finger isn\'t shaking the camera. On your own, choose 10 SEC to get into place. The timer goes back to OFF when you switch the camera off, so check it.' }
        ],
        steps: [
          { text: 'Put the camera on the tripod and frame the empty scene, with space round it for the drawing.' },
          { text: 'Shine the torch on your friend, half-press the shutter button to focus on them, then move the focus lever to M so the focus stays there. On your own, focus on a bag where the drawing will be, then take it away.' },
          { text: 'Whoever draws wears dark clothes and stands just behind your friend. Turn the torch off.' },
          { text: 'Press the shutter. When it opens, turn the torch on, point it at the camera and draw. Keep it moving. Turn it off before you walk away.' },
          { text: 'Your friend keeps still until the shutter closes. The camera counts the seconds down on its screen, which you can\'t see from the front, so count aloud or listen for the click at the end.' }
        ],
        tips: [
          'Practise the shape once with the lights on, and count how long it takes.',
          'Is the background too bright? Close the aperture to f/11, or choose a shorter time.',
          'A coloured sweet wrapper over the torch colours the line.',
          'Sparklers work too. Hold them well away from faces and clothes.'
        ],
        saved: 'A normal photo: a JPEG and a RAW. LONG EXPOSURE NR is ON in C4, so the camera stays busy for a while after a shot this long. Wait for it before you switch off.',
        after: 'Before you shoot by hand again: SELF-TIMER to OFF, shutter dial and ISO dial back to A, aperture ring back to its widest, focus lever back to S, O.I.S. switch ON.',
        sources: [S.long, S.paint]
      },
      {
        id: 'pan', name: 'Follow the action', demo: 'pan',
        kicker: 'Sharp subject, streaked street',
        summary: 'Swing the camera along with a cyclist or a car as you shoot. They stay sharp and everything behind them turns into streaks. It is called panning.',
        need: ['Someone moving past you', 'No tripod needed', 'Plenty of tries'],
        pixel: 'This is Action pan in the Pixel\'s Motion mode, which adds the background blur for you. Here the blur is real, and it comes from your swing.',
        base: 'street',
        dials: [
          { control: 'shutter-dial', v: '60', note: '1/60 second', why: 'Fujifilm suggests 1/125 to start with, and 1/60 for something slower such as a cyclist.' },
          { control: 'lens-aperture-switch', v: 'A', why: 'You choose the shutter speed, the camera finds the aperture.' },
          { control: 'lens-zoom-ring', v: '35 mm', note: 'or whatever fits', why: 'Leave room round them: it is hard to keep someone in a tight frame while you turn.' },
          { control: 'iso-dial', v: 'A', why: 'Auto ISO, with the limits saved in the bank.' },
          { control: 'exp-comp-dial', v: '0', why: 'Nothing to correct.' },
          { control: 'drive-dial', v: 'CL', why: 'Holding the button takes five photos a second, so one of them catches the best moment.' },
          { control: 'focus-mode', v: 'C', why: 'Keeps focusing while they move.' },
          { control: 'lens-ois-switch', v: 'ON', why: 'Fujifilm keeps stabilisation on for panning with its GFX cameras, because it still steadies the up-and-down shake. Canon says to switch it off, unless the lens has a special mode for panning. Neither is about this lens, so try a few with it OFF too.' }
        ],
        menu: [],
        menuNote: 'Nothing to change. C1 already follows subjects across the frame (AF MODE on WIDE/TRACKING).',
        steps: [
          { text: 'Stand side-on to a path or a road, well back from the edge, with something busy behind it: trees, shops, lights.' },
          { text: 'Pick someone while they are still far away. Put the focus frame on them, half-press the shutter button and keep holding it. Keep them in the same place in the picture and turn from your hips to follow them.' },
          { text: 'Just before they pass in front of you, press the shutter button all the way and hold it to take a burst. Keep turning.', from: 'fujifilm' },
          { text: 'Keep following them after you let go of the button.', from: 'fujifilm' },
          { text: 'Getting sharp ones? Turn the shutter dial to 30 for longer streaks.' }
        ],
        tips: [
          'Bright sun is hard: at 1/60 second even the smallest aperture lets in a little too much light, and at 1/30 far too much. Use 125 in the sun, or try shade, a grey day or the evening.',
          'Expect one good one in ten or twenty. The rest cost nothing.'
        ],
        saved: 'Normal photos: a JPEG and a RAW of each.',
        after: 'Shutter dial back to A, aperture mode switch back to the ring, drive dial back to S, and the O.I.S. switch back to ON if you tried it OFF.',
        sources: [S.panFuji, S.panIbis, S.panCanon, S.pixel]
      },
      {
        id: 'zoom', name: 'Zoom burst', demo: 'zoom',
        kicker: 'Turn the zoom while it shoots',
        summary: 'Turn the zoom ring while the shutter is open. Every light stretches outwards, as if you were flying towards the picture.',
        need: ['Lights at night', 'A tripod, or a wall to rest the camera on'],
        pixel: 'The Pixel zooms by switching between lenses and cropping, so it can\'t do this. Your XF18-135 has a real zoom ring that you can turn during the photo.',
        base: 'night',
        dials: [
          { control: 'shutter-dial', v: 'T', note: 'then turn the rear command dial to 2 seconds', why: 'One second to hold still and one to turn.' },
          { control: 'lens-aperture-switch', v: 'Ring', why: 'So the aperture ring sets the f-number.' },
          { control: 'lens-aperture-ring', v: 'f/8', why: 'The right brightness for a lit building at two seconds.' },
          { control: 'lens-zoom-ring', v: '18 mm', note: 'where you start', why: 'Start wide and turn towards 50 mm.' },
          { control: 'iso-dial', v: '200', why: 'Low, for a clean picture. Turn it up to 400 if the picture is too dark.' },
          { control: 'exp-comp-dial', v: '0', why: 'It does nothing while you set shutter, aperture and ISO yourself.' },
          { control: 'drive-dial', v: 'S', why: 'One photo at a time.' },
          { control: 'focus-mode', v: 'S', note: 'then M once it is focused', why: 'So the focus stays put while you zoom.' },
          { control: 'lens-ois-switch', v: 'OFF', why: 'On a tripod there is no shake to correct.' }
        ],
        menu: [
          { id: 'self-timer', v: '2 SEC', why: 'Gives you time to move your hand to the zoom ring. The timer goes back to OFF when you switch the camera off, so check it.' }
        ],
        steps: [
          { text: 'Put the camera on the tripod or a wall, with a lit building, a sign or a big wheel right in the middle of the picture. All the lines run outwards from there.' },
          { text: 'Half-press the shutter button to focus, then move the focus lever to M.' },
          { text: 'Press the shutter and take hold of the zoom ring.' },
          { text: 'When the shutter opens, hold still for a second, then turn the ring smoothly until it closes.' }
        ],
        tips: [
          'Turn the other way, from 50 mm out to 18 mm, and compare.',
          'Turn faster for longer, fainter lines and slower for shorter, brighter ones.',
          'Hand-held works too: shutter dial on 2 (1/2 second), ISO dial on A, SELF-TIMER on OFF and the O.I.S. switch ON. The lines come out wobbly.'
        ],
        saved: 'A normal photo: a JPEG and a RAW.',
        after: 'Before you shoot by hand again: SELF-TIMER to OFF, shutter dial and ISO dial back to A, aperture ring back to its widest, focus lever back to S, O.I.S. switch ON.',
        sources: [S.long, S.zoom, S.zoomDps]
      }
    ]
  };
})();
