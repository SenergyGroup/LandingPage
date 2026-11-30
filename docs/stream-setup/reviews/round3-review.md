# Independent review — round 3 of 4

**Score: 9.50/10. Target: 9.8. One functional correction remains.** This is a review of the local prototype, not publication approval. Scores describe the build tested before subsequent round-4 corrections.

Reviewed fresh desktop/phone screenshots, source code, the browser-check report, product minimum-viewport evidence, and the new isolated OBS import evidence. Independently exercised Chromium at 1440×1100, including 100 repeated keyboard resizes, canvas-limit shapes, all twelve family/widget event previews, native viewport minima at 64×48 display bounds, camera placement/visibility and camera close-up playback.

| Dimension | Weight | Score | Finding |
|---|---:|---:|---|
| Authenticity and identity | 30% | 9.7 | Genuine family runtimes retain their own chrome; native minimum viewports now preserve complete artwork. |
| Typography/readability | 25% | 9.6 | Complete XP goal chrome and readable source inspection; clear viewport-versus-scene sizing explanation. |
| Composition/editor usability | 20% | 9.0 | Stable sizing and useful nine-layout library, but camera-only controls unexpectedly move gameplay. |
| Motion quality/restraint | 15% | 9.7 | All twelve product event tests change visible content; native alerts no longer remain behind a frozen seed. Camera close-up animation also runs. |
| Distinctiveness/polish | 10% | 9.3 | Coherent retro editor, good mobile presentation; an untouched preset is incorrectly marked edited. |

Weighted total: 9.495, rounded to **9.50**.

## Verified corrections

- One hundred single-pixel camera resize presses produce **500×281**, preserving the original 16:9 ratio within integer rounding. The previous 500×325 drift is gone.
- Full-canvas camera → Square produces **1080×1080**; → 3:4 produces **810×1080**. Both remain within the canvas.
- Product minimum viewports survive resizing their display boxes to 64×48. Each family keeps its configured intrinsic minimum, while the complete widget scales into the chosen scene box.
- The default XP goal retains its title bar, controls, progress and footer. `round3-independent-xp-goal.png` shows the native 680×180 viewport inside a 680×96 scene box, with complete artwork.
- All four families' chat, alert and goal source previews respond to an injected event while paused. Camera source playback advances the actual CSS animation clock. No page errors occurred in the independent checks.

## Findings to correct before round 4

1. **MAJOR — webcam-only controls move unrelated gameplay geometry.** In a fresh Camera + Chat Sidebar layout, gameplay starts at x=32. Choosing Camera → Quick webcam position → Left changes gameplay to **x=456**, while chat remains at x=1496. Hiding this left camera then moves gameplay back to **x=32**. The camera orientation option also determines unresolved preset geometry, so a camera-only action changes other sources and can create overlap. Freeze unrelated source geometry, or separate layout orientation from camera placement/visibility. Verify left/right/off/on and undo in each domain.
2. **MINOR — an untouched layout is labeled edited.** Selecting Camera + Chat Sidebar immediately shows **“Balanced sidebar · edited”** because viewport adaptation materializes `options.boxes`, even though the user has made no arrangement change. Derive the label from actual geometry differences or track deliberate arrangement edits. Applying a style without moving/resizing sources should not create an arrangement-edited label.

Evidence: `round3-independent-checks.json`, `round3-independent-edgecases.json`, `round3-independent-xp-goal.png`.

## Export and isolation gates

The new edited export now has actual isolated OBS 33.0.3 import evidence, beyond the earlier preset proof. I inspected `canvas-custom-browser-guides.png`, `canvas-custom-obs.png`, `canvas-custom-obs-viewport.png` and `canvas-custom-obs-checks.json`. The neutral browser arrangement and OBS image agree visually. The saved readback check reports **32 native items**, geometry/order/visibility matching within **0.02 px**, blank widget URLs and no global audio. The OBS Browser Source properties visibly retain a **432×432 viewport** displayed in **360×360 bounds**. The hidden goal remains hidden. This review inspected the recorded import evidence; it did not independently repeat the native import.

Camera fill/crop and game contain behavior remain explicit in the model, native export and customer setup copy. Physical camera resolution changes and other OBS/OS versions remain honestly untested. The free export contains native neutral sources, not paid runtimes. Actual product demos remain restricted to local review. No deployment occurred or was approved.
