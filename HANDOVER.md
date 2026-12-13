# Handover: from the laptop to Claude Code cloud sessions

Until 13 December 2026, this project was built with Claude Code on Bobby's laptop. From then on it is
built in Claude Code cloud sessions. This file records where things stood at the move, so it will go out
of date. Before acting on anything here, check it against the code and `gh api`. The standing rules for
every session are in [CLAUDE.md](CLAUDE.md).

## Where things stand

- **Live site.** https://camera.bobbyyu.me, with HTTPS enforced. `.github/workflows/pages.yml`
  publishes it from `main`: the check gate runs first, then the `trainer/` folder goes up, and nothing
  else. Pull requests #1 to #3 are merged. #3, merged on 13 Dec, added:
  - the Care tab
  - an effects-lab scene for each preset
  - the new lab sidebar
  - the buttons for the official manual and quick start guide
- **The trainer's tabs:**
  - Camera: a 3D X-T5 with working dials and menus
  - Effects lab: the park in five lights, and one scene for each preset
  - Presets: C1 to C7
  - Lessons
  - Kit
  - Care
  - My photos
- **Lessons.** Lessons 0 to 2 are written. Lessons 3 to 11 are only titles and goals. Each one is
  written after Bobby's debrief of the one before (see PLAN.md, "Approach"). The plan's next step: Bobby
  does lesson 0, then a debrief, then lesson 3 gets written.
- **A private copy on claude.ai.** The trainer is also a private claude.ai artifact, open only to Bobby:
  https://claude.ai/artifact/JwmReaRhYy8qM9frXh23ij. It was last republished on 13 Dec with the code
  from #3, and it doesn't update itself. If a session has the claude-artifacts tools, republish it after
  each merge:
  - Its title is "X-T5 trainer" and its slug, which the tools take, is
    `9150e60e-545a-496c-bc08-b15230635a64`. The slug is harmless to publish, because the artifact opens
    only for Bobby.
  - Get the current version from `get_artifact` and pass it as `base_version`.
  - Call `list_files`.
  - Call `publish_files` in patch mode. Send every file in `trainer/` except the two documents
    (`DATA-FORMAT.md` and `app/scenes/README.md`) and `app/exposure.test.js`: 22 files at the move.
    Each file's `as` is its path inside `trainer/`, for example `index.html` or `app/lab.js`.

  Without those tools, tell Bobby the copy is behind. camera.bobbyyu.me is always current.

## Debriefs without the laptop

Bobby's practice photos are on his own devices, not in the repository. For a debrief, he opens the
trainer's My photos tab and picks the folder. It reads the photos on his device and uploads nothing. He
then shares a screenshot of the summary, and attaches a few photos if you need to see them. Photos
attached to a chat may have lost their settings data, so read the settings from his My photos
screenshot.

## Setting up the cloud environment (Bobby, once)

1. Connect GitHub, if it isn't connected yet. In Claude Code on the web (claude.ai/code), authorize the
   Claude GitHub App for BBYU26/Photography. Running `/web-setup` in a terminal where `gh` is logged in
   also works. Sessions push branches and open pull requests, and they assign and label them through
   GitHub's REST API.
   Then choose the BBYU26/Photography repository.
2. Allow the sites this project needs. By default the network access is Limited, with "Allow package
   managers" ticked. That reaches GitHub, the package registries and Google Fonts, but not the sites
   below. To add them:
   1. At claude.ai/code, open the environment selector. Hover over the environment's row and click the
      settings icon that appears on its right.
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

   What they're for:
   - `cdnjs.cloudflare.com` serves three.js, which the trainer needs in a headless browser.
   - The four Fujifilm domains serve the manual and Fujifilm's guides.
   - `camera.bobbyyu.me` is for checking the live site.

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

## Open items

Noted in the reviews of #3 and not fixed:

1. **Zoom dragging.** The lab caches layers by scene and focal length, so every step of the Zoom slider
   redraws the whole scene. Work on each scene brought a drag step to between 34 and 96 ms in a software
   renderer: close-up 96, landscape 71 and portrait 65, the rest under 50. A real graphics chip is
   faster. If Bobby finds Zoom sticky, fix it in the engine. In this projection, zooming is a pure scale
   about the centre of the frame. So during a drag the cached layers can be scaled, then redrawn sharp
   when he lets go.
2. **Header height.** `--hdr` holds the header's height, which the Care headings and the phone lab
   picture sit under. It is measured only at load and on resize. If the Google Fonts swap changes the
   header's height after load, they could sit a few pixels off. This hasn't been reproduced. A
   `ResizeObserver` on the header would cover it.
3. **Care scroll position.** A reload at a `#care/<section>` address scrolls to the top of that
   section. So does coming back to the page from another site. It should keep the reader's place. This
   happens because `careAt` starts empty on a fresh load, and the scroll runs after the browser restores
   the position. It's low severity, and the
   review called the fix optional.

From the plan:

4. **Check on the camera.** PLAN.md lists details the manual couldn't settle. When Bobby checks one on
   the camera, update the 3D model or the explainer.
5. **RAF and HEIF files.** The My photos reader decodes X-T5 JPEGs correctly; it was tested on a real
   sample. RAF and HEIF reading was written from the format specifications and hasn't been tried on real
   files. The first time Bobby brings some, check the numbers against the camera.

## How the work was checked on the laptop

Some of these checks can be rebuilt in a cloud session. CLAUDE.md's "Testing in a browser" has the
details.

- `bash tools/check.sh` before every commit, and in CI.
- Headless Chrome screenshots. Each new scene got a contact sheet of six settings. Zoom and aperture
  drags were timed. Phone-width layout was checked from element positions. These scripts were scratch
  and are gone.
- The 3D model was checked twice against the manual's parts diagrams.
- Every sentence in the Care tab was fact-checked against its source. All 30 source links answered on
  13 Dec.
- Separate agents reviewed each change, and the fixes were then checked again.

## Left behind on the laptop

Nothing the work needs. The local scratch and the downloaded manual were deleted at the move. Claude's
notes from the laptop don't reach the cloud. Everything in them that matters for future work is in this
file and CLAUDE.md.
