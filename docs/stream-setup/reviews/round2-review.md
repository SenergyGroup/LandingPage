# Independent review — round 2 of 4

**Score: 9.04/10. Target: 9.8. Further corrections required.** This report describes the build independently tested in round 2, before the builder's subsequent fixes. It is not publication approval.

Reviewed all four supplied family screenshots, phone/clean captures, code and the browser-check report. Independent Chromium tests covered 1440×1100 and 390×844, repeated resizing, shape controls, product close-ups and reduced-motion/preview transitions.

| Dimension | Weight | Score | Finding |
|---|---:|---:|---|
| Authenticity and identity | 30% | 9.1 | Four distinct genuine runtimes, independent camera/game frames. The default XP goal crops its original chrome. |
| Typography/readability | 25% | 9.1 | Selected-source close-up makes chat readable on phones; native source cropping remains. |
| Composition/editor usability | 20% | 8.6 | Good editor/clean/close-up modes. Stable aspect ratios still fail over long keyboard sequences and shape-button limits. |
| Motion quality/restraint | 15% | 9.3 | Native chat visibly progresses and pauses; independent reduced-motion check retained visible content. |
| Distinctiveness/polish | 10% | 9.2 | Strong coherent retro identity; mobile inspector is improved and exact source viewports are explained. |

## Verified corrections from round 1

- Keyboard resize keeps focus for repeated arrows.
- A locked square resized numerically to an oversized width now scales uniformly to 1080×1080.
- Camera and gameplay frame styles are independent.
- Basic camera/game borders use outside strips matching their export geometry.
- Clean preview enlarges the scene, and source inspection shows a readable live widget without changing canvas dimensions. See `round2-closeup-independent.png` and `round2-phone-canvas-visible.png`.

## Remaining findings observed in this round

1. **MAJOR — aspect lock drifts through repeated rounded edits.** Starting with the locked 400×225 camera, 100 ArrowRight resize presses produce **500×325**, rather than approximately 500×281. The code derives the next ratio from already-rounded previous bounds. Store a stable ratio when locking/choosing a shape, and use it throughout subsequent edits and undo/redo. Test at least 100 single-pixel increments in both dimensions.
2. **MAJOR — shape buttons bypass the ratio fit at canvas limits.** Just Chatting → Camera takes over → Camera → Square produces **1920×1080**; 3:4 does the same. These buttons should uniformly reduce width/height to fit the requested shape instead of independently clipping height. The same issue appears with full-canvas gameplay.
3. **MAJOR — default product styling clips real XP goal artwork.** In the untouched Gameplay layout, applying Windows XP gives the actual goal a 680×96 viewport. Native title text starts at y=-10 and the close control at y=-13; the close-up visibly cuts the top title bar and bottom Cancel area. See `round2-xp-goal-clipping.png`. Preserve complete native artwork on style application: a sufficient intrinsic viewport can be fitted proportionally inside the existing scene bounds. Explain smaller-than-supported reflow dimensions and provide a clear product-size action. Check every family/part at each curated starting layout, not only whether its body contains text.

The builder acknowledged the ratio findings and began correcting them after my tests. Those fixes belong to round 3 verification, not this score.

## Evidence and verification limits

The supplied `round2-phone.png` appears to contain an empty chat. I reproduced the capture sequence and found this to be **an offscreen iframe screenshot artifact**, not an empty user-visible widget. Scrolling the canvas into view before capture renders it correctly. Capture the actual visible canvas before taking final review images; DOM text assertions alone do not establish screenshot fidelity.

The previous isolated OBS proof remains valid for the earlier preset export. The builder reports a new edited-layout import now completed, including a 432×432 Browser Source inside 360×360 display bounds; I will inspect that saved evidence in round 3. No deployment occurred or was approved.
