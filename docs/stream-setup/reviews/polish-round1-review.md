# Expanded builder polish — independent round 1

**Score: 9.59/10. Target: at least 9.8. Corrections and new native-import proof remain.** This starts the new review loop requested after the research and expanded inventory. It is separate from the previous four-round canvas review. Findings describe the build observed in the attached independent evidence; corrections made during this review need verification in the next round.

| Dimension | Weight | Score | Finding |
|---|---:|---:|---|
| Authenticity and identity | 30% | 9.8 | Retro identity remains recognizable with substantially calmer chrome. Genuine product runtimes retain their appearance; the original Lantern Bay environment is much more convincing than the prior gameplay sketch. |
| Typography/readability | 25% | 9.4 | Native-size actions and actual-size source inspection materially improve small-widget legibility. A realistic break message clips, and right-edge selection labels clip on phones. |
| Composition/editor usability | 20% | 9.4 | The progressive Layouts/Styles/Edit panel and pinned phone canvas are strong improvements. Click-then-arrow nudge fails, and the retro composition previews a widescreen source instead of demonstrating 4:3 content. |
| Motion quality/restraint | 15% | 9.8 | Detailed code-rendered gameplay, appropriate screen/art simulations and restrained illustrated hosts complement the existing controlled native-widget motion. The conspicuous waving arm is gone. |
| Distinctiveness/polish | 10% | 9.5 | Desktop is substantially less cluttered; phone numeric editing now keeps the arrangement visible. Actual-size panning needs an affordance, and the small clipping defects still interrupt a finished-editor impression. |

Weighted total: **9.59**. The score is a design judgment; native export/import correctness remains a separate hard gate.

## What is working well

- The research distinguishes documented production patterns from Senergy's own proposed geometry. It explicitly defers overhead/second-camera, vertical output and automatic switching rather than claiming they already work.
- **All 24 arrangements are reachable through the UI.** Independent inventory evidence records the six groups, meaningful default source visibility, Window Capture roles for Share & Create and guest presentation, separate guest slots, and named break scenes.
- Switching from a panel to presentation, breaks and back to gameplay removes obsolete guest/title DOM nodes. No stale overlays or JavaScript errors appeared.
- The large scene with one progressive tools column is easier to understand than the previous three-panel composition. Optional paid products and newsletter content no longer dominate the working area.
- At **390 px**, the pinned scene and exact X/Y/width/height controls are visible together after selecting a piece. The screenshot demonstrates an actual edit, not only a responsive landing state. At **320, 390 and 768 px**, the document has no horizontal overflow and the close-up dialog fits the viewport.
- Actual-size inspection uses the widget's native viewport rather than enlarging a tiny, already-scaled scene representation. At 320 px the 480 px XP chat remains readable and has a real horizontal scroll area; there is no image stretching.
- Screen sharing and digital-art layouts use relevant dynamic fictional workspaces. The guest panel shows three distinct illustrated feeds. Break layouts start with capture/camera hidden and retain a real message source.

## Corrections, in priority order

1. **MAJOR — valid custom break text clips in the default title box.** Enter: `Welcome in! Grab a drink and say hello in chat. We'll be live in just a few minutes!` It is within the field's 100-character limit. The 1120×280 browser title has scrollHeight 300 and its final line extends beyond the displayed box. The export still uses Arial 80 with 1120×280 extents, without a fit adjustment. Provide a fit treatment or an explicit overflow warning plus a useful action; keep browser font/extents and native OBS behavior consistent. Include a multi-line custom message in the forthcoming native import proof. See `polish-r1-independent-long-message.png` and `polish-r1-independent-message.json`. This review does not claim the new native text has already been imported or that its exact clipping matches the browser.
2. **MAJOR interaction defect — click a source, then arrow-nudge does nothing.** A pointer click on the camera selects it visually, but focus remains on BODY because pointerdown prevents the default focus action. ArrowRight leaves camera x=48 unchanged. Keyboard nudging currently works only after separately focusing the source. Focus the selected source with `preventScroll` as part of pointer selection/drag completion; retain corner-handle keyboard resizing and avoid moving the phone viewport. See `polish-r1-independent-click-nudge.json`.
3. **MODERATE preview-fidelity issue — Retro 4:3 demonstrates a 16:9 feed.** The frame/slot is correctly 1280×960, but Lantern Bay remains a 16:9 image with horizontal bars inside it. The layout therefore does not show the intended result of a real 4:3 game occupying its allocated space. Give this arrangement an original 4:3 fictional feed, while preserving the complete picture and honest contain behavior. A clear aspect-ratio explanation is a fallback, but the native-shape demonstration would communicate the arrangement better. See `polish-r1-independent-gameplay-retro.png`.
4. **MINOR — phone selection labels escape the right canvas edge.** A right-hand 480×480 chat displays a clipped `Chat · 480 × …` tag. Clamp or anchor the tag to the visible canvas, independently of the selected box's width. The numeric inspector remains usable, but the clipped label is avoidable. See `polish-r1-independent-edit-390.png` and the 768 px capture.
5. **MINOR — actual-size detail needs a pan cue.** At 320 px, the 480 px chat correctly extends beyond its scroll viewport, but there is no visible instruction or affordance for discovering the rest. Add a compact “Swipe/scroll to pan” hint when actual size overflows, and keep Fit to view obvious. See `polish-r1-independent-closeup-320.png`.

The builder was already adjusting native-fit callout visibility and mobile selection scrolling while this review began; the fresh phone evidence reflects the improved editor. Those changes are not being re-reported as defects.

## Evidence and verification boundaries

Independent evidence includes `polish-r1-independent-inventory.json` (all 24 choices), `polish-r1-independent-checks.json` (representative new roles, DOM transitions and phone detail geometry), the message and click/nudge reports above, and screenshots named `polish-r1-independent-*`. Representative visual inspections included retro gameplay, bottom bar, portrait camera, reaction, creative desk, guest panel, shared presentation, Starting soon and BRB.

The **new native Window Capture, guest Browser Source and persistent break Text imports are still pending** in this round. The earlier OBS proof covers the earlier five-source editor and cannot be treated as proof of the new roles. The new proof must verify source identity, positions/bounds, camera and guest crop/fit, browser viewports, default visibility, scene name and message persistence after setup guides are hidden. Long custom text should be included.

Real camera resolution switching, live guest/provider feeds and physical-device testing remain separate from these simulations. The current destination is local only, **http://127.0.0.1:4173/stream-setup**. No publication is approved by this review, and the review left the server running.
