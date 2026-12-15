/*
 * handGestures.js - hand tracking for scenes 5 and 6.
 *
 * Scene 5 reads three held gestures to choose a topic; scene 6 reads an open hand
 * (drag the sky) and a thumb-index pinch (zoom). This replaced the earlier
 * js/gestures.js scene 6 control (joystick look, fist pause, flick zoom).
 *
 * MediaPipe's hand landmarker finds 21 points on one hand in each camera frame.
 * Its ready-made gesture recogniser is not used, because it has no OK sign; the
 * three gestures the scene asks for are classified here from finger shapes
 * instead, which also keeps them easy to change:
 *
 *   love        a thumbs-up (assets/explore/love2.png, the card's artwork) or a fist
 *   work        a peace sign: index and middle up, ring and pinky down
 *   friendship  an OK sign: thumb and index tips touching, the other three up
 *
 * A gesture has to be held for HOLD_MS before it counts, so a hand passing
 * through a shape on its way to another one does not choose anything. Once a
 * gesture has fired it will not fire again until the hand has changed, so
 * holding a fist does not restart the love reading over and over.
 *
 * Nothing is recorded or sent anywhere: frames go from the <video> element to the
 * model in the page and are dropped. The model and its runtime come from a CDN,
 * the same as astronomy-engine. If they cannot load, the scene still works by
 * tapping, and start() reports 'unavailable'.
 *
 * Exposes window.Gestures = { start, stop, classify, HOLD_MS, last }.
 */
(() => {
  'use strict';

  // Same version js/objectTrainer.js loads, so the page fetches one copy of the
  // library and its WebAssembly rather than two.
  const VISION_VERSION = '1.0.1';
  const VISION_BASE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}`;
  const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

  // How long a gesture must be held before it chooses a topic.
  const HOLD_MS = 900;
  // A gesture can drop out for this long (a blurred frame, a missed detection)
  // without losing the progress already made towards HOLD_MS.
  const DROPOUT_MS = 250;
  // After firing, the hand must show something else for this long before the
  // same gesture can fire again.
  const RELEASE_MS = 500;

  // Landmark indices: [mcp, pip, dip, tip] for each finger.
  const FINGERS = {
    index: [5, 6, 7, 8], middle: [9, 10, 11, 12], ring: [13, 14, 15, 16], pinky: [17, 18, 19, 20],
  };
  const WRIST = 0, THUMB_TIP = 4, INDEX_TIP = 8, MIDDLE_MCP = 9;
  // Hand skeleton, for drawing over the preview.
  const BONES = [
    [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
  ];

  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));

  /**
   * How straight a finger is: the distance from knuckle to tip over the length
   * of its three bones. About 1 when pointing straight out, about 0.3-0.6 when
   * curled. A ratio of lengths, so it does not care how big the hand is, how far
   * it is from the camera or which way it is turned.
   */
  function straightness(p, [mcp, pip, dip, tip]) {
    const bones = dist(p[mcp], p[pip]) + dist(p[pip], p[dip]) + dist(p[dip], p[tip]);
    return bones > 0 ? dist(p[mcp], p[tip]) / bones : 0;
  }

  /**
   * Classify one hand. `p` is MediaPipe's 21 landmarks, ideally the world
   * landmarks (metres, 3D), which are steadier than image coordinates under
   * rotation. Returns 'love', 'work', 'friendship' or null, plus the measures it
   * used so a test can see why.
   */
  function classify(p) {
    if (!p || p.length < 21) return { gesture: null };
    const s = {};
    for (const [name, idx] of Object.entries(FINGERS)) s[name] = straightness(p, idx);
    const up = (n) => s[n] > 0.85;
    const down = (n) => s[n] < 0.72;
    const palm = dist(p[WRIST], p[MIDDLE_MCP]) || 1;
    const pinch = dist(p[THUMB_TIP], p[INDEX_TIP]) / palm;

    // Every finger out and the thumb clear of the index: a flat, open hand.
    const open = up('index') && up('middle') && up('ring') && up('pinky') && pinch > 0.5;
    // Thumb and index doing the work, the other three folded away: the zoom pinch.
    // The index only has to be partly out, because it bends as it meets the thumb;
    // a full fist (index curled right in) is not a pinch.
    const zoomPose = down('middle') && down('ring') && down('pinky') && s.index > 0.55;

    let gesture = null;
    if (pinch < 0.45 && up('middle') && up('ring') && up('pinky')) gesture = 'friendship';
    else if (up('index') && up('middle') && down('ring') && down('pinky') && pinch > 0.5) gesture = 'work';
    else if (down('index') && down('middle') && down('ring') && down('pinky')) gesture = 'love';
    return { gesture, open, zoomPose, straightness: s, pinch };
  }

  /* ---------------------------------------------------------- the model --- */

  let landmarkerPromise = null;
  function loadLandmarker() {
    if (landmarkerPromise) return landmarkerPromise;
    landmarkerPromise = (async () => {
      const vision = await import(`${VISION_BASE}/vision_bundle.mjs`);
      const fileset = await vision.FilesetResolver.forVisionTasks(`${VISION_BASE}/wasm`);
      const make = (delegate) => vision.HandLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate },
        runningMode: 'VIDEO',
        numHands: 1,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
      try { return await make('GPU'); } catch { return await make('CPU'); }
    })();
    // A failed load is not cached, so leaving and re-entering the scene retries.
    landmarkerPromise.catch(() => { landmarkerPromise = null; });
    return landmarkerPromise;
  }

  /* ----------------------------------------------------------- the loop --- */

  let session = 0;
  let rafId = 0;

  /**
   * Start reading gestures from `video`.
   *   canvas    optional, the tracked hand is drawn on it each frame
   *   onStatus  'loading' | 'ready' | 'unavailable'
   *   onUpdate  every frame: { gesture, progress (0-1 towards HOLD_MS), hand }
   *   onChoose  once per held gesture: 'love' | 'work' | 'friendship'
   *   onFrame   every frame: { open, palm: {x, y} | null, spread: number | null }.
   *             palm is the palm centre in the camera image, 0-1, x already
   *             mirrored so it moves the way the visitor's hand does. spread is the
   *             thumb-to-index gap over palm length while the hand is in the zoom
   *             pinch, else null. Used by scene 6 to pan and zoom the sky.
   */
  async function start({ video, canvas, onStatus, onUpdate, onChoose, onFrame }) {
    stop();
    const mine = ++session;
    onStatus && onStatus('loading');
    let landmarker;
    try {
      landmarker = await loadLandmarker();
    } catch (err) {
      if (mine === session) onStatus && onStatus('unavailable', err);
      return;
    }
    if (mine !== session) return;
    onStatus && onStatus('ready');

    const ctx = canvas ? canvas.getContext('2d') : null;
    let lastVideoTime = -1;
    let held = null, heldSince = 0, lastSeen = 0;
    let fired = null, otherSince = 0;

    const tick = () => {
      if (mine !== session) return;
      rafId = requestAnimationFrame(tick);
      if (video.readyState < 2 || video.currentTime === lastVideoTime) return;
      lastVideoTime = video.currentTime;

      const now = performance.now();
      let result;
      try { result = landmarker.detectForVideo(video, now); } catch (err) { api.error = String(err); return; }

      const image = result.landmarks && result.landmarks[0];
      const world = result.worldLandmarks && result.worldLandmarks[0];
      const reading = classify(world || image);
      const { gesture } = reading;
      api.last = reading;   // for inspecting why a hand was or was not read

      // Holding: progress builds while the same gesture is seen, survives a brief
      // dropout, and restarts if a different gesture appears.
      if (gesture) {
        if (gesture !== held || now - lastSeen > DROPOUT_MS) { held = gesture; heldSince = now; }
        lastSeen = now;
      } else if (held && now - lastSeen > DROPOUT_MS) {
        held = null;
      }

      // Release: a fired gesture re-arms once the hand has shown something else.
      if (fired && gesture !== fired) {
        if (!otherSince) otherSince = now;
        if (now - otherSince > RELEASE_MS) { fired = null; otherSince = 0; }
      } else {
        otherSince = 0;
      }

      let progress = held && held !== fired ? Math.min(1, (now - heldSince) / HOLD_MS) : 0;
      if (held && held === fired) progress = 1;
      if (held && held !== fired && progress >= 1) {
        fired = held;
        onChoose && onChoose(held);
      }

      if (ctx) drawHand(ctx, video, image,
        gesture || (onFrame && (reading.open || reading.zoomPose) ? 'active' : null));
      if (onFrame) {
        const palm = image ? palmCentre(image) : null;
        onFrame({ open: !!(palm && reading.open), palm,
                  spread: palm && reading.zoomPose ? reading.pinch : null });
      }
      onUpdate && onUpdate({ gesture: held, progress, hand: !!image });
    };
    rafId = requestAnimationFrame(tick);
  }

  // Centre of the palm: the wrist and the four knuckles, steadier than any fingertip.
  function palmCentre(pts) {
    const idx = [0, 5, 9, 13, 17];
    let x = 0, y = 0;
    for (const i of idx) { x += pts[i].x; y += pts[i].y; }
    return { x: 1 - x / idx.length, y: y / idx.length };
  }

  function stop() {
    session++;
    cancelAnimationFrame(rafId);
  }

  function drawHand(ctx, video, points, gesture) {
    const { canvas } = ctx;
    const w = video.videoWidth || canvas.width, h = video.videoHeight || canvas.height;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.clearRect(0, 0, w, h);
    if (!points) return;
    const colour = gesture ? '#e3c77f' : 'rgba(255, 255, 255, 0.75)';
    const r = Math.max(2, w / 220);
    ctx.lineWidth = r;
    ctx.strokeStyle = colour;
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (const [a, b] of BONES) {
      ctx.moveTo(points[a].x * w, points[a].y * h);
      ctx.lineTo(points[b].x * w, points[b].y * h);
    }
    ctx.stroke();
    for (const pt of points) {
      ctx.beginPath();
      ctx.arc(pt.x * w, pt.y * h, r * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const api = { start, stop, classify, HOLD_MS, last: null };
  window.Gestures = api;
})();
