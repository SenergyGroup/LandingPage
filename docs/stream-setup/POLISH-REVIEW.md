# Stream Setup Builder — expanded layouts and phone polish

The November 30 [kit-scene/MP3 and concise-window update](KIT-UPDATE.md) follows this review. Its current checks and captures are recorded separately; the four scores below describe the November 29 build.

Local review: November 29, 2026, America/Chicago. Website branch: `codex/stream-setup-prototype`. Nothing deployed or pushed.

Open **http://127.0.0.1:4173/stream-setup**. The review server is intentionally left running at the owner's request. Restart with `npm run preview` from `LandingPage` if needed. It uses the existing disposable local preview database, disabled outbound email and disabled production forms.

This is the current follow-up to the [earlier canvas review](CANVAS-REVIEW.md). Its four rounds and 9.71 score describe the previous nine-layout build. The new work below follows the owner's request for deeper research before another polish loop.

Current implementation captures: [desktop builder](reviews/polish-final-builder.png), [layout library](reviews/polish-final-layouts.png), [phone controls](reviews/polish-final-phone.png), [live widget close-up](reviews/polish-final-chat-closeup.png), [Retro 4:3 scene](reviews/polish-final-retro-scene.png). These are screenshots of the local running tool, not design mockups.

## What changed

The [research and source inventory](LAYOUT-RESEARCH.md) uses official OBS, Twitch, Restream, Streamlabs and StreamElements guidance to cover recurring production patterns and source requirements. These are useful starting arrangements, not claims about the most popular or best-performing layout.

| Category | Options |
| --- | --- |
| Gameplay Focus — 6 | Classic corners, Compact conversation, Clear lower HUD, Camera only, Game only, Retro 4:3 |
| Camera + Chat Sidebar — 4 | Balanced sidebar, Square chat stack, Community column, Bottom companion bar |
| Just Chatting — 4 | Conversation stage, Side by side, Camera takes over, Portrait + community |
| Share & Create — 4 | Screen + presenter, Reaction split, Creative desk, Focus session |
| Guests & Interviews — 3 | Two-person conversation, Three-person panel, Present together |
| Stream Breaks — 3 | Starting soon, Be right back, Thanks for watching |

The editor opens one **Layouts / Styles / Edit** panel at a time. Optional product links, source details and canvas options are collapsed. On phones, the scene stays above a scrolling tool panel; exact coordinates, dimensions, shape controls and tap nudges supplement dragging. Undo and redo cover layout and style edits.

Small products retain their own proportions and live runtimes. **Fit widget sizes** is an explicit optional change; **Close-up → Actual size** shows native pixels with scrolling/panning. The inspector distinguishes the Browser Source viewport from the display size. Styles can be mixed per piece without resetting geometry.

The host's waving arm was removed. The gameplay demo is now an original animated island scene, Lantern Bay. Screen sharing previews a fictional project board; Creative desk shows a fictional art workspace. Guest feeds use distinct illustrated hosts. These are dynamic canvas/SVG demonstrations, not still-image replacements. Play, pause, individual events and reduced-motion behavior remain supported.

The Retro 4:3 arrangement uses a true 720×540 demo feed inside its 1280×960 slot, with the HUD recomposed for that aspect ratio. [4:3 screenshot](reviews/polish-visuals-retro-4x3.png), [play/pause and reduced-motion checks](reviews/polish-visuals-retro-report.json).

New source roles are functional: shared content exports Window Capture, guests export individual Browser Sources, and breaks export editable native Text (GDI+). Each download contains **one scene**, with no guest invitations, automatic scene switching, countdown or audio routing.

## Independent review loop

The same rubric applies throughout: identity/authenticity 30%, readability 25%, composition/editor usability 20%, motion 15%, polish 10%. Scores are reviewer judgments, not customer research or a substitute for correctness checks.

| Round | Score | Finding and response |
| --- | ---: | --- |
| [1](reviews/polish-round1-review.md) | 9.59/10 | Found long-message overflow, pointer selection losing keyboard focus, a widescreen feed in the 4:3 layout, phone selection-label clipping and a missing actual-size pan cue. Fixes were made for the next review. |
| [2](reviews/polish-round2-review.md) | 9.77/10 | Verified those corrections and the three native import proofs. Found that the global fit card remained after widgets already matched native sizes and could create an empty undo step. The card and action now require an actual size change. |
| [3](reviews/polish-round3-review.md) | 9.80/10 | Verified 24 representative layout/family combinations, fit candidate isolation, completed-prompt removal, no empty undo step and correct Undo/Redo. The requested target was reached. |
| [4](reviews/polish-round4-review.md) | 9.80/10 | Verified refreshed desktop/phone/detail/4:3 captures, customer setup instructions, evidence links and the live local endpoints. No remaining implementation or handoff blocker found within the tested scope. |

**All four new review rounds are complete; final independent score: 9.80/10.** The requested local-prototype target is met. This is not publication approval. The [final handoff checks](reviews/polish-r4-handoff-checks.json) record valid local evidence links, live HTTP 200 responses and served instructions matching the local file.

## Verification

- **49 automated tests passed:** existing website/buyer flows, local-preview protections, demo allowlists, all 24 layout models and 3,456 control combinations, malformed-input handling, camera-only movement invariance, native source roles and shared message-font sizing. [Test output](reviews/polish-npm-test.txt).
- **Comprehensive browser checks passed:** all 24 arrangements, drag/resize/undo/redo, click-to-focus keyboard nudges, camera invariance across six groups, independent viewport scaling, all four genuine product families, mixed styles and manual events, close-up horizontal/vertical panning, real downloaded exports, long-message fitting, reduced motion and deep links. At 320/390/820-pixel widths there was no page overflow; the canvas and numeric controls remained reachable. Zero page errors or external requests. [Browser report](reviews/comprehensive-current-browser-checks.json).
- **Native OBS 33.0.3 Windows import:** all three new source categories were imported and selected through the UI in the isolated portable test instance. Screenshots show the actual OBS results. Saved readbacks retain every scene item's geometry, crop mode, order and visibility within 0.02 pixels. Browser Source viewports and empty URLs match; global audio sources remain absent.

| Imported collection | Items checked | Evidence |
| --- | ---: | --- |
| Share & Create / Creative desk | 36 | [Export](reviews/polish-sharing-export.json), [OBS screenshot](reviews/polish-obs-sharing.png), [saved collection](reviews/polish-sharing-obs-collection.json), [comparison](reviews/polish-sharing-obs-readback.json) |
| Guests & Interviews / Three-person panel | 46 | [Export](reviews/polish-guests-export.json), [OBS screenshot](reviews/polish-obs-guests.png), [saved collection](reviews/polish-guests-obs-collection.json), [comparison](reviews/polish-guests-obs-readback.json) |
| Stream Breaks / Be right back with an 81-character message | 17 | [Export](reviews/polish-breaks-export.json), [OBS screenshot](reviews/polish-obs-breaks.png), [saved collection](reviews/polish-breaks-obs-collection.json), [comparison](reviews/polish-breaks-obs-readback.json) |

The break message is persistent native text, not a guide label. Both the browser and OBS fit the complete message in the same 1120×280 box with the exported font size of 62. GDI+ uses Windows font cell metrics, so line wrapping differs from browser CSS; typography is not pixel-identical. The [OBS implementation](https://github.com/obsproject/obs-studio/blob/33.0.3/plugins/obs-text/gdiplus/obs-text.cpp) sets the native font's cell height. This limitation is also in the downloadable instructions.

The original three classic layout geometries remain covered by regression tests. Previous [neutral import, cropping and relocation proof](README.md) and [custom canvas/viewport import proof](CANVAS-REVIEW.md) remain valid historical evidence; they are not presented as new physical-device tests.

Portable OBS was closed after checking. Production OBS configuration was not modified. No stream, recording or virtual camera was started during this follow-up.

## Customer setup and limits

The [downloadable setup instructions](../../public/stream-setup/SETUP.txt) and on-page help cover selecting a test collection and 1920×1080 base canvas, choosing the customer's camera/game/application, adding personal widget and guest-feed URLs, hiding guides, retaining transforms and viewport sizes, and configuring/testing audio. A hidden capture source does not mute other audio. Refreshing the page resets edits; download before closing.

The baseline is an illustrative provider-style demo, not an authenticated Twitch/StreamElements feed. Paid styles execute genuine local product runtimes; their paid code and artwork do not enter the free JSON. Win95 shares Messenger kit components, and IRC extras remain a local kit preview rather than a promise in its standalone chat listing. Paid demo routes remain restricted to local preview.

This pass covers horizontal 16:9 output. A portrait camera box is a crop inside that output. Physical overhead/dual-camera layouts, vertical output, active guest calls and working countdowns are deferred until their source models and import paths are implemented. Real cameras, actual application/game feeds, provider accounts, physical phones, other operating systems, OBS versions and browser engines still need launch checks.

## Reproduce

```powershell
npm test
..\.venv\Scripts\python.exe scripts/check-stream-canvas.py
..\.venv\Scripts\python.exe scripts/capture-stream-canvas.py
node scripts/check-obs-roundtrip.mjs docs/stream-setup/reviews/polish-sharing-export.json docs/stream-setup/reviews/polish-sharing-obs-collection.json
node scripts/check-obs-roundtrip.mjs docs/stream-setup/reviews/polish-guests-export.json docs/stream-setup/reviews/polish-guests-obs-collection.json
node scripts/check-obs-roundtrip.mjs docs/stream-setup/reviews/polish-breaks-export.json docs/stream-setup/reviews/polish-breaks-obs-collection.json
```

The comparison script reads previously imported OBS collections; it does not simulate or perform a native import.
