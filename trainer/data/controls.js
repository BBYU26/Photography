window.XT5 = window.XT5 || {};

// Physical controls on the X-T5 body and the XF18-135mm lens.
// Sources: the official X-T5 manual (reference/manual/) and the lens owner's manual (reference/lens-xf18-135.md).
XT5.controls = [

  /* ---------------------------------------------------------------- TOP */

  {
    id: "shutter-button",
    name: "Shutter button",
    where: "Top plate, on the grip, inside the ON/OFF switch",
    lesson: 1,
    what: "Press it halfway and the camera focuses and measures the light. Press it all the way down and it takes the picture. Use a gentle squeeze rather than a jab, so the camera does not shake.",
    positions: [
      ["Halfway", "Focus and exposure are set and locked while you hold it (the default; the menu can turn this off)."],
      ["All the way", "The shutter fires. In burst mode it keeps firing while you hold it down."],
      ["Halfway, while viewing pictures", "Takes you straight back to shooting."]
    ],
    pixel: "On the Pixel you tapped a big on-screen button. Here the half-press is a separate step you can feel, and it is how you decide when to focus.",
    manual: "basic_photo/photo_take/"
  },
  {
    id: "on-off",
    name: "ON/OFF switch",
    where: "Top plate, a ring around the shutter button",
    lesson: 0,
    what: "Turn it to ON to switch the camera on and to OFF to switch it off. The camera also sleeps by itself after a while; a half-press of the shutter button wakes it.",
    positions: [
      ["ON", "Camera on."],
      ["OFF", "Camera off. Switch off before you change the lens, battery or card."]
    ],
    start: "Switch off before putting the camera in a bag, so a knock cannot fire it or drain the battery.",
    manual: "first_step/turn_on-off/"
  },
  {
    id: "fn1",
    name: "Fn1 button",
    where: "Top plate, just in front of the shutter button",
    lesson: 9,
    what: "A function button: a shortcut you can give any job from a long list. Out of the box it switches FACE DETECTION ON/OFF.",
    positions: [
      ["Default", "FACE DETECTION ON/OFF."],
      ["To change it", "Hold DISP/BACK, or use BUTTON/DIAL SETTING > FUNCTION (Fn) SETTING."]
    ],
    start: "RECALL CUSTOM 1 SETTING: one press loads your Street bank (C1), and another press goes back to the settings you had before. Load Wildlife (C2) first and the button should swap the two. The Presets tab has the steps and a quick test.",
    pixel: "The Pixel had no spare buttons. Here you pick what each one does.",
    manual: "shortcuts/function_buttons/#function_buttons"
  },
  {
    id: "shutter-dial",
    name: "Shutter speed dial",
    where: "Top plate, right of the viewfinder hump (the STILL/MOVIE dial sits under it)",
    lesson: 2,
    what: "Sets how long the shutter stays open. The numbers are fractions of a second: 60 means 1/60 s and 1 means a whole second. Turn it to A and the camera chooses the speed. Press the dial lock release first to turn it.",
    positions: [
      ["A", "The camera chooses the shutter speed."],
      ["8000, 4000, 2000, 1000, 500", "Very fast: 1/8000 s down to 1/500 s. Freezes fast action."],
      ["250X", "1/250 s, the fastest speed that works with flash."],
      ["125, 60, 30, 15, 8, 4, 2", "1/125 s down to 1/2 s. Medium to slow speeds."],
      ["1", "One second. Use a tripod."],
      ["T", "Time: choose a long exposure with the rear command dial (up to 15 minutes in S and M). Press once to take it."],
      ["B", "Bulb: the shutter stays open while you hold the shutter button, for up to 60 minutes."]
    ],
    effect: "Fast speeds freeze movement: a running dog, a splash. Slow speeds let movement smear into blur, which looks nice on flowing water but ruins a handheld shot if it is too slow, because your own hand shake blurs everything.",
    start: "Handheld shots blur from your own shake at slow speeds: at 18 mm, 1/60 s or faster. At 135 mm, 1/250 s or faster. A moving person, 1/250 s.",
    pixel: "The Pixel picked the speed for you and merged several frames to hide blur. The X-T5 takes one exposure, so you choose.",
    manual: "taking_photo/shooting_mode/#shutter"
  },
  {
    id: "still-movie",
    name: "STILL/MOVIE mode dial",
    where: "Top plate, right side, under the shutter speed dial",
    lesson: 1,
    what: "Chooses between taking photos and recording video. It is a physical switch, so check it first when the camera does something unexpected.",
    positions: [
      ["STILL", "Photos."],
      ["MOVIE", "Video."]
    ],
    pixel: "On the Pixel you swiped between Photo and Video on the screen. Here the position of this dial decides.",
    manual: "about_this_camera/parts/#still_movie_button"
  },
  {
    id: "exp-comp-dial",
    name: "Exposure compensation dial",
    where: "Top plate, far right at the back",
    lesson: 3,
    what: "Tells the camera to make the picture brighter (plus) or darker (minus) than it thinks is right. Use it when the camera is fooled by a very bright or very dark scene. How much you can add or take away depends on the shooting mode.",
    positions: [
      ["0", "No change."],
      ["+ side", "Brighter."],
      ["- side", "Darker."],
      ["C", "Use the front command dial instead; it can reach -5 to +5 EV (EV are exposure steps; each one doubles or halves the light)."]
    ],
    effect: "Plus makes the whole picture brighter, which helps with snow or a bright sky behind your subject. Minus makes it darker, which protects bright highlights and gives a moodier look. The preview on screen can be inaccurate beyond +/-3 EV.",
    start: "Leave it at 0, and nudge to -1/3 or -2/3 for bright skies. Always check it is back at 0 afterwards.",
    pixel: "On the Pixel you dragged the sun icon beside the focus square. This dial does the same job.",
    manual: "taking_photo/exposure/"
  },
  {
    id: "iso-dial",
    name: "Sensitivity (ISO) dial",
    where: "Top plate, left of the viewfinder hump (the drive dial sits under it)",
    lesson: 2,
    what: "Sets how sensitive the sensor is to light. A higher number gives a brighter picture from the same light but adds grainy noise (speckle). Press the dial lock release to turn it.",
    positions: [
      ["A", "Automatic. The camera picks within a range set in ISO AUTO SETTING: AUTO1, AUTO2 or AUTO3. By default the base is 125 and the highest it goes is 800, 3200 or 12800."],
      ["C", "Command: turn the front command dial to choose AUTO1/2/3 or a value from 64 to 51200, including the extended values 64 to 100, 25600 and 51200."],
      ["125 to 12800", "A fixed sensitivity that you set."]
    ],
    effect: "Raise it when the light is poor and you need a faster shutter speed to stop blur: the picture stays bright but looks grainier. Lower it in bright light for the cleanest picture. The extended values can lose some detail in very bright and dark areas.",
    start: "ISO 125 outdoors in daylight. Indoors try the dial on A with AUTO2 or AUTO3, then look at the result.",
    pixel: "The Pixel chose ISO silently and cleaned the noise by merging frames (Night Sight). The X-T5 shows the noise honestly.",
    manual: "taking_photo/iso/"
  },
  {
    id: "drive-dial",
    name: "Drive dial",
    where: "Top plate, left of the viewfinder hump, under the sensitivity dial",
    lesson: 5,
    what: "Chooses what happens when you press the shutter button: one picture, a burst, a bracket, and so on. The details of each are set in the SHOOTING SETTING menu under DRIVE SETTING.",
    positions: [
      ["Panorama symbol", "Pan the camera and it builds a wide picture. Follow the on-screen guide."],
      ["ADV.", "Advanced filters: built-in effects such as toy camera or miniature."],
      ["BKT", "Bracketing: takes a short series of shots with one setting varied, such as brightness (AE BKT)."],
      ["CH", "High-speed burst: keeps shooting while you hold the button."],
      ["CL", "Low-speed burst."],
      ["S", "Single frame: one picture per press."],
      ["HDR", "Takes three shots at different brightness and combines them to keep detail in bright and dark areas."]
    ],
    start: "S for everyday shooting. CL or CH for moving subjects, with the focus mode on C.",
    pixel: "The Pixel took a burst when you held the button and merged frames for HDR automatically. Here you choose each yourself.",
    manual: "about_this_camera/parts/#dial_drive"
  },
  {
    id: "dial-lock",
    name: "Dial lock release",
    where: "On the shutter speed dial and the sensitivity (ISO) dial",
    lesson: 2,
    what: "A small button that unlocks the dial so it can be turned. Press it, turn the dial, then press it again to lock the dial where you left it. It stops the dial being knocked in a bag or by a strap.",
    start: "Keep both dials locked while walking around, and release only when you change a setting.",
    manual: "about_this_camera/parts/#shutter_speed"
  },
  {
    id: "hot-shoe",
    name: "Hot shoe",
    where: "Top of the viewfinder hump",
    lesson: 11,
    what: "A metal slot for an external flash unit. The camera can control a compatible flash through it (TTL flash control) and syncs with flash at speeds up to 1/250 s. It has a cover for when you are not using it.",
    effect: "A flash on the camera lights the subject directly, which freezes motion and fills shadows indoors or at night.",
    start: "Leave the cover on until you own a flash.",
    pixel: "The Pixel used its built-in LED. Here the flash is a separate accessory.",
    manual: "peripherals_and_options/external_flash_units/#shoe_mount_flash"
  },
  {
    id: "microphone",
    name: "Microphone",
    where: "Front of the viewfinder hump, a pair of small holes",
    lesson: 1,
    what: "Two built-in microphones record stereo sound with your videos. For better sound you can plug an external microphone into the microphone jack on the left side.",
    start: "Keep a finger off the holes while filming.",
    manual: "about_this_camera/parts/"
  },
  {
    id: "diopter",
    name: "Diopter adjustment control",
    where: "Top plate, at the back left corner of the viewfinder hump",
    lesson: 0,
    what: "Adjusts the viewfinder to your eyesight so the writing inside it looks sharp. It is a small wheel that you lift before turning, then push back down to lock.",
    positions: [
      ["Lifted", "Free to turn."],
      ["Pushed down", "Locked."]
    ],
    effect: "It only changes what you see in the viewfinder. The picture itself is not affected.",
    start: "Look through the viewfinder, lift the wheel, turn until the text and icons are razor sharp, then lock it. Do this on day one, and again if you wear different glasses.",
    manual: "about_this_camera/parts/#focusing"
  },

  /* -------------------------------------------------------------- FRONT */

  {
    id: "front-dial",
    name: "Front command dial",
    where: "Front of the grip, near the top",
    lesson: 2,
    what: "A thumbwheel you turn with your index finger. Its job changes with the mode: it picks the sensitivity when the ISO dial is on C, and exposure compensation when that dial is on C. It scrolls pictures in playback. With a lens like yours, it can set the aperture when the ring is on A and APERTURE RING SETTING (A) is set to COMMAND. Press and hold it to pick the option chosen in BUTTON/DIAL SETTING > COMMAND DIAL SETTING.",
    positions: [
      ["Turn, ISO dial on C", "Choose the sensitivity."],
      ["Turn, exposure compensation dial on C", "Choose the compensation, -5 to +5 EV."],
      ["Turn in playback", "Next or previous picture."]
    ],
    start: "Leave the roles at their defaults until the dials on top feel natural.",
    pixel: "No equivalent: the Pixel had only the screen.",
    manual: "about_this_camera/parts/#command_dials"
  },
  {
    id: "af-lamp",
    name: "AF-assist illuminator",
    where: "Front of the camera, next to the shutter speed dial area, also the self-timer and tally lamp",
    lesson: 4,
    what: "A small lamp that lights up in dim places so autofocus can see what to focus on. The same lamp blinks during the self-timer and can show that you are recording video. The AF ILLUMINATOR menu item (ON or OFF) controls whether it helps autofocus.",
    start: "Keep a finger off it. Turn it off in a theatre or when you do not want to disturb people.",
    manual: "menu_shooting/af_mf_setting/#af_illuminator"
  },
  {
    id: "fn2",
    name: "Fn2 button",
    where: "Front of the camera, on the grip side of the lens mount, upper of the two buttons",
    lesson: 9,
    what: "A second function button you can give any job. By default it opens DRIVE SETTING, so you can change the burst or bracket settings without a menu.",
    positions: [
      ["Default", "DRIVE SETTING."]
    ],
    start: "SELECT CUSTOM SETTING, to load any of the seven banks (C1 to C7) without going through the menus. The Presets tab has the steps.",
    manual: "shortcuts/function_buttons/#function_buttons"
  },
  {
    id: "lens-release",
    name: "Lens release button",
    where: "Front of the camera, on the grip side of the lens mount, lower of the two buttons",
    lesson: 1,
    what: "Press and hold it, then turn the lens to unlock and remove it. Turn the camera off first. Do not press it when you attach a lens.",
    start: "Put the body cap and the lens rear cap on straight away to keep dust off the sensor.",
    manual: "first_step/attach_lens/"
  },
  {
    id: "focus-mode",
    name: "Focus mode selector",
    where: "Front of the camera, on the side of the lens mount away from the grip, lower",
    lesson: 4,
    what: "A lever that chooses how the camera focuses.",
    positions: [
      ["S (AF-S)", "Single autofocus: focus locks when you half-press. Best for things that stand still."],
      ["C (AF-C)", "Continuous autofocus: the camera keeps refocusing while you hold the half-press. Best for moving subjects."],
      ["M", "Manual: you focus by turning the focus ring on the lens."]
    ],
    effect: "S gives a sharp still subject and a clear confirmation. C helps keep a walking child or a bird sharp. M lets you focus on exactly what you choose, which autofocus may not do through glass or in the dark.",
    start: "S for most things. C for anything that moves toward or away from you.",
    pixel: "The Pixel focused on whatever it guessed. Here you tell the camera whether the subject moves.",
    manual: "taking_photo/autofocus/#focus_mode"
  },
  {
    id: "sync-terminal",
    name: "Sync terminal",
    where: "Front of the camera, on the side of the lens mount away from the grip, upper, under a small cap",
    lesson: 11,
    what: "A socket for a flash that connects with a sync cable, such as a studio flash. A flash plugged in here fires when the shutter opens. It supports speeds up to 1/250 s.",
    start: "Ignore it unless you buy studio lights.",
    manual: "peripherals_and_options/external_flash_units/#sync_terminal"
  },
  {
    id: "mount",
    name: "Lens mount",
    where: "Front of the camera, the large round opening",
    lesson: 1,
    what: "The FUJIFILM X mount is where lenses attach. Line up the marks on the lens and body and turn until it clicks. Small electrical contacts let the camera talk to the lens for focus, aperture and stabilisation. Behind it sits the sensor, so keep it covered when no lens is on.",
    start: "Change lenses somewhere dry and not windy, with the camera pointed down, and with the camera off.",
    pixel: "The Pixel's lens was fixed. Here you can swap lenses.",
    manual: "first_step/attach_lens/"
  },

  /* --------------------------------------------------------------- REAR */

  {
    id: "lcd",
    name: "LCD monitor (touch screen)",
    where: "Most of the back of the camera",
    lesson: 1,
    what: "A 3.0-inch touch screen that tilts in three directions. It shows the scene, your settings, menus and your photos. You can touch it to choose where to focus, to take a picture, to use gestures and to swipe in playback. Touch controls are turned on in the setup menu.",
    effect: "Tilting lets you shoot from low or high angles and from a portrait position without crouching.",
    start: "Tilt the screen inward against the body when carrying it, to protect it.",
    pixel: "Closest to what the Pixel did all the time. The big difference is that most things also have a dial or button.",
    manual: "about_this_camera/parts/#monitor"
  },
  {
    id: "evf",
    name: "Electronic viewfinder (EVF)",
    where: "Back of the camera, top centre, under the hump",
    lesson: 1,
    what: "A small screen you look into. It shows exactly what the sensor sees, with the same settings and indicators as the rear screen, and it is easier to see in bright sun. Adjust it to your eyes with the diopter control.",
    effect: "What you see in the viewfinder previews the effect of your settings, so you can see brightness change as you turn a dial.",
    start: "Use the viewfinder in sunshine and when you want to hold the camera steady against your face.",
    manual: "about_this_camera/display/#evf"
  },
  {
    id: "eye-sensor",
    name: "Eye sensor",
    where: "Back of the camera, just below the viewfinder",
    lesson: 1,
    what: "A sensor that notices when your eye is at the viewfinder. In the default mode it turns the viewfinder on and the rear screen off when you lift the camera to your eye, and the reverse when you lower it. Press VIEW MODE to change the behaviour.",
    positions: [
      ["EYE SENSOR", "Viewfinder when your eye is close, screen when it is not."]
    ],
    start: "If the screen keeps switching off in your hand, a finger or strap may be near the sensor.",
    manual: "about_this_camera/display/#choosing_display_mode"
  },
  {
    id: "eyecup",
    name: "Eye cup",
    where: "Back of the camera, the rubber surround of the viewfinder",
    lesson: 1,
    what: "A soft rubber cup that keeps side light out so the viewfinder is easier to see, and rests against your face or glasses. It can be removed: press the buttons on either side and slide it up.",
    manual: "about_this_camera/parts/#eye_cup"
  },
  {
    id: "view-mode",
    name: "VIEW MODE button",
    where: "Right-hand side of the viewfinder housing, near the top",
    lesson: 1,
    what: "Cycles through ways of using the viewfinder and screen. By default it runs the VIEW MODE SETTING, which cycles the display modes. You can set separate modes for shooting and for playback.",
    positions: [
      ["EYE SENSOR", "Viewfinder when your eye is close, screen otherwise."],
      ["LCD ONLY", "Screen only."],
      ["EVF ONLY", "Viewfinder only."],
      ["EVF ONLY +", "Viewfinder on when your eye is near; the screen stays off."],
      ["EYE SENSOR + LCD IMAGE DISP.", "Viewfinder to shoot, screen to review the picture afterwards."]
    ],
    start: "EYE SENSOR for everyday use.",
    manual: "about_this_camera/display/#choosing_display_mode"
  },
  {
    id: "delete",
    name: "Delete button",
    where: "Back of the camera, top left",
    lesson: 10,
    what: "Erases pictures while you are looking at them. It cannot be undone, and there is no confirmation when you delete, so go carefully. Pictures marked as protected cannot be deleted.",
    positions: [
      ["With a picture shown, press, choose FRAME", "Press the selector left or right to browse and MENU/OK to delete the picture on screen."]
    ],
    start: "Do not delete in the field; wait until you have seen the pictures on a bigger screen.",
    manual: "basic_photo/photo_del/"
  },
  {
    id: "playback",
    name: "Playback button",
    where: "Back of the camera, top left, next to the delete button",
    lesson: 10,
    what: "Shows your pictures on the screen. Move through them with the selector or the front command dial, and zoom in with the rear command dial. Half-press the shutter button to go back to shooting.",
    positions: [
      ["Rear dial turn", "Zoom in and out, or a grid of thumbnails."],
      ["Selector left/right or front dial", "Next and previous picture."]
    ],
    pixel: "Same as opening Google Photos, but only for pictures on the camera's card.",
    manual: "playback/viewing_pictures/"
  },
  {
    id: "afon",
    name: "AFON button",
    where: "Back of the camera, right of the viewfinder",
    lesson: 4,
    what: "Starts autofocus without you pressing the shutter button. This lets you focus with your thumb and keep the shutter button just for taking the picture, a style called back-button focus. It can be assigned another role.",
    positions: [
      ["Default", "AF-ON: focuses."]
    ],
    start: "Try it for a day: thumb focuses, finger shoots. It is great for moving subjects.",
    manual: "taking_photo/ae-af_lock/"
  },
  {
    id: "ael",
    name: "AEL button",
    where: "Back of the camera, below the rear command dial, at the top of the column with the focus stick and the selector",
    lesson: 3,
    what: "Locks the exposure (brightness) while you press it, without locking the focus. Useful when you measure the light on one thing, then move the camera to frame the picture differently.",
    positions: [
      ["Default", "AE LOCK ONLY."]
    ],
    effect: "The brightness stays the same even if the scene in the frame changes.",
    start: "Aim at the area whose brightness you care about, hold AEL, then recompose.",
    manual: "taking_photo/ae-af_lock/"
  },
  {
    id: "rear-dial",
    name: "Rear command dial",
    where: "Back of the camera, top edge, between AF-ON and the Q button, where your thumb reaches",
    lesson: 2,
    what: "A thumbwheel. Its job depends on the mode, and you can press it as a button too.",
    positions: [
      ["Turn in P", "Program shift: picks another shutter speed and aperture pair that give the same brightness."],
      ["Turn in S or M", "Changes the shutter speed in 1/3 steps."],
      ["Turn with the shutter dial on T", "Chooses a long exposure time."],
      ["Turn when choosing a focus area", "Changes the size of the focus frame."],
      ["Turn in playback", "Zoom in and out, or switch to a thumbnail grid."],
      ["Press", "By default FOCUS CHECK: zooms in on the focus area to check sharpness. In playback it zooms to the focus point."]
    ],
    start: "Use it in P mode to nudge the look without leaving full automatic.",
    manual: "about_this_camera/parts/#command_dials"
  },
  {
    id: "q",
    name: "Q (quick menu) button",
    where: "Back of the camera, top right corner",
    lesson: 9,
    what: "Opens the quick menu, a screen of the settings you change most, such as FILM SIMULATION, WHITE BALANCE and IMAGE QUALITY. You pick one and turn a dial or tap to change it. You can edit what the quick menu holds.",
    start: "Use it instead of hunting through the main menu.",
    pixel: "Like swiping up the settings strip in the Pixel camera app.",
    manual: "shortcuts/quick_menu/"
  },
  {
    id: "indicator-lamp",
    name: "Indicator lamp",
    where: "Back of the camera, near the Q button",
    lesson: 1,
    what: "A small light that tells you what the camera is doing. It stays off while your eye is at the viewfinder.",
    positions: [
      ["Glows green", "Focus is locked."],
      ["Blinks green", "Focus failed or the shutter speed is slow (a picture can still be taken)."],
      ["Blinks green and orange", "Saving pictures, but you can keep shooting."],
      ["Glows orange", "Saving pictures; wait."],
      ["Blinks orange", "Flash is charging."],
      ["Blinks red", "Lens or card error."]
    ],
    manual: "about_this_camera/parts/#indicator"
  },
  {
    id: "focus-stick",
    name: "Focus stick (focus lever)",
    where: "Back of the camera, below the AEL button, beside the thumb rest",
    lesson: 4,
    what: "A tiny joystick for moving the focus frame around the picture. Tilt it to move the frame; press it in to do a second job. Its roles for tilt and press are chosen under BUTTON/DIAL SETTING > FOCUS LEVER SETTING. You can also use it to move around menus.",
    positions: [
      ["Tilt", "Move the focus area."],
      ["Press", "Return the focus area to the centre (an option you can change)."]
    ],
    start: "Practise moving the focus frame onto your subject's eye, without taking your eye from the viewfinder.",
    pixel: "On the Pixel you tapped the screen to focus. This is the same idea, with your thumb.",
    manual: "about_this_camera/parts/#focus_lever"
  },
  {
    id: "selector",
    name: "Selector",
    where: "Back of the camera, four buttons around MENU/OK",
    lesson: 1,
    what: "Four buttons (up, right, down, left) that move through menus and pictures. In shooting they also act as function buttons Fn3 to Fn6, each with its own default job, which you can change.",
    positions: [
      ["Up (Fn3)", "PHOTOMETRY: how the camera measures the light."],
      ["Right (Fn5)", "WHITE BALANCE: the colour of whites."],
      ["Down (Fn6)", "PERFORMANCE: speed against battery life."],
      ["Left (Fn4)", "FILM SIMULATION: the colour look."]
    ],
    manual: "about_this_camera/parts/#button_selector"
  },
  {
    id: "menu-ok",
    name: "MENU/OK button",
    where: "Back of the camera, centre of the selector",
    lesson: 1,
    what: "Opens the menus, and confirms a choice. In shooting, press and hold it to lock the controls (if you set that up), and hold again to unlock. If the camera suddenly ignores you, this lock may be on.",
    start: "If the camera seems frozen, hold this button for a moment.",
    manual: "about_this_camera/use_menu/"
  },
  {
    id: "disp-back",
    name: "DISP/BACK button",
    where: "Back of the camera, below the selector",
    lesson: 1,
    what: "Steps back out of menus, and while shooting it cycles what is displayed on screen: full screen, standard indicators, an info display, or none. Press and hold to choose what the function buttons do. Set the viewfinder and the rear screen separately.",
    start: "Choose a display with a level (the electronic horizon) so photos are straight.",
    manual: "about_this_camera/display/#disp_back"
  },

  /* --------------------------------------------------- SIDES AND BOTTOM */

  {
    id: "ports",
    name: "Connector cover and ports",
    where: "Left side of the camera, behind two covers: microphone and remote release under the upper one, USB-C and HDMI under the lower one",
    lesson: 1,
    what: "Behind the two covers you find the sockets for cables. The speaker is the small grille on the same side, not under a cover.",
    positions: [
      ["Microphone jack (3.5 mm)", "Plug in an external microphone."],
      ["Remote release connector (2.5 mm)", "Plug in a remote shutter release for long exposures without touching the camera."],
      ["USB connector (Type-C)", "Charge the battery, copy pictures to a computer or use a headphone adapter."],
      ["HDMI Micro connector (Type D)", "Show live view or playback on a TV or send video to a recorder."],
      ["Speaker", "Plays the sound of movies."]
    ],
    start: "Close the cover firmly after use to keep out dust and rain.",
    manual: "about_this_camera/parts/"
  },
  {
    id: "card-slots",
    name: "Memory card slots",
    where: "Right (grip) side of the camera, behind a latched cover",
    lesson: 0,
    what: "Two slots for SD cards, which store your pictures and videos. UHS-II cards are recommended for fast burst shooting. By default the second card is only used when the first is full. Never remove the card while the camera is writing.",
    positions: [
      ["SEQUENTIAL (default)", "Fill card 1, then card 2."],
      ["BACKUP", "Every picture is saved on both cards."],
      ["SEPARATE", "RAW files on card 1, JPEG or HEIF on card 2."]
    ],
    start: "Put your card in slot 1, switch the camera on, and format it in the camera (SET UP menu) before you use it for the first time.",
    pixel: "The Pixel saved to phone storage and the cloud. Here you need a card, bought separately.",
    manual: "first_step/insert_card/#two_cards"
  },
  {
    id: "battery",
    name: "Battery chamber",
    where: "Underneath, behind a latched cover",
    lesson: 0,
    what: "Holds the NP-W235 rechargeable battery that comes with the camera. It is not charged at the factory. Charge it before first use by plugging the camera into the supplied charger with the USB cable (about three hours); the indicator lamp shows charging. Switch the camera off before you open the cover.",
    positions: [
      ["Lamp on", "Charging."],
      ["Lamp off", "Charged."],
      ["Lamp blinks", "Charging problem."]
    ],
    start: "Charge it fully before the first lesson, and consider a spare battery for long days.",
    manual: "first_step/insert_battery/"
  },
  {
    id: "tripod-mount",
    name: "Tripod mount",
    where: "Underneath",
    lesson: 1,
    what: "A threaded socket for attaching a tripod or a tripod plate. The optional MHG-XT5 hand grip also fastens here.",
    start: "Use a tripod for long exposures (slower than about 1 second), night skies and panoramas.",
    manual: "about_this_camera/parts/"
  },
  {
    id: "strap-clip",
    name: "Strap clip",
    where: "Both sides of the camera, near the top",
    lesson: 1,
    what: "Two metal eyes to which you attach the strap. Check each end is fastened properly so the camera cannot drop.",
    start: "Tug the strap gently after threading it to confirm it is secure.",
    manual: "first_step/attach_strap/"
  },

  /* --------------------------------------------------------------- LENS */

  {
    id: "lens-focus-ring",
    name: "Focus ring",
    where: "Lens, the ring nearest the front",
    lesson: 4,
    what: "Turn it to focus by hand when the focus mode selector is on M. Turn left to focus nearer, right to focus further away. With the selector on S or C, the camera focuses automatically and the ring does nothing.",
    effect: "The camera can zoom in on your focus area or highlight sharp edges to help you judge focus (the MF ASSIST and FOCUS CHECK options).",
    start: "Try M with focus peaking for close-ups and still life, to see exactly what is sharp.",
    manual: "taking_photo/manual-focus/"
  },
  {
    id: "lens-zoom-ring",
    name: "Zoom ring",
    where: "Lens, the wide ring in the middle between the focus ring and the aperture ring",
    lesson: 2,
    what: "Changes the focal length from 18 mm (wide, showing more of the scene) to 135 mm (zoomed in, magnifying distant things). Turn it to the left to zoom out and to the right to zoom in, as seen from behind the camera. The barrel extends as you zoom in.",
    effect: "At 18 mm you see a wide view; at 135 mm you see a close view with a flatter look and a blurrier background. The widest aperture becomes smaller as you zoom in, from f/3.5 at 18 mm to f/5.6 at 135 mm, so the lens lets in less light at the long end.",
    start: "Do not zoom while the lens is wet or in rain: wipe it dry first.",
    pixel: "On the Pixel the 5x lens was a different camera. Here you zoom with the real lens, equal to about 27 to 206 mm on a full-frame camera.",
    manual: "peripherals_and_options/lenses/#lens_parts"
  },
  {
    id: "lens-aperture-ring",
    name: "Aperture ring",
    where: "Lens, the narrow ring closest to the camera",
    lesson: 2,
    what: "Sets how wide the lens opens. Turn it left for a wider opening (a smaller f-number, such as f/3.5) and right for a smaller opening (a bigger number, up to f/22). It only works when the aperture mode switch is on the ring symbol, not on A.",
    effect: "A wide opening (low f-number) lets in lots of light and blurs the background strongly, so your subject stands out. A small opening (high f-number) lets in less light but keeps more of the scene sharp from near to far, which suits landscapes.",
    start: "f/5.6 to f/8 for sharp everyday photos. The lowest f-number you can use is f/3.5 at 18 mm and rises towards f/5.6 as you zoom in.",
    pixel: "The Pixel had a fixed aperture and faked the background blur with software (Portrait mode). Here the blur is real and comes from the lens.",
    manual: "peripherals_and_options/lenses/#with_aperture_rings"
  },
  {
    id: "lens-aperture-switch",
    name: "Aperture mode switch",
    where: "Lens, on the side of the barrel near the camera, beside the O.I.S. switch",
    lesson: 2,
    what: "A small slider with two positions. On A, the camera chooses the aperture. On the ring symbol, you choose it with the aperture ring. Together with the shutter speed dial's A position, it decides which exposure mode you are in.",
    positions: [
      ["A", "The camera sets the aperture."],
      ["Aperture-ring symbol", "You set the aperture with the ring."],
      ["Shutter dial A + switch A", "Mode P (program): the camera chooses both."],
      ["Shutter set + switch A", "Mode S (shutter priority): you choose the shutter speed, the camera the aperture."],
      ["Shutter dial A + ring set", "Mode A (aperture priority): you choose the aperture, the camera the shutter speed."],
      ["Shutter set + ring set", "Mode M (manual): you choose both."]
    ],
    start: "Begin with both on A (P mode), then switch one at a time to see the change.",
    manual: "taking_photo/shooting_mode/#program"
  },
  {
    id: "lens-ois-switch",
    name: "O.I.S. switch",
    where: "Lens, on the side of the barrel near the camera, beside the aperture mode switch",
    lesson: 8,
    what: "Switches the lens's optical image stabilisation on and off. Moving glass inside the lens cancels out small hand shakes. Fujifilm rates this lens at 5.0 stops (stops are doublings of the exposure time), which is the claimed gain for handheld shots at slow speeds. The camera's IS MODE menu item sets how it behaves.",
    positions: [
      ["ON", "Stabilisation on."],
      ["OFF", "Stabilisation off."]
    ],
    effect: "With stabilisation on, handheld photos at slow shutter speeds stay sharp that would otherwise blur. It does not freeze a moving subject.",
    start: "ON for handheld shooting. OFF on a tripod.",
    pixel: "The Pixel also stabilised the image, and merged frames to help in the dark.",
    manual: "peripherals_and_options/lenses/#with_ois_switches"
  }
];

XT5.todo = (XT5.todo || []).concat([
  "exp-comp-dial: the dial's marked range (the manual says it varies with the shooting mode and gives no number) is not stated; check the physical dial.",
  "dial-lock: the manual does not say where the lock release button sits on each dial; confirm on the camera.",
  "lens-zoom-ring: the manual's diagram shows marks 18, 23, 35 and 55 only; confirm the full printed scale, including whether 135 is marked.",
  "lens-aperture-ring: the manual's diagram shows no f-numbers on the ring; confirm on the real lens.",
  "lens-aperture-ring, lens-zoom-ring: Fujifilm publishes only f/3.5 at 18 mm and f/5.6 at 135 mm. A third-party review lists 23 mm f/4, 35 mm f/4.3, 55 mm f/5, 70 mm f/5.3; not official, not used.",
  "lens-aperture-switch, lens-ois-switch: exact left or right placement on the barrel, as seen from behind, is not stated in text; confirm on the lens.",
  "af-lamp: exact position beside the shutter dial area is from the user's reading of the diagram; check on the camera.",
  "front-dial: the default role of the front dial in each mode (for example aperture) is in a table that the manual's text export lost; check the COMMAND DIAL SETTING page.",
  "focus-stick: defaults for the tilt and press roles of FOCUS LEVER SETTING were not verified.",
  "battery: the manual text says charging takes about 180 minutes with the supplied adapter; whether USB charging from a computer or power bank is also supported is not checked.",
  "mount: lens signal contacts are described only generally.",
  "playback: the manual text for choosing a card by holding the playback button lost its icon, so it is not included."
]);
