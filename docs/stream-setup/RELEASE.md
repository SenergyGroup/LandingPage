# Stream Setup Builder release — November 30, 2026

The owner approved publishing this version to the existing SenergyGroup website.
Release target: https://www.senergygroup.org/stream-setup through the existing
Render LandingPage service, `srv-d60cpkp4tr6s73e9vhhg`, from GitHub main.

## Changes

- The builder is an actual desktop app. X closes its window without navigating.
  The existing minimize, maximize/restore, drag, resize, taskbar, Start menu and
  browser history behavior apply. Reopening preserves edits within the current tab.
- Added an original Stream Setup desktop icon and consistent launch shortcuts.
  Minimize/close and switching mobile apps pause the demo. Escape closes a source
  close-up before closing the app window.
- MP3's music source offers Compact player (600 × 270) and Full library (800 × 650)
  under Edit > Player view. Both use the real LimeLink runtime, sample music metadata
  and artwork, play/pause/next-track simulation, proportional resizing and close-up.
  Browser viewport dimensions remain independent of canvas bounds and survive export.
- Mobile tools share the available window height: the scene stays above a separately
  scrolling tool panel, without sticky content covering the controls. The pinned
  builder shortcut becomes an accessible icon on phones so the taskbar fits 320 px.
- All 37 genuine product previews are self-contained offline bundles with an SHA-256
  manifest. They run in sandboxed iframes with restrictive CSP; network and audio are
  disabled. Production needs no parent `widgets/` or `prototypes/` directories.
  No customer URLs, install tokens or product files enter the free OBS JSON.

## Validation

- `npm test`: 54 tests passed. Includes production-mode route fixtures, signup/claim
  and guide protections, 3,456 layout combinations, both music viewports and scaled
  bounds, source visibility, cropped camera transforms and private-input exclusion.
- `scripts/check-stream-release.py`: passed at the local server. Actual close/reopen,
  minimize/pause, maximize/restore, keyboard move/resize, desktop icon, Start menu,
  browser Back, retained edits, both player views, undo/redo, next track, downloaded
  JSON and 390/320 px phone controls. Zero page errors.
- `scripts/check-kit-update.py`: all 15 original family scenes passed, plus MP3
  playback/pause/next, blank kit export, standard restore, undo and narrow widths.
- `scripts/check-stream-canvas.py`: 24 layouts and six categories, pointer editing,
  mixed product styles, native fitting, close-up/pan, edited exports, long messages,
  320/390/820 px and reduced motion passed. No builder external requests/page errors.
- [Original native OBS round-trip evidence](README.md) and [expanded-layout OBS
  evidence](POLISH-REVIEW.md) remain the import reference. The new player views reuse
  the verified native Browser Source export path. They were verified in the browser
  and JSON, not separately re-imported into OBS during this release.

Local screenshots: [desktop](reviews/release-local-desktop.png),
[full LimeLink library](reviews/release-local-full-player.png),
[390 px phone](reviews/release-local-phone-390.png),
[320 px phone](reviews/release-local-phone-320.png).
[Browser check results](reviews/release-local-checks.json).

## Deployment and rollback

Publication is authorized; deployment and live verification are pending at this
record's preparation. Pre-release GitHub main: `d41d5a7`.
No database migration, environment change, persistent disk change or customer
email/form submission is part of the release. Do not enable LOCAL_PREVIEW in Render.
If live acceptance fails, restore the previous known-good deployment through Render
without replacing its `/data` disk. Record the final deployed commit/live checks below.

Customer devices, game/window capture, personal widget URLs and music audio remain
manual setup, as explained in the downloadable instructions. Physical webcam and
macOS/Linux compatibility have not been verified.
