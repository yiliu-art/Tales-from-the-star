# Tales from the Stars

An interactive star-chart installation. It opens on a real sky, then walks a visitor
through seven scenes: the zodiac constellations, a question answered out loud, a
birth date spoken into a microphone, a card held up to a camera, and the reveal of
their sign with its characteristics drawn onto the constellation itself.

Built for an educational project pairing each constellation with its mythology and
history. Default location is Bergamo, Italy (45.695 N, 9.670 E, Europe/Rome), and the
place can be changed to anywhere on Earth.

Repository: <https://github.com/yiliu-art/Tales-from-the-star>

![the sky with the twelve of the zodiac](docs/screenshot.png)

## The sequence

Seven scenes, stepped through with the switcher along the top, or linked directly
with `?scene=N`.

| | Scene | What happens |
|---|---|---|
| 0 | **Sky** | The live sky for the chosen place and moment, over deep-space footage |
| 1 | **Zodiacs** | Each sign in turn with its story, then "Ready to know your zodiac?" and the microphone opens |
| 2 | **Birthdate** | Asks for a birth date aloud and listens for it; typing in plain words or numbers is there as a fallback |
| 3 | **Card** | Names the shape number for the detected sign and opens the camera; a trained shape held up to it triggers the reveal |
| 4 | **Reveal** | The sign named large, with its three characteristics pinned to individual stars; moves on to scene 5 after five seconds |
| 5 | **Gestures** | Three topics - love, friendship, career - each chosen by holding a hand gesture up to the camera; shows and plays that reading for the sign |
| 6 | **Creature** | The sky again, steered by hand: an open hand drags it around, a pinch zooms |

The creature itself - the figure taking the shape of its animal and moving - is not
built yet; scene 6 currently shows the live sky with hand control.

## The sky

Scene 0 is a real chart, not a backdrop. You are standing outside facing a compass
direction, with the horizon along the bottom.

- **2,072 stars** to magnitude 5.2 from the HYG catalogue, covering all 88
  constellations, so the told figures sit in a real sky rather than a void
- **17 figures** drawn: the twelve of the zodiac in gold, and the five that never set
  from this latitude (Ursa Major, Ursa Minor, Cassiopeia, Cepheus, Draco) in
  grey-blue
- Drag to look around, pinch or scroll to zoom, and keep dragging past the horizon to
  find what has already set
- Click any constellation for its mythology, how it was used, and its story

It opens on a dark sky rather than the current hour, because arriving at three in the
afternoon and being shown a washed-out blue sky is a poor introduction to the
constellations. If it is already dark the real moment is used and the clock keeps
running.

### The astronomy

Star positions are catalogued for epoch J2000 and drawn for the moment being shown:
precession to the equinox of date, local sidereal time from the Julian date and
longitude, then altitude and azimuth from the hour angle, then atmospheric
refraction.

Cross-checked against astronomy-engine's independent implementation: above the
horizon the altitudes agree to **0.002 degrees** and the azimuths to **0.006
degrees**.

Nothing in the interface is expressed in degrees. Positions read as "high in the
south-east" or "below you", because that is how you would say it to someone standing
next to you.

## Voice and inputs

**32 audio clips** carry the narration. Each scene has a list played strictly in
order, and leaving a scene cuts its voice off rather than letting it talk over the
next one.

Each clip gets its own audio element, started only once it can play. Reusing one
element caused two faults worth recording: assigning a new `src` to an element that
is still playing aborts the previous load and fires an error for it asynchronously,
so the new clip's handler received the old clip's failure and skipped it; and calling
`play()` straight after setting `src` begins playback before enough data has arrived,
which swallows the opening word.

**The microphone opens by itself**, twice: on scene 1 once the question has been
asked, and on scene 2 once the birth date has been requested. Speaking or tapping
both work at the gate, and the affirmative matcher is deliberately loose ("yes",
"yeah", "hell yeah", "sure", "go on") because a gate that accepts one exact word is a
gate that strands people. Recognition uses interim results, so a "yes" or a full
date ("march 5th 1998") is acted on while it is still being said rather than after
the browser's end-of-sentence pause; a month and day with no year is taken after
0.9 s (`BD_SETTLE_MS`) unless a year follows.

**Birth dates, spoken or typed**, go through one parser, `js/dateParse.js`. It reads
"march 5th 1998", "the fifth of march", "twenty first of june nineteen ninety",
"5 March 1998", "mar 5", "05/03/1998", "1998-03-05" and "5.3.98". All-number dates
are read day first (5/3 is 5 March) unless only month-first makes a date (3/25). The
typed box reads the date back as you type and turns gold once it is understood.

**Narration timing.** Each scene's voice starts 1 s after the scene appears
(`NARRATION_START_DELAY_MS`); a topic reading starts 0.25 s after a gesture chooses
it. Scene 4 moves on 1.5 s after its reveal has finished being spoken (never sooner
than 5 s, never later than 20 s). Clips are fetched ahead of time: the scene clips at
the first tap, and a sign's shape, reveal and topic clips as soon as the sign is known.

**Press H** to hide the camera previews and every control (compass, Explore, Train
Objects, scene switcher). The cameras keep running underneath, so detection carries
on. The setting is remembered in that browser across reloads; press H again to bring
them back.

**The camera opens on scenes 3, 5 and 6** and closes when the scene ends. A
`getUserMedia` stream keeps the device claimed until its tracks are stopped, so
leaving the scene stops them rather than trusting the page to close, and moving from
one camera scene to another hands the device over rather than holding two streams.
The stream is also exposed on `window.__sky.cameraStream`.

Every one of these degrades rather than dead-ends, which for an unattended
installation is the whole game:

- a clip that never reports finishing cannot hide the gate: each has a watchdog on
  its own duration, and one that fails to load is skipped
- a blocked or absent microphone says so and leaves the buttons working
- a blocked or absent camera says so and the scene still advances; on scene 5 the
  topic cards can be tapped instead, and on scene 6 the sky can still be dragged
- the seven signs with no recording yet stay silent rather than borrowing another
  sign's voice

## Recognising the shapes (scene 3)

`js/objectTrainer.js` recognises the physical shape a visitor holds up. It runs
MediaPipe's image embedder (MobileNetV3-Small) on each camera frame and compares the
result with examples it has been shown, using a small k-nearest-neighbours lookup -
the same idea as Google's Teachable Machine. Nothing is a fixed category: anything
held up can be taught as a class and mapped to a constellation.

The trainer is an operator panel. Add an object, map it to a sign, capture examples
from the camera, and set the confidence threshold. When scene 3 is showing, it reads
that scene's own camera, and a recognised shape mapped to one of the twelve signs
jumps straight to that sign's reveal.

**The training is not in the repository.** It is saved in the browser's local
storage, and can be downloaded and loaded as a `.json` file. On a new machine or
browser, the shapes have to be trained again (or a saved `.json` loaded) before
anything is recognised.

## Hand gestures (scenes 5 and 6)

`js/handGestures.js` runs MediaPipe's hand landmarker on the camera: 21 points on one
hand per frame. Gestures are classified from finger shapes rather than MediaPipe's
ready-made recogniser, because that has no OK sign. It shares the MediaPipe library
version `objectTrainer.js` loads, so the page fetches it once.

**Scene 5 - choosing a topic.** The gestures match the card artwork:

| Topic | Gesture |
|---|---|
| Love | thumbs up (a fist also counts) |
| Friendship | OK sign: thumb and index touching, other three up |
| Career | peace sign: index and middle up, ring and pinky down |

A gesture must be held for about a second (a gold bar fills under the card), so a hand
passing through a shape does not choose anything, and a gesture that has fired will
not fire again until the hand changes. Once chosen, the other two cards dim, the
reading for the visitor's sign appears above (from `js/readings.js`), and the
recording plays where one exists. Another gesture switches topic; tapping a card does
the same as a gesture.

**Scene 6 - moving the sky.** An open hand grabs the sky and moving it drags the view,
the same way dragging with a mouse does. A thumb-index pinch with the other three
fingers folded zooms: spread apart to zoom in, together to zoom out. Only the change
from where the hand took hold counts, so taking hold never jumps the view, and
letting go leaves it where it is. Sensitivity is set by the `HAND_PAN_*` and
`HAND_ZOOM_*` constants in `js/app.js`.

This replaced an earlier scene 6 control by Sarah (`js/gestures.js`, tag
`final-working-gestures`): hand offset from centre steered like a joystick, a loose
fist paused, and a fast pinch flick zoomed. It is still in the history if wanted back.

Verified with photos of real hands fed in as a fake webcam in headless Chrome (peace
sign, fist, thumbs-up, open hand, a pointing hand as the pinch pose). The OK sign has
not been tested on a real hand yet.

## Topic readings

`js/readings.js` holds a short written reading for every sign and topic (12 x 3). They
were written for this project to match each sign's traits. Five signs also have
recordings (`topic_<sign>_<topic>.mp3`); those texts were written separately, so the
on-screen words are not a transcript of the recording. Paste a transcript over an
entry where it should match word for word.

## Card shapes

`assets/cards/` has two sets of twelve shapes for the physical cards, numbered to
match "Pick the shape N" (1 = Aries ... 12 = Pisces):

- `shapes/` - geometric: circle, ring, triangle, square, star, plus, crescent,
  figure eight, heart, arrow, triangle with a hole, square with a hole
- `soft-shapes/` - soft and rounded: clover, squircle, scallop, peanut, arch, burst,
  wavy ring, hourglass, sparkle, trefoil, cloud, button

Each SVG is an 8 x 8 cm canvas with the shape at most 7.6 cm, solid fill, holes as real
cut-outs. The `all-*-A3.svg` sheets put a set on one A3 page with cutting guides
(print at 100%), plus a colour preview of the soft set. `tools/make_shapes.py` and
`tools/make_soft_shapes.py` regenerate them.

For low light, shapes need strong lightness contrast with what is behind them: a
light, matte shape (white or bright yellow) against a dark room, not raw MDF or
mid-tone colours. The pairs most likely to be confused in the soft set are squircle
and scallop, and clover and sparkle.

## Data sources

All open data. Nothing is scraped, and nothing is fetched live in the browser.

| What | Source | License |
|---|---|---|
| Star positions and magnitudes | [HYG Database v4.1](https://github.com/astronexus/HYG-Database), merging Hipparcos, Yale Bright Star and Gliese | Public domain / CC0 |
| Constellation line figures | [Stellarium](https://github.com/Stellarium/stellarium) `modern_iau` sky culture, keyed by HIP number | GPL-2.0-or-later |
| Sun and Moon | [astronomy-engine](https://github.com/cosinekitty/astronomy) | MIT |
| Mythology and history text | Written for this project | MIT |

### Rebuilding the star data

`data/*.json` and `data/catalog.js` are generated. To regenerate:

```bash
curl -L -o /tmp/hyg.csv https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv
curl -L -o /tmp/iau.json https://raw.githubusercontent.com/Stellarium/stellarium/master/skycultures/modern_iau/index.json

python3 tools/build_data.py --hyg /tmp/hyg.csv --iau /tmp/iau.json \
        --myths tools/mythology.json --glyphs tools/star-glyphs.json --out data
```

The 34 MB HYG catalogue is deliberately not committed, only the trimmed extract. To
edit the stories, edit `tools/mythology.json` and re-run.

## Artwork

**Star glyphs** (`assets/glyphs/`) mark the figure stars of the twelve zodiac
constellations. Seven designs, assigned by brightness rank: the brightest star of
each figure gets `g4`, the large burst at outer radius 180 against the others' 100.
All seven share a 400-unit canvas, so if 100 units is `r` pixels the canvas is always
`4r` pixels square, which is how `g4` comes out 1.8 times the others with no special
casing. The five circumpolar figures keep their lines and names but stay undecorated,
so the zodiac is what stands out.

**Zodiac figures** (`assets/constellations/`) are the twelve signs as SVG and PNG,
used in scenes 1, 3 and 4.

**The backdrop** (`assets/backdrop.mp4`) is 3 min 54 s at 1920x1080, played at half
speed so the drift is calm enough to sit behind a star chart and the cycle runs
nearly eight minutes. `BACKDROP_RATE` in `js/app.js` sets the rate.

At 90 MB the backdrop sits close to GitHub's hard 100 MB per-file limit, and every
version committed stays in history. To trim it without touching quality, macOS can
copy the streams rather than re-encode:

```bash
avconvert --source source.mp4 --output assets/backdrop.mp4 \
          --preset PresetPassthrough --start 522 --duration 72 --replace
```

Bitrate varies a lot by passage, so where you cut changes the file size at identical
quality.

## Running it

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. There is no build step and nothing to install.
Opening `index.html` straight from disk works too: the star catalogue loads as a
plain script, precisely so `file://` works where browsers block `fetch()` of local
JSON. The microphone and camera need `localhost` or HTTPS.

Network requests: the CDN copy of astronomy-engine for the Sun and Moon, and
MediaPipe's vision library and its two models (image embedder, hand landmarker) for
the camera scenes. Without astronomy-engine the page falls back to built-in series,
with Sun altitude agreeing to within 0.005 degrees; without MediaPipe, shapes are not
recognised and scenes 5 and 6 fall back to tapping and dragging.

The `?v=` on each local script in `index.html` is a cache-buster: bump it after
editing a script, because the dev server sends no caching headers and browsers keep
serving stale copies.

### URL parameters

```
?scene=3                 open on a particular scene
?t=2026-09-10T22:30      wall clock in the active zone (append Z for UTC)
?lat=45.695&lon=9.670    observer position
?tz=Europe/Rome          IANA time zone
?facing=180              compass direction to look towards
?pitch=28                how far up, or down if negative
?fov=110                 field of view in degrees
```

## Layout

```
index.html                 markup for the sky and all seven scenes
styles.css                 dark star-chart styling
js/astro.js                time, precession, alt/az, refraction, Sun and Moon
js/sky.js                  stereographic projection and all canvas drawing
js/app.js                  state, scenes, narration, microphone, camera, hand control
js/objectTrainer.js        shape recognition (MobileNetV3 embedder + nearest match)
js/handGestures.js         hand tracking and gesture classification, scenes 5 and 6
js/readings.js             the written topic readings, per sign
data/stars.json            2,072 stars, trimmed from HYG
data/constellations.json   line figures plus the mythology content
data/catalog.js            generated: both payloads as globals, so file:// works
assets/backdrop.mp4        the deep-space loop
assets/sounds/             32 narration clips
assets/glyphs/             star glyph artwork, svg source and png for rendering
assets/constellations/     the twelve zodiac figures
assets/explore/            topic artwork for scene 5
assets/cards/              the card shapes, two sets of twelve, plus A3 sheets
tools/build_data.py        the star-data build script
tools/mythology.json       the story content, edit this
tools/star-glyphs.json     glyph ids, radii and size curve
tools/make_shapes.py       generates the geometric card shapes
tools/make_soft_shapes.py  generates the soft card shapes and A3 sheets
```

## A note on licensing

Code and mythology text are MIT (see `LICENSE`). The constellation *line figures* in
`data/constellations.json` derive from Stellarium's sky-culture data, which is
GPL-2.0-or-later, so that file carries the stronger obligation. The underlying IAU
star groupings are astronomical fact rather than anyone's creative work, so the line
lists can be rebuilt by hand from any IAU reference if the GPL is inconvenient.

The backdrop footage and the recorded narration are supplied assets, not covered by
the above.

## Not built yet

- Scene 6's creature: the figure taking its animal shape and moving
- `seq_03b_birthdate_retry`, for a birth date that is not understood, is recorded but
  not wired in
- Reveal, shape-pick and topic audio exist for five signs (Aries, Taurus, Gemini,
  Cancer, Libra); the other seven are silent, and show their written reading only
- Trained shape data: the recogniser must be trained on the real cards, in the
  installation's lighting

## Accessibility

Every constellation is reachable by keyboard from the Explore panel, and each row
carries a text description of where it currently is, so the sky has a spoken
equivalent rather than being canvas-only. `prefers-reduced-motion` turns off
twinkling, the backdrop drift and the animated turn-to-face.
