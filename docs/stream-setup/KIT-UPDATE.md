# Kit scenes, MP3 and concise window controls

Local update, November 30, 2026. Nothing deployed. Review at **http://127.0.0.1:4173/stream-setup**.

## Requested changes

- Kit styles now render their original animated Starting Soon, BRB and Ending widgets. Messenger and Win95 share the MK scene trio, as their kit records specify; XP, IRC and MP3 retain their distinct source designs and wording. Standard widgets still offer the free editable native text scene.
- Retro MP3 is now a style, using the kit's original XP-style chat, download alerts, goal and frame. It adds the real LimeLink compact player interface as a movable/resizable source, with a visibility toggle, close-up, play/pause and next-track sample event. Break scenes start with the extra player hidden to keep their original composition.
- Removed the introductory heading/subtitle, layout-card descriptions, repeated preview caption, local-review badges and bottom desktop/status footer. Style cards are also shorter. The top-right **X** is now a working link back to the desktop.

The kit scene and music player retain separate Browser Source viewport dimensions during canvas resizing. Export includes empty Browser Source slots and neutral guides, with the same bounds and visibility; it does not package paid code, artwork, private URLs or the sample music. The updated [setup instructions](../../public/stream-setup/SETUP.txt) explain installing a kit scene and connecting the customer's own LimeLink helper URL and music audio.

MP3/LimeLink have no published kit listing in the current storefront records, so the preview does not link to an unrelated chat listing. Existing paid product links and local-only runtime protection are preserved.

## Source reuse

All scene previews use `widgets/sku-{mk,xp,irc,mp3}-{02-starting-soon,03-brb-scene,04-ending-scene}/streamelements/` in the parent workspace. The MP3 chat uses `sku-mp3-xp-chat`; alerts, goal and frame use their `sku-mp3` kit sources.

LimeLink uses the canonical `prototypes/2026-11-21-widget-project/work/mp3-music/app/web/music.html`, `music.css` and `music.js`, with the original SVG mark/cover embedded locally. The preview drives the existing `limeLinkPreview` API with sample tracks. The local harness prevents helper/account requests and audio output. Source product files and installer files were not edited.

## Checks and captures

- **51 automated tests passed**, including unchanged website/buyer flows, all curated layouts, authentic demo allowlisting and new scene/music source geometry, visibility, empty URLs and independent viewports. [Output](reviews/kit-update-npm-test.txt).
- **15 kit-scene combinations passed** (five styles × three scenes). LimeLink playback, pause, next track, close-up, standard-scene restoration/Undo, downloaded scene source and 320/390-pixel layouts passed. No JavaScript errors or external requests. [Browser report](reviews/kit-update-browser-checks.json).
- **Existing canvas regression checks passed:** all 24 layouts, drag/resize, precise controls, Undo/Redo, mixed styles, events, viewport scaling, exports and 320/390/820-pixel layouts. [Regression report](reviews/kit-update-regression-browser-checks.json).
- **Scene motion and X control:** Messenger, XP, IRC and MP3 scene pixels advance while playing and stay identical after pausing. Clicking the top-right X navigates back to the desktop. [Checks](reviews/kit-update-motion-checks.json).
- New optional sources use the already verified OBS Browser Source export path. Their serialized transforms are regression-tested; this update does not claim a new physical-device, helper or native OBS UI test. Prior native import/cropping evidence remains in [the polish report](POLISH-REVIEW.md).

Current screenshots: [simplified layout library](reviews/kit-update-layouts.png), [MP3 live scene with music player](reviews/kit-update-mp3-builder.png), [MP3 ending scene](reviews/kit-update-break-builder.png), [LimeLink close-up](reviews/kit-update-music-closeup.png), [phone](reviews/kit-update-phone-390.png).

Run `npm run preview` if the local server has stopped. The owner requested local review before adding the builder to the live website.
