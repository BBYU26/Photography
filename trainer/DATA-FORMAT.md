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
      what: 'One or two sentences: what kind of settings this tab holds.',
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

## `data/menu-icons.js`: `XT5.menuIcons`

The camera's MENU screen has a column of icons down its left side, not tab names. This file lists that
column, top to bottom, and the tabs under each icon. The trainer's copy of the camera screen draws each
icon with its `label` under it (the camera shows the icons only), and a card explains each icon. Every
tab in `XT5.menus` must sit under exactly one icon.

```js
{
  columns: {                      // the icons in each menu, top to bottom, as the manual's screens show them
    shooting: ['iq', 'af-mf', 'shooting', 'flash', 'movie', 'setup', 'network'],
    playback: ['playback', 'setup', 'network']
  },
  icons: [
    { id: 'iq', label: 'Image quality', look: 'the letters I.Q.', tabs: ['image-quality-tab'] },
    // An icon holding several tabs (the wrench) also needs name, title (the heading the camera shows over
    // its list of folders), what and manual:
    { id: 'setup', label: 'Set-up', look: 'a wrench', name: 'Set-up menus', title: 'SET UP', what: '…', manual: 'menu_setup/', tabs: ['user-setting', …] }
  ],
  my: 'A note on the MY icon, which the camera shows only once MY MENU has items.'
}
```

- `id` must have a drawing in `drawIcon` in `app/screen.js`; `tools/check-data.js` checks this. The
  drawings are simple shapes in the spirit of the camera's icons, never copies of Fujifilm's pictures.
- `label` is plain English, short enough to fit under the icon. `look` describes the icon in words, for
  the card ("MENU/OK › the icon that shows a wrench").
- A column holds at most 7 icons, which is what fits the trainer's screen. The camera adds an eighth, MY,
  once MY MENU has items; the trainer doesn't draw it.
- An icon holding several tabs opens a list of folders, one per tab, as the wrench does on the camera:
  ▶ or MENU/OK opens a folder, and ◀ or BACK goes back to the list. The folders must fit one page of the
  screen (8 rows); `tools/check-data.js` checks this. A tab's `name` is what the camera shows on that
  folder's row.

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

Lab links set one or more settings, joined by `&`: `lab:focal=135`, `lab:scene=sun&focus=subject&focal=135`, or `lab:all`.
Settings: `scene` (an id from `app/scenes/*.js`), `focus` (a target id; without `scene`, the lab moves to the park in its last
light, or another scene with that target, when the current scene lacks it), `focal` (18–135), `support` (`hand` or `tripod`),
`ois` and `filter` (`true` or `false`), and the dial values `shutterDial`, `aperture`, `isoDial`, `compDial`.
`shot` presses one of a scene's "Try a shot" buttons and needs its `scene` too: `lab:scene=streaks&shot=streaks`.
`tools/check-data.js` checks every value.

## `data/presets.js`: `XT5.presets`

Each preset has `scene: '<scene id>'`: applying the preset in the lab switches to that scene. Each preset's own scene
names it back with `preset: '<preset id>'`, which puts the bank (C1–C7) on its tile. A scene without a preset, such as
the golden-hour portrait, leaves `preset` out.

A bank that no preset uses shows as a "Free" tile, which the page makes by itself. C5 is free on purpose: Bobby is
keeping it for later (24 Dec 2026). A new preset takes a bank by naming it in `bank`. Give it an id that hasn't been used
before (`portrait` has), because the ticks saved in Bobby's browser are keyed by preset id and outlive the preset.

Every preset gives a value for every bank setting that any preset lists (the drive setting once for CH and once
for CL), and every dial set has a row for the shutter, aperture switch, ISO, exposure compensation and drive dials,
the focus lever and the OIS switch. A bank saves whatever the camera is set to, so a setting one preset left out
would carry over from the bank made before it. `tools/check-data.js` fails if a row is missing. Add new rows at the
end of a list: the tick boxes are keyed by row number, so inserting a row in the middle moves Bobby's ticks.

The order of the menu rows in the file doesn't show. The page groups them by menu tab (IMAGE QUALITY SETTING, AF/MF
SETTING, SHOOTING SETTING, then the wrench's folders) and sorts each group by the item order in the menu files, which
is the camera's. A row must therefore be a setting in the photo menu; `tools/check-data.js` checks this.

A menu row can have a `note`, a few words shown under the setting's name. On a phone the reasons are off to the side of
the table, so put anything Bobby must see while copying the row there. The PHOTOMETRY row needs one whenever the preset
has face or subject detection on, because the setting has no effect then; `tools/check-data.js` checks this.

`XT5.presetNotes` in the same file is the numbered list "Saving them on the camera", one string per step.

`XT5.presetSwitch` is the guide to swapping two banks from the function buttons. `banks` names the two banks, `buttons`
has one row per button (`control`, the job `v` exactly as the camera names it, and `why`), and `steps` is a numbered
list. `title` and `intro` open the guide, `dialsNote` introduces the table of dials, and `manual` is the page's path under
https://fujifilm-dsc.com/en/manual/x-t5/. The table of dials to turn isn't in the file: the page builds it from the rows whose values differ between the
two presets' first dial sets, so it stays right when a preset changes.

## `data/care.js`: `XT5.care`

The Care tab. `#care/<section id>` opens it at that section, and a lesson step can link there with `show: 'care:<section id>'`.

```js
{
  intro: 'One paragraph.',
  sections: [ {
    id: 'storage', title: 'Storing it', summary: 'Optional one-liner.',
    items: [ {
      title: 'Short heading', text: 'The advice in plain words.',
      steps: ['Optional how-to, in order'], avoid: ['Optional things not to do'],
      from: 'fujifilm' | 'advice',   // "fujifilm" only when a Fujifilm page says it; it must cite one
      sources: [ { label: 'X-T5 manual: Product Care', url: 'https://…' } ],   // at least one, https
      show: 'control:lcd'           // optional "Show it on the camera"
    } ]
  } ]
}
```

## `data/creative.js`: `XT5.creative`

The Creative tab: one page per shot, at `#creative/<shot id>`. `#creative` shows a tile for each.

```js
{
  intro: 'One paragraph.',
  shots: [ {
    id: 'streaks', name: 'Light streaks behind someone', kicker: 'A few words over the name on the tile',
    summary: 'What the picture is and why it works.',
    demo: 'streaks',              // the demo in app/creative.js, which also draws the tile's picture
    lab: 'streaks',               // optional: the effects-lab scene for this shot, which then links back here
    need: ['What to bring'], pixel: 'What the Pixel does instead.',
    base: 'night',                // the preset to start from (data/presets.js id)
    dials: [ { control: 'shutter-dial', v: '1', note: 'optional, beside the value', why: '…' } ],
    menu: [ { id: 'self-timer', v: '2 SEC', why: '…' } ],   // only what differs from the preset, or must be checked
    menuNote: 'Shown when menu is empty.',
    steps: [ { text: '…', from: 'fujifilm' } ],             // from: only when a Fujifilm page in sources says it
    tips: ['…'], saved: 'Which files the camera saves.', after: 'What to set back afterwards.',
    sources: [ { label: '…', url: 'https://…' } ]
  } ]
}
```

- A bank doesn't store the dials, so every shot lists all of them. The menu rows are only the changes, and the page
  puts them in the camera's menu order whatever their order in the file.
- Ticks are keyed by shot and setting (`x:<shot>:<control or menu>:<id>`), so rows can move freely.
- `base` must be a preset that exists. If a preset is removed or its bank changes, check the shots that name it: their
  text mentions the bank (C1, C4) and its settings.
- Each demo in `app/creative.js` builds itself from a small set of controls (chips, a slider, the camera's buttons). Its
  captions say what the picture shows at that setting, so check them against the picture when either changes.
- `tools/check-data.js` checks all of this except the wording.
