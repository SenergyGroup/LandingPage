# Original preview visual polish

Local review only. No deployment, account requests, device access, stock footage, or image files are used by these simulations.

## Changes

- Replaced MeadowRun's block scene with **Lantern Bay**, an original Canvas 2D island adventure: layered sea and distant headlands, a cottage, winding path, jetty, foliage, waterfall, small courier and companion. Gentle motion affects the water, clouds, trees, courier, chimney and light. A restrained HUD identifies it as an original gameplay demo.
- Removed the host's entire raised arm and hand. Natural shoulders and sleeve seams remain. The existing head and blink hooks support gentle animation; there is no wave element.
- Added **Fieldnotes**, an original fictional project board, and **Sketchbook**, an original digital painting workbench. Both have bounded simulated activity and clearly fictional labels.
- Added two illustrated guests with distinct clothing, skin and room palettes. Host and guests have separate gradient IDs and explicit fictional-image labels.
- Kept baseline chat, alert and goal markup and behavior unchanged.

## Integration

`baselineMarkup(id, context = 'game')` remains backward compatible. A `game` source accepts `game`, `screen`, or `creative` as its second argument. IDs `screen` and `creative` also select those contexts. `guest1` and `guest2` return the illustrated guests. Other context strings fall back to gameplay. The controller renders one primary canvas per scene and uses the existing `setPlaying`, `action`, and `destroy` interface.

Parent builder CSS owns head/blink animation and should have no wave rules. Sources are illustrative content placeholders: they do not replace the customer's own game/window capture or camera in OBS.

## Verification

Chromium screenshots were captured from the running localhost server using an isolated page and the actual module. All three canvases changed pixels during playback, stayed pixel-identical while paused, and stayed pixel-identical with reduced motion enabled. All host/guest SVG IDs were unique; no wave elements existed. Browser JavaScript errors: zero. External requests: zero. `node --check public/stream-setup/baseline.mjs` passed.

The screenshots were visually inspected at their native 960×540 canvas size. Text, controls, scene edges, and content were inside the viewports. The host/guest strip was also inspected for intact natural sleeves and complete removal of the hand. These are visual and behavior checks, not proof of real capture sources or third-party widget integration.

Evidence: `polish-visuals-game.png`, `polish-visuals-screen.png`, `polish-visuals-creative.png`, `polish-visuals-host-guests.png`, and `polish-visuals-report.json` in this directory.

## True 4:3 follow-up

`baselineMarkup('game', 'retro')` now returns an intrinsic 720×540 canvas. Lantern Bay uses a centered 4:3 view of the same world, with no geometric scaling or black bars. The entire island fits; the HUD is separately positioned inside the narrower viewport. The default landscape, screen-share, and creative dimensions remain 960×540. Two old platform-jumping chat lines were replaced with island-appropriate sample messages.

The actual 720×540 rendering passed play/pause and reduced-motion pixel checks, with all sampled edge pixels filled, no browser errors, and no external requests. Screenshot: `polish-visuals-retro-4x3.png`; evidence: `polish-visuals-retro-report.json`.
