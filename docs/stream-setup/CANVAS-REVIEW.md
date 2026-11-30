# Stream Setup Builder — canvas review

**Historical nine-layout build.** The current 24-layout research, phone redesign and new review loop are in [POLISH-REVIEW.md](POLISH-REVIEW.md).

Local review, November 29, 2026 (America/Chicago). Website branch: `codex/stream-setup-prototype`. Nothing deployed or pushed.

Open **http://127.0.0.1:4173/stream-setup**. If the server is stopped, run `npm run preview` from `LandingPage`. This runs the existing loopback preview with a disposable database, disabled outbound email and disabled production forms. The user requested that the review server remain running.

Presentation: [canvas and styles](reviews/final-builder.png), [layout library](reviews/final-layout-library.png), [square chat close-up](reviews/final-square-chat-closeup.png), [XP Just Chatting scene](reviews/final-xp-scene.png), [phone](reviews/final-phone.png). These are captures of the running implementation, not design mockups.

The owner's follow-up expands the original preset-only brief to a movable canvas and animated product demonstrations. The original [OBS acceptance report](README.md) remains the historical record for the first build. This report describes the expanded editor.

## What changed

- **Nine curated starting layouts**, grouped into Gameplay Focus, Camera + Chat Sidebar and Just Chatting. Each category has three compositions with visual thumbnails and a short explanation. They are useful starting points, not a researched ranking of universally “best” layouts.
- **An editable 1920×1080 canvas:** drag sources, resize from four corners, snap to an eight-pixel grid, enter exact coordinates/dimensions, use keyboard arrows, choose square/16:9/3:4 shapes, toggle visibility, undo/redo and reset. Camera and game remain separate native capture sources in OBS.
- **Five visual choices:** an illustrative standard baseline plus genuine Retro Messenger, Windows 95, Windows XP and IRC Minimal widget runtimes. Whole-scene styling and per-piece styling are independent of geometry; camera and gameplay frames can be styled separately.
- **Live fictional activity:** original animated gameplay, an illustrated camera, chat messages, alerts and goal progress. Start/pause the whole scene, inject individual events, inspect one source enlarged, or expand the clean scene preview. There are no still-image substitutes for these demonstrations. Motion starts paused and pauses when the page becomes hidden or reduced-motion preferences change.
- **Two resizing behaviors:** Reflow changes the widget viewport and lets content wrap; Scale proportionally retains its viewport and scales the complete design. Minimum native viewports prevent title bars and controls from being clipped inside small boxes. The inspector reports viewport size and display bounds separately. “Use product’s starting shape” restores a suitable native shape without resetting the whole layout.
- **Free OBS export remains first:** no signup gate. Optional matching product links and the existing monthly newsletter/free-widget flow follow the export.

The baseline is a code-rendered provider-style illustration, not an authenticated Twitch, StreamElements or Streamlabs feed. Those services have configurable appearance; there is no single universal standard skin. The product demonstrations dispatch fictional events through the actual local widget runtimes. Windows 95 shares Messenger alerts/goal/frame components; the IRC kit extras are a local preview and are not promised by the linked standalone chat listing.

## Independent builder/reviewer loop

Four reviews use the same rubric: identity/authenticity 30%, readability 25%, composition/editor usability 20%, motion 15%, polish 10%. Scores are review judgments, not measured customer outcomes. Export correctness, privacy and usable controls are required separately.

| Round | Independent score | Result |
|---|---:|---|
| [1](reviews/round1-review.md) | 8.75/10 | Found keyboard resize focus loss, aspect-limit errors, linked frame styles, border mismatch and mobile inspection gaps. Corrected before round 2. |
| [2](reviews/round2-review.md) | 9.04/10 | Found cumulative aspect-ratio drift, shape-button limits and clipped XP goal chrome. Added stable ratios, uniform shape fitting and native minimum viewports. |
| [3](reviews/round3-review.md) | 9.50/10 | Verified stable ratios, full native widget chrome and independent event previews. Found webcam controls moving other sources and an inaccurate edited label; both corrected before round 4. |
| [4](reviews/round4-review.md) | 9.71/10 | No remaining functional blocker found. Independently verified camera invariance, history, accurate labels, export parity and narrow viewport dialogs. Remaining polish: dense phone editing and compact artwork when preserving small display boxes. |

**Four rounds completed; the requested 9.8 target was not reached.** The score is reported without adjustment. Native product proportions and user geometry are preserved; starting-shape and close-up controls help with small artwork. A future mobile editing pass could bring controls closer to the canvas without crowding it. This is a review-ready local prototype, not publication approval.

## Verification

- **43 automated tests passed**, including existing buyer/signup/download/Panel Maker flows, local-preview protections, malformed input rejection, four demo families, 1,296 variant/control geometry combinations and camera controls preserving other sources. See [test output](reviews/canvas-npm-test.txt). The first sandboxed run could not fetch its disposable loopback servers; the same intended suite passed with loopback access enabled.
- **Browser checks:** all nine layouts and four genuine families, pointer movement and corner resize, numerical/keyboard resize, repeated edits with stable aspect, independent camera controls, undo/redo, independent frame styling, source close-up, native chat playback/pause, visibility and a real downloaded JSON comparison. Desktop 1440×1100 and emulated phone 390×844; no JavaScript errors or external page requests. [Final browser results](reviews/round4-browser-checks.json).
- **Native product fit:** all 16 family/part combinations checked at conservative minimum viewports. Native goals, alerts and chat were exercised with fictional events. [Measurements](reviews/product-minimum-viewports.json), [complete XP goal at minimum size](reviews/xp-goal-minimum.png). Minimums are tested usable dimensions, not proof that every smaller dimension is impossible.
- **Fresh edited-layout OBS import:** downloaded a custom Sidebar/Square layout, imported and selected it through OBS Studio 33.0.3's UI in the isolated portable test collection, inspected its chat Properties, closed OBS and compared the collection it saved. All **32 items** retained positions, bounds, crop flags, order and visibility within **0.02 pixels**. Camera remained a native Video Capture Device; gameplay remained Game Capture; browser URLs remained `about:blank`; no global audio devices were added.

The edited camera was at **(64,760), 420×236**. Chat was at **(1496,416), 360×360**, with a **432×432 Browser Source viewport**. The goal imported hidden. This explicitly proves that the editable display size and retained widget viewport survive a native import as separate values.

Evidence: [downloaded JSON](reviews/canvas-custom-export.json), [browser neutral geometry](reviews/canvas-custom-browser-guides.png), [OBS scene](reviews/canvas-custom-obs.png), [432×432 Properties screenshot](reviews/canvas-custom-obs-viewport.png), [OBS saved collection](reviews/canvas-custom-obs-readback.json), [comparison report](reviews/canvas-custom-obs-checks.json). Imported file SHA-256: `545865fcb3a4b13a41bf045e9eb1aabded3da01c80215bb146752bb1a696f113`.

The isolated portable OBS was closed after testing. The installed OBS's production configuration was not changed. No stream, recording or virtual camera was started. Prior camera-source selection, 4:3 crop-card and asset relocation evidence remains in the [original report](README.md). No physical webcam or real game/widget-account feed was available; those hardware/account checks remain before launch. macOS, Linux, other OBS versions, physical phones and other browser engines have not been verified.

## Customer steps and public-launch boundary

The [downloadable instructions](../../public/stream-setup/SETUP.txt) and on-page help explain:

1. Save the JSON, use a test profile with a 1920×1080 base canvas, then **Scene Collection → Import** and select the new collection. No extraction or free-asset relinking is needed.
2. Select your own camera/resolution/FPS and game/window capture target. Retain the exported transforms: camera fills with centered cropping; game fits inside its bounds.
3. Install/configure widgets in your own provider account and paste your **personal live widget URLs** into OBS. Install/share links are not runtime URLs. Keep the exported Browser Source viewport dimensions.
4. Hide guide fills/labels, retain neutral frames if wanted, set up microphone/game audio and check a local recording. Accounts, stream keys, bitrate, encoders and output settings remain manual.

The free JSON contains native sources and neutral guides; it contains **no paid runtime, demo scenery, private owner URLs or local asset paths**. Product code is served only in `LOCAL_PREVIEW` through a fixed allowlist and sandboxed iframes; requests outside local preview return 404. A reviewed public-demo delivery decision is still needed before these authentic runtime demonstrations are offered on the live website. Existing customer installation links and paid product packages have not changed.

Privacy-safe builder events remain an in-memory queue capped at 100 entries with event name and allowlisted preset ID only. There is no analytics collector, persisted layout or collection of private widget URLs. Refreshing the page resets edits. Downloading is not proof of successful import or a stream-ready configuration.

## Design references and reproducible checks

The viewport/display distinction follows [OBS Browser Source documentation](https://obsproject.com/kb/browser-source). Customer capture setup follows [OBS Video Capture Sources](https://obsproject.com/kb/video-capture-sources). Configurable chat baselines were informed by [StreamElements chat overlay setup](https://support.streamelements.com/hc/en-us/articles/18771535988370-Adding-a-Twitch-Chat-Overlay-to-your-Stream), [Streamlabs Chat Box setup](https://streamlabs.com/content-hub/post/chatbox-widget-setup) and [Streamlabs alerts setup](https://streamlabs.com/content-hub/post/setting-up-your-streamlabs-alerts). Numeric controls provide alternatives to dragging, consistent with [WCAG dragging movement guidance](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html); animation controls follow [pause/stop/hide guidance](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html).

```powershell
npm test
# With the local preview running:
$env:CANVAS_REVIEW_ROUND='current'
..\.venv\Scripts\python.exe scripts/check-stream-canvas.py
node scripts/check-obs-roundtrip.mjs docs/stream-setup/reviews/canvas-custom-export.json docs/stream-setup/reviews/canvas-custom-obs-readback.json
```

`scripts/check-stream-setup.py` now delegates to the current canvas suite. Native OBS import remains a separate UI check: the comparison script does not perform or simulate an import.
