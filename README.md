# Photography

Learning the Fujifilm X-T5 with the XF18-135mm lens. The plan and the lesson list are in [PLAN.md](PLAN.md).

Official guides: the [X-T5 owner's manual](https://fujifilm-dsc.com/en/manual/x-t5/index.html) and Fujifilm's [quick start guide](https://www.fujifilm-x.com/en-gb/learning-centre/quick-start-guide-fujifilm-x-t5/). The trainer links to both from its top bar.

## What's here

| Folder | What it holds |
| --- | --- |
| `trainer/` | The X-T5 trainer, a static web page: 3D camera, working menus, effects lab, presets, creative shots, lessons, kit, care, photo stats. Self-contained, so this is the only folder to publish. |
| `trainer/data/` | All the explainer content (controls, menus, lessons, presets, creative shots, kit, care), kept apart from the code. The format is in `trainer/DATA-FORMAT.md`. |
| `trainer/app/` | The code: exposure maths, 3D model, camera screen, effects lab, EXIF reader. |
| `trainer/app/scenes/` | The effects lab's scenes: the park, one scene per preset, and a portrait. How to write one is in its README. |
| `tools/` | `check-data.js` (data cross-checks) and `photo-stats.js` (photo statistics from the command line). |
| `reference/` | The official manual as plain text, its parts diagrams, and verified notes on the lens, accessories and EXIF tags. Fujifilm's text: private, never publish. |
| `practice/` | Photos from lesson assignments, one folder per lesson, for debriefs. Private. |

The project is built in Claude Code cloud sessions. `CLAUDE.md` holds the rules every session follows; how to set up the cloud environment is below.

## Opening the trainer

**Online: [camera.bobbyyu.me](https://camera.bobbyyu.me).** GitHub Pages publishes the `trainer/` folder (and nothing else) every time `main` changes. The workflow in `.github/workflows/pages.yml` runs the checks first, so a failing check never goes live. GitHub Pages sometimes fails on its own side, so the publish step tries up to three times before it gives up, which can take up to about half an hour. When a retry works, the run is green, but the failed try inside it still shows its error: that's expected. If all three tries fail, open the repository's **Actions** tab, choose **Check and publish the trainer** and click **Run workflow** on `main`. That always publishes the latest `main`. (**Re-run failed jobs** also works, but only use it on the latest run: re-running an older run would put an older version of the site back.) A failed run keeps its red ✗ on that commit even after a later run publishes the site, so check the site itself. The domain needs a DNS record at the registrar for bobbyyu.me: `camera`, type `CNAME`, value `bbyu26.github.io.`.

**From disk:** double-click `trainer/index.html`. The 3D view and the fonts load from the internet (three.js r128 from cdnjs, Google Fonts); everything else works offline.

## Checks

```sh
bash tools/check.sh                 # the full gate: syntax, data cross-checks, exposure maths, EXIF reader
node tools/photo-stats.js practice  # summary of photos in a folder (add --files for one line per photo, --csv for a spreadsheet)
bash tools/fetch-manual.sh          # re-download the official manual into reference/manual/ (local only)
```

## Setting up the cloud environment

This is done once. Claude Code cloud sessions need it to push branches, open pull requests and test the page.

1. Connect GitHub, if it isn't connected yet. In Claude Code on the web (claude.ai/code), authorize the Claude GitHub App for BBYU26/Photography. Running `/web-setup` in a terminal where `gh` is logged in also works. Then choose the BBYU26/Photography repository.
2. Allow the sites this project needs. By default the network access is Limited, with "Allow package managers" ticked. That reaches GitHub, the package registries and Google Fonts, but not the sites below. To add them:
   1. At claude.ai/code, open the environment selector. Hover over the environment's row and click the settings icon that appears on its right.
   2. Under Network access, keep Limited and leave "Allow package managers" ticked.
   3. Paste these into the Allowed domains field, one per line:

      ```
      cdnjs.cloudflare.com
      fujifilm-dsc.com
      fujifilm-x.com
      www.fujifilm-x.com
      dl.fujifilm-x.com
      camera.bobbyyu.me
      ```

   4. Save. The list controls what commands in the session can reach, such as curl and Chrome.

   What they're for: `cdnjs.cloudflare.com` serves three.js, which the 3D camera needs. The four Fujifilm domains serve the manual and Fujifilm's guides. `camera.bobbyyu.me` is for checking the live site.

   To re-check the Care tab's other sources, add these too, when that's needed:

   ```
   hoyafilter.com
   snapshot.canon-asia.com
   cam.start.canon
   id.canon
   www.which.co.uk
   www.fujifilm-houseofphotography.com
   www.fixationuk.com
   support.d-imaging.sony.co.jp
   helpguide.sony.net
   onlinemanual.nikonimglib.com
   petapixel.com
   ```
3. Nothing else is needed. The project installs no packages and uses no keys or secrets.

## What stays off GitHub

This repository is public. `.gitignore` keeps out `reference/manual/` and `reference/diagrams/`, because those are Fujifilm's own text and drawings; `tools/fetch-manual.sh` recreates them on any machine. It also keeps out everything in `practice/` apart from its README, because those are your photos. The sample in `reference/samples/` is the first 256 KB of a CC0 photo from Wikimedia Commons, used to test the EXIF reader.
