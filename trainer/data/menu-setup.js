// Set-up menus (USER SETTING ... SAVE DATA SET-UP), NETWORK/USB SETTING and PLAY BACK MENU.
// Source: official X-T5 owner's manual, https://fujifilm-dsc.com/en/manual/x-t5/ (firmware 4.32).
// The set-up folders are named as the camera's screen shows them (SOUND SET-UP, not the manual's heading
// SOUND SETTING); the manual's own "To access" lines use the same names.
window.XT5 = window.XT5 || {};
XT5.menus = XT5.menus || {};

// ---------------------------------------------------------------------------
// SET UP menu
// ---------------------------------------------------------------------------
XT5.menus.setup = {
  name: 'Set-up menu',
  tabs: [
    // ---------------------------------------------------------------- USER SETTING
    {
      id: 'user-setting',
      name: 'USER SETTING',
      short: 'User',
      what: 'Housekeeping: formatting the card, the clock and time zone, the menu language, building your MY MENU, sensor cleaning, battery age, firmware updates and resetting the camera.',
      manual: 'menu_setup/user_setting/',
      items: [
        {
          id: 'format',
          name: 'FORMAT',
          anchor: 'format',
          lesson: 0,
          what: 'Wipes a memory card and sets it up so this camera can use it. Do it for every new card, and again after the card has been used in a computer or another camera.',
          effect: 'Everything on the card is deleted, even photos you protected. Nothing changes in how photos look.',
          start: 'Format each new card in the camera before its first shot, and only after you have copied anything you want to keep. Never open the battery door while it runs.',
          pixel: 'The Pixel saved to built-in storage, so you never had to prepare a card.'
        },
        {
          id: 'area-setting',
          name: 'AREA SETTING',
          anchor: 'area_setting',
          lesson: 0,
          what: 'Sets the camera\'s home time zone by picking it on a map, plus a switch for daylight saving time.',
          options: [
            { name: 'ON', note: 'DAYLIGHT SAVINGS: clocks are one hour forward (summer time).' },
            { name: 'OFF', note: 'DAYLIGHT SAVINGS: normal time.' }
          ],
          effect: 'Changes the time stored in each photo\'s details (the Exif data) and the clock the camera shows.',
          start: 'Pick your home time zone once and set daylight saving to match the season.',
          pixel: 'The Pixel took the time zone from the mobile network automatically.'
        },
        {
          id: 'date-time',
          name: 'DATE/TIME',
          anchor: 'date-time',
          lesson: 0,
          what: 'Sets the camera clock: year, month, day, hour and minute, and the order the date is shown in.',
          effect: 'Every photo and movie is stamped with this time, which helps when you sort pictures later.',
          start: 'Set it once to your local time. If the battery is out for a long time the clock resets.',
          pixel: 'The Pixel set its clock from the network, so you never touched it.'
        },
        {
          id: 'time-difference',
          name: 'TIME DIFFERENCE',
          anchor: 'time_difference',
          lesson: 0,
          what: 'Lets you flip the camera clock to your destination\'s local time on a trip, then flip back to home time, without retyping the clock.',
          options: [
            { name: 'LOCAL', note: 'Use the time at your destination (set it first with the time-zone picker). A yellow icon shows for about three seconds at power-on.' },
            { name: 'HOME', note: 'Use your home time zone, set in AREA SETTING.' }
          ],
          effect: 'Only the clock stamped on photos changes.',
          start: 'Leave on HOME unless you are travelling across time zones.'
        },
        {
          id: 'language',
          name: '言語/LANG.',
          anchor: 'lang',
          lesson: 0,
          what: 'Chooses the language of the menus and messages. The camera also asks for it the first time you switch on, and again if the clock was reset after the battery was out for a long time.',
          effect: 'Only the words on screen change. Menu names in this trainer match the English setting.',
          start: 'English, so the names match this trainer and the manual.'
        },
        {
          id: 'my-menu-setting',
          name: 'MY MENU SETTING',
          anchor: 'my_menu_setting',
          lesson: 9,
          what: 'Builds your own short menu (the MY MENU tab) out of the still-photo settings you change most, so you do not have to hunt for them.',
          pixel: 'The Pixel had a few settings in one place; here you choose which of hundreds sit on your own page.'
        },
        {
          id: 'my-menu-setting-movie',
          name: 'MY MENU SETTING',
          anchor: 'my_menu_setting_movie',
          lesson: 11,
          what: 'Movie version: builds your own MY MENU tab out of the movie settings you use most.'
        },
        {
          id: 'sensor-cleaning',
          name: 'SENSOR CLEANING',
          anchor: 'sensor_cleaning',
          lesson: null,
          what: 'Shakes dust off the image sensor, the chip that records the picture. You can run it now or let the camera do it at start-up or shut-down.',
          options: [
            { name: 'OK', note: 'Clean right now.' },
            { name: 'WHEN SWITCHED ON', note: 'Clean each time you turn the camera on.' },
            { name: 'WHEN SWITCHED OFF', note: 'Clean each time you turn it off (skipped if you switch off while in playback).' }
          ]
        },
        {
          id: 'battery-age',
          name: 'BATTERY AGE',
          anchor: 'battery_age',
          lesson: 0,
          what: 'Shows how worn the battery is on a scale of 0 to 4. A higher number means an older battery that loses charge faster.',
          effect: 'Nothing changes in your photos; it only tells you when to buy a new battery.',
          start: 'Check it after a few months of use. If it reaches 3 or 4 and the battery drains quickly, plan a replacement.',
          pixel: 'The Pixel hid battery wear in its system settings; here it is one menu line.'
        },
        {
          id: 'firmware-update',
          name: 'FIRMWARE UPDATE',
          anchor: 'firmware_update',
          lesson: 0,
          what: 'Updates the camera\'s built-in software (firmware), and that of lenses and some accessories, from a file saved on a memory card.',
          effect: 'New firmware can add features or fix bugs. The look of photos does not change unless the update says so.',
          start: 'Check the current version here (this camera is on 4.32) before you look for updates on the Fujifilm site, and use a fully charged battery.',
          pixel: 'The Pixel updated itself over the air; the X-T5 needs a file on a card.'
        },
        {
          id: 'reset',
          name: 'RESET',
          anchor: 'reset',
          lesson: 9,
          what: 'Puts menu settings back to factory values. You choose how much to reset.',
          options: [
            { name: 'STILL MENU RESET', note: 'Resets all still-photo shooting menu settings except custom white balance and saved custom settings.' },
            { name: 'MOVIE MENU RESET', note: 'Same, for movie menu settings.' },
            { name: 'SET-UP RESET', note: 'Resets set-up menu settings except DATE/TIME, AREA SETTING, TIME DIFFERENCE and COPYRIGHT INFO.' },
            { name: 'INITIALIZE', note: 'Resets everything except custom white balance.' }
          ],
          effect: 'Undoes experiments. A confirmation box appears first.',
          start: 'STILL MENU RESET is the safe way back to a clean start after you have been trying settings.'
        },
        {
          id: 'regulatory',
          name: 'REGULATORY',
          anchor: 'regulatory',
          lesson: null,
          what: 'Shows the electronic copies of the camera\'s model number and certification marks.'
        }
      ]
    },

    // ---------------------------------------------------------------- SOUND SET-UP
    {
      id: 'sound-setting',
      name: 'SOUND SET-UP',
      short: 'Sound',
      what: 'How loud the camera\'s beeps and shutter sounds are, or turning them off, and the volume for playing movies back.',
      manual: 'menu_setup/sound_set-up/',
      items: [
        {
          id: 'af-beep-vol',
          name: 'AF BEEP VOL.',
          anchor: 'af_beep_volume',
          lesson: 1,
          what: 'Sets how loud the beep is when the camera has focused.',
          options: [
            { name: 'High', note: 'Shown as icons on the camera.' },
            { name: 'Medium' },
            { name: 'Low' },
            { name: 'Mute', note: 'No beep.' }
          ],
          effect: 'Only changes what you hear. Photos are unaffected.',
          start: 'Mute it for quiet places such as museums or weddings.',
          pixel: 'The Pixel gave no focus beep; it just drew a small box on screen.'
        },
        {
          id: 'self-timer-beep-vol',
          name: 'SELF-TIMER BEEP VOL.',
          anchor: 'self-timer_beep_volume',
          lesson: 1,
          what: 'Sets the volume of the beeping while the self-timer counts down.',
          options: [
            { name: 'High', note: 'Shown as icons on the camera.' },
            { name: 'Medium' },
            { name: 'Low' },
            { name: 'Mute' }
          ],
          effect: 'Only changes the countdown sound.',
          start: 'Leave it on medium so you know the timer is running; mute it when you need silence.'
        },
        {
          id: 'operation-vol',
          name: 'OPERATION VOL.',
          anchor: 'operation_volume',
          lesson: 1,
          what: 'Sets the volume of the sounds made when you press buttons or turn controls.',
          options: [
            { name: 'High', note: 'Shown as icons on the camera.' },
            { name: 'Medium' },
            { name: 'Low' },
            { name: 'Mute', note: 'Turns control sounds off.' }
          ],
          effect: 'Only changes the click and beep sounds of controls.',
          start: 'Mute it; the beeps add little once you are used to the dials.'
        },
        {
          id: 'rec-start-stop-volume',
          name: 'REC START/STOP VOLUME',
          anchor: 'rec_start_stop_volume',
          lesson: 11,
          what: 'Sets how loud the sound is when a movie recording starts and when it ends.',
          options: [
            { name: 'High', note: 'Shown as icons on the camera.' },
            { name: 'Medium' },
            { name: 'Low' },
            { name: 'Mute' }
          ]
        },
        {
          id: 'mech-shutter-volume',
          name: 'ELECTRONIC SHUTTER VOLUME',
          anchor: 'ms_ef_shutter_volume',
          lesson: 1,
          what: 'This copy is for the mechanical shutter and the electronic front-curtain shutter (the two modes that use the physical shutter). It sets how loud the shutter sound is.',
          options: [
            { name: 'High', note: 'Shown as icons on the camera.' },
            { name: 'Medium' },
            { name: 'Low' },
            { name: 'Mute' }
          ],
          effect: 'Changes only the artificial sound the camera plays; it does not change the photo.',
          start: 'Leave it at a level you can hear so you know the shot was taken.',
          pixel: 'The Pixel played a fake shutter sound too, controlled in the camera app.'
        },
        {
          id: 'mech-shutter-sound',
          name: 'ELECTRONIC SHUTTER SOUND',
          anchor: 'ms_ef_shutter_sound',
          lesson: null,
          what: 'This copy is for the mechanical and electronic front-curtain shutter. It picks which of three shutter sounds the camera plays.',
          options: [
            { name: 'SOUND 1' },
            { name: 'SOUND 2' },
            { name: 'SOUND 3' }
          ]
        },
        {
          id: 'es-shutter-volume',
          name: 'ELECTRONIC SHUTTER VOLUME',
          anchor: 'es_shutter_volume',
          lesson: 1,
          what: 'This copy is for the fully electronic shutter, which makes no mechanical noise of its own. It sets the volume of the sound the camera plays instead; mute it to be silent.',
          options: [
            { name: 'High', note: 'Shown as icons on the camera.' },
            { name: 'Medium' },
            { name: 'Low' },
            { name: 'Mute', note: 'Silent shooting.' }
          ],
          effect: 'Changes only the sound, not the photo. Some places expect you to make a shutter sound, so check local rules before shooting silently.',
          start: 'Mute it when you want silent shooting with the electronic shutter.'
        },
        {
          id: 'es-shutter-sound',
          name: 'ELECTRONIC SHUTTER SOUND',
          anchor: 'es_shutter_sound',
          lesson: null,
          what: 'This copy is for the fully electronic shutter. It picks which of three shutter sounds is played.',
          options: [
            { name: 'SOUND 1' },
            { name: 'SOUND 2' },
            { name: 'SOUND 3' }
          ]
        },
        {
          id: 'playback-volume',
          name: 'PLAYBACK VOLUME',
          anchor: 'playback_volume',
          lesson: 1,
          what: 'Sets how loud movie sound is when you play movies back on the camera.',
          options: [
            { name: '0 to 10', note: '0 is silent, 10 is loudest.' }
          ],
          effect: 'Only changes playback loudness, not the recorded sound.',
          start: 'Start around the middle and adjust while a clip plays.'
        },
        {
          id: '4ch-audio-playback',
          name: '4ch AUDIO PLAYBACK',
          anchor: '4ch_audio_playback',
          lesson: 11,
          what: 'Chooses which sound you hear when you play back a four-channel movie: the pair from an XLR microphone adapter, or the camera\'s own microphone and mic-jack sound.',
          options: [
            { name: 'XLR', note: 'Plays sound recorded through the optional XLR microphone adapter.' },
            { name: 'CAMERA', note: 'Plays sound from the built-in mic or a mic plugged into the mic jack.' }
          ]
        }
      ]
    },

    // ---------------------------------------------------------------- SCREEN SET-UP
    {
      id: 'screen-setting',
      name: 'SCREEN SET-UP',
      short: 'Screen',
      what: 'What the viewfinder (EVF) and the back screen (LCD) show, and how: brightness and colour, how long a photo stays on screen after you take it, the level and framing grid, and which details are shown.',
      manual: 'menu_setup/screen_set-up/',
      items: [
        {
          id: 'view-mode-setting',
          name: 'VIEW MODE SETTING',
          anchor: 'view_mode_setting',
          lesson: 1,
          what: 'Chooses which screen is on: the electronic viewfinder (EVF, the small screen you look into) or the back LCD, and whether the eye sensor switches between them for you. The VIEW MODE button then cycles through the modes you have allowed.',
          options: [
            { name: 'EYE SENSOR', note: 'Eye to viewfinder turns the EVF on and the LCD off; eye away does the reverse.' },
            { name: 'LCD ONLY', note: 'LCD on, viewfinder off.' },
            { name: 'EVF ONLY', note: 'Viewfinder on, LCD off.' },
            { name: 'EVF ONLY +', note: 'EVF switches on and off with your eye; the LCD stays off.' },
            { name: 'EYE SENSOR + LCD IMAGE DISP.', note: 'EVF for shooting, but the picture review appears on the LCD after you take your eye away. Uses the IMAGE DISP. time.' }
          ],
          effect: 'Changes only which screen you see, not the photo.',
          start: 'EYE SENSOR is the usual choice: look in to shoot, look away to review. Press Q on this item to choose which modes the VIEW MODE button cycles through. Shooting and playback have their own lists (playback offers only EYE SENSOR, LCD ONLY and EVF ONLY).',
          pixel: 'The Pixel only had its screen; the viewfinder is new to you.'
        },
        {
          id: 'evf-brightness',
          name: 'EVF BRIGHTNESS',
          anchor: 'evf_brightness',
          lesson: 1,
          what: 'Sets how bright the viewfinder screen is.',
          options: [
            { name: 'AUTO', note: 'The camera adjusts brightness as the light around you changes.' },
            { name: 'MANUAL', note: 'You choose a level from -7 to +5.' }
          ],
          effect: 'Changes only how bright the viewfinder looks, not how bright the saved photo is. A too-bright EVF can fool you into under-exposing.',
          start: 'Leave on AUTO. Judge exposure with the histogram, not by eye.'
        },
        {
          id: 'evf-color',
          name: 'EVF COLOR',
          anchor: 'evf_color',
          lesson: 1,
          what: 'Makes the viewfinder colours stronger or weaker (saturation).',
          options: [
            { name: '-5 to +5', note: '0 is normal; higher is more colourful.' }
          ],
          effect: 'Only changes the viewfinder\'s look, not the saved photo.',
          start: 'Keep at 0 so what you see matches the camera\'s output.'
        },
        {
          id: 'evf-color-adjustment',
          name: 'EVF COLOR ADJUSTMENT',
          anchor: 'evf_color_adjustment',
          lesson: null,
          what: 'Fine-tunes the colour cast of the viewfinder using the selector, for example if it looks too warm or cool.'
        },
        {
          id: 'lcd-brightness',
          name: 'LCD BRIGHTNESS',
          anchor: 'lcd_brightness',
          lesson: 1,
          what: 'Sets how bright the back screen is.',
          options: [
            { name: '-5 to +5', note: '0 is normal.' }
          ],
          effect: 'Only changes how the screen looks. The saved photo is not brighter or darker.',
          start: 'Raise it for bright sunshine, but remember the picture itself does not change. Check the histogram.',
          pixel: 'The Pixel auto-adjusted its screen to the light; here the setting is yours.'
        },
        {
          id: 'lcd-color',
          name: 'LCD COLOR',
          anchor: 'lcd_color',
          lesson: 1,
          what: 'Makes the back screen colours stronger or weaker (saturation).',
          options: [
            { name: '-5 to +5', note: '0 is normal.' }
          ],
          effect: 'Only changes the screen\'s look, not the saved photo.',
          start: 'Leave at 0.'
        },
        {
          id: 'lcd-color-adjustment',
          name: 'LCD COLOR ADJUSTMENT',
          anchor: 'lcd_color_adjustment',
          lesson: null,
          what: 'Fine-tunes the colour cast of the back screen using the selector.'
        },
        {
          id: 'image-disp',
          name: 'IMAGE DISP.',
          anchor: 'image_disp',
          lesson: 1,
          what: 'Chooses how long each picture stays on screen right after you shoot it (the instant review).',
          options: [
            { name: 'CONTINUOUS', note: 'Stays until you press MENU/OK or half-press the shutter. Press the centre of the rear command dial to zoom in on the focus point.' },
            { name: '1.5 SEC', note: 'Shown for 1.5 seconds, or until you half-press the shutter. Printed as 1.5 SEC/0.5 SEC.' },
            { name: '0.5 SEC', note: 'Shown for half a second.' },
            { name: 'OFF', note: 'No review after shooting.' }
          ],
          effect: 'Only changes the review. Colours and noise on the review can differ slightly from the final file.',
          start: 'Pick 1.5 SEC while learning so you can check each shot, or OFF if you want the view free for the next one.',
          pixel: 'The Pixel showed a small thumbnail of the last shot in a corner.'
        },
        {
          id: 'autorotate-displays',
          name: 'AUTOROTATE DISPLAYS',
          anchor: 'autorotate_displays',
          lesson: 1,
          what: 'Decides whether the numbers and icons in the viewfinder and LCD turn to stay upright when you hold the camera sideways.',
          options: [
            { name: 'ON', note: 'Indicators rotate with the camera.' },
            { name: 'OFF', note: 'Indicators stay in one orientation.' }
          ],
          effect: 'Only changes the readouts, not the photo.',
          start: 'ON is the easy choice for beginners.',
          pixel: 'The Pixel rotated its on-screen controls the same way.'
        },
        {
          id: 'preview-exp-wb-in-manual-mode',
          name: 'PREVIEW EXP./WB IN MANUAL MODE',
          anchor: 'preview_exp_wb_in_manual_mode',
          lesson: 2,
          what: 'In manual exposure mode (M), chooses whether the screen shows the effect of your exposure and white balance choices live as you change them.',
          options: [
            { name: 'PREVIEW EXP./WB', note: 'Screen shows both exposure and white balance.' },
            { name: 'PREVIEW WB', note: 'Shows only white balance. Use it when brightness will change when you shoot, for example flash in daylight.' },
            { name: 'OFF', note: 'No preview of either. Use it when both will change when you shoot, for example flash with a modelling lamp.' }
          ],
          effect: 'With the preview on, turning the shutter or aperture makes the screen brighter or darker, so you see the result before shooting. With it off, the screen stays the same brightness.',
          start: 'PREVIEW EXP./WB, so manual mode behaves like what-you-see-is-what-you-get.',
          pixel: 'The Pixel always showed a finished-looking preview; this lets you see exposure honestly.'
        },
        {
          id: 'natural-live-view',
          name: 'NATURAL LIVE VIEW',
          anchor: 'natural_live_view',
          lesson: 6,
          what: 'Chooses whether the screen shows the effects of film simulation, white balance and similar settings, or a more neutral view that makes shadows easier to see.',
          options: [
            { name: 'ON', note: 'The screen does not show those effects, so shadows in backlit scenes are easier to see. Colours differ from the final photo, except that monochrome and sepia are still shown.' },
            { name: 'OFF', note: 'The screen shows the effects of your film simulation, white balance and so on.' }
          ]
        },
        {
          id: 'f-log-view-assist',
          name: 'F-Log VIEW ASSIST',
          anchor: 'f-log_view_assist',
          lesson: 11,
          what: 'Shows a tone-corrected preview, close to normal BT.709 video, while you record or watch flat-looking F-Log movies.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'electronic-level-setting',
          name: 'ELECTRONIC LEVEL SETTING',
          anchor: 'electronic_level_setting',
          lesson: 1,
          what: 'Chooses the virtual horizon, an on-screen guide that shows if the camera is tilted.',
          options: [
            { name: 'OFF', note: 'No virtual horizon.' },
            { name: '2D', note: 'A white line shows left-right tilt and turns green when level.' },
            { name: '3D', note: 'Shows tilt left-right and forward-back.' }
          ],
          effect: 'Helps you keep horizons straight. It does not change the photo.',
          start: 'Try 2D for landscapes and buildings. An Fn button can be set to switch between 2D and 3D.'
        },
        {
          id: 'framing-guideline',
          name: 'FRAMING GUIDELINE',
          anchor: 'framing_guidline',
          lesson: 1,
          what: 'Picks the grid lines you can lay over the view to help composition. They are hidden until switched on in DISP. CUSTOM SETTING.',
          options: [
            { name: 'GRID 9', note: 'Rule-of-thirds grid (three by three).' },
            { name: 'GRID 24', note: 'Six-by-four grid.' },
            { name: 'HD FRAMING', note: 'Lines at the top and bottom showing a wide HD crop.' }
          ],
          effect: 'Only helps you line up a shot. The lines are not saved in the photo.',
          start: 'GRID 9, then enable FRAMING GUIDELINE in DISP. CUSTOM SETTING.',
          pixel: 'The Pixel had a grid option in its camera settings.'
        },
        {
          id: 'autorotate-pb',
          name: 'AUTOROTATE PB',
          anchor: 'autorotate_pb',
          lesson: 10,
          what: 'When on, upright (portrait) photos are turned to the right way up when you play them back on the camera.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ],
          pixel: 'The Pixel always showed portrait photos upright.'
        },
        {
          id: 'focus-scale-units',
          name: 'FOCUS SCALE UNITS',
          anchor: 'focus_scale_units',
          lesson: 4,
          what: 'Chooses whether the focus distance scale is shown in metres or feet.',
          options: [
            { name: 'METERS' },
            { name: 'FEET' }
          ]
        },
        {
          id: 'aperture-unit-for-cinema-lens',
          name: 'APERTURE UNIT FOR CINEMA LENS',
          anchor: 'aperture_cinema_lens',
          lesson: 11,
          what: 'When an optional FUJINON MKX cinema lens is fitted, chooses whether the aperture is shown as a T-number (used in film-making) or an f-number (used in stills). Your 18-135mm lens does not need it.',
          options: [
            { name: 'T NUMBER', note: 'Allows for how much light the lens actually passes, so exposure is judged more accurately.' },
            { name: 'F NUMBER', note: 'The usual stills measure; assumes the lens passes all light, so the same f-number can expose slightly differently on different lenses.' }
          ]
        },
        {
          id: 'dual-display-setting',
          name: 'DUAL DISPLAY SETTING',
          anchor: 'dual_display_setting',
          lesson: null,
          what: 'When you use the dual display (two windows on the screen), chooses which window shows the whole frame and which shows a close-up of the focus area.',
          options: [
            { name: 'R:FOCUS L:FRAME', note: 'Small right window shows the focus close-up; large left window shows the whole frame.' },
            { name: 'R:FRAME L:FOCUS', note: 'Small right window shows the whole frame; large left window shows the focus close-up.' }
          ]
        },
        {
          id: 'disp-custom-setting',
          name: 'DISP. CUSTOM SETTING',
          anchor: 'disp_custom_setting',
          lesson: 1,
          what: 'Chooses which indicators, grids and readouts appear in the standard shooting display. Press DISP/BACK to see the standard display, then tick the items you want.',
          options: [
            { name: 'FRAMING GUIDELINE' }, { name: 'FOCUS FRAME' }, { name: 'FOCUS INDICATOR' },
            { name: 'AF DISTANCE INDICATOR' }, { name: 'MF DISTANCE INDICATOR' }, { name: 'HISTOGRAM', note: 'A graph of how bright the picture is.' },
            { name: 'LIVE VIEW HIGHLIGHT ALERT' }, { name: 'SHOOTING MODE' }, { name: 'APERTURE/S-SPEED/ISO' },
            { name: 'INFORMATION BACKGROUND' }, { name: 'Expo. Comp. (Digit)' }, { name: 'Expo. Comp. (Scale)' },
            { name: 'FOCUS MODE' }, { name: 'PHOTOMETRY' }, { name: 'SHUTTER TYPE' }, { name: 'FLASH' },
            { name: 'CONTINUOUS MODE' }, { name: 'DUAL IS MODE' }, { name: 'TOUCH SCREEN MODE' },
            { name: 'WHITE BALANCE' }, { name: 'FILM SIMULATION' }, { name: 'DYNAMIC RANGE' }, { name: 'BOOST MODE' },
            { name: 'FRAMES REMAINING' }, { name: 'IMAGE SIZE/QUALITY' }, { name: 'MOVIE MODE & REC. TIME' },
            { name: 'DIGITAL TELE-CONV.' }, { name: 'COMMUNICATION STATUS' }, { name: 'MIC LEVEL' },
            { name: 'GUIDANCE MESSAGE' }, { name: 'NO MEMORY CARD WARNING' }, { name: 'DATE/TIME' },
            { name: 'BATTERY LEVEL' }, { name: 'FRAMING OUTLINE', note: 'Makes the edge of the frame easier to see against dark backgrounds.' }
          ],
          effect: 'Only changes what is drawn on screen over the live view.',
          start: 'Tick FRAMING GUIDELINE, HISTOGRAM and the electronic level or exposure scale you find useful, and untick anything that clutters the view.',
          pixel: 'The Pixel had a few overlays (grid, level). Here you decide each readout.'
        },
        {
          id: 'large-indicators-mode-evf',
          name: 'LARGE INDICATORS MODE(EVF)',
          anchor: 'large_ind_mode_evf',
          lesson: 1,
          what: 'Switches the viewfinder to a display with big, easy-to-read indicators instead of lots of small ones. Some icons are hidden while it is on.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ],
          effect: 'Only changes the viewfinder readout. A function button can be set to toggle it.',
          start: 'Leave off at first; try ON if the small text is hard to read.'
        },
        {
          id: 'large-indicators-mode-lcd',
          name: 'LARGE INDICATORS MODE(LCD)',
          anchor: 'large_ind_mode_lcd',
          lesson: 1,
          what: 'The same big-indicator display, for the back LCD.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ],
          effect: 'Only changes the LCD readout.',
          start: 'Leave off until you want it.'
        },
        {
          id: 'large-indicators-disp-setting',
          name: 'LARGE INDICATORS DISP. SETTING',
          anchor: 'large_ind_mode_set',
          lesson: 1,
          what: 'Chooses which indicators the large-indicators display shows.',
          options: [
            { name: 'Expo. DISP.', note: 'Pick the items along the bottom of the display. Printed with a letter A in the manual\'s picture.' },
            { name: 'Scale', note: 'ON shows the exposure indicator.' },
            { name: 'L1, L2, L3, L4', note: 'Up to four large icons on the left side.' },
            { name: 'R1, R2, R3, R4', note: 'Up to four large icons on the right side.' }
          ],
          effect: 'Only changes what the large display shows.',
          start: 'Put the settings you check most (such as ISO and film simulation) on the sides.'
        },
        {
          id: 'information-contrast-adj',
          name: 'INFORMATION CONTRAST ADJ.',
          anchor: 'information_control_adj',
          lesson: null,
          what: 'Changes the contrast of the information shown on screen so it is easier to read in different lighting.',
          options: [
            { name: 'HIGH CONTRAST' },
            { name: 'STANDARD' },
            { name: 'LOW CONTRAST' },
            { name: 'DARK AMBIENT LIGHTING', note: 'Adjusted for dim surroundings.' }
          ]
        },
        {
          id: 'location-info',
          name: 'LOCATION INFO',
          anchor: 'location_info',
          lesson: null,
          what: 'When on, shows the location data the camera has received from a smartphone.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'q-menu-background',
          name: 'Q MENU BACKGROUND',
          anchor: 'q_menu_background',
          lesson: 9,
          what: 'Chooses whether the quick menu (opened with the Q button) sits on a see-through or black background while you shoot stills.',
          options: [
            { name: 'TRANSPARENT', note: 'You can still see the live view behind the menu.' },
            { name: 'BLACK', note: 'Solid black, easier to read.' }
          ]
        },
        {
          id: 'q-menu-background-movie',
          name: 'Q MENU BACKGROUND',
          anchor: 'q_menu_background_movie',
          lesson: 11,
          what: 'Movie version: chooses whether the quick menu sits on a see-through or black background while you record movies.',
          options: [
            { name: 'TRANSPARENT' },
            { name: 'BLACK' }
          ]
        }
      ]
    },

    // ---------------------------------------------------------------- BUTTON/DIAL SETTING
    {
      id: 'button-dial-setting',
      name: 'BUTTON/DIAL SETTING',
      short: 'Button/dial',
      what: 'What the buttons, dials, focus lever and touch screen do: what is on the Q menu, what each Fn button does, the command dials, and a lock that stops settings being changed by accident.',
      manual: 'menu_setup/button-dial_setting/',
      items: [
        {
          id: 'focus-lever-setting',
          name: 'FOCUS LEVER SETTING',
          anchor: 'focus_lever_setting',
          lesson: 4,
          what: 'Chooses what the focus lever (the little joystick on the back) does when you press it in (PUSH) and when you tilt it (TILT).',
          options: [
            { name: 'OFF', note: 'PUSH or TILT: does nothing.' },
            { name: 'EDIT FOCUS AREA', note: 'PUSH: choose the focus area size (or move the face/subject frame if detection is on). TILT: shows the focus-area display so you can move the point.' },
            { name: 'ZOOM', note: 'PUSH only: zooms in on the active focus area so you can check it.' },
            { name: 'RESET TO CENTER', note: 'PUSH only: jumps the focus area back to the centre.' },
            { name: 'DIRECT AF POINT SELECTION', note: 'TILT only: move the focus point without leaving the shooting display.' }
          ]
        },
        {
          id: 'edit-save-quick-menu',
          name: 'EDIT/SAVE QUICK MENU',
          anchor: 'edit-save_quick_menu',
          lesson: 9,
          what: 'Chooses which settings appear in the quick menu (the Q button), for still photography.',
          pixel: 'The Pixel had a fixed row of quick settings; here you design yours.'
        },
        {
          id: 'edit-save-quick-menu-movie',
          name: 'EDIT/SAVE QUICK MENU',
          anchor: 'edit-save_quick_menu_movie',
          lesson: 11,
          what: 'Movie version: chooses which settings appear in the quick menu when you film movies.'
        },
        {
          id: 'function-fn-setting',
          name: 'FUNCTION (Fn) SETTING',
          anchor: 'fn_setting',
          lesson: 9,
          what: 'Chooses what each function button does, so you can put the settings you reach for most under your fingers.',
          pixel: 'The Pixel had no programmable buttons.'
        },
        {
          id: 'power-zoom-lens-function-fn-setting',
          name: 'POWER ZOOM LENS FUNCTION (Fn) SETTING',
          anchor: 'power_zoom_lens_fn_setting',
          lesson: null,
          what: 'Chooses the roles of the function buttons found on some power zoom lenses.'
        },
        {
          id: 'selector-button-setting',
          name: 'SELECTOR BUTTON SETTING',
          anchor: 'selector_button_setting',
          lesson: 9,
          what: 'Chooses whether the four direction buttons on the selector act as function buttons or move the focus area.',
          options: [
            { name: 'Fn BUTTON', note: 'The selector\'s up/down/left/right buttons work as function buttons.' },
            { name: 'FOCUS AREA', note: 'They move the focus area. The function roles on those buttons stop working.' }
          ]
        },
        {
          id: 'command-dial-setting',
          name: 'COMMAND DIAL SETTING',
          anchor: 'command_dial_setting',
          lesson: 2,
          what: 'Chooses what the front and rear command dials (the two thumb and finger wheels) control: shutter speed, aperture, exposure compensation, ISO, or nothing.',
          options: [
            { name: 'FRONT COMMAND DIAL 1', note: 'Used when the dials are in their normal positions. Can be shutter speed (S.S. (PROGRAM SHIFT)) or aperture (APERTURE). Aperture only works when the lens aperture ring is on A, or when COMMAND is chosen in APERTURE RING SETTING (A).' },
            { name: 'FRONT COMMAND DIAL 2', note: 'Used when the exposure compensation dial is turned to C. Can be shutter speed, aperture, exposure compensation (EXP. COMPENSATION), ISO, or no role (NONE).' },
            { name: 'FRONT COMMAND DIAL 3', note: 'Used when the ISO dial is turned to C. Same choices as DIAL 2.' },
            { name: 'REAR COMMAND DIAL', note: 'Can be shutter speed, aperture, exposure compensation, ISO, or NONE.' }
          ],
          effect: 'Decides which exposure value changes when you spin each wheel. You can also press and hold the centre of the front dial to open this menu, or press it to cycle through the front-dial settings.',
          start: 'Keep the defaults while learning, so the dials and the camera\'s own labels match.'
        },
        {
          id: 's-s-operation',
          name: 'S.S OPERATION',
          anchor: 's_s_operation',
          lesson: 2,
          what: 'Turns off or on the fine-tuning of shutter speed with the command dials, for the in-between steps between the marked speeds on the shutter speed dial.',
          options: [
            { name: 'ON' },
            { name: 'OFF', note: 'Disables shutter-speed fine-tuning with the command dials.' }
          ],
          effect: 'With ON you can set speeds between the marks on the dial; with OFF the shutter speed is limited to the marked steps.',
          start: 'Leave ON.'
        },
        {
          id: 'command-dial-direction',
          name: 'COMMAND DIAL DIRECTION',
          anchor: 'command_dial_direction',
          lesson: 2,
          what: 'Chooses which way you turn the command dials to raise a value or move to the next item. The front and rear dials can be set separately.',
          options: [
            { name: '- ––––– +', note: 'Turn right for higher values or the next item.' },
            { name: '+ ––––– -', note: 'Turn left for higher values or the next item.' }
          ],
          effect: 'Only flips the direction of the dials. It does not change exposure rules.',
          start: 'Keep the default until you have a strong preference, then flip whichever dial feels backwards.'
        },
        {
          id: 'shutter-af',
          name: 'SHUTTER AF',
          anchor: 'shutter_af',
          lesson: 4,
          what: 'Chooses whether the camera focuses when you press the shutter button halfway. There is a separate setting for AF-S (single focus) and AF-C (continuous focus).',
          options: [
            { name: 'ON', note: 'AF-S: focus locks on the half-press. AF-C: the camera focuses while you hold the half-press.' },
            { name: 'OFF', note: 'No focusing on the half-press, so you focus another way, such as the AF-ON button.' }
          ]
        },
        {
          id: 'shutter-ae',
          name: 'SHUTTER AE',
          anchor: 'shutter_ae',
          lesson: 3,
          what: 'When ON, a half-press of the shutter button locks the exposure. The setting for AF-C focus mode is separate from AF-S and manual focus.',
          options: [
            { name: 'ON', note: 'Exposure is locked while you half-press.' },
            { name: 'OFF', note: 'In burst mode the camera re-measures exposure before every frame.' }
          ]
        },
        {
          id: 'shoot-without-lens',
          name: 'SHOOT WITHOUT LENS',
          anchor: 'shoot_without_lens',
          lesson: 9,
          what: 'Lets the shutter fire even when no lens is attached. Useful for odd adaptors; otherwise leave it off.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ]
        },
        {
          id: 'shoot-without-card',
          name: 'SHOOT WITHOUT CARD',
          anchor: 'shoot_without_card',
          lesson: 0,
          what: 'Chooses whether the shutter works when there is no memory card inside.',
          options: [
            { name: 'ON', note: 'The shutter works with no card, so you can test the camera and use the menus. Nothing is saved.' },
            { name: 'OFF', note: 'The shutter is locked with no card, which stops you losing pictures by accident.' }
          ],
          effect: 'With ON, pictures taken with no card are not recorded anywhere.',
          start: 'OFF, so you never shoot a whole afternoon with no card in.',
          pixel: 'The Pixel always had built-in storage, so this problem did not exist.'
        },
        {
          id: 'lens-zoom-focus-setting',
          name: 'LENS ZOOM/FOCUS SETTING',
          anchor: 'lens zoom_focus_setting',
          lesson: null,
          what: 'Settings for lenses with a focus ring or a power zoom, such as which way the focus ring turns and how fast power zoom moves.',
          options: [
            { name: 'FOCUS RING ROTATE', note: 'CW or CCW: which direction increases the focus distance.' },
            { name: 'FOCUS RING OPERATION', note: 'NONLINEAR or LINEAR focus response for the focus ring, separately for stills and movies. LINEAR can also set the ring\'s rotation angle.' },
            { name: 'CONSTANT SPEED FOCUS (Fn)', note: 'Speed 1 (slow) to 8 (fast) for power focus with function buttons on compatible lenses.' },
            { name: 'CONSTANT SPEED ZOOM (Fn)', note: 'Speed 1 (slow) to 8 (fast) for power zoom with function buttons on compatible lenses.' },
            { name: 'CONSTANT SPEED ZOOM/FOCUS (Fn) OPERATION', note: 'START/STOP SWITCH or ACTIVE WHILE PRESSING.' },
            { name: 'ZOOM RING ROTATE', note: 'CW or CCW: reverses the zoom ring on compatible power zoom lenses.' },
            { name: 'ZOOM/FOCUS CONTROL RING', note: 'ZOOM or FOCUS: the job of the control ring on compatible power zoom lenses.' }
          ]
        },
        {
          id: 'ae-af-lock-mode',
          name: 'AE/AF-LOCK MODE',
          anchor: 'ae-af-lock_mode',
          lesson: 3,
          what: 'Sets how a button assigned to lock exposure or focus behaves: hold it, or press once to lock and again to release.',
          options: [
            { name: 'AE&AF ON WHEN PRESSING', note: 'Locks only while the button is held down.' },
            { name: 'AE&AF ON/OFF SWITCH', note: 'Locks when pressed and stays locked until pressed again.' }
          ]
        },
        {
          id: 'awb-lock-mode',
          name: 'AWB-LOCK MODE',
          anchor: 'awb-lock_setting',
          lesson: 6,
          what: 'Sets how a button assigned to auto white balance lock behaves. The lock keeps the colour balance the camera last measured, when white balance is on WHITE PRIORITY, AUTO or AMBIENCE PRIORITY.',
          options: [
            { name: 'AWB ON WHEN PRESSING', note: 'Locks while the button is held.' },
            { name: 'AWB ON/OFF SWITCH', note: 'Press once to lock, again to release.' }
          ]
        },
        {
          id: 'aperture-ring-setting-a',
          name: 'APERTURE RING SETTING (A)',
          anchor: 'aperture_ring_setting',
          lesson: 2,
          what: 'When the lens aperture ring is on A (auto), chooses whether the front command dial can still change the aperture. Your XF18-135mm lens has an aperture ring.',
          options: [
            { name: 'AUTO', note: 'The camera sets the aperture itself.' },
            { name: 'COMMAND', note: 'You set the aperture with the front command dial even though the ring is on A.' }
          ],
          effect: 'With COMMAND you can change aperture with your thumb and fingers instead of turning the lens ring.',
          start: 'Keep AUTO while you learn the ring; try COMMAND later if you prefer a dial.'
        },
        {
          id: 'aperture-setting',
          name: 'APERTURE SETTING',
          anchor: 'aperture_setting',
          lesson: 2,
          what: 'For lenses that have no aperture ring, chooses how you set the aperture. Your XF18-135mm lens has a ring, so this mainly applies to other lenses.',
          options: [
            { name: 'AUTO + MANUAL', note: 'Front command dial sets the aperture; turn past the smallest opening to reach A (auto).' },
            { name: 'AUTO', note: 'The camera picks the aperture; works in exposure modes P and S.' },
            { name: 'MANUAL', note: 'Front command dial sets the aperture; works in exposure modes A and M.' }
          ],
          effect: 'Decides whether the camera or you control aperture on ringless lenses.',
          start: 'Nothing to change for this lens; leave it as it is.'
        },
        {
          id: 'fn1-button-setting',
          name: 'Fn1 BUTTON SETTING',
          anchor: 'iso_button_setting',
          lesson: 9,
          what: 'Chooses what the Fn1 button does when you are viewing pictures, with the smartphone transfer jobs on offer.',
          options: [
            { name: 'SMARTPHONE TRANSFER ORDER', note: 'Marks the current picture to be sent to the paired smartphone. If no phone is paired, the pairing options appear.' },
            { name: 'SELECT & SMARTPHONE TRANSFER ORDER', note: 'Opens a picture-picking screen to choose pictures to send to the paired phone.' }
          ],
          pixel: 'The Pixel backed up to Google Photos by itself; here you mark what goes to the phone.'
        },
        {
          id: 'touch-screen-setting',
          name: 'TOUCH SCREEN SETTING',
          anchor: 'touch_screen_setting',
          lesson: 9,
          what: 'Turns the back screen\'s touch controls on or off, in several parts: shooting, double tap, gestures, touch zoom, playback, and which part of the screen counts while you use the viewfinder.',
          options: [
            { name: 'TOUCH SCREEN SETTING', note: 'The first one is for shooting; ON or OFF.' },
            { name: 'DOUBLE TAP SETTING', note: 'ON: tapping twice zooms in on your subject.' },
            { name: 'TOUCH FUNCTION', note: 'ON enables swipe-style touch gestures.' },
            { name: 'TOUCH ZOOM', note: 'ON: pinch or tap to zoom, if the lens supports it.' },
            { name: 'EVF TOUCH SCREEN AREA SETTINGS', note: 'Which part of the LCD reacts to touch while you use the viewfinder (all, halves, quarters, or OFF). This stops your nose triggering things.' }
          ],
          pixel: 'The Pixel was almost all touch; here touch is one option among many.'
        },
        {
          id: 'lock',
          name: 'LOCK',
          anchor: 'lock',
          lesson: 9,
          what: 'Locks chosen controls so you do not change them by accident. Press and hold MENU/OK while shooting to lock, and again to unlock.',
          options: [
            { name: 'UNLOCK', note: 'Removes the lock settings.' },
            { name: 'ALL FUNCTION', note: 'Locks every control in the FUNCTION SELECTION list.' },
            { name: 'SELECTED FUNCTION', note: 'Locks only the controls you ticked in FUNCTION SELECTION.' }
          ]
        }
      ]
    },

    // ---------------------------------------------------------------- POWER MANAGEMENT
    {
      id: 'power-management',
      name: 'POWER MANAGEMENT',
      short: 'Power',
      what: 'How soon the camera switches itself off when idle, whether it favours speed or battery life, and how hot it may get before it switches itself off.',
      manual: 'menu_setup/power_management/',
      items: [
        {
          id: 'auto-power-off',
          name: 'AUTO POWER OFF',
          anchor: 'auto_power_off',
          lesson: 1,
          what: 'Sets how long the camera waits with no button presses before turning itself off. Shorter times save battery.',
          options: [
            { name: '5 MIN' },
            { name: '2 MIN' },
            { name: '1 MIN' },
            { name: '30 SEC' },
            { name: '15 SEC' },
            { name: 'OFF', note: 'The camera stays on until you switch it off.' }
          ],
          effect: 'Longer waits use more battery; a short wait means you wake the camera more often with a half-press.',
          start: '2 MIN is a good balance of battery life and readiness.',
          pixel: 'The Pixel slept in the background on its own and woke instantly.'
        },
        {
          id: 'performance',
          name: 'PERFORMANCE',
          anchor: 'power_management',
          lesson: 1,
          what: 'Trades battery life for speed. It affects autofocus and viewfinder responsiveness.',
          options: [
            { name: 'BOOST', note: 'Faster focus and viewfinder performance. The battery drains faster.' },
            { name: 'NORMAL', note: 'Standard performance and battery life.' },
            { name: 'ECONOMY', note: 'Limits focus and viewfinder performance for better battery life than NORMAL.' }
          ],
          effect: 'BOOST can make focusing and the viewfinder feel quicker and smoother, at the cost of battery.',
          start: 'NORMAL for everyday use; BOOST for action or when you will not run out of charge.',
          pixel: 'The Pixel hid this kind of choice from you.'
        },
        {
          id: 'evf-lcd-boost-setting',
          name: 'EVF/LCD BOOST SETTING',
          anchor: 'boost_setting',
          lesson: 1,
          what: 'When PERFORMANCE is on BOOST, chooses what the viewfinder and back screen are tuned for.',
          options: [
            { name: 'EVF/LCD LOW LIGHT PRIORITY', note: 'Brightens the display so shadows are easier to see. Moving subjects may show ghosting.' },
            { name: 'EVF/LCD RESOLUTION PRIORITY', note: 'More detail on screen.' },
            { name: 'EVF FRAME RATE PRIORITY (100P)', note: 'Faster EVF refresh for smoother motion.' },
            { name: 'EVF FRAME RATE PRIORITY (200P EQUIV.)', note: 'Even smoother motion; the EVF may look darker.' }
          ],
          effect: 'Only changes how the screens behave in BOOST mode.',
          start: 'Leave it until you use BOOST; then try 100P for action, or RESOLUTION PRIORITY for careful framing.'
        },
        {
          id: 'auto-power-off-temp',
          name: 'AUTO POWER OFF TEMP.',
          anchor: 'auto_power_off_temp',
          lesson: null,
          what: 'Chooses how hot the camera may get before it switches itself off. It first warns you, then shuts down if it keeps heating.',
          options: [
            { name: 'STANDARD', note: 'Shuts off when it reaches the standard temperature.' },
            { name: 'HIGH', note: 'Lets you keep shooting at a higher temperature (useful for long movies), but the body can get hot enough to burn skin on long contact, so use it on a tripod or avoid touching it.' }
          ]
        }
      ]
    },

    // ---------------------------------------------------------------- SAVE DATA SET-UP
    {
      id: 'save-data-setting',
      name: 'SAVE DATA SET-UP',
      short: 'Save data',
      what: 'How files are saved: file numbers and names, what goes on each of the two card slots, folders, your copyright details and location tags.',
      manual: 'menu_setup/save_data_set-up/',
      items: [
        {
          id: 'frame-no',
          name: 'FRAME NO.',
          anchor: 'frame_no',
          lesson: 0,
          what: 'Each picture gets a four-digit number in its file name. This chooses whether the count carries on or starts again at 0001 with a new or freshly formatted card.',
          options: [
            { name: 'CONTINUOUS', note: 'Carries on from the last number used, which avoids duplicate file names.' },
            { name: 'RENEW', note: 'Restarts at 0001 after formatting or when you insert a new card.' }
          ],
          def: 'CONTINUOUS',
          effect: 'Only changes file names. At frame number 999-9999 the shutter locks until you put in a formatted card.',
          start: 'CONTINUOUS, so files from different cards do not clash when you copy them to one folder on your laptop.',
          pixel: 'The Pixel named files by date and time; the camera uses a running number.'
        },
        {
          id: 'edit-file-name',
          name: 'EDIT FILE NAME',
          anchor: 'edit_file_name',
          lesson: 10,
          what: 'Changes the first letters of your file names. sRGB photos use a four-letter prefix and Adobe RGB photos a three-letter prefix preceded by an underscore.',
          options: [
            { name: 'sRGB', note: 'Four-letter prefix; default DSCF, for example DSCF0001.' },
            { name: 'Adobe RGB', note: 'Three-letter prefix after an underscore; default _DSF, for example _DSF0001.' }
          ]
        },
        {
          id: 'card-slot-setting',
          name: 'CARD SLOT SETTING',
          anchor: 'card_slot_setting_still_image',
          lesson: 0,
          what: 'Says what the second memory card is for, if you use two cards.',
          options: [
            { name: 'SEQUENTIAL', note: 'Use card 2 only when card 1 is full.' },
            { name: 'BACKUP', note: 'Every picture is saved twice, once on each card.' },
            { name: 'SEPARATE', note: 'RAW files go on card 1 and JPEG or HEIF files on card 2. Only applies when IMAGE QUALITY is FINE+RAW or NORMAL+RAW.' }
          ],
          effect: 'Decides where your files land, and whether you get an automatic copy.',
          start: 'SEQUENTIAL with one card. BACKUP is worth it for work you cannot reshoot, when you have two cards.',
          pixel: 'The Pixel saved to one built-in store and Google Photos was your backup.'
        },
        {
          id: 'select-slot-sequential',
          name: 'SELECT SLOT(SEQUENTIAL)',
          anchor: 'select_slot_sequential_still_image',
          lesson: null,
          what: 'When CARD SLOT SETTING is on SEQUENTIAL, chooses which card the camera fills first.',
          options: [
            { name: 'SLOT1' },
            { name: 'SLOT2' }
          ]
        },
        {
          id: 'select-folder',
          name: 'SELECT FOLDER',
          anchor: 'select_folder',
          lesson: 10,
          what: 'Lets you make a new folder on the card and choose the folder that new pictures are saved into.',
          options: [
            { name: 'SELECT FOLDER', note: 'Pick an existing folder to save into.' },
            { name: 'CREATE FOLDER', note: 'Type a five-character folder name; it is made when you next take a picture.' }
          ],
          pixel: 'The Pixel dropped everything in one camera album; folders on the card help sort practice shoots.'
        },
        {
          id: 'copyright-info',
          name: 'COPYRIGHT INFO',
          anchor: 'copyright_info',
          lesson: 0,
          what: 'Stores your name as author and copyright holder inside each new photo\'s details (Exif data). It only applies to pictures taken after you set it.',
          options: [
            { name: 'DISP COPYRIGHT INFO', note: 'Shows what is stored now.' },
            { name: 'ENTER AUTHOR\'S INFO', note: 'Type the photographer\'s name.' },
            { name: 'ENTER COPYRIGHT INFO', note: 'Type the copyright holder\'s name.' },
            { name: 'DELETE COPYRIGHT INFO', note: 'Clears it for future pictures; old pictures keep what they have.' }
          ],
          effect: 'Your name travels hidden inside each file; the picture looks the same.',
          start: 'Enter your name now, so every photo from the start carries it.',
          pixel: 'The Pixel did not stamp an author name by default.'
        },
        {
          id: 'geotagging',
          name: 'GEOTAGGING',
          anchor: 'geotagging',
          lesson: 10,
          what: 'When on, saves the location the camera received from a paired smartphone into each photo as it is taken.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ],
          pixel: 'The Pixel tagged location itself from its own GPS when the setting was on.'
        }
      ]
    }
  ]
};

// ---------------------------------------------------------------------------
// NETWORK/USB SETTING menu
// ---------------------------------------------------------------------------
XT5.menus.network = {
  name: 'Network/USB menu',
  tabs: [
    {
      id: 'network-usb-setting',
      name: 'NETWORK/USB SETTING',
      short: 'Network/USB',
      what: 'Connecting the camera to other things: your phone over Bluetooth, a Wi-Fi network, a computer over USB, and the Frame.io online service, plus airplane mode to switch all the wireless off.',
      manual: 'connections/network_usb_menu/',
      items: [
        {
          id: 'nw-bluetooth-smartphone-setting',
          name: 'Bluetooth/SMARTPHONE SETTING',
          anchor: 'bluetooth-smartphone_setting',
          lesson: 10,
          what: 'Pairs the camera with a phone running Fujifilm\'s smartphone app (FUJIFILM XApp) and controls what is sent: picture uploads, location, and transfer when the camera is off.',
          options: [
            { name: 'PAIRING REGISTRATION', note: 'Pair with a phone or tablet that has the app.' },
            { name: 'SELECT PAIRING DESTINATION', note: 'Pick one of the devices you have paired; NO CONNECTION exits without connecting.' },
            { name: 'DELETE PAIRING REG.', note: 'Removes a device from the pairing list.' },
            { name: 'Bluetooth DEVICE LIST', note: 'Lists other paired devices or ends pairing with them.' },
            { name: 'Bluetooth ON/OFF', note: 'ON: connects automatically to paired phones running the app.' },
            { name: 'AUTO IMAGE TRANSFER ORDER', note: 'ON: sends pictures to the phone as you take them.' },
            { name: 'SMARTPHONE LOCATION SYNC.', note: 'ON: keeps downloading location from the phone while the app is running. The location icon turns red if it has not updated for over 30 minutes.' },
            { name: 'NAME', note: 'The name that identifies this camera on the wireless network.' },
            { name: 'CONNECT WHILE POWER OFF', note: 'ON: keeps the Bluetooth link even when the camera is off, so the app can transfer pictures or switch the camera on.' },
            { name: 'IMAGE TRANSFER WHILE POWER OFF', note: 'ON: keeps sending pictures to the phone while the camera is off.' },
            { name: 'RESIZE IMAGE FOR SMARTPHONE', note: 'ON (recommended): shrinks pictures for sending. Card originals are untouched. Only applies to sizes L and M.' },
            { name: 'WIRELESS COM. FREQUENCY SETTING', note: '2.4GHz (IEEE802.11 b/g/n) or 5GHz (IEEE802.11 a/n/ac). Some places ban outdoor use of parts of the 5 GHz band, so check before choosing it. Choices depend on where the camera was sold.' },
            { name: 'SELECT FILE TYPE', note: 'Tick which of JPEG, RAW and HEIF are uploaded.' }
          ],
          pixel: 'The Pixel backed up to Google Photos automatically. The X-T5 sends pictures to your phone only through the app, then your phone can back them up.'
        },
        {
          id: 'nw-airplane-mode',
          name: 'AIRPLANE MODE',
          anchor: 'airplane_mode',
          lesson: 10,
          what: 'Switches off the camera\'s wireless LAN and Bluetooth in one go.',
          options: [
            { name: 'ON' },
            { name: 'OFF' }
          ],
          pixel: 'It works like airplane mode on the Pixel.'
        },
        {
          id: 'nw-network-setting',
          name: 'NETWORK SETTING',
          anchor: 'network_settings',
          lesson: 10,
          what: 'Sets up the camera\'s connection to a Wi-Fi network. Pick a saved network and choose EDIT to change it.',
          options: [
            { name: 'ACCESS POINT SETTING', note: 'SIMPLE SETUP for easy connection, or MANUAL SETUP to pick from a list (SELECT FROM NETWORK LIST) or type the network name (ENTER SSID).' },
            { name: 'IP ADDRESS SETTING', note: 'AUTO lets the network assign an address. MANUAL lets you type the IP ADDRESS, SUBNET MASK, GATEWAY ADDRESS and DNS SERVER ADDRESS.' }
          ]
        },
        {
          id: 'nw-frameio-camera-to-cloud',
          name: 'Frame.io Camera to Cloud',
          anchor: 'frameio_camera_to_cloud',
          lesson: 10,
          what: 'Uploads photos and movies over Wi-Fi to Frame.io, an online service for sharing video and photos with a team. You can ignore it unless you use Frame.io.',
          options: [
            { name: 'CONNECT', note: 'Connects to the Frame.io project over wireless LAN. Register the network in NETWORK SETTING first.' },
            { name: 'DISCONNECT', note: 'Ends the connection.' },
            { name: 'GET PAIRING CODE', note: 'Shows a code to type into Frame.io on a computer or tablet to link camera and project.' },
            { name: 'SELECT FILE TYPE', note: 'Tick which of MOV/MP4, JPEG, RAW, HEIF and TIFF to upload.' },
            { name: 'UPLOAD SETTING', note: 'Includes SELECT IMAGE & TRANSFER, AUTO IMAGE TRANSFER ORDER, TRANSFER/SUSPEND, IMAGE TRANSFER WHILE POWER OFF and ROOT CERTIFICATE.' },
            { name: 'UPLOAD STATUS', note: 'Shows the upload progress.' },
            { name: 'TRANSFER QUEUE', note: 'Lists files waiting to upload.' },
            { name: 'RESET TRANSFER ORDER', note: 'Removes the upload marks from all files.' }
          ]
        },
        {
          id: 'nw-connection-mode',
          name: 'CONNECTION MODE',
          anchor: 'connection_mode',
          lesson: 10,
          what: 'Chooses what the camera does when you plug a USB cable (or Wi-Fi) into another device. Pick the one that matches what is on the other end.',
          options: [
            { name: 'USB CARD READER', note: 'Pick this to copy photos from the camera to a computer over USB-C, including your Linux laptop. When you connect, the camera automatically goes into data-transfer mode so the computer can copy files from the card. Set USB POWER SUPPLY/COMM SETTING to AUTO or POWER SUPPLY OFF/COMM ON first, switch the camera off, plug in, then switch on. Use a data-capable cable under 1 m, no hub. The camera works normally when it is not connected.' },
            { name: 'USB WEBCAM', note: 'Use the camera as a webcam for a computer.' },
            { name: 'USB TETHERSHOOTING AUTO', note: 'Remote shooting of photos and movies from a connected device such as a gimbal or drone. What works depends on the device.' },
            { name: 'USB TETHERSHOOTING FIXED', note: 'Same, but the camera stays in tethered (remote-control) mode even when the device is off or unplugged, so it can resume control after a drop-out. By default, pictures are not saved to the memory card.' },
            { name: 'WIRELESS TETHERSHOOTING FIXED', note: 'Wireless remote shooting. Choose the access point in NETWORK SETTING.' },
            { name: 'USB RAW CONV./BACKUP RESTORE', note: 'For RAW processing on a computer with X RAW STUDIO, and for saving and loading camera settings with FUJIFILM X Acquire (BACKUP RESTORE).' }
          ],
          pixel: 'The Pixel needed no mode choice; it showed a file-transfer prompt when plugged in.'
        },
        {
          id: 'nw-usb-power-supply-comm-setting',
          name: 'USB POWER SUPPLY/COMM SETTING',
          anchor: 'usb_power_supply-comm_setting',
          lesson: 10,
          what: 'Chooses whether the USB-C port gives or takes power, or moves data, when plugged into a computer, phone or other device.',
          options: [
            { name: 'AUTO', note: 'The camera switches between power and data itself.' },
            { name: 'POWER SUPPLY ON/COMM OFF', note: 'Takes power from the device to spare the battery. Data transfer is disabled.' },
            { name: 'POWER SUPPLY OFF/COMM ON', note: 'Exchanges data but does not take power from the device. Use this for devices that cannot supply power.' }
          ],
          start: 'AUTO, or POWER SUPPLY OFF/COMM ON, for copying photos to a computer. The battery charges while the camera is off whichever you pick.'
        },
        {
          id: 'nw-information',
          name: 'INFORMATION',
          anchor: 'information',
          lesson: 10,
          what: 'Shows the camera\'s MAC address, Bluetooth address and wireless IP address, which are like the camera\'s ID numbers on a network.'
        },
        {
          id: 'nw-reset-wireless-setting',
          name: 'RESET WIRELESS SETTING',
          anchor: 'reset_wireless_setting',
          lesson: 10,
          what: 'Puts all the wireless settings back to their factory values.'
        }
      ]
    }
  ]
};

// ---------------------------------------------------------------------------
// PLAY BACK MENU
// ---------------------------------------------------------------------------
XT5.menus.playback = {
  name: 'Playback menu',
  tabs: [
    {
      id: 'play-back-menu',
      name: 'PLAY BACK MENU',
      short: 'Playback',
      what: 'Things to do with photos already on the card: develop RAW files in the camera, crop and resize, delete and protect, rate them, copy between cards and send them to your phone.',
      manual: 'playback/menu_playback/',
      items: [
        {
          id: 'pb-switch-slot',
          name: 'SWITCH SLOT',
          anchor: 'switch_slot',
          lesson: 10,
          what: 'Chooses which memory card you look at when two are inserted.'
        },
        {
          id: 'pb-raw-conversion',
          name: 'RAW CONVERSION',
          anchor: 'raw_conversion',
          lesson: 10,
          what: 'Lets you "develop" a RAW photo inside the camera: change settings such as film simulation or white balance and save the result as a new JPEG-type copy. The RAW file is kept as it was.',
          options: [
            { name: 'REFLECT SHOOTING COND.', note: 'Starts from the settings used when the photo was taken.' },
            { name: 'FILE TYPE' },
            { name: 'IMAGE SIZE' },
            { name: 'IMAGE QUALITY' },
            { name: 'PUSH/PULL PROCESSING', note: 'Brightens or darkens the exposure.' },
            { name: 'DYNAMIC RANGE', note: 'Brings out detail in highlights.' },
            { name: 'D RANGE PRIORITY', note: 'Keeps detail in both highlights and shadows in contrasty scenes.' },
            { name: 'FILM SIMULATION', note: 'Applies a film-style look.' },
            { name: 'MONOCHROMATIC COLOR', note: 'Tint for ACROS and MONOCHROME.' },
            { name: 'GRAIN EFFECT', note: 'Adds film grain.' },
            { name: 'COLOR CHROME EFFECT', note: 'More tonal range in strong reds, yellows and greens.' },
            { name: 'COLOR CHROME FX BLUE', note: 'More tonal range in blues.' },
            { name: 'SMOOTH SKIN EFFECT' },
            { name: 'WHITE BALANCE' },
            { name: 'WB SHIFT', note: 'Fine-tunes white balance.' },
            { name: 'TONE CURVE', note: 'Adjusts highlights and shadows.' },
            { name: 'COLOR', note: 'Colour strength.' },
            { name: 'SHARPNESS' },
            { name: 'HIGH ISO NR', note: 'Reduces noise (speckle).' },
            { name: 'CLARITY', note: 'Adds punch to mid-size detail.' },
            { name: 'LENS MODULATION OPTIMIZER', note: 'Improves sharpness lost to diffraction and soft corners.' },
            { name: 'COLOR SPACE' },
            { name: 'HDR MODE' },
            { name: 'DIGITAL TELE-CONV.', note: 'Applies the crop that was used when the photo was taken.' }
          ],
          pixel: 'The Pixel baked its look into the photo; RAW lets you redo it later with the camera or on your laptop.'
        },
        {
          id: 'pb-heif-to-jpeg-tiff-conversion',
          name: 'HEIF TO JPEG/TIFF CONVERSION',
          anchor: 'heif_to_jpeg_tiff',
          lesson: 10,
          what: 'Converts HEIF photos (a modern, small file type some programs cannot open) into JPEG or TIFF copies.',
          options: [
            { name: 'SELECT IMAGES', note: 'Pick the HEIF pictures to convert.' },
            { name: 'FILE FORMAT', note: 'JPEG, TIFF 8bit or TIFF 16bit.' },
            { name: 'SELECT SLOT TO RECORD', note: 'SLOT1 or SLOT2: which card the copies go to.' }
          ],
        },
        {
          id: 'pb-erase',
          name: 'ERASE',
          anchor: 'erase',
          lesson: 10,
          what: 'Deletes one picture, several chosen pictures, or all unprotected pictures. Deleted pictures cannot be recovered, so protect or copy important ones first.',
          options: [
            { name: 'FRAME', note: 'Delete pictures one at a time. There is no confirmation box, so check the picture before you press MENU/OK.' },
            { name: 'SELECTED FRAMES', note: 'Tick several pictures, press DISP/BACK, then confirm OK.' },
            { name: 'ALL FRAMES', note: 'Deletes every picture that is not protected, after a confirmation.' }
          ],
          pixel: 'The Pixel moved deleted photos to a trash you could recover from; the camera has no trash.'
        },
        {
          id: 'pb-simultaneous-delete',
          name: 'SIMULTANEOUS DELETE',
          anchor: 'simultaneous_delete',
          lesson: 10,
          what: 'If you saved RAW and JPEG/HEIF copies on separate cards (CARD SLOT SETTING on SEPARATE), chooses whether deleting the RAW also deletes its twin.',
          options: [
            { name: 'ON', note: 'Deleting the RAW from slot 1 also deletes the JPEG or HEIF from slot 2.' },
            { name: 'OFF', note: 'The twin is kept.' }
          ]
        },
        {
          id: 'pb-crop',
          name: 'CROP',
          anchor: 'crop',
          lesson: 10,
          what: 'Makes a cropped copy of the current picture as a new file. All copies are 3:2 shaped. The tighter the crop, the fewer pixels it has.',
          pixel: 'Like cropping in Google Photos, but saved as a new file.'
        },
        {
          id: 'pb-resize',
          name: 'RESIZE',
          anchor: 'resize',
          lesson: 10,
          what: 'Makes a smaller copy of the current picture as a new file. Available sizes depend on the original\'s size.'
        },
        {
          id: 'pb-protect',
          name: 'PROTECT',
          anchor: 'protect',
          lesson: 10,
          what: 'Protects pictures from being deleted by accident. Protected pictures are still erased if you format the card.',
          options: [
            { name: 'FRAME', note: 'Protect chosen pictures.' },
            { name: 'SET ALL', note: 'Protect every picture.' },
            { name: 'RESET ALL', note: 'Remove all protection.' }
          ]
        },
        {
          id: 'pb-image-rotate',
          name: 'IMAGE ROTATE',
          anchor: 'image_rotate',
          lesson: 10,
          what: 'Turns a picture by 90 degrees so it plays back the right way up on the camera. Needs AUTOROTATE PB set to ON, and the picture must not be protected. It does not change the file when viewed on a computer.'
        },
        {
          id: 'pb-voice-memo-setting',
          name: 'VOICE MEMO SETTING',
          anchor: 'voice_memo_setting',
          lesson: 10,
          what: 'Lets you attach a voice note of up to 30 seconds to a photo. Hold the centre of the front command dial to record, and press it to play back.'
        },
        {
          id: 'pb-rating',
          name: 'RATING',
          anchor: 'rating',
          lesson: 10,
          what: 'Gives pictures a star rating from 0 to 5 so you can find the best later. You cannot rate protected pictures, movies, or pictures taken with other cameras.',
          pixel: 'The Pixel had a favourite heart; here you get five stars.'
        },
        {
          id: 'pb-copy',
          name: 'COPY',
          anchor: 'copy',
          lesson: 10,
          what: 'Copies pictures from one card to the other when two cards are inserted. Files over 4 GB will not copy to a card of 32 GB or less.',
          options: [
            { name: 'SLOT1 SLOT2', note: 'From the first card to the second.' },
            { name: 'SLOT2 SLOT1', note: 'From the second card to the first.' },
            { name: 'FRAME', note: 'Copy chosen pictures.' },
            { name: 'ALL FRAMES', note: 'Copy every picture.' }
          ]
        },
        {
          id: 'pb-transfer-image-to-smartphone',
          name: 'TRANSFER IMAGE TO SMARTPHONE',
          anchor: 'transfer_image_to_smartphone',
          lesson: 10,
          what: 'Marks pictures to send to a paired smartphone over Bluetooth, then sends them. You cannot send protected pictures, movies, RAW files, or pictures from other cameras, and the limit is 999 at once.',
          options: [
            { name: 'SELECT IMAGE & TRANSFER', note: 'Pick pictures, then DISP/BACK and START TRANSFER.' },
            { name: 'RESET', note: 'Clears all the upload marks first.' }
          ],
          pixel: 'The Pixel backed up to Google Photos without you choosing pictures.'
        },
        {
          id: 'pb-slide-show',
          name: 'SLIDE SHOW',
          anchor: 'slide_show',
          lesson: 10,
          what: 'Plays your pictures one after another automatically. The camera does not switch off during a slide show.'
        },
        {
          id: 'pb-photobook-assist',
          name: 'PHOTOBOOK ASSIST',
          anchor: 'photobook_assist',
          lesson: 10,
          what: 'Picks photos for a photo book, up to 300 pictures, which you can then use with Fujifilm\'s photobook tools. Movies cannot be picked.',
          options: [
            { name: 'NEW BOOK', note: 'Start a book. The first picture you select becomes the cover.' },
            { name: 'EDIT', note: 'Change an existing book.' },
            { name: 'ERASE', note: 'Delete a book.' }
          ]
        },
        {
          id: 'pb-print-order-dpof',
          name: 'PRINT ORDER (DPOF)',
          anchor: 'print_order',
          lesson: 10,
          what: 'Makes a list of pictures and how many copies of each to print on a printer that supports the DPOF standard. Up to 999 pictures from one card.',
          options: [
            { name: 'WITH DATE', note: 'Prints the date on the pictures.' },
            { name: 'WITHOUT DATE', note: 'Prints without dates.' },
            { name: 'RESET ALL', note: 'Clears the order.' }
          ]
        },
        {
          id: 'pb-disp-aspect',
          name: 'DISP ASPECT',
          anchor: 'disp_aspect',
          lesson: 10,
          what: 'Chooses how still pictures are shaped on a TV or other HD screen when you connect an HDMI cable. Only available with an HDMI cable connected.',
          options: [
            { name: '16:9', note: 'Fills a wide screen; the top and bottom of 3:2 photos are cropped off.' },
            { name: '3:2', note: 'Shows the whole picture.' }
          ]
        }
      ]
    }
  ]
};

XT5.todo = (XT5.todo || []).concat([
  'menu-setup: the USER SETTING language item is named 言語/LANG. as the manual\'s picture of the USER SETTING screen shows it (the manual\'s text gives it no name). Its options (the list of languages) are not listed.',
  'menu-setup: the two ELECTRONIC SHUTTER VOLUME / ELECTRONIC SHUTTER SOUND pairs are not stills-vs-movies; the manual shows one pair for the mechanical and electronic front-curtain shutter (ids mech-shutter-*) and one for the electronic shutter (ids es-shutter-*). Both are still-photo items, so neither starts with "Movie version:".',
  'menu-setup: volume options (AF BEEP VOL. etc.) are icons in the manual; they are written here as High, Medium, Low, Mute.',
  'menu-setup: IMAGE DISP. is printed as 1.5 SEC/0.5 SEC in one row; written here as two options.',
  'menu-setup: CONNECTION MODE option spelling: the options table prints USB TETHERSHOOTING AUTO/FIXED and WIRELESS TETHERSHOOTING FIXED, while the connections pages print "TETHER SHOOTING". Check the camera screen.',
  'menu-setup: the manual\'s USB pages describe copying to Windows and macOS only. Linux with USB CARD READER is not documented; test it on the laptop.',
  'menu-setup: sub-settings of ELECTRONIC LEVEL SETTING (only OFF, 2D, 3D are given on the display page) and of DISP. CUSTOM SETTING defaults (not shown as text) are not verified; check on the camera.',
  'menu-setup: APERTURE SETTING is described for lenses with no aperture ring; confirm on the camera whether it has any effect with the XF18-135mm, which has a ring.',
  'menu-setup: the manual does not state defaults for most items, so def is given only for FRAME NO. (inferred from the RESET note: RESET sets FRAME NO. to CONTINUOUS).'
]);
