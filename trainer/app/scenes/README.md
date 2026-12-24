# Effects lab scenes

Each file here adds one or more scenes to the effects lab with `Lab.addScene({...})`. They are classic
scripts (no modules), loaded after `app/lab.js` and before `app/main.js` in `index.html`. The lab shows
the picture the X-T5 would take of the scene, so a scene is a stack of flat layers at known distances;
the engine does the optics (defocus blur per layer, motion smear, camera shake, exposure, noise).

## The scene object

```js
Lab.addScene({
  id: 'street',                 // unique, lowercase
  name: 'City street',          // shown on the scene tile
  preset: 'street',             // the preset (data/presets.js id) this scene goes with, if any
  tag: 'creative shot',         // optional: small text on the tile of a scene with no preset
  hidden: false,                // true: no tile and no links; only app/creative.js uses the scene
  blurb: 'One line on what to try here.',
  light: 'Overcast daylight',   // the light, in words
  ev: 12,                       // scene brightness, EV at ISO 100 (sun 15, overcast 12, indoor 6-8, night street 3-5)
  camH: 1.6,                    // camera height above the ground, metres
  aim: { x: 0, y: 0 },          // where the lens points, as tan(angle): y > 0 aims up
  sky: ['#8e99a3', '#c9d0d6'],  // default backdrop: sky gradient (top, horizon) ...
  ground: '#6b6b6b',            // ... and a flat ground colour below the horizon (optional)
  backdrop(x, v) { },           // or draw your own backdrop on the main canvas instead of sky/ground
  ghosts: false,                // true if lit bulbs in the dark: the UV filter then shows ghosts
  layers: [                     // any order; the engine sorts them far to near
    { id: 'buildings', Z: 60, draw(g, v) { } },
    { id: 'walker', Z: 8, draw(g, v) { }, motion: { v: 1.4, angle: 0 } },   // m/s across the frame
    { id: 'lamps', Z: 20, draw(g, v) { }, lights: true },                   // see "Lights" below
  ],
  targets: {                    // focus choices: label and a point [X, Y, Z] in metres
    walker: { label: 'Walker (8 m)', at: [-1, 1.6, 8] },
    buildings: { label: 'Buildings (60 m)', at: [0, 10, 60] }
  },
  focus: 'walker',              // default focus target
  moving: { layer: 'walker', label: 'Walker', speed: 'walking at 5 km/h' },  // for the motion readout
  shots: [                      // optional: the "Try a shot" buttons, see "Shots" below
    { id: 'freeze', name: 'Freeze the walker',
      set: { shutter: '250X', aperture: 'A', iso: 'A', autoIso: 'AUTO1', focal: 23, focus: 'walker' },
      why: 'One to three sentences of advice: what the shot shows and what it costs.' }
  ]
});
```

## Shots

Each shot is a button under the scene's description. Pressing it sets the exposure, the lens and how
the camera is held, so it comes out the same whatever was set before (the UV filter stays as it is), and
shows `why` (labelled as advice) with how to set it on the camera. That line is written by `main.js`
from `set`, so it always matches the settings.

`set` takes:
- `shutter`: a shutter dial position (`'A'`, `'1000'`, `'250X'`, `'15'`, …) or `'T'` with `t`, one of
  the lab's T times (2, 4, 8, 15 or 30 seconds).
- `aperture`: `'A'`, or an f-number from `Exposure.APERTURES`. 3.5 means fully open at any zoom.
- `iso`: `'A'` with `autoIso` (`'AUTO1'` to `'AUTO3'`), or an ISO dial number.
- `comp`: an exposure compensation dial position such as `'-⅔'` (leave it out for 0).
- `focal` (18 to 135), `focus` (one of the scene's targets) and `support` (`'tripod'`; leave it out for
  hand-held). A tripod shot turns O.I.S. off; a hand-held one turns it on. Program shift goes back to 0.

The button stays pressed while the settings match the shot. Before adding a shot, try it in the lab
and make sure `why` says what the picture and the readings show: the blur, the grain and how bright
it is. Check that the shot's subject is wholly inside the picture at the shot's zoom.

A layer maps to the focus target with the same id (or set `target: 'walker'` on the layer), so a tap on
it in the picture focuses there.

## Drawing

`draw(g, v)` draws one layer on a transparent 900 × 600 canvas `g` (a 2D context; the engine has set a
transform, so always draw in 900 × 600 coordinates). Everything in the layer should sit at about the
layer's distance `Z`. Use the view helper `v`:

- `v.P(X, Y, Z)` → `[px, py]`: a point X metres right of the lens axis, Y metres above the ground, Z
  metres away. This is the real projection for the focal length, so zooming works by itself.
- `v.S(m, Z)` → pixels: the size of m metres at distance Z.
- `v.W`, `v.H` (900, 600), `v.horizon` (pixel row of the horizon), `v.focal` (mm), `v.t` (shutter time, s).
- `v.disc(Z)` → the blur disc diameter in pixels for something at Z (lights layers only).
- `v.bulb(px, py, d)` → register a lit bulb for the UV-filter ghosts.
- `v.sc` → your scene object (put a palette on it if you like, e.g. `pal: {...}`).

Layers are cached between frames and redrawn only when the scene or the zoom changes, so a layer's
drawing must depend only on the projection (`v.P`, `v.S`), never on aperture, shutter or ISO. The
exception is `lights: true` (or `dynamic: true`) layers, which are redrawn every frame.

Make each layer cover the frame at 18 mm (the widest view) where it should: a ground or a wall that
ends half-way across the picture looks broken. At 135 mm the view is about 7.5 times narrower, so detail
near the aim point matters most. Keep the light from one side and consistent between layers.

## Lights

A `lights: true` layer is not blurred by the engine. Draw each light yourself as a disc of diameter
`Math.max(bulbSize, v.disc(Z))` (that is what out-of-focus point lights look like: bokeh), fading as it
grows, and call `v.bulb(px, py, d)` for each so the UV filter can mirror it. See `park.js`.

## Motion

`motion: { v, angle }` smears the layer by the distance it moves while the shutter is open
(v metres per second across the frame at its depth; angle in radians, 0 = left to right). Use real
speeds: walking 1.4, cycling 5, a car in town 10, a bird in flight 8 to 15.

Things that move back and forth, or keep flowing through the same place, need `max` (metres): the
furthest the smear can reach however long the shutter stays open. A flower swaying a few centimetres,
a waving hand, or water pouring over a ledge would otherwise be smeared metres away and fade out on a
long exposure. For example `motion: { v: 0.1, max: 0.04 }` for a swaying flower head.

Everything moving in one layer is smeared the same way, so keep in it only what moves.

`render` also takes `pan: { v, Z, aim }`, for a camera that turns to follow something crossing the frame at
v m/s, Z metres away. Every layer then smears by how much it falls behind or runs ahead of the turn. The
lab has no control for it: the Creative tab's panning demo uses it with the hidden scene `follow`.

## Sharing drawings

Scene files can lend each other drawings through `Lab`: `Lab.person(g, v)` is the golden-hour portrait's
person. A borrower calls it when it draws, not when it loads, because `portrait.js` may load later.

## Checking a scene

`bash tools/check.sh` must pass. Look at the scene at 18, 50 and 135 mm, wide open and at f/16, focused
near and far, and with a slow shutter: the picture should read clearly at every setting.
