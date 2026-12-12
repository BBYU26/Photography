# Trainer data format

The trainer is a static page: `index.html` loads classic `<script>` files (no modules, no build step), so it opens straight from disk with a double-click as well as from the published link. Content lives in `data/`, separate from the code in `app/`. Every data file starts with:

```js
window.XT5 = window.XT5 || {};
```

and then assigns one property. All text is plain strings (no HTML): the app inserts it with `textContent`.

## Writing style for every explainer

- Plain words, short sentences, written to "you". The reader is new to dedicated cameras and used a Google Pixel 8 Pro before.
- Own words. Never copy a sentence from the manual. Menu item and option names are the exception: they are written exactly as the manual writes them (capitals included), because the reader must find them on the camera.
- British spelling in prose (colour, centre); camera names stay as printed (COLOR).
- Facts come from the manual or the lens's official page. Anything else (suggested settings, rules of thumb) goes in `start` only, which the app labels as advice.
- Leave a field out rather than guess. Put open questions in the file's `todo` list.

## `data/controls.js`: `XT5.controls`

An array of physical controls on the body and lens. `id` must be one of the ids the 3D model uses (listed in `app/model.js`).

```js
{
  id: 'shutter-dial',            // fixed id, matches a part of the 3D model
  name: 'Shutter speed dial',    // name as the manual's "Parts of the Camera" uses it
  where: 'Top plate, right of the viewfinder hump',
  lesson: 2,                     // lesson where it is practised (see PLAN.md)
  what: 'One to three sentences: what it is and what it does.',
  positions: [                   // optional: each marked position or way of using it
    ['A', 'The camera chooses the shutter speed for you.'],
    ['T', 'Pick slow speeds with the rear command dial.']
  ],
  effect: 'Optional: what it changes in the photo.',
  start: 'Optional: suggested starting setting (advice).',
  pixel: 'Optional: what the Pixel 8 Pro did instead.',
  manual: 'taking_photo/shooting_mode/#mode_s'  // path under https://fujifilm-dsc.com/en/manual/x-t5/
}
```

## `data/menu-*.js`: `XT5.menus`

`XT5.menus` is an object; each file adds one or more menus to it:

```js
XT5.menus = XT5.menus || {};
XT5.menus.shooting = {
  name: 'Shooting menu',
  tabs: [
    {
      id: 'image-quality',
      name: 'IMAGE QUALITY SETTING',   // exact
      short: 'Image quality',           // short label for narrow screens
      manual: 'menu_shooting/image_quality_setting/',
      items: [
        {
          id: 'image-size',             // kebab-case, unique within the whole app
          name: 'IMAGE SIZE',           // exact, as the manual prints it
          anchor: 'image_size',         // the id attribute of the item's heading in the manual page
          lesson: 0,                    // number, or null when no lesson covers it yet
          what: 'Every item: one or two sentences on what it does.',
          options: [                    // optional: the choices, names exact
            { name: 'L 3:2', note: 'optional short note' }
          ],
          def: 'Optional: the default option, only if the manual states it',
          effect: 'Lessons 0-2 items: what you see change in the photo or the camera.',
          start: 'Lessons 0-2 items: suggested setting (advice).',
          pixel: 'Optional: what the Pixel did instead.'
        }
      ]
    }
  ]
};
XT5.todo = (XT5.todo || []).concat(['open question …']);
```

Menus: `shooting` (still-photo shooting tabs), `setup` (the set-up tabs), `network` (NETWORK/USB SETTING), `playback` (PLAY BACK MENU).

## `data/lessons.js`: `XT5.lessons`

```js
{
  n: 2, title: 'The exposure dials',
  goal: 'One sentence.',
  pixel: 'What the Pixel did for you here.',
  // show: one link, or a list when a step names several controls (one "Show" button each).
  // Ticks are keyed by the step's text: rewording a step clears its tick.
  steps: [ { text: '…', show: 'control:shutter-dial' | 'menu:image-size' | 'lab:aperture' | ['control:fn1', 'control:fn2'] } ],
  assignment: ['Shooting task 1', 'Shooting task 2'],
  check: ['Question to answer after shooting']
}
```
