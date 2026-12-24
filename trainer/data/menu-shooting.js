window.XT5 = window.XT5 || {};
XT5.menus = XT5.menus || {};
XT5.menus.shooting = {
  name: 'Shooting menu',
  tabs: [
    /* ------------------------------------------------------------------ */
    {
      id: 'image-quality-tab',
      name: 'IMAGE QUALITY SETTING',
      short: 'Image quality',
      what: 'How each photo is recorded and how it looks: file size and type (JPEG, HEIF, RAW), film simulation and colour, white balance, dynamic range and tone, noise reduction, and the seven custom setting banks (C1 to C7).',
      manual: 'menu_shooting/image_quality_setting/',
      items: [
        {
          id: 'image-size',
          name: 'IMAGE SIZE',
          anchor: 'image_size',
          lesson: 0,
          what: 'Sets how many pixels each photo has and its shape (aspect ratio, the width-to-height proportion). Three sizes (L, M, S) come in five shapes each.',
          options: [
            { name: 'L 3:2', note: '7728 × 5152, the whole sensor' },
            { name: 'L 4:3', note: '6864 × 5152' },
            { name: 'L 16:9', note: '7728 × 4344' },
            { name: 'L 5:4', note: '6432 × 5152' },
            { name: 'L 1:1', note: '5152 × 5152' },
            { name: 'M 3:2', note: '5472 × 3648' },
            { name: 'M 4:3', note: '4864 × 3648' },
            { name: 'M 16:9', note: '5472 × 3080' },
            { name: 'M 5:4', note: '4560 × 3648' },
            { name: 'M 1:1', note: '3648 × 3648' },
            { name: 'S 3:2', note: '3888 × 2592' },
            { name: 'S 4:3', note: '3456 × 2592' },
            { name: 'S 16:9', note: '3888 × 2184' },
            { name: 'S 5:4', note: '3264 × 2592' },
            { name: 'S 1:1', note: '2592 × 2592' }
          ],
          effect: 'A bigger size keeps more detail, so you can crop in later or print large, but the files are larger. A shape other than 3:2 simply trims the edges of the frame; the pixels you lose are gone for good. The setting is kept when you switch the camera off or change shooting mode. With SPORTS FINDER MODE (or a 1.29X CROP burst) the camera offers its own set of five shapes at 6000 × 4000 and below.',
          start: 'L 3:2. It uses the whole sensor and you can always crop later.',
          pixel: 'The Pixel gave you one fixed, fairly small picture size (4:3 by default). Here the choice is yours, and the largest size is much bigger.'
        },
        {
          id: 'image-quality',
          name: 'IMAGE QUALITY',
          anchor: 'image_quality',
          lesson: 0,
          what: 'Chooses the file type saved to the card (JPEG or HEIF, a ready-to-share picture, and/or RAW, the untouched sensor data) and how hard the ready-to-share picture is compressed.',
          options: [
            { name: 'FINE', note: 'JPEG/HEIF only, light compression, best quality' },
            { name: 'NORMAL', note: 'JPEG/HEIF only, heavier compression, smaller files, more shots fit on the card' },
            { name: 'FINE+RAW', note: 'saves a RAW file and a FINE picture for every shot' },
            { name: 'NORMAL+RAW', note: 'saves a RAW file and a NORMAL picture for every shot' },
            { name: 'RAW', note: 'RAW file only' }
          ],
          effect: 'A RAW file lets you change brightness, white balance and colour after the fact without losing quality, but you must open it in editing software. JPEG/HEIF is already processed using the camera\'s settings and opens anywhere. A function button set to RAW can switch RAW on or off for a single shot.',
          start: 'FINE+RAW while you learn: you get an easy picture to share and a RAW to edit later. Drop to FINE if the card fills too fast.',
          pixel: 'The Pixel did all the processing for you and saved a finished picture. With RAW you keep the unprocessed data and do that processing yourself.'
        },
        {
          id: 'raw-recording',
          name: 'RAW RECORDING',
          anchor: 'raw_recording',
          lesson: 0,
          what: 'Chooses whether RAW files are squeezed to save space. Only matters when IMAGE QUALITY saves a RAW file.',
          options: [
            { name: 'UNCOMPRESSED', note: 'biggest files, nothing squeezed' },
            { name: 'LOSSLESS COMPRESSED', note: 'same quality as UNCOMPRESSED, files about 30 to 90 percent of the size; needs software that supports it' },
            { name: 'COMPRESSED', note: 'smaller again (about 25 to 35 percent), a tiny and normally invisible loss of data' }
          ],
          effect: 'Changes file size on the card, not what the picture looks like. Lossless means nothing is thrown away when the file is squeezed.',
          start: 'LOSSLESS COMPRESSED. Same quality as UNCOMPRESSED in smaller files.'
        },
        {
          id: 'select-jpeg-heif',
          name: 'SELECT JPEG/HEIF',
          anchor: 'jpeg_heif',
          lesson: 0,
          what: 'Chooses whether the ready-to-share picture is saved as JPEG (opens everywhere) or HEIF (smaller, but fewer programs can open it).',
          options: [
            { name: 'JPEG', note: 'works almost everywhere' },
            { name: 'HEIF', note: 'excellent compression, limited viewing and sharing; saved as .HIF files; disables CLARITY and sets COLOR SPACE to sRGB' }
          ],
          effect: 'Changes the file type and size, not the look. The camera uses JPEG anyway for filter effects, panorama, multiple exposure and HDR shots. HEIF files end in .HIF on the card and must be renamed .HEIC before a computer will open them (automatic over USB).',
          start: 'JPEG. It opens on everything you own.'
        },
        {
          id: 'film-simulation',
          name: 'FILM SIMULATION',
          anchor: 'film_simulation',
          lesson: 6,
          what: 'Picks the colour and contrast "look" of the picture, modelled on Fujifilm film stocks, including black-and-white. It is the heart of the Fujifilm look.',
          options: [
            { name: 'PROVIA/STANDARD', note: 'all-round, natural' },
            { name: 'Velvia/VIVID', note: 'punchy, saturated colour for landscapes and nature' },
            { name: 'ASTIA/SOFT', note: 'softer colour and contrast' },
            { name: 'CLASSIC CHROME', note: 'muted colour, calm look, strong shadows' },
            { name: 'REALA ACE', note: 'faithful colour with firm contrast' },
            { name: 'PRO Neg. Hi', note: 'portrait look, slightly more contrast' },
            { name: 'PRO Neg. Std', note: 'neutral, soft skin tones, good if you will edit later' },
            { name: 'CLASSIC Neg.', note: 'strong colour and hard contrast for depth' },
            { name: 'NOSTALGIC Neg.', note: 'amber highlights and rich shadows, like an old print' },
            { name: 'ETERNA/CINEMA', note: 'soft colour, rich shadows, a movie look' },
            { name: 'ETERNA BLEACH BYPASS', note: 'low colour, high contrast' },
            { name: 'ACROS', note: 'black-and-white with rich detail; also available with Ye, R or G colour filters (yellow, red, green)' },
            { name: 'MONOCHROME', note: 'black-and-white; also available with Ye, R or G colour filters' },
            { name: 'SEPIA', note: 'brown-toned old-photo look' }
          ],
          effect: 'Changes colour and contrast in JPEG/HEIF pictures. In black-and-white, a colour filter darkens the colours opposite it (a red filter darkens skies the most). It can be combined with the tone and sharpness settings.'
        },
        {
          id: 'monochromatic-color',
          name: 'MONOCHROMATIC COLOR',
          anchor: 'monochromatic',
          lesson: 6,
          what: 'Adds a warm (reddish) or cool (bluish) tint to the ACROS and MONOCHROME black-and-white looks. You adjust it on a WARM-COOL axis and a G (green)-M (magenta) axis.',
          effect: 'Turns plain grey tones into a gently tinted black-and-white. Only applies to ACROS and MONOCHROME.'
        },
        {
          id: 'grain-effect',
          name: 'GRAIN EFFECT',
          anchor: 'grain_effect',
          lesson: 7,
          what: 'Adds a film-grain texture (fine speckle) to the picture. You pick how strong the grain is (ROUGHNESS) and how big (SIZE).',
          options: [
            { name: 'STRONG', note: 'ROUGHNESS: rougher grain' },
            { name: 'WEAK', note: 'ROUGHNESS: smoother grain' },
            { name: 'OFF', note: 'ROUGHNESS: no grain' },
            { name: 'LARGE', note: 'SIZE: coarser grains' },
            { name: 'SMALL', note: 'SIZE: finer grains' }
          ],
          effect: 'Purely a look: it makes the picture feel more like film, and is added on top of any natural noise.'
        },
        {
          id: 'color-chrome-effect',
          name: 'COLOR CHROME EFFECT',
          anchor: 'color_chrome_effect',
          lesson: 7,
          what: 'Gives strongly saturated colours (reds, yellows, greens) more range of tone, so they keep depth and detail instead of turning into flat blobs.',
          options: [
            { name: 'STRONG' },
            { name: 'WEAK' },
            { name: 'OFF' }
          ],
          effect: 'Richer, more detailed saturated colours. Works on JPEG/HEIF pictures.'
        },
        {
          id: 'color-chrome-fx-blue',
          name: 'COLOR CHROME FX BLUE',
          anchor: 'color_chrome_blue',
          lesson: 7,
          what: 'The same idea as COLOR CHROME EFFECT but for blues: it widens the range of tones used to draw blues such as sky and water.',
          options: [
            { name: 'STRONG' },
            { name: 'WEAK' },
            { name: 'OFF' }
          ],
          effect: 'Deeper, more detailed blues.'
        },
        {
          id: 'smooth-skin-effect',
          name: 'SMOOTH SKIN EFFECT',
          anchor: 'smooth_skin_effect',
          lesson: 7,
          what: 'Softens skin texture to smooth complexions.',
          options: [
            { name: 'STRONG' },
            { name: 'WEAK' },
            { name: 'OFF' }
          ],
          effect: 'Skin looks smoother in portraits.'
        },
        {
          id: 'white-balance',
          name: 'WHITE BALANCE',
          anchor: 'white_balance',
          lesson: 6,
          what: 'Tells the camera what colour the light is, so white things look white instead of orange (indoor bulbs) or blue (shade). Pick AUTO or match the light, then fine-tune if you like.',
          options: [
            { name: 'WHITE PRIORITY', note: 'automatic; keeps whites whiter under incandescent (old-style) bulbs' },
            { name: 'AUTO', note: 'automatic' },
            { name: 'AMBIENCE PRIORITY', note: 'automatic; keeps the warm mood under incandescent bulbs' },
            { name: 'CUSTOM 1', note: 'measure white balance from a white object' },
            { name: 'CUSTOM 2', note: 'a second stored measurement' },
            { name: 'CUSTOM 3', note: 'a third stored measurement' },
            { name: 'COLOR TEMPERATURE', note: 'choose a number in kelvin (K), from 2500 to 10000; low is warm light, high is blue light' },
            { name: 'DAYLIGHT', note: 'direct sunlight' },
            { name: 'SHADE', note: 'subject in shade' },
            { name: 'FLUORESCENT LIGHT-1', note: '"daylight" fluorescent tubes' },
            { name: 'FLUORESCENT LIGHT-2', note: '"warm white" fluorescent tubes' },
            { name: 'FLUORESCENT LIGHT-3', note: '"cool white" fluorescent tubes' },
            { name: 'INCANDESCENT', note: 'old-style warm bulbs' },
            { name: 'UNDERWATER', note: 'reduces the blue cast under water' }
          ],
          effect: 'Shifts the whole picture warmer (yellow/orange) or cooler (blue). In RAW you can still change it afterwards; in JPEG it is baked in. After picking an option, press MENU/OK to fine-tune it. Flash colour is only corrected with AUTO, WHITE PRIORITY and AMBIENCE PRIORITY.',
          pixel: 'The Pixel judged the light and corrected colour for you every time.'
        },
        {
          id: 'dynamic-range',
          name: 'DYNAMIC RANGE',
          anchor: 'dynamic_range',
          lesson: 7,
          what: 'Dynamic range is how much bright-to-dark detail a picture can hold. Higher values protect bright areas from turning pure white (blown highlights), useful in backlit or contrasty scenes.',
          options: [
            { name: 'AUTO', note: 'the camera picks 100% or 200% for the scene' },
            { name: '100%', note: 'normal' },
            { name: '200%', note: 'more highlight detail; needs ISO 250 to 12800' },
            { name: '400%', note: 'most highlight detail; needs ISO 500 to 12800' }
          ],
          effect: 'Higher values keep detail in bright skies and windows, but can add mottling (blotchy noise).',
          pixel: 'The Pixel merged several frames (HDR+) automatically to keep both bright and dark detail. Here one frame is recorded, so this setting does part of that job.'
        },
        {
          id: 'd-range-priority',
          name: 'D RANGE PRIORITY',
          anchor: 'd_range_priority',
          lesson: 7,
          what: 'A stronger fix for high-contrast scenes: it protects both highlights and shadows at once. When it is on, the camera sets TONE CURVE and DYNAMIC RANGE itself.',
          options: [
            { name: 'AUTO', note: 'adjusts to the light' },
            { name: 'STRONG', note: 'for very high-contrast scenes; needs ISO 500 to 12800' },
            { name: 'WEAK', note: 'for moderately contrasty scenes; needs ISO 250 to 12800' },
            { name: 'OFF', note: 'no contrast reduction; choose this to set TONE CURVE and DYNAMIC RANGE yourself' }
          ],
          effect: 'Pictures look flatter but hold more detail in the brightest and darkest areas.'
        },
        {
          id: 'tone-curve',
          name: 'TONE CURVE',
          anchor: 'tone_curve',
          lesson: 7,
          what: 'Adjusts how hard or soft the highlights (bright areas) and shadows (dark areas) look. Higher numbers make them harsher and more contrasty, lower numbers softer.',
          options: [
            { name: 'HIGHLIGHTS', note: '-2 to +4' },
            { name: 'SHADOWS', note: '-2 to +4' }
          ],
          effect: 'Changes contrast in the bright and dark areas separately.'
        },
        {
          id: 'color',
          name: 'COLOR',
          anchor: 'color',
          lesson: 7,
          what: 'Adjusts how rich (dense) the colours are overall. Positive values deepen colour, negative values wash it out.',
          options: [
            { name: '-4' }, { name: '-3' }, { name: '-2' }, { name: '-1' }, { name: '0' },
            { name: '+1' }, { name: '+2' }, { name: '+3' }, { name: '+4' }
          ],
          effect: 'Overall colour strength; 0 leaves the film simulation as designed.'
        },
        {
          id: 'sharpness',
          name: 'SHARPNESS',
          anchor: 'sharpness',
          lesson: 7,
          what: 'Sharpens or softens the outlines of things in the picture (the crispness of edges).',
          options: [
            { name: '-4' }, { name: '-3' }, { name: '-2' }, { name: '-1' }, { name: '0' },
            { name: '+1' }, { name: '+2' }, { name: '+3' }, { name: '+4' }
          ],
          effect: 'Higher values give crisper edges; lower values a softer, smoother look.'
        },
        {
          id: 'high-iso-nr',
          name: 'HIGH ISO NR',
          anchor: 'high_iso_nr',
          lesson: 7,
          what: 'Noise reduction for high ISO (very light-sensitive) shots. Noise is the grainy speckle that shows up when light is low. Higher values remove more noise but also smooth away fine outlines.',
          options: [
            { name: '-4' }, { name: '-3' }, { name: '-2' }, { name: '-1' }, { name: '0' },
            { name: '+1' }, { name: '+2' }, { name: '+3' }, { name: '+4' }
          ],
          effect: 'Higher values give cleaner but softer images at high ISO; lower values keep more detail and more noise.',
          pixel: 'The Pixel\'s Night Sight merged many frames to cancel noise. A single frame has no such help, so this setting does the cleaning.'
        },
        {
          id: 'clarity',
          name: 'CLARITY',
          anchor: 'clarity',
          lesson: 7,
          what: 'Adds crispness and "punch" to mid-sized details while changing highlight and shadow tones as little as possible. Higher values add definition, lower values give a soft, dreamy effect.',
          options: [
            { name: '-5' }, { name: '-4' }, { name: '-3' }, { name: '-2' }, { name: '-1' }, { name: '0' },
            { name: '+1' }, { name: '+2' }, { name: '+3' }, { name: '+4' }, { name: '+5' }
          ],
          effect: 'Any value other than 0 makes saving each photo take a little longer. Turned off when HEIF is selected.'
        },
        {
          id: 'long-exposure-nr',
          name: 'LONG EXPOSURE NR',
          anchor: 'long_exposure_nr',
          lesson: 7,
          what: 'Reduces mottling (blotchy noise) in very long exposures, such as night skies.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ],
          effect: 'Cleaner long exposures, but saving the photo takes longer. It has no effect with the electronic shutter.'
        },
        {
          id: 'lens-modulation-optimizer',
          name: 'LENS MODULATION OPTIMIZER',
          anchor: 'lens_modulation_optimizer',
          lesson: 7,
          what: 'Corrects two small lens flaws in the picture: diffraction (softening that appears at small apertures) and slight softness at the edges of the frame.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ],
          effect: 'Slightly crisper results, especially at small apertures.'
        },
        {
          id: 'color-space',
          name: 'COLOR SPACE',
          anchor: 'color_space',
          lesson: 6,
          what: 'Chooses the range of colours (the gamut) the picture can store.',
          options: [
            { name: 'sRGB', note: 'recommended in most situations (screens and sharing)' },
            { name: 'Adobe RGB', note: 'wider range, meant for commercial printing' }
          ],
          effect: 'sRGB is the safe choice for screens and sharing. HEIF forces sRGB.'
        },
        {
          id: 'pixel-mapping',
          name: 'PIXEL MAPPING',
          anchor: 'pixel_mapping',
          lesson: null,
          what: 'A maintenance tool: run it if you see bright spots in your pictures. The camera checks the sensor and ignores faulty pixels; results are not guaranteed.'
        },
        {
          id: 'select-custom-setting',
          name: 'SELECT CUSTOM SETTING',
          anchor: 'select_custom_setting',
          lesson: 7,
          what: 'Loads a saved bundle of picture settings (a custom setting) from one of seven banks.',
          options: [
            { name: 'NOTHING SELECTED', note: 'use no saved bundle' },
            { name: 'CUSTOM 1' }, { name: 'CUSTOM 2' }, { name: 'CUSTOM 3' }, { name: 'CUSTOM 4' },
            { name: 'CUSTOM 5' }, { name: 'CUSTOM 6' }, { name: 'CUSTOM 7' }
          ]
        },
        {
          id: 'edit-save-custom-setting',
          name: 'EDIT/SAVE CUSTOM SETTING',
          anchor: 'edit-save_custom_setting',
          lesson: 7,
          what: 'Saves your current picture settings (film simulation, white balance, grain and so on) into one of seven banks, and lets you edit, copy, delete or rename the banks.'
        },
        {
          id: 'auto-update-custom-setting',
          name: 'AUTO UPDATE CUSTOM SETTING',
          anchor: 'auto_update_custom_setting',
          lesson: 7,
          what: 'Chooses whether changes you make while a bank is loaded are saved into that bank automatically.',
          options: [
            { name: 'ENABLE', note: 'changes to CUSTOM 1 to 7 are applied automatically' },
            { name: 'DISABLE', note: 'you must save changes yourself' }
          ]
        },
        {
          id: 'mount-adaptor-setting',
          name: 'MOUNT ADAPTOR SETTING',
          anchor: 'mount_adaptor_setting',
          lesson: null,
          what: 'Settings for old or third-party lenses fitted with a mount adapter: the lens\'s real focal length, distortion, colour shading and edge-brightness corrections, for up to six lenses. Not needed for your XF lens.'
        }
      ]
    },
    /* ------------------------------------------------------------------ */
    {
      id: 'af-mf-tab',
      name: 'AF/MF SETTING',
      short: 'Focus',
      what: 'How the camera focuses: the focus area and AF mode, face, eye and subject detection, the aids for focusing by hand (MF), and what a tap on the touch screen does.',
      manual: 'menu_shooting/af_mf_setting/',
      items: [
        {
          id: 'focus-area',
          name: 'FOCUS AREA',
          anchor: 'focus_area',
          lesson: 4,
          what: 'Shows the focus-point display, where you move the focus frame around the picture and (with the rear command dial) change its size. This is where you tell the camera what to focus on.'
        },
        {
          id: 'af-mode',
          name: 'AF MODE',
          anchor: 'af_mode',
          lesson: 4,
          what: 'Chooses how the camera picks what to focus on, in focus modes S (focus once) and C (keep following the subject). The choices differ a little between S and C.',
          options: [
            { name: 'SINGLE POINT', note: 'focuses on one small point you choose; precise' },
            { name: 'ZONE', note: 'focuses on a group of points; easier for moving subjects' },
            { name: 'WIDE/TRACKING', note: 'WIDE (in S): the camera picks contrasty subjects across the frame. TRACKING (in C): follows a subject moving around the frame' },
            { name: 'ALL', note: 'lets you cycle through the other modes with the rear command dial' }
          ],
          effect: 'The "follow it across the screen" focus is TRACKING. Set the focus mode selector on the front to C and AF MODE to WIDE/TRACKING. Put the focus frame on the subject, then half-press the shutter button or hold AF-ON: the frame moves with the subject around the picture for as long as you hold it. Let go and it stops. With the selector on S the same setting becomes WIDE, where the camera picks the subject once and does not follow it.',
          start: 'With the focus mode selector on C: TRACKING for things that move across the frame (a cyclist, a dog running, a speaker walking the stage). SINGLE POINT for things that stay put.'
        },
        {
          id: 'af-c-custom-settings',
          name: 'AF-C CUSTOM SETTINGS',
          anchor: 'af-c_custom',
          lesson: 4,
          what: 'Presets that tune how focus tracking behaves in focus mode C. Pick the one that matches your subject, or build your own in Set 6.',
          options: [
            { name: 'SET 1 MULTI PURPOSE', note: 'standard, for most moving subjects' },
            { name: 'SET 2 IGNORE OBSTACLES & CONTINUE TO TRACK SUBJECT', note: 'sticks with the subject when other things pass in front' },
            { name: 'SET 3 FOR ACCELERATING/DECELERATING SUBJECT', note: 'copes with speeding up and slowing down' },
            { name: 'SET 4 FOR SUDDENLY APPEARING SUBJECT', note: 'quick to grab a subject entering the frame' },
            { name: 'SET 5 FOR ERRATICALLY MOVING & ACCEL./DECEL. SUBJECT', note: 'for unpredictable, jumpy subjects' },
            { name: 'SET 6 CUSTOM', note: 'adjust TRACKING SENSITIVITY (0 to 4), SPEED TRACKING SENSITIVITY (0 to 2) and ZONE AREA SWITCHING (FRONT, AUTO, CENTER) yourself' }
          ]
        },
        {
          id: 'store-af-mode-by-orientation',
          name: 'STORE AF MODE BY ORIENTATION',
          anchor: 'store_af_mode_by_orientation',
          lesson: 4,
          what: 'Lets the camera remember separate focus settings for landscape (wide) and portrait (tall) holds.',
          options: [
            { name: 'OFF', note: 'same settings in both holds' },
            { name: 'FOCUS AREA ONLY', note: 'the focus area is stored separately for each hold' },
            { name: 'ON', note: 'focus mode and focus area are stored separately for each hold' }
          ]
        },
        {
          id: 'af-point-display',
          name: 'AF POINT DISPLAY',
          anchor: 'af_point_display',
          lesson: 4,
          what: 'Chooses whether the individual focus frames are drawn on the screen when AF MODE is ZONE or WIDE/TRACKING.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'wrap-focus-point',
          name: 'WRAP FOCUS POINT',
          anchor: 'wrap_focus_point',
          lesson: 4,
          what: 'Decides what happens when you push the focus frame past the edge of the screen: stop at the edge, or jump to the opposite side.',
          options: [
            { name: 'ENABLE', note: 'wraps around to the other edge' },
            { name: 'DISABLE', note: 'stops at the edge' }
          ]
        },
        {
          id: 'number-of-focus-points',
          name: 'NUMBER OF FOCUS POINTS',
          anchor: 'number_of_the_focus_points',
          lesson: 4,
          what: 'Chooses how many focus points you can pick between (in manual focus, or in SINGLE POINT AF). More points means finer placement; fewer means faster picking.',
          options: [
            { name: '117 POINTS (9 × 13)', note: '9 rows by 13 columns' },
            { name: '425 POINTS (17 × 25)', note: '17 rows by 25 columns' }
          ]
        },
        {
          id: 'pre-af',
          name: 'PRE-AF',
          anchor: 'pre-af',
          lesson: 4,
          what: 'If ON, the camera keeps adjusting focus even when you are not pressing the shutter button halfway, so it is ready to shoot faster. It uses more battery.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ],
          effect: 'Faster first focus, shorter delay, but battery drains quicker. Focus zoom is not available while it is on.'
        },
        {
          id: 'af-illuminator',
          name: 'AF ILLUMINATOR',
          anchor: 'af_illuminator',
          lesson: 4,
          what: 'A small lamp on the front that lights the subject in the dark to help autofocus. It is shared with the movie menu. Do not shine it into someone\'s eyes up close.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'face-eye-detection-setting',
          name: 'FACE/EYE DETECTION SETTING',
          anchor: 'face_eye_detection_setting',
          lesson: 4,
          what: 'When ON, the camera looks for faces and sets focus and exposure for them, and can pick which eye to focus on. Turning it on switches SUBJECT DETECTION SETTING off.',
          options: [
            { name: 'FACE DETECTION ON', note: 'with eye options: EYE OFF, EYE AUTO, RIGHT EYE PRIORITY, LEFT EYE PRIORITY' },
            { name: 'OFF', note: 'no face or eye detection' }
          ],
          pixel: 'The Pixel found faces and focused on them without being asked. Here you turn it on.'
        },
        {
          id: 'subject-detection-setting',
          name: 'SUBJECT DETECTION SETTING',
          anchor: 'subject_detection_setting',
          lesson: 4,
          what: 'Lets the camera spot and follow a chosen type of subject (animals, birds, vehicles) with autofocus. Turning it on switches FACE/EYE DETECTION SETTING off.',
          options: [
            { name: 'SUBJECT DETECTION ON', note: 'then pick a type: ANIMAL (dogs and cats), BIRD, AUTOMOBILE, MOTORCYCLE&BIKE, AIRPLANE, TRAIN' },
            { name: 'OFF', note: 'no subject detection' }
          ]
        },
        {
          id: 'af-mf',
          name: 'AF+MF',
          anchor: 'af-mf',
          lesson: 4,
          what: 'If ON, after autofocus has locked you can turn the lens focus ring to fine-tune focus by hand without leaving AF.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ],
          effect: 'Handy for correcting a small focus miss. With it on, the digital split image and digital microprism MF aids cannot be used.'
        },
        {
          id: 'mf-assist',
          name: 'MF ASSIST',
          anchor: 'mf_assist',
          lesson: 4,
          what: 'Chooses how the camera helps you see focus when you focus by hand.',
          options: [
            { name: 'DIGITAL SPLIT IMAGE', note: 'a split picture in the centre; turn the ring until the pieces line up' },
            { name: 'DIGITAL MICROPRISM', note: 'a shimmering grid that disappears when sharp' },
            { name: 'FOCUS PEAK HIGHLIGHT', note: 'sharp outlines are highlighted in a colour you choose' },
            { name: 'OFF', note: 'no help' }
          ]
        },
        {
          id: 'focus-check',
          name: 'FOCUS CHECK',
          anchor: 'focus_check',
          lesson: 4,
          what: 'If ON, the screen zooms in on the focus area as soon as you turn the focus ring in manual focus, so you can check sharpness. Press the middle of the rear command dial to cancel the zoom.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'interlock-spot-ae-focus-area',
          name: 'INTERLOCK SPOT AE & FOCUS AREA',
          anchor: 'interlock_spot_ae-focus_area',
          lesson: 3,
          what: 'If ON, with SPOT or MULTI metering the camera measures brightness at the focus frame, so exposure follows the thing you are focusing on.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ],
          effect: 'The subject at the focus frame gets the right brightness even if the rest of the scene is much lighter or darker.'
        },
        {
          id: 'instant-af-setting',
          name: 'INSTANT AF SETTING',
          anchor: 'instant-af_setting',
          lesson: 4,
          what: 'In manual focus, lets a button (AF-ON, or one set to focus lock) trigger autofocus once or continuously. This setting is shared with the movie menu.',
          options: [
            { name: 'AF-S', note: 'focuses once when you press the button' },
            { name: 'AF-C', note: 'keeps focusing while the button is held' }
          ]
        },
        {
          id: 'depth-of-field-scale',
          name: 'DEPTH-OF-FIELD SCALE',
          anchor: 'depth-of-field_scale',
          lesson: 4,
          what: 'Chooses how the depth-of-field scale (the range of distances that look sharp) is worked out. It is shared with the movie menu.',
          options: [
            { name: 'PIXEL BASIS', note: 'strict; for pictures viewed large on screens' },
            { name: 'FILM FORMAT BASIS', note: 'more relaxed; for prints and smaller viewing' }
          ]
        },
        {
          id: 'release-focus-priority',
          name: 'RELEASE/FOCUS PRIORITY',
          anchor: 'release-focus_priority',
          lesson: 4,
          what: 'Decides what wins when you press the shutter button fully in AF-S or AF-C: taking the picture, or waiting until the subject is in focus.',
          options: [
            { name: 'RELEASE', note: 'the shutter fires at once, even if focus is not locked' },
            { name: 'FOCUS', note: 'the shutter only fires when the subject is in focus' }
          ]
        },
        {
          id: 'af-range-limiter',
          name: 'AF RANGE LIMITER',
          anchor: 'af_range_limitter',
          lesson: 4,
          what: 'Limits the distance range the lens searches during autofocus, which can make focusing faster. It is shared with the movie menu.',
          options: [
            { name: 'OFF', note: 'no limit' },
            { name: 'CUSTOM', note: 'you pick the near and far limits using two objects (tap them, or turn the focus ring)' },
            { name: 'PRESET1', note: 'a preset range' },
            { name: 'PRESET2', note: 'another preset range' }
          ]
        },
        {
          id: 'touch-screen-mode',
          name: 'TOUCH SCREEN MODE',
          anchor: 'touch_panel',
          lesson: 4,
          what: 'Chooses what a tap on the rear screen does while shooting.',
          options: [
            { name: 'TOUCH SHOOTING', note: 'tap the subject to focus and take the picture' },
            { name: 'AF', note: 'tap to focus; in S focus stays locked until you tap AF OFF, in C it keeps following' },
            { name: 'AREA', note: 'tap to move the focus frame (or zoom point)' },
            { name: 'OFF', note: 'taps do nothing while shooting' }
          ],
          pixel: 'On the Pixel, tapping the screen focused and set exposure. Here you choose whether tapping also fires the shutter.'
        }
      ]
    },
    /* ------------------------------------------------------------------ */
    {
      id: 'shooting-tab',
      name: 'SHOOTING SETTING',
      short: 'Shooting',
      what: 'How pictures are taken: burst speeds and the self-timer, how the camera measures light (PHOTOMETRY), the shutter type, the interval timer and multiple exposures, stabilisation (IS MODE) and the limits for auto ISO.',
      manual: 'menu_shooting/shooting_setting/',
      items: [
        {
          id: 'drive-setting',
          name: 'DRIVE SETTING',
          anchor: 'drive',
          lesson: 5,
          what: 'The detailed settings behind each position of the drive dial: bracketing (taking several shots at slightly different settings), burst speeds, HDR and filters.',
          options: [
            { name: 'BKT SETTING', note: 'choose AE BKT, WHITE BALANCE BKT, ISO BKT, DYNAMIC RANGE BKT, FILM SIMULATION BKT or FOCUS BKT and set the steps for each' },
            { name: 'CH HIGH SPEED BURST', note: 'frame rate for the CH dial position: 15 fps or 10 fps with the mechanical shutter (13 or 8.9 fps electronic), or 20, 13 or 10 fps with a 1.29X CROP (electronic shutter only)' },
            { name: 'CL LOW SPEED BURST', note: 'frame rate for CL: 7.0, 5.0 or 3.0 fps (6.7 instead of 7.0 with the electronic shutter)' },
            { name: 'HDR MODE', note: 'takes three shots at different brightness and merges them into one picture that keeps highlight and shadow detail' },
            { name: 'ADV. FILTER SETTING', note: 'chooses the creative filter used on the ADV. dial position' }
          ],
          pixel: 'The Pixel merged frames for HDR by itself on every shot; here you ask for HDR or bracketing on purpose.'
        },
        {
          id: 'sports-finder-mode',
          name: 'SPORTS FINDER MODE',
          anchor: 'sports_finder_mode',
          lesson: 5,
          what: 'Crops the middle of the frame by 1.29 times (as if the lens were 1.29 times longer) and shows a frame for it, so you can see subjects about to enter. Good for sport, birds and other fast movers. IMAGE SIZE is fixed at its crop size.',
          options: [
            { name: 'ON', note: '1.29× crop with a frame shown' },
            { name: 'OFF', note: 'full frame' }
          ],
          effect: 'Subjects look closer, but you give up the outer part of the picture. Not available in modes that use the electronic shutter.'
        },
        {
          id: 'pre-shot',
          name: 'PRE-SHOT',
          anchor: 'pre-shot',
          lesson: 5,
          what: 'Beats shutter lag: pressing the shutter halfway starts taking electronic-shutter pictures, and a few taken just before the full press are saved too.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ],
          effect: 'Works only with the ELECTRONIC SHUTTER in CH burst. The flash is disabled.',
          pixel: 'Like the Pixel\'s Top Shot, which also kept moments from just before you pressed.'
        },
        {
          id: 'self-timer',
          name: 'SELF-TIMER',
          anchor: 'self-timer',
          lesson: 5,
          what: 'Delays the shutter after you press the button, so you can get into the picture or avoid shaking the camera.',
          options: [
            { name: '2 SEC', note: 'reduces shake from your finger on the button' },
            { name: '10 SEC', note: 'time to step in front of the camera' },
            { name: 'OFF', note: 'no delay' }
          ],
          effect: 'Press DISP/BACK to cancel a running countdown. The setting resets when you switch off, unless SAVE SELF-TIMER SETTING is ON.'
        },
        {
          id: 'save-self-timer-setting',
          name: 'SAVE SELF-TIMER SETTING',
          anchor: 'save_self-timer',
          lesson: 5,
          what: 'If ON, the SELF-TIMER choice is remembered after you turn the camera off.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'self-timer-lamp',
          name: 'SELF-TIMER LAMP',
          anchor: 'self-timer_lamp',
          lesson: 5,
          what: 'Chooses whether the front lamp lights during the countdown. Turn it OFF for night scenes where a lit lamp would be unwelcome.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'photometry',
          name: 'PHOTOMETRY',
          anchor: 'photometry',
          lesson: 3,
          what: 'Chooses how the camera measures the light (metering) to decide exposure: over the whole scene, the centre, a tiny spot, or an average. Only takes effect when FACE/EYE DETECTION SETTING and SUBJECT DETECTION SETTING are OFF.',
          options: [
            { name: 'MULTI', note: 'analyses the whole scene (composition, colour, brightness); recommended for most shots' },
            { name: 'CENTER WEIGHTED', note: 'measures everything but gives most weight to the centre' },
            { name: 'SPOT', note: 'measures a tiny area, about 2% of the frame; good for backlit subjects' },
            { name: 'AVERAGE', note: 'averages the whole frame; consistent across shots, useful for landscapes' }
          ],
          pixel: 'The Pixel worked out exposure from the whole scene, and tapping the screen changed it.'
        },
        {
          id: 'shutter-type',
          name: 'SHUTTER TYPE',
          anchor: 'shutter_type',
          lesson: 5,
          what: 'Chooses how the shutter works: a physical mechanical shutter (makes a click), or an electronic one that reads the sensor silently and can reach higher speeds, with some drawbacks.',
          options: [
            { name: 'MECHANICAL SHUTTER', note: 'the physical shutter' },
            { name: 'ELECTRONIC SHUTTER', note: 'silent; fast speeds beyond 1/8000 s; fast-moving subjects may look bent' },
            { name: 'E-FRONT CURTAIN SHUTTER', note: 'the exposure starts electronically and ends with the mechanical shutter; at fast speeds exposure can turn uneven and out-of-focus areas lose some detail' },
            { name: 'MECHANICAL + ELECTRONIC', note: 'the camera chooses either, depending on conditions' },
            { name: 'E-FRONT + MECHANICAL', note: 'the camera chooses between those two' },
            { name: 'E-FRONT + MECHANICAL + ELECTRONIC', note: 'the camera chooses among all three' }
          ],
          effect: 'The electronic shutter can distort fast-moving subjects, cause banding under fluorescent or flickering lights, limits ISO to 125 to 12800, and the flash will not fire. Please respect people\'s privacy when shooting silently.'
        },
        {
          id: 'interval-timer-shooting',
          name: 'INTERVAL TIMER SHOOTING',
          anchor: 'interval_timer_shooting',
          lesson: 5,
          what: 'Takes photos automatically at a set interval (for time-lapse), either with the in-camera timer or an external timer in a remote release. You choose the interval, number of shots and start time.',
          options: [
            { name: 'WITH IN-CAMERA TIMER', note: 'set interval, number of shots and start time here' },
            { name: 'WITH EXTERNAL TIMER', note: 'for a remote release with its own timer' }
          ],
          effect: 'A tripod is recommended. It cannot be used with bulb or multiple exposure, and in burst mode only one picture is taken each time.'
        },
        {
          id: 'interval-timer-shooting-exposure-smoothing',
          name: 'INTERVAL TIMER SHOOTING EXPOSURE SMOOTHING',
          anchor: 'interval_exposure_smoothing',
          lesson: 5,
          what: 'If ON, the camera evens out exposure changes between interval shots so the time-lapse does not flicker in brightness.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'interval-priority-mode',
          name: 'INTERVAL PRIORITY MODE',
          anchor: 'interval_priority_mode',
          lesson: 5,
          what: 'If ON, the camera shortens the shutter speed when needed so an exposure never lasts longer than the interval between shots. Works only when shutter speed is A (auto).',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'flicker-reduction',
          name: 'FLICKER REDUCTION',
          anchor: 'flicker_reduction',
          lesson: 5,
          what: 'Reduces the flicker in photos and on screen under fluorescent lights and similar sources whose light pulses faster than the eye notices.',
          options: [
            { name: 'ALL FRAMES', note: 'corrects every frame; burst speed drops' },
            { name: 'FIRST FRAME', note: 'measures the flicker once on the first frame and applies it to the rest' },
            { name: 'OFF', note: 'no correction' }
          ],
          effect: 'Saving takes longer. It is set to OFF automatically with the electronic shutter, and is not available during movie recording.'
        },
        {
          id: 'flickerless-ss-setting',
          name: 'FLICKERLESS S.S. SETTING',
          anchor: 'flickerless_s-s_setting',
          lesson: 5,
          what: 'If ON, the camera nudges shutter speed to match the rhythm of LED lighting and similar, which cuts visible flicker banding. Works only in modes S and M.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'is-mode',
          name: 'IS MODE',
          anchor: 'is_mode',
          lesson: 8,
          what: 'Turns image stabilisation on or off. Stabilisation counters small hand shakes so you can use slower shutter speeds without blur.',
          options: [
            { name: 'CONTINUOUS', note: 'stabilisation always on' },
            { name: 'SHOOTING ONLY', note: 'works only while you half-press (focus mode C) or when the shutter fires' },
            { name: 'OFF', note: 'stabilisation off' }
          ],
          effect: 'If the lens has its own stabilisation switch, that switch overrides this setting. You may hear or feel small vibrations while it works.',
          pixel: 'The Pixel stabilised photos and video automatically, without a switch.'
        },
        {
          id: 'iso-auto-setting',
          name: 'ISO AUTO SETTING',
          anchor: 'iso_auto_setting',
          lesson: 3,
          what: 'Sets the rules used when ISO (light sensitivity) is on A (auto): the starting ISO (DEFAULT SENSITIVITY, 125 to 12800), the highest ISO allowed (MAX. SENSITIVITY, 400 to 12800) and the slowest shutter speed allowed (MIN. SHUTTER SPEED, 1/8000 to 30 SEC, or AUTO). Three sets can be stored separately.',
          options: [
            { name: 'AUTO1', note: 'by default, maximum ISO 800' },
            { name: 'AUTO2', note: 'by default, maximum ISO 3200' },
            { name: 'AUTO3', note: 'by default, maximum ISO 12800' }
          ],
          effect: 'The camera stays at the default ISO until the shutter speed it needs becomes slower than your MIN. SHUTTER SPEED, then it raises ISO up to the maximum.',
          pixel: 'The Pixel picked sensitivity invisibly. Here you set the limits.'
        },
        {
          id: 'digital-tele-conv',
          name: 'DIGITAL TELE-CONV.',
          anchor: 'digital_tele-conv',
          lesson: null,
          what: 'Zooms in digitally on top of the lens zoom by cropping the middle of the picture and enlarging it. Quality may fall a little.',
          options: [
            { name: '2.0x', note: '2× zoom; pictures cropped to a smaller size' },
            { name: '1.4x', note: '1.4× zoom' },
            { name: 'OFF', note: 'off' }
          ],
          effect: 'Cannot be used with SPORTS FINDER MODE or a 1.29X CROP burst.'
        },
        {
          id: 'multi-exposure',
          name: 'MULTI EXPOSURE',
          anchor: 'multi_exposure',
          lesson: 5,
          what: 'Combines up to nine shots into one picture (a multiple exposure). You choose how the shots are blended.',
          options: [
            { name: 'ON', note: 'then pick how shots combine: ADDITIVE (adds them together), AVERAGE (balances brightness), BRIGHT (keeps the brightest pixel), DARK (keeps the darkest pixel)' },
            { name: 'OFF', note: 'off' }
          ],
          effect: 'After the first shot, MENU/OK keeps it on the screen as a guide while you line up the next one. ◀ takes a shot again, and DISP/BACK finishes the picture. ADDITIVE gets brighter with every shot, so you may need to lower the exposure compensation.',
          pixel: 'The Pixel\'s camera app has no equivalent: there you would combine two photos in an editing app.'
        },
        {
          id: 'pixel-shift-multi-shot',
          name: 'PIXEL SHIFT MULTI SHOT',
          anchor: 'pixel_shift_multi_shot',
          lesson: null,
          what: 'Takes 20 RAW shots while the sensor moves by half a pixel each time. You combine them on a computer into one very high-resolution RAW picture. Works with the electronic shutter only and needs a still subject.'
        }
      ]
    },
    /* ------------------------------------------------------------------ */
    {
      id: 'flash-tab',
      name: 'FLASH SETTING',
      short: 'Flash',
      what: 'Settings for a flash unit fitted on the hot shoe: how and when it fires, red-eye reduction, and controlling other flashes wirelessly. They only matter once a flash is attached.',
      manual: 'menu_shooting/flash_setting/',
      items: [
        {
          id: 'flash-function-setting',
          name: 'FLASH FUNCTION SETTING',
          anchor: 'flash_function',
          lesson: 11,
          what: 'Chooses the flash control mode, flash mode, sync mode (when the flash fires) and flash level. The choices you see depend on which flash is attached.'
        },
        {
          id: 'red-eye-removal',
          name: 'RED EYE REMOVAL',
          anchor: 'red_eye_removal',
          lesson: 11,
          what: 'Reduces red eyes caused by flash. Flash red-eye reduction works in TTL (through-the-lens) flash control.',
          options: [
            { name: 'FLASH', note: 'flash red-eye reduction only' },
            { name: 'OFF', note: 'red-eye reduction off' }
          ]
        },
        {
          id: 'ttl-lock-mode',
          name: 'TTL-LOCK MODE',
          anchor: 'ttl_lock',
          lesson: 11,
          what: 'Lets you keep the flash power fixed across several shots instead of re-measuring each time. To use it, give TTL-LOCK to a camera control and press that control to lock or unlock.',
          options: [
            { name: 'LOCK WITH LAST FLASH', note: 'locks the power measured on the last shot' },
            { name: 'LOCK WITH METERING FLASH', note: 'fires pre-flashes to measure, then locks that power' }
          ]
        },
        {
          id: 'led-light-setting',
          name: 'LED LIGHT SETTING',
          anchor: 'led',
          lesson: 11,
          what: 'If your flash unit has an LED video light, chooses whether it serves as a catchlight (the little highlight in the eyes) or focus-assist lamp in still photography.',
          options: [
            { name: 'CATCHLIGHT', note: 'the LED is used as a catchlight' },
            { name: 'AF ASSIST', note: 'the LED helps autofocus' },
            { name: 'AF ASSIST+CATCHLIGHT', note: 'both' },
            { name: 'OFF', note: 'not used' }
          ]
        },
        {
          id: 'commander-setting',
          name: 'COMMANDER SETTING',
          anchor: 'commander',
          lesson: 11,
          what: 'For wireless flash: chooses which groups the flash on the camera controls when it acts as the commander. Needs a clip-on flash that supports Fujifilm optical wireless control.',
          options: [
            { name: 'Gr A' },
            { name: 'Gr B' },
            { name: 'Gr C' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'ch-setting',
          name: 'CH SETTING',
          anchor: 'channel',
          lesson: 11,
          what: 'Chooses the channel the commander flash uses to talk to the remote flashes, so several flash systems close together do not interfere.',
          options: [
            { name: 'CH1' },
            { name: 'CH2' },
            { name: 'CH3' },
            { name: 'CH4' }
          ]
        }
      ]
    },
    /* ------------------------------------------------------------------ */
    {
      id: 'movie-tab',
      name: 'MOVIE SETTING',
      short: 'Movie',
      what: 'Settings for movies you start from photo mode with a button set to MOVIE RECORDING RELEASE: frame size and rate, slow motion, where movies are saved, stabilisation and sound. Most are shared with the movie menus, which appear with the STILL/MOVIE dial on MOVIE: change one here and it changes there too.',
      manual: 'menu_shooting/movie_setting_still_photography/',
      items: [
        {
          id: 'movie-mode',
          name: 'MOVIE MODE',
          anchor: 'movie_mode',
          lesson: 11,
          what: 'Chooses the movie frame size, shape and frame rate (frames per second) for clips filmed from the still-photo screen with a function button set to MOVIE RECORDING RELEASE. It is the same setting as in the movie menu.'
        },
        {
          id: 'high-speed-rec',
          name: 'HIGH SPEED REC',
          anchor: 'high_speed_rec',
          lesson: 11,
          what: 'Records a high frame rate so you can play it back in slow motion (without sound). The movie menu holds the same setting.'
        },
        {
          id: 'media-rec-setting',
          name: 'MEDIA REC SETTING',
          anchor: 'media_rec_setting',
          lesson: 11,
          what: 'Chooses where movies are saved (which card slot, or an HDMI device), the file type and compression, and the bit rate (how much data is stored each second). The movie menu holds the same setting.'
        },
        {
          id: 'movie-is-mode',
          name: 'IS MODE',
          anchor: 'is_mode',
          lesson: 11,
          what: 'The movie-side image stabilisation setting (it is the same one as in the movie menu, not the one in SHOOTING SETTING). Choices are IBIS/OIS, IBIS/OIS + DIS (adds digital stabilisation, which crops in) or OFF.',
          options: [
            { name: 'IBIS/OIS', note: 'in-body and lens stabilisation' },
            { name: 'IBIS/OIS + DIS', note: 'adds digital stabilisation, which crops the picture' },
            { name: 'OFF', note: 'stabilisation off' }
          ]
        },
        {
          id: 'is-mode-boost',
          name: 'IS MODE BOOST',
          anchor: 'is_mode_boost',
          lesson: 11,
          what: 'Sets the stabilisation level for movies. ON suits hand-held shots without panning; OFF suits hand-held shots with panning. Same setting as in the movie menu.',
          options: [
            { name: 'ON', note: 'hand-held, no panning' },
            { name: 'OFF', note: 'hand-held, with panning' }
          ]
        },
        {
          id: 'audio-setting',
          name: 'AUDIO SETTING',
          anchor: 'audio_setting',
          lesson: 11,
          what: 'Sound options for movies: microphone levels, microphone type, filters for wind and low rumble, headphone volume and XLR adapter settings.',
          options: [
            { name: 'INTERNAL MIC LEVEL ADJUSTMENT', note: 'AUTO, MANUAL (25 levels) or OFF' },
            { name: 'EXTERNAL MIC LEVEL ADJUSTMENT', note: 'AUTO, MANUAL (25 levels) or OFF' },
            { name: 'MIC JACK SETTING', note: 'MIC or LINE' },
            { name: 'MIC LEVEL LIMITER', note: 'ON or OFF; reduces distortion from loud input' },
            { name: 'WIND FILTER', note: 'ON or OFF; reduces wind noise' },
            { name: 'LOW CUT FILTER', note: 'ON or OFF; reduces low rumble' },
            { name: 'HEADPHONES VOLUME', note: '0 (mute) or 1 to 10' },
            { name: 'XLR MIC ADAPTER SETTING', note: 'input channels and monitoring for an XLR adapter' }
          ]
        },
        {
          id: 'rec-frame-indicator',
          name: 'REC FRAME INDICATOR',
          anchor: 'rec_frame_indicator',
          lesson: 11,
          what: 'If ON, the border of the screen turns red while recording (green during high-speed recording). Same setting as in the movie menu.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        }
      ]
    }
  ]
};
XT5.todo = (XT5.todo || []).concat([
  'IMAGE SIZE: the manual prints L/M/S as icons that the text export lost; the L, M, S letters in option names are inferred from largest-to-smallest order. Check on the camera.',
  'RED EYE REMOVAL: the first option appears as an icon in the manual and was read as FLASH; confirm the on-camera label.',
  'FILM SIMULATION: the filter variants (ACROS+Ye FILTER, ACROS+R FILTER, ACROS+G FILTER and the MONOCHROME ones) are menu sub-choices; confirm exact on-camera labels.',
  'FACE/EYE DETECTION and SUBJECT DETECTION: confirm on camera the exact sub-option labels (EYE OFF, EYE AUTO, RIGHT/LEFT EYE PRIORITY; ANIMAL, BIRD, AUTOMOBILE, MOTORCYCLE&BIKE, AIRPLANE, TRAIN).',
  'AF RANGE LIMITER: the manual page uses the heading id "af_range_limitter" (typo for limiter); anchor copied as written.',
  'No defaults are stated in the manual for these menu items, so no def fields were written (only the ISO AUTO SETTING set defaults appear, in notes).',
  'HIGH SPEED REC, MOVIE MODE and MEDIA REC SETTING in the movie tab are only described briefly; their full option lists live on the movie_setting (movie recording) page, to be covered by the movie lessons.',
  'IS MODE in the shooting tab: confirm whether the XF18-135mm has an OIS switch on the barrel (the manual only says a lens switch overrides, "if any").',
  'Pixel-comparison lines (HDR+, Night Sight, Top Shot, face detection, stabilisation) are general Pixel behaviour, not from the X-T5 manual; double-check them against Google\'s Pixel pages.'
]);
