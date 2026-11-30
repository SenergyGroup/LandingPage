# Independent review — round 1 of 4

**Score: 8.75/10. Target: 9.8. Not yet recommended for final review.** Two major functional defects remain. This is an independent agent assessment, not owner approval or permission to deploy.

Reviewed the running loopback builder, the implementation, and `round1-standard.png`, `round1-win95.png`, `round1-phone.png`. Independent Chromium checks used 1440×1000; supplied phone capture is 390 pixels wide. All external requests were blocked in my test. No JavaScript errors occurred. The builder reports 40 passing tests; I did not rerun that suite.

| Dimension | Weight | Score | Evidence |
|---|---:|---:|---|
| Authenticity and identity | 30% | 9.3 | Recognizable retro desktop editor; actual Win95 product chrome differs from the standard demo. Product styling remains separate from layout. |
| Typography/readability | 25% | 8.5 | Main controls are clear; fine product details are difficult to inspect at the phone's whole-scene scale. Several task controls use 11–12 px text. |
| Composition/editor usability | 20% | 8.2 | Nine useful starts, visible selection and numeric controls, but keyboard resize and constrained aspect lock fail. |
| Motion quality/restraint | 15% | 8.8 | Original gameplay/host simulation and genuine widget event harness are a substantial improvement; playback is explicit and pausable. Full bounded-motion regression remains to be reviewed. |
| Distinctiveness/polish | 10% | 8.7 | Clear canvas/library/inspector structure and useful free export. Mobile inspector and shared frame selector need refinement. |

## Prioritized corrections

1. **MAJOR — keyboard resize stops after one key.** Focus the southeast resize handle and press ArrowRight twice. Camera changes from 400×225 to 401×226 on the first key; focus then becomes `BODY`, and the second key does nothing. `drawSelection()` replaces the focused button during the render. Retain the handle nodes or restore the same handle's focus after a keyboard edit. Verify repeated arrows and Shift+arrows without refocusing.
2. **MAJOR — Keep proportions breaks at size limits.** Select Chat, choose Square, enable Keep proportions, enter width 1900, then blur. The result is 1900×1080, not a square. Independent width/height clamping in `constrainBox` breaks the requested ratio. Clamp the proposed scale uniformly before rounding and placing the box; cover both minimum and maximum limits, numeric edits, keyboard and pointer resize.
3. **MINOR — “Style for this piece” changes another piece.** Selecting Camera and choosing XP also changes the Gameplay frame because both use `styles.frame`. Either make camera/game frames independently selectable or clearly label this as a shared frame choice. Independent choices best match the requested canvas behavior.
4. **MINOR — standard frame preview and export differ.** `.basic-frame` paints a 4 px border inside the source, whereas OBS uses outside border strips. Full-canvas gameplay therefore shows a standard border that is clipped away in the export. Align the free-preview frame geometry with the shared export model and verify both interior and canvas-edge sources.
5. **MINOR — phone inspection could be clearer.** The selected Camera inspector leaves its second grid column empty, creating a large blank area. A close-up/zoom view would let visitors inspect real chat typography and resize/reflow results without needing to infer details from a 350 px-wide full scene. Improve this without forcing users into an oversized canvas.

## Hard-gate status

- Native free export, original geometry and isolated OBS 33.0.3 proof remain established from the previous build. **New arbitrary geometry/viewport export still needs a fresh isolated import after fixes.** The old proof cannot be reused as proof of edited viewport dimensions.
- Local paid-runtime demo endpoint is guarded by `LOCAL_PREVIEW`, sandboxed, and separate from the free JSON/public directory. Keep this boundary.
- Style changes preserve geometry; demos are labeled fictional and the standard style is labeled a simulation. Do not present the plain simulation as an exact Twitch or StreamElements default.
- Keyboard accessibility fails the repeated-resize case above. No deployment was performed or approved.

Independent edge-case screenshot: `round1-edgecase.png`. It records the oversized formerly-square chat and the camera-only XP selection affecting both frames.
