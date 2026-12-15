# Tales from the Stars - handoff

Pick-up notes for a new chat. The code is on GitHub and the README describes the
project itself, so this file holds only what those two do not carry: why things are
the way they are, what has already been tried, and what is still open.

**Read this first, then the README.**

## Where things are

| | |
|---|---|
| GitHub | `yiliu-art/Tales-from-the-star` - **the main repository** |
| Earlier copy | `roshnidesigns/Tales-from-Stars` - split off before the shape recogniser and gesture work; its README rewrite and this file were brought over |
| Run locally | `python3 -m http.server 8000`, no build step |

Tags mark the milestones: `v1.0.0` (star chart), `constellation-ui-mapped` (visual
language), `added-visuals-graphics` (zodiac artwork), `added-audio-sync` (narration),
`final-version-working` (audio fix), `final-working-gestures` (Sarah's first hand
control), `final-working-version`, `final-gestures-sound-visuals` (scene 5 cards).

## What this is

An installation, not a website. A visitor stands in front of it and is walked through
seven scenes: the sky, the zodiacs, a spoken "yes", a spoken birth date, a card held
to a camera, the reveal of their sign, then topics to explore. Scene 0 is a genuine
star chart for a real place and time; the rest are the experience built on top.

Shape recognition on scene 3 is `js/objectTrainer.js` (MobileNetV3 embedder plus a
nearest-match lookup, trained by holding objects up). Hand gestures on scenes 5 and 6
are `js/handGestures.js`.

## State, scene by scene

| | Scene | State |
|---|---|---|
| 0 | Sky | Done. Real astronomy, 2,072 stars, drag/pinch/zoom, click for stories |
| 1 | Zodiacs | Done. Slideshow, then "Ready to know your zodiac?", mic opens, yes or tap |
| 2 | Birthdate | Done. Asks aloud, mic opens itself, speech or typing, detects the sign |
| 3 | Card | Done. Names the shape number, speaks the line, opens the camera; a trained shape triggers the reveal |
| 4 | Reveal | Done. Sign named, three characteristics pinned to stars, auto-advances to 5 after 5 s |
| 5 | Gestures | Done. Thumbs-up / OK / peace chooses love / friendship / career; reading shown and played; tap fallback |
| 6 | Creature | Hand control done (open hand drags, pinch zooms). **The creature itself is not built** |

## Decisions, and why

Things that look arbitrary but are not. Changing them without knowing why will
reintroduce a problem that was already solved.

**Each narration clip gets its own `Audio` element.** Reusing one caused both faults
the user reported: assigning a new `src` to an element that is still playing aborts
the previous load and fires an error for it asynchronously, so the new clip's handler
received the old clip's failure and skipped it (later scenes went silent), and
calling `play()` straight after setting `src` starts before enough data has arrived
(the opening word was clipped). Playback now waits for `canplay` and seeks to zero.

**Glyphs are on the zodiac only.** The five circumpolar figures keep lines, names and
stories but stay plain. With glyphs they crowded the north and competed with the
twelve the project is about.

**Glyph size tracks zoom only part way, and stars and glyphs have different floors.**
Pinning to angular size turns glyphs into stickers when zoomed in; pinning to screen
size crowds them when zoomed out. Stars are floored at their default and only grow,
because the wide view is where you want the whole sky.

**The shape number is derived, not tabulated.** The cue table's Shape # is the order
the Sun travels the signs, which `ZODIAC_ORDER` already holds, so the number is a
position in that list. There is deliberately no second table to keep in step.

**It opens on a dark sky, not the current hour.** Arriving at 3pm to a washed-out
blue sky is a poor introduction. If it is already dark, the real moment is used and
the clock keeps running.

**Everything degrades rather than dead-ends.** A stalled clip cannot hide the gate
(watchdog per clip), a blocked mic or camera says so and the scene still advances,
and the seven signs with no recording stay silent rather than borrowing another
sign's voice. This matters because the thing runs unattended.

**`data/constellations.json` carries Stellarium's GPL-2.0-or-later**, not the
project's MIT, because the line figures derive from their sky culture. Flagged rather
than quietly relabelled. The IAU groupings are fact, so the lines can be rebuilt by
hand if that is ever inconvenient.

**Gestures are classified from hand landmarks, not MediaPipe's gesture recogniser.**
Its built-in classes have no OK sign. Finger "straightness" (knuckle-to-tip distance
over bone length) is a ratio, so it ignores hand size, distance and rotation.

**A gesture must be held about a second, and fires once until the hand changes.**
Without the hold, a hand passing through a fist on its way to a peace sign chose
love; without the latch, a held thumbs-up restarted the love reading every frame.

**Scene 6's zoom settles before it takes hold.** The model's first reading of a new
hand is off by a few percent, and taking hold on it nudged a perfectly still pinch
from 110 to 116 degrees. It now waits six frames, and only counts change beyond a 5%
jitter margin.

**Scene 6 replaced Sarah's earlier control** (joystick look, fist pause, flick zoom,
in the old `js/gestures.js`, still in history) with open-hand drag and steady pinch
zoom, by choice. Only one can own the camera.

**One copy of MediaPipe.** `handGestures.js` loads the same tasks-vision version as
`objectTrainer.js` (1.0.1). Bump them together.

**Topic card `data-topic` is `work` for Career,** because the recordings and readings
are keyed `work`.

## Gotchas that cost time

**GitHub Pages often misses the push webhook.** Twice a push did not trigger a build
and the live site silently stayed on the old commit. If a change is not live, check
the build before suspecting the code. It can be kicked from Settings > Pages or the
API.

**`python3 -m http.server` sends no `Cache-Control`.** Chrome caches `app.js`
heuristically, so a normal reload can serve the old file. This caused repeated "the
audio does not play" confusion when the fix was already in place. Hard reload with
shift-cmd-R.

**Hand tracking does not see drawn hands.** The glowing artwork in `assets/explore/`
is not detected as a hand even when tinted skin-coloured. Test gestures with real hands
(MediaPipe's own test photos at storage.googleapis.com/mediapipe-assets work as a
fake webcam: `--use-file-for-fake-video-capture` with a `.y4m`).

**The Browser pane is a misleading test environment.** A hidden tab throttles timers
(a 5s interval measured as 6s) and blocks microphone and camera capture outright. The
user has asked not to open the browser anyway.

**Headless Chrome fast-forwards timers but not media playback**, so `ended` never
fires and anything waiting on audio (the scene 1 gate) never appears there. Several
headless runs also hung and had to be killed. `--dump-dom` against a state attribute
is the reliable trick; screenshots are fine for layout.

**`.git` is about 900 MB larger than it needs to be.** An early accidental commit of
the 909 MB source video was amended away, so the blob is unreachable and was never
pushed, but it still sits in the local object store. `git gc --prune=now` reclaims it
safely.

**`assets/backdrop.mp4` is 90 MB**, near GitHub's hard 100 MB file limit and
permanent in history. The user chose this over a lossless trim. `PresetPassthrough`
in `avconvert` trims without re-encoding if it ever needs to shrink.

**Some CSS blocks are duplicated inside `@media (max-width: 640px)`.** Anchor-based
edits matched text inside those queries. Harmless on desktop because every primary
rule is top-level, but the nested copies re-assert desktop values on narrow screens,
so mobile will look slightly off. Not yet cleaned up.

## Working preferences

- Use "-" rather than em or en dashes in app copy and READMEs.
- Do not open the browser pane. Headless screenshots are acceptable.
- Push when asked; leave the Pages build alone unless asked.
- The user iterates fast and in small messages. Prefer one change done and verified
  over a batch.
- Verify by instrumenting rather than asserting. Measured numbers have repeatedly
  caught things that looked right.

## Open threads

- **Scene 6's creature.** The figure taking its animal shape and moving is unbuilt;
  scene 6 is the hand-controlled sky for now.
- **Train the shape recogniser on the real cards**, in the installation's lighting.
  The training lives in browser storage or an exported `.json`, not in the repo.
- **Which card set.** The soft set in `assets/cards/soft-shapes/` was chosen. Most
  likely confusions: squircle vs scallop, clover vs sparkle; the button's holes may
  close up at a distance. A simulated low-light test was started but not finished.
- **The OK sign has not been tried on a real hand.** Peace, fist, thumbs-up, open hand
  and the pinch pose were verified with photos.
- **Readings vs recordings.** `js/readings.js` was written, not transcribed, so for the
  five recorded signs the screen and the voice say different words.
- **A 15-second re-prompt** on the scene 1 gate if nobody answers. The user asked,
  then said to stop before it was built.
- **Only 5 of 12 signs have audio** for reveal and shape-pick (Aries, Taurus, Gemini,
  Cancer, Libra). The other seven are silent by design until recorded.
- **`seq_03b_birthdate_retry.mp3`** is recorded and unwired, for a birth date that is
  not understood.
- **Scene 5 and 6 narration mapping is a guess.** The `seq_04` / `seq_05` / `seq_06`
  numbering does not line up with the scene numbers; worth confirming.
- **The audio has never been checked by ear in this chat.** The mechanism behind the
  clipping and skipping is fixed and verified structurally, but nobody has listened.
- **Mobile CSS cleanup**, per the duplicated-blocks gotcha above.

## Update log

- **2026-12-15** - Combined into `yiliu-art/Tales-from-the-star`: scene 5 wired (camera,
  gesture choice, readings, dim/highlight), scene 6 hand control replaced with drag +
  pinch, `js/readings.js`, card shape sets and generators, this file and the README
  rewrite brought over from the roshnidesigns copy.

- **2026-10-18** - Rewrote the README for the full project. Created this handoff doc.
  Fixed narration clipping and skipping (fresh `Audio` element per clip, start on
  `canplay`). Moved the listening pill to the scene 1 gate and removed "Tap to speak"
  from scene 2. Moved the scene switcher to the top. Tagged `final-version-working`.
- **2026-09-10** - Built the whole thing from scratch in one long session: star
  chart, horizon view, glyph artwork, zodiac artwork, backdrop footage, the scene
  switcher and scenes 1 to 4, narration, microphone and camera.
