# Stream Setup Builder — original local acceptance report

Historical November 29 evidence. For the current desktop integration and November 30 release, see [RELEASE.md](RELEASE.md).

This is the original preset-only acceptance record. See the [canvas follow-up review](CANVAS-REVIEW.md) for the current nine-layout editor, animated product previews, updated checks and edited-layout OBS proof.

Review date: November 29, 2026 (America/Chicago). Branch: `codex/stream-setup-prototype`. Nothing deployed, pushed or published.

The working prototype lives at **`/stream-setup`**. Run `npm run preview` in `LandingPage`, then open `http://127.0.0.1:4173/stream-setup`. This uses the existing loopback preview with a disposable database and disabled production forms/analytics.

Three curated presets are implemented: **Gameplay Focus**, **Camera + Chat Sidebar**, and **Just Chatting**. Each has webcam off/left/right, three sizes, and chat/alerts/goal/frame controls. Layout and export share `public/stream-setup/layout.mjs`; the theme renderer is separate. The desktop welcome, menus, taskbar and existing Stream Preview link directly to the builder. `?preset=gameplay`, `?preset=sidebar` and `?preset=chatting` work without opening the desktop first.

## What was proved in OBS

The initial neutral scene was imported before expanding the presets. Final exports were imported again after correcting stacking and making frames four border strips with transparent interiors.

The test target was **OBS Studio 33.0.3 on Windows**, verified against the [official release](https://github.com/obsproject/obs-studio/releases/tag/33.0.3). A signed portable copy ran in `.preview/obs-proof/obs`, with its own configuration and scene collections. The installed OBS and its production configuration were not changed. No stream, recording or virtual camera was started; the portable instance was closed after testing.

OBS itself generated the sanitized reference in `tests/fixtures/obs/33.0.3-generated.json`. The exporter preserves its relative-coordinate fields and compatibility fields. The [official OBS scene implementation](https://github.com/obsproject/obs-studio/blob/33.0.3/libobs/obs-scene.c) was checked for the coordinate and bounds conventions.

| Acceptance check | Result / evidence |
|---|---|
| Native Scene Collection import and select | **Pass.** One `Live` scene; [sample JSON](senergy-gameplay.json), [OBS screenshot](obs-neutral-import.png), [OBS saved readback](obs-neutral-readback.json). |
| Positions, sizes, crop/bounds, order, visibility | **Pass.** All 32 scene items agree with the final exporter within 0.02 pixels; [round-trip report](obs-roundtrip.json). Visual arrangement agrees with the [browser preview](browser-neutral.png). Font rasterization is not expected to be pixel-identical. |
| Sidebar and Just Chatting imports | **Pass.** [Sidebar screenshot](obs-sidebar.png), [readback comparison](obs-sidebar-roundtrip.json); [Just Chatting screenshot](obs-chatting.png), [comparison](obs-chatting-roundtrip.json). |
| Disabled elements | **Pass.** Camera/chat/alerts/goal remain present with eyes off; no frames. [Screenshot](obs-disabled.png), [comparison](obs-disabled-roundtrip.json). |
| Native camera selection at another resolution | **Partial hardware coverage.** Selected OBS Virtual Camera at 1280×720 in Properties; the 400×225 slot at (48,807), outer bounds and crop flag survived. [Selection screenshot](obs-camera-1280x720.png), [saved values](obs-camera-selection.json). No physical webcam or live camera feed was available. |
| Aspect-ratio cropping | **Pass for OBS's scene transform.** A generated 640×480 image used the camera transform. Its top/bottom 60-pixel color bars disappeared, the center circle stayed round, and the content stayed inside 400×225. [Screenshot](obs-crop-4x3.png), [comparison](obs-crop-roundtrip.json). This image-source diagnostic is not a physical-device test and is not exported to customers. |
| Native capture sources | **Pass for import/types.** Game Capture and Video Capture Device remain native; chat/alerts/goal are separate Browser Sources. Real game capture and customer widget feeds need customer setup/testing. |
| Move/import from a different folder | **Pass.** Copied the exact final sample into `.preview/relocated`, imported and selected it through OBS. No asset-path or missing-file prompt. [Portability record](asset-portability.json). |
| Asset and account privacy | **Pass.** Free JSON has no local asset paths, paid runtime/media, account credentials, hardware identifiers or private overlay URLs. Browser slots contain `about:blank`. |
| Audio/output configuration | **Deliberately manual.** No global audio devices; source audio starts muted/off. Existing account, output and encoder settings are not configured by the download. |

The default layout's live-source rectangles are:

| Source | Position (x,y) | Size (w,h) | Fit |
|---|---|---|---|
| Game | 0,0 | 1920×1080 | Fit inside |
| Camera | 48,807 | 400×225 | Fill, centered crop |
| Chat | 1480,280 | 392×652 | Fit inside |
| Alerts | 620,48 | 680×144 | Fit inside |
| Goal | 620,944 | 680×96 | Fit inside |

Final sample SHA-256: `552333fdc004cd31e171a2282fc6e71f9062c71f5f704c220cf503cf3800229b`. New downloads use fresh source UUIDs, so their file hashes differ. The readback comparison uses names, geometry and source types rather than requiring byte equality after OBS saves.

## Browser and buyer-flow checks

`npm test`: **30 passed, 0 failed**, including existing signup/confirmation, repeat-download, store/showroom, Panel Maker and local-preview protections. Export validation exercises **432** preset/placement/size/toggle combinations, including hidden sources and native types.

`..\.venv\Scripts\python.exe scripts/check-stream-setup.py`: **passed**. Chromium checked 1440×1100 and an emulated 390×844 phone viewport, all three presets, 36 toggle checks, downloaded JSON files, keyboard controls, optional motion/reduced motion and direct links. No JavaScript errors or builder external requests. See [machine-readable results](browser-acceptance.json), [desktop](builder-desktop.png), [phone](builder-phone.png) and [Messenger demonstration](builder-messenger.png). A physical phone and other browsers were not tested.

Four events are emitted locally: `builder_opened`, `preset_selected`, `export_downloaded`, `product_clicked`. Payloads contain only event name and an allowlisted preset ID; the in-memory queue is bounded to 100 and has no persistence or network collector. It does not collect query strings, widget URLs or personal data. A future reviewed analytics integration is needed for campaign reporting. A download event means browser handoff, not successful OBS import or a stream-ready setup.

## Customer setup and remaining checks

The page and [downloadable instructions](../../public/stream-setup/SETUP.txt) explain the remaining steps:

1. Save the JSON; no ZIP/extraction is involved. Set a test profile's base canvas to 1920×1080. Import with **Scene Collection → Import**, then select the new collection.
2. Choose the customer's own camera and supported resolution/FPS, and the game/window capture target. Keep the exported transforms. Game capture fits; the camera fills/crops.
3. Install/configure any widgets in the customer's provider account and paste their **personal live Browser Source URLs** into OBS. Install/share links are not runtime URLs. Retain the exported viewport dimensions.
4. Hide guide fills and labels after connecting sources, retaining frames if wanted. Set up mic/game audio and check levels with a local recording. No automatic account, bitrate or stream-key setup is promised.
5. There is nothing to relink in the free download. If customers later add local media/HTML, they must keep those files or use OBS's missing-file relinking when moving them.

**Before public launch:** test a physical webcam switching between 1920×1080 and 640×480, confirm real game capture and a customer's widget feeds/audio, and review the prototype with streamers. Only Windows/OBS 33.0.3 has import evidence; other OS/version support is unverified. The builder remains a local prototype with noindex and local-review labels.

Retro Messenger uses existing public showroom stills/video with original proportions and appearance. It is explicitly preview-only; paid styling requires purchase/provider setup. The matching Etsy link comes from the existing configured kit listing. The optional newsletter links to the unchanged confirmed free-widget flow and retains the monthly-email promise. Twitch profile panels remain in Panel Maker. Demand/conversion remains an experiment, not a verified outcome.

## Reproducing the import proof

Start a separate portable OBS 33.0.3 instance and generate a clean scene reference if changing target versions. `node scripts/stream-setup-sample.mjs` regenerates the default sample. `node scripts/prepare-obs-proof.mjs` creates local diagnostics and the relocation copy; it uses the parent repository's Pillow-equipped `.venv` for the original crop card. Import/select through OBS's UI, then compare the saved collection with:

```powershell
node scripts/check-obs-roundtrip.mjs docs/stream-setup/senergy-gameplay.json <obs-saved-collection.json> <report.json>
```

Regenerating a sample changes UUIDs and its hash; rerun the import proof before replacing this report's evidence. `.preview` diagnostics and downloaded OBS binaries are ignored by Git and are not served as website assets.
