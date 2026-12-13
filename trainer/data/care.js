window.XT5 = window.XT5 || {};

// The Care tab: storing, cleaning and protecting the X-T5 and the XF18-135.
// from: 'fujifilm' only when a Fujifilm manual or page says it (and the item cites it); everything Fujifilm
// does not cover (which way up to store it, humidity numbers, condensation, beaches) is 'advice', with the
// camera maker, filter maker or repairer it comes from as the source. Checked December 2026.
(function () {
  const S = {
    care: { label: 'X-T5 manual: Product Care', url: 'https://fujifilm-dsc.com/en/manual/x-t5/technical_notes/care/' },
    sensor: { label: 'X-T5 manual: Cleaning the Image Sensor', url: 'https://fujifilm-dsc.com/en/manual/x-t5/technical_notes/sensor_cleaning/' },
    lenses: { label: 'X-T5 manual: Lenses', url: 'https://fujifilm-dsc.com/en/manual/x-t5/peripherals_and_options/lenses/' },
    attach: { label: 'X-T5 manual: Attaching a Lens', url: 'https://fujifilm-dsc.com/en/manual/x-t5/first_step/attach_lens/' },
    parts: { label: 'X-T5 manual: Parts of the Camera', url: 'https://fujifilm-dsc.com/en/manual/x-t5/about_this_camera/parts/' },
    onOff: { label: 'X-T5 manual: Turning the Camera On and Off', url: 'https://fujifilm-dsc.com/en/manual/x-t5/first_step/turn_on-off/' },
    charge: { label: 'X-T5 manual: Charging the Battery', url: 'https://fujifilm-dsc.com/en/manual/x-t5/first_step/battery_charge/' },
    userSetting: { label: 'X-T5 manual: USER SETTING', url: 'https://fujifilm-dsc.com/en/manual/x-t5/menu_setup/user_setting/' },
    faq: { label: 'X-T5 manual: Troubleshooting', url: 'https://fujifilm-dsc.com/en/manual/x-t5/technical_notes/faq/' },
    spec: { label: 'X-T5 manual: Specifications', url: 'https://fujifilm-dsc.com/en/manual/x-t5/technical_notes/spec/' },
    safety: { label: 'X-T5: For Your Safety (PDF)', url: 'https://fujifilm-dsc.com/en/manual/x-t5/technical_notes/notes/x-t5_for_your_safety_en.pdf' },
    battery: { label: 'NP-W235 battery sheet (PDF)', url: 'https://dl.fujifilm-x.com/support/manual/accessories/np-w235_manual_ja_en_fr_de_es_04.pdf' },
    lensManual: { label: 'XF18-135 owner\'s manual (PDF)', url: 'https://dl.fujifilm-x.com/support/manual/lenses/lens_xf18-135_manual_03.pdf' },
    xt5: { label: 'Fujifilm: X-T5', url: 'https://fujifilm-x.com/global/products/cameras/x-t5/' },
    xt5Spec: { label: 'Fujifilm: X-T5 specifications', url: 'https://www.fujifilm-x.com/global/products/cameras/x-t5/specifications/' },
    lens: { label: 'Fujifilm: XF18-135mm', url: 'https://fujifilm-x.com/global/products/lenses/xf18-135mmf35-56-r-lm-ois-wr/' },
    wr: { label: 'Fujifilm: weather resistant technology', url: 'https://www.fujifilm-x.com/en-gb/stories/weather-resistant-technology/' },
    hoya: { label: 'Hoya: cleaning filters', url: 'https://hoyafilter.com/support/tips/' },
    canon: { label: 'Canon: handling precautions', url: 'https://cam.start.canon/en/C001/manual/html/UG-00_Before_0080.html' },
    canonSensor: { label: 'Canon: sensor cleaning', url: 'https://cam.start.canon/en/C003/manual/html/UG-07_Set-up_0280.html' },
    canonKit: { label: 'Canon Snapshot: body and lens care', url: 'https://snapshot.canon-asia.com/article/camera-body-and-lens-maintenance-part-i' },
    canonDust: { label: 'Canon Snapshot: cleaning the sensor', url: 'https://snapshot.canon-asia.com/article/lesson-17-how-to-clean-the-image-sensor' },
    canonFilm: { label: 'Canon: screen protectors', url: 'https://id.canon/en/support/8201636700' },
    nikon: { label: 'Nikon Z f manual: caring for the camera', url: 'https://onlinemanual.nikonimglib.com/zf/en/caring_for_the_camera_guid-2e41a6c4-7308-6bca-02b1-ece5ed3172b3_321.html' },
    sonySensor: { label: 'Sony: cleaning the image sensor', url: 'https://support.d-imaging.sony.co.jp/www/support/ilc/sensor/' },
    sonyDew: { label: 'Sony: moisture condensation', url: 'https://helpguide.sony.net/gbmig/44501601/v1/gb/contents/11/02/02/02.html' },
    which: { label: 'Which?: how to clean your camera', url: 'https://www.which.co.uk/news/article/how-to-clean-your-digital-camera-adtFk9D2Dt72' },
    mould: { label: 'PetaPixel: lens fungus', url: 'https://petapixel.com/lens-fungus/' },
    hop: { label: 'Fujifilm House of Photography: service centre', url: 'https://www.fujifilm-houseofphotography.com/service-centre/' },
    wex: { label: 'Wex Service (Fixation): Fujifilm cleaning', url: 'https://www.fixationuk.com/service/fujifilm-camera-repair/' }
  };

  XT5.care = {
    intro: 'How to store, clean and protect the X-T5 and the 18-135. Cards marked "Fujifilm says" come from Fujifilm\'s own manuals and pages. Fujifilm says nothing about some things, such as which way up to store a camera, how damp is too damp, condensation or beaches; those cards are marked "Advice" and link to where the advice comes from: other camera makers, Hoya (the filter maker) and repairers.',
    sections: [
      {
        id: 'outing', title: 'After each outing',
        summary: 'Two minutes when you get home stops grit, damp and flat batteries from becoming problems.',
        items: [
          {
            title: 'Wipe it down', from: 'fujifilm',
            text: 'Fujifilm asks for a wipe with a soft, dry cloth after each use, and says any liquid on the camera should come off straight away with a soft, dry cloth.',
            avoid: ['Alcohol, thinner or other volatile chemicals on the body: they can discolour or deform its leather covering'],
            sources: [S.care]
          },
          {
            title: 'Blow off grit before you wipe or zoom', from: 'advice',
            text: 'After a beach, a windy day or a dusty path, blow grit off the filter, the lens barrel and the dials before you wipe anything: a cloth drags grit across glass and scratches it. Air also moves inside the lens as it zooms, so zoom with a clean barrel.',
            steps: ['Hold the camera lens-down so loose grit falls away', 'A few puffs with a hand blower over the filter, the zoom ring and the dial edges', 'Only then wipe, with a clean cloth'],
            sources: [S.canonKit, S.wr]
          },
          {
            title: 'Charge for next time', from: 'fujifilm',
            text: 'A battery slowly loses charge even when it is not in use, so Fujifilm suggests charging a day or two before you shoot. Charge at room temperature: the battery sheet gives 10 to 35 °C, and charging takes longer when it is cold or hot.',
            show: 'control:batteries',
            sources: [S.charge, S.battery]
          },
          {
            title: 'Check the batteries\' age now and then', from: 'fujifilm',
            text: 'SET UP › USER SETTING › BATTERY AGE shows the age of the battery in the camera as a number from 0 to 4: the higher, the older. Older batteries run down faster, and Fujifilm recommends replacing them as they wear out.',
            show: 'menu:battery-age',
            sources: [S.userSetting]
          }
        ]
      },
      {
        id: 'storage', title: 'Storing it',
        summary: 'Cool, dry, out of the sun and with the caps on. A shelf in a heated room is fine; a car, a loft, a garage or a bathroom is not.',
        items: [
          {
            title: 'Where not to keep it', from: 'fujifilm',
            text: 'Fujifilm lists the places not to store or use the camera.',
            avoid: [
              'Rain, steam or smoke',
              'Very humid or very dusty places',
              'Direct sun or great heat, such as a closed car on a sunny day',
              'Extreme cold',
              'Strong vibration',
              'Strong magnetic fields: next to magnets, motors or transformers, or near power lines and radio masts',
              'Near volatile chemicals such as pesticides',
              'Next to rubber or vinyl'
            ],
            sources: [S.safety]
          },
          {
            title: 'Caps on, cool and dry', from: 'fujifilm',
            text: 'Keep the front and rear caps on the lens when it is not in use, and the body cap on the camera whenever the lens is off, so dust cannot settle on the glass or get inside. For a long break, Fujifilm says to keep the lens somewhere cool and dry to prevent mould and rust, out of direct sun.',
            avoid: ['Storing it with naphtha or camphor mothballs', 'Leaving it where the sun can shine into the lens: focused sunlight can start a fire'],
            sources: [S.lenses, S.lensManual, S.attach]
          },
          {
            title: 'Which way up, and the zoom', from: 'advice',
            text: 'Fujifilm does not say, and no camera maker we found does. The aim is simply that nothing presses on the lens or the screen, and that the lens is short. This lens is about 98 mm long at 18 mm and about 158 mm at 135 mm.',
            steps: [
              'Zoom back to 18 mm, so the barrel is fully in',
              'Lens cap on (the filter stays on under it)',
              'Tilt the screen flat against the body',
              'Stand it on its base on a shelf, or lie it in a padded bag',
              'Leave the lens on: with one lens, that keeps dust off the sensor'
            ],
            avoid: ['Standing it on the front of the lens', 'Packing it zoomed out to 135 mm, where the long barrel takes the knocks'],
            sources: [S.lensManual, S.canon]
          },
          {
            title: 'Damp and mould', from: 'advice',
            text: 'Fujifilm gives no humidity figure for storage (only 10 to 80 % for use). Mould spores on lens glass start to grow when the air stays above about 60 % humidity for days, in still, dark places: a zipped camera bag at the back of a cupboard is the classic spot. About 30 to 50 % is ideal.',
            steps: [
              'A cheap hygrometer tells you how damp the room is',
              'If it is damp, keep the camera in a sealed polypropylene food box (not soft PVC) with a few silica gel packets',
              'Silica gel only works in a closed box; dry it out or replace it when it changes colour, as its packet says',
              'Take the camera out and use it every few weeks: light, moving air and a few turns of the zoom ring all discourage mould'
            ],
            avoid: ['Months in a closed bag in a cupboard', 'Storing it damp: dry it first (see Weather)'],
            sources: [S.mould, S.lensManual]
          },
          {
            title: 'Batteries for a long break', from: 'fujifilm',
            text: 'If the camera will not be used for a while, take out the battery and the memory card. Fujifilm\'s safety notes say to store with the battery at about half to two-thirds charge, and to keep it somewhere dry at 15 to 25 °C. A battery stored charged for a long time loses performance, and one left without charging for a long time can stop holding a charge: the camera may even refuse to charge it.',
            steps: ['Keep each battery in its case', 'Charge it a day or two before you shoot again'],
            avoid: ['Batteries loose in a pocket or bag with keys or coins: metal across the terminals can short them', 'Stickers or labels on the battery'],
            show: 'control:battery',
            sources: [S.safety, S.battery, S.faq, S.charge]
          },
          {
            title: 'Three batteries', from: 'advice',
            text: 'Use them in turn so they age evenly; numbered cases make that easy. Fujifilm says to charge stored batteries regularly but gives no interval, so on a long break check them every few months and top them back up to about half.',
            sources: [S.battery, S.charge]
          }
        ]
      },
      {
        id: 'weather', title: 'Rain, cold, heat and sun',
        summary: 'The X-T5 and this lens are weather resistant, so dust and a splash or shower will not harm them, but they are not waterproof: dry them as soon as you can.',
        items: [
          {
            title: 'Weather resistant, not waterproof', from: 'fujifilm',
            text: 'The body has 56 weather-sealed points against dust and moisture and works down to −10 °C. The lens is sealed in more than 20 areas against sudden rain, dust and splashes, with a rubber ring at the mount that a Fujifilm service centre can replace for a fee. Fujifilm never calls either waterproof: it rates the camera for 10 to 80 % humidity with no condensation, and its safety sheet still says not to store or use the camera where it is exposed to rain.',
            steps: ['Wipe rain off with a soft, dry cloth as soon as you can: rust can do damage that cannot be repaired'],
            sources: [S.xt5, S.lens, S.lensManual, S.spec, S.safety]
          },
          {
            title: 'Don\'t zoom while it is wet', from: 'fujifilm',
            text: 'Turning the zoom ring while the lens is wet makes it easier for water to get inside. Wipe the water off the lens first, then zoom. The barrel grows as you zoom in, so air moves inside it; Fujifilm fits a vent inside the barrel to keep dust and moisture out.',
            show: 'control:lens-zoom-ring',
            sources: [S.lensManual, S.wr]
          },
          {
            title: 'If liquid gets inside', from: 'fujifilm',
            text: 'If water (fresh or salt), a drink or any other liquid gets into the camera, stop using it: Fujifilm warns that carrying on can cause a fire or an electric shock.',
            steps: ['Turn it off', 'Take the battery out', 'Unplug any cable', 'Contact your Fujifilm dealer'],
            avoid: ['Switching it back on to see if it still works'],
            show: 'control:battery',
            sources: [S.safety]
          },
          {
            title: 'Beach, sand and salt', from: 'advice',
            text: 'Fujifilm gives no beach routine, but names salt water getting inside as a reason to stop using the camera. Salt spray and fine sand are hard on any sealed camera, so keep them off it and clean it the same day.',
            steps: [
              'Keep it in a bag between shots, with the lens cap on',
              'Afterwards, blow sand off the dials, the lens barrel and the filter before you zoom or wipe',
              'Wipe salt off the body and lens barrel with a cloth dampened in fresh water and wrung out until it is barely damp, then dry straight away with a soft, dry cloth; don\'t zoom until the barrel is dry',
              'Clean the filter last (see Cleaning)'
            ],
            avoid: ['Rinsing it under a tap or dunking it, sealed or not', 'Zooming with sand on the barrel', 'Taking the lens off on the beach'],
            sources: [S.nikon, S.canon, S.safety]
          },
          {
            title: 'Cold', from: 'fujifilm',
            text: 'The camera works down to −10 °C, but the NP-W235 battery is rated 0 to 40 °C and runs down sooner below about 10 °C, even when full. Keep the spares warm in an inside pocket and put one in just before you shoot.',
            avoid: ['A battery straight against a hand warmer or heat pad', 'Charging below 10 °C'],
            show: 'control:batteries',
            sources: [S.battery, S.spec, S.faq]
          },
          {
            title: 'Coming in from the cold', from: 'advice',
            text: 'Moving from cold air into a warm room, or from air conditioning into humid heat, makes water condense on the camera and sometimes inside it. Fujifilm\'s X-T5 manual has no routine for this beyond its "no condensation" limit; this is what Canon advises for its cameras and Sony for its camcorders.',
            steps: [
              'Before you go in, put the camera in a sealed plastic bag (or at least a closed camera bag)',
              'Leave it in the bag for an hour or two, until it has warmed up',
              'If it has already fogged, turn it off and wait until it is dry and at room temperature'
            ],
            avoid: ['Opening the battery or card door, or taking the lens off, while it is still cold or damp'],
            sources: [S.canon, S.sonyDew]
          },
          {
            title: 'Heat and sun', from: 'fujifilm',
            text: 'Don\'t leave the camera in direct sun or in a closed car on a sunny day: great heat can damage or warp the lens. Never look at the sun through the lens or viewfinder (it can damage your eyesight), and don\'t aim the camera or the viewfinder at the sun: it can damage the sensor and the viewfinder panel. Fujifilm also asks you to keep the sun out of the frame in backlit shots, and to put the lens cap on when the camera is not in use, because focused sunlight can start a fire.',
            steps: ['If the camera stops after long use in the heat, turn it off and let it cool'],
            sources: [S.safety, S.lensManual, S.faq]
          }
        ]
      },
      {
        id: 'cleaning', title: 'Cleaning',
        summary: 'Blower first, every time: wiping grit is how glass gets scratched. Then a clean microfibre cloth, and only then a little lens fluid on a cloth or tissue, never on the glass.',
        items: [
          {
            title: 'The filter: most of your cleaning', from: 'advice',
            text: 'Your UV filter stays on, so it takes the fingerprints and spray while the lens glass behind it stays clean. This is Hoya\'s method for its filters, and it suits lens glass too.',
            steps: [
              'Point the lens down and blow the dust off with a blower',
              'For smudges, put a drop of lens-cleaning fluid on the cloth, not on the filter',
              'Wipe in circles from the centre outwards',
              'Blow once more for any lint left behind',
              'If you ever see dust under the filter, unscrew it indoors with the lens pointing down, blow both glasses, and screw it back on gently and straight'
            ],
            avoid: ['Tissues, handkerchiefs or a T-shirt', 'A dirty cloth: grit caught in it scratches'],
            show: 'control:uv-filter',
            sources: [S.hoya]
          },
          {
            title: 'The lens glass', from: 'fujifilm',
            text: 'Fujifilm\'s method for the front and back glass of the lens: blow the dust off, then wipe gently with a soft, dry cloth. For stains, use lens-cleaning paper or a soft cotton cloth with a little lens-cleaning fluid, and wipe from the centre outwards in circles without touching the glass with your fingers. Keep the signal contacts on the lens mount clean too: keep the rear cap on whenever the lens is off.',
            avoid: ['Paint thinner, benzene or other organic solvents'],
            sources: [S.lenses, S.lensManual]
          },
          {
            title: 'The screen', from: 'fujifilm',
            text: 'Blow the dust off first, taking care not to scratch the screen, then wipe gently with a soft, dry cloth. For stains that are left, use Fujifilm lens-cleaning paper with a little lens-cleaning fluid.',
            show: 'control:lcd',
            sources: [S.care]
          },
          {
            title: 'The viewfinder', from: 'advice',
            text: 'Fujifilm asks you to keep the viewfinder clean, because marks on its glass spoil the view, but gives no method. Treat the eyepiece like the screen.',
            steps: [
              'Take the eyecup off: hold the buttons on either side and slide it up (Fujifilm)',
              'Blow the eyepiece glass, then wipe it gently with a clean microfibre cloth',
              'For stains, put a little lens fluid on a lens tissue (never on the glass) and wipe gently',
              'Wipe the rubber eyecup with a barely damp cloth, let it dry, and slide it back on'
            ],
            avoid: ['Pointing the viewfinder at the sun: focused sunlight can damage its panel (Fujifilm)'],
            show: 'control:eyecup',
            sources: [S.onOff, S.parts, S.safety, S.nikon]
          },
          {
            title: 'Battery and card contacts', from: 'fujifilm',
            text: 'If a battery will not charge or a card is not read, dirt on the contacts can be the reason: wipe the battery terminals or the card contacts with a soft, dry cloth.',
            avoid: ['Benzine, thinner or alcohol on the battery'],
            show: 'control:battery',
            sources: [S.charge, S.faq, S.battery]
          }
        ]
      },
      {
        id: 'sensor', title: 'The sensor',
        summary: 'Dust on the sensor shows as the same soft dark spots in every photo, clearest in a plain sky at f/11 or f/16. Shake it off with the menu first, then a blower; never touch the sensor.',
        items: [
          {
            title: 'Spots in the same place', from: 'fujifilm',
            text: 'Spots or blotches in the same place on several photos may mean dust on the image sensor. Clean it with SENSOR CLEANING.',
            sources: [S.care]
          },
          {
            title: 'Check for dust yourself', from: 'advice',
            text: 'A quick test shows whether a spot is dust on the sensor or something in the scene.',
            steps: [
              'Set A mode, f/16 and the lowest ISO',
              'Point at a plain bright sky or a white wall, switch to manual focus and blur it',
              'Take a picture and zoom in on it in playback, or look at it on the laptop',
              'Dark spots that stay in the same place in every frame are most likely sensor dust (first make sure the filter and the back of the lens are clean); they look sharper at f/16 than wide open'
            ],
            sources: [S.sonySensor, S.canonDust]
          },
          {
            title: 'Built-in cleaning', from: 'fujifilm',
            text: 'The X-T5 shakes dust off its sensor with ultrasonic vibration. SET UP › USER SETTING › SENSOR CLEANING: OK cleans now; WHEN SWITCHED ON cleans each time you turn the camera on, and WHEN SWITCHED OFF each time it turns off (but not when it turns off in playback). Dust it leaves behind can be blown off with a blower (below).',
            show: 'menu:sensor-cleaning',
            sources: [S.userSetting, S.xt5Spec]
          },
          {
            title: 'Blowing it clean', from: 'fujifilm',
            text: 'Dust that SENSOR CLEANING leaves behind can be blown off by hand. Fujifilm charges to repair or replace a sensor damaged while cleaning, so use a blower, not a brush.',
            steps: ['Turn the camera off and take the lens off', 'Blow the dust off the sensor with a blower', 'Check whether the dust has gone, and repeat if needed', 'Put the lens or the body cap back on'],
            avoid: ['A brush or a blower with a brush on it'],
            show: 'control:lens-release',
            sources: [S.sensor, S.attach]
          },
          {
            title: 'Blower technique', from: 'advice',
            text: 'How Sony and Canon tell their owners to do it.',
            steps: [
              'Work indoors in a still, clean room, out of bright sun',
              'Squeeze the blower a few times away from the camera first, to clear any dust inside it',
              'Hold the camera with the mount facing down, so dust falls out',
              'Keep the blower\'s tip outside the mount, well clear of the sensor'
            ],
            avoid: ['Canned or compressed air: the blast and the propellant can damage the sensor', 'Touching or wiping the sensor with anything', 'Sensor swabs and fluid: leave wet cleaning to a shop'],
            sources: [S.sonySensor, S.canonSensor, S.which]
          },
          {
            title: 'An internal clean every two years', from: 'fujifilm',
            text: 'Fujifilm\'s safety notes ask you to have the camera cleaned inside by a Fujifilm dealer every two years, because dust building up inside can be a fire or shock risk. The service is not free.',
            sources: [S.safety]
          },
          {
            title: 'Dust the blower won\'t shift', from: 'advice',
            text: 'Take it to a shop with a service desk rather than wet-cleaning the sensor yourself. In the UK, for example, Fujifilm\'s House of Photography in London does a same-day clean of an X Series body including the sensor where it can reach (£40 in December 2026), and Wex Service (formerly Fixation) cleans X-series sensors while you wait (£48). Prices change; check first.',
            sources: [S.hop, S.wex]
          },
          {
            title: 'Taking the lens off', from: 'fujifilm',
            text: 'Whenever the lens comes off, keep dust and bright light out of the camera.',
            steps: ['Turn the camera off first', 'Check the lens is free of dust, and have its caps ready', 'Put the body cap on whenever no lens is fitted'],
            avoid: ['Changing lenses in direct sun or under a bright light: light focused inside can make the camera malfunction', 'Touching anything inside the camera'],
            show: 'control:lens-release',
            sources: [S.attach, S.lenses]
          }
        ]
      },
      {
        id: 'kit', title: 'A small care kit',
        summary: 'A blower, cloths and lens fluid cover almost everything.',
        items: [
          {
            title: 'What to have', from: 'advice',
            text: 'Cheap, and it fits in a bag pocket.',
            steps: [
              'A rubber hand blower with no brush on it',
              'Two or three microfibre cloths, kept in a pouch: one for glass, one for the body',
              'Lens-cleaning fluid and lens tissues (Fujifilm sells its own lens-cleaning paper)',
              'A few zip-lock bags, for rain and for coming in from the cold',
              'Silica gel packets and a sealed box, only if your home is damp'
            ],
            avoid: ['Canned air', 'Household cleaners, window cleaner or acetone', 'Sensor swabs'],
            sources: [S.which, S.canonKit]
          },
          {
            title: 'A screen protector?', from: 'advice',
            text: 'Optional. Fujifilm does not mention one. Canon warns that a stick-on film can make a touch screen less responsive. If you fit one, choose one made for the X-T5.',
            sources: [S.canonFilm]
          }
        ]
      }
    ]
  };
})();
