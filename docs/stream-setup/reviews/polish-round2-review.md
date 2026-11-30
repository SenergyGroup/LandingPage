# Expanded builder polish — independent round 2 of 4

**Score: 9.77/10. Target: at least 9.8. All round-1 corrections verified; one minor fit-state refinement remains.** The new native source import gate now has direct OBS evidence. This is a local prototype review, not publication approval.

| Dimension | Weight | Score | Finding |
|---|---:|---:|---|
| Authenticity and identity | 30% | 9.8 | Real product designs remain distinct, the camera is calmer, and the retro variant now has a genuine 4:3 fictional feed. |
| Typography/readability | 25% | 9.8 | Realistic custom messages fit; phone selection labels remain inside the canvas; actual-size widget inspection is readable with an accurate pan cue. |
| Composition/editor usability | 20% | 9.7 | Click-and-nudge works, the progressive phone editor keeps scene and controls together, and the expanded native roles are proven. A redundant Fit action still adds an unnecessary undo step. |
| Motion quality/restraint | 15% | 9.8 | Independent retro canvas checks show live motion and a stable paused image; native events and explicit playback controls remain intact. |
| Distinctiveness/polish | 10% | 9.7 | The presentation is substantially calmer and the new artwork gives it character. The already-completed global native-fit callout adds avoidable clutter. |

Weighted total: **9.77**.

## Corrections independently verified

- **Break text:** three realistic custom messages, including the exact round-1 reproduction and an all-capitals message, fit entirely within their browser boxes. The shared model chooses fonts 62, 56 and 61 respectively; freshly requested exports contain the exact same font sizes and strings. `polish-r2-independent-message.png` shows the original reproduction without clipping.
- **Pointer selection and keyboard:** clicking the camera focuses it; ArrowRight moves x=48 to x=49. Clicking the southeast resize handle then pressing ArrowRight increases width by one pixel. This tests the real click-to-keyboard transition rather than programmatically focusing the source first.
- **Right-edge labels:** the final refinement places the chat tag's right edge exactly at the canvas edge, 368 px in the 390 px viewport, including padding.
- **Actual-size inspection:** at 320 and 390 px, the 480 px chat can be panned horizontally and displays the swipe/scroll hint. At 768 px the complete source fits and the hint is correctly hidden. No horizontal document overflow or JavaScript errors occurred.
- **Retro 4:3:** the fictional game is intrinsically **720×540**, rendered inside the **1280×960** slot. Fresh pixels show the island and HUD fitting without black bars or distortion. Its pixel output changes while playing and remains identical after pausing. See `polish-r2-independent-retro.png` and its JSON report.

Evidence: `polish-r2-independent-checks.json`, `polish-r2-final-details.json`, `polish-r2-independent-retro.json`, and the accompanying `polish-r2-independent-*` screenshots. The final-details file supersedes the earlier two-pixel tag-padding measurement and unconditional pan-hint state.

## Native export/import evidence

I inspected the three OBS screenshots, comparison reports, and their exported source records:

| Scenario | Native import evidence | Result |
|---|---|---|
| Share & Create | `polish-obs-sharing.png`, `polish-sharing-obs-readback.json` | 36 items; actual native Window Capture role; geometry/order/visibility and browser viewports pass. |
| Three-person guests | `polish-obs-guests.png`, `polish-guests-obs-readback.json` | 46 items; separate guest Browser Sources; geometry, crop/fit flags, viewports and visibility pass. |
| Custom BRB message | `polish-obs-breaks.png`, `polish-breaks-obs-readback.json` | 17 items; named BRB scene; camera/content hidden; persistent native Text with the complete custom message visible. |

All three saved comparisons use a **0.02 px tolerance**, report blank widget URLs and no global audio, and record their imported export hashes. The actual saved collections are retained as `polish-*-obs-collection.json`. The earlier edited-layout import still supplies the separate viewport/display-bounds proof. I inspected these recorded native tests; I did not independently repeat the UI imports.

**Typography is not pixel-identical between browser and GDI+.** The 81-character reproduction wraps onto three browser lines and two native OBS lines. Both fit the same exported bounds, preserve the entire message and share the stored font value. This is a documented native font-metric difference, not proof of exact line-break or glyph alignment. Keep that limitation in the customer/handoff notes.

The current automated output in `.preview/polish-npm-test.txt` records **49 passing tests**. Physical hardware and connected provider/guest feeds remain outside this simulation/import proof.

## One minor refinement for round 3

**Hide or mark complete the global native-fit callout after all visible widgets already fit.** After applying XP and clicking “Fit widget sizes,” every visible product widget is at its native size, but “Give the details room / Fit widget sizes” remains. Clicking it again makes no geometry change and adds a no-op undo entry: the next Undo restores the exact same geometry instead of undoing the preceding real change. I independently reproduced all three states in `polish-r2-final-details.json`.

The callout should be offered only when a visible styled widget actually needs the fit action. Avoid recording a no-op action. Preserve the deliberate opt-in behavior: choosing a style should continue to preserve the user's arrangement; native fitting remains a separate action.

Round 3 should focus on meaningful layout/product combinations and this fit behavior. Round 4 should review the final handoff, evidence and presentation without mechanically repeating the entire test suite. No deployment is approved, and the local server remains running.
