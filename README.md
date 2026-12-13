# Photography

Learning the Fujifilm X-T5 with the XF18-135mm lens. The plan and the lesson list are in [PLAN.md](PLAN.md).

Official guides: the [X-T5 owner's manual](https://fujifilm-dsc.com/en/manual/x-t5/index.html) and Fujifilm's [quick start guide](https://www.fujifilm-x.com/en-gb/learning-centre/quick-start-guide-fujifilm-x-t5/). The trainer links to both from its top bar.

## What's here

| Folder | What it holds |
| --- | --- |
| `trainer/` | The X-T5 trainer, a static web page: 3D camera, working menus, effects lab, presets, lessons, kit, care, photo stats. Self-contained, so this is the only folder to publish. |
| `trainer/data/` | All the explainer content (controls, menus, lessons, presets, kit, care), kept apart from the code. The format is in `trainer/DATA-FORMAT.md`. |
| `trainer/app/` | The code: exposure maths, 3D model, camera screen, effects lab, EXIF reader. |
| `trainer/app/scenes/` | The effects lab's scenes: the park, and one scene per preset. How to write one is in its README. |
| `tools/` | `check-data.js` (data cross-checks) and `photo-stats.js` (photo statistics from the command line). |
| `reference/` | The official manual as plain text, its parts diagrams, and verified notes on the lens, accessories and EXIF tags. Fujifilm's text: private, never publish. |
| `practice/` | Photos from lesson assignments, one folder per lesson, for debriefs. Private. |

Working on this with Claude Code: `CLAUDE.md` holds the rules every session follows. `HANDOVER.md` says where the work stood when it moved to Claude Code cloud sessions on 13 Dec 2026, and how to set those sessions up.

## Opening the trainer

**Online: [camera.bobbyyu.me](https://camera.bobbyyu.me).** GitHub Pages publishes the `trainer/` folder (and nothing else) every time `main` changes. The workflow in `.github/workflows/pages.yml` runs the checks first, so a failing check never goes live. The domain needs a DNS record at the registrar for bobbyyu.me: `camera`, type `CNAME`, value `bbyu26.github.io.`.

**From disk:** double-click `trainer/index.html`. The 3D view and the fonts load from the internet (three.js r128 from cdnjs, Google Fonts); everything else works offline.

## Checks

```sh
bash tools/check.sh                 # the full gate: syntax, data cross-checks, exposure maths, EXIF reader
node tools/photo-stats.js practice  # summary of photos in a folder (add --files for one line per photo)
bash tools/fetch-manual.sh          # re-download the official manual into reference/manual/ (local only)
```

## What stays off GitHub

This repository is public. `.gitignore` keeps out `reference/manual/` and `reference/diagrams/`, because those are Fujifilm's own text and drawings; `tools/fetch-manual.sh` recreates them on any machine. It also keeps out everything in `practice/` apart from its README, because those are your photos. The sample in `reference/samples/` is the first 256 KB of a CC0 photo from Wikimedia Commons, used to test the EXIF reader.
