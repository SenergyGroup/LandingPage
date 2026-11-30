# Stream Setup Builder: layout research and recommended inventory

Research checked 2026-11-29. Local prototype only. This document supplies design rationale; it is not an OBS import-test report or publication approval.

## Recommendation

Build **24 editable arrangements across six categories**: Gameplay Focus (6), Camera + Chat Sidebar (4), Just Chatting (4), Share & Create (4), Guests & Interviews (3), and Stream Breaks (3). Preserve the original three classic arrangements as regression references. Keep this pass explicitly **1920 × 1080, horizontal 16:9**.

These are useful starting arrangements for different content, not a ranked list of universally best-performing layouts. The official sources below establish recurring production patterns and technical constraints. They do not establish that a particular camera corner, chat shape, or preset increases viewership. The names, counts, geometry, and defaults below are Senergy design recommendations inferred from those patterns.

The main missing archetype is physical desk/overhead art. Defer it until the builder has a second camera/capture-device slot and corresponding import proof. The present Creative desk arrangement should clearly mean a digital art, design, or coding window.

## Evidence that informs the inventory

| Official guidance | What it supports in this builder |
| --- | --- |
| [OBS: Game Screen tutorial](https://obsproject.com/kb/stream-tutorial-1-game) suggests a modest webcam, precise transform sizing, a corner or edge that avoids important game information, and space around the edge. Its example sizes include 480 × 270 or 640 × 360 for 16:9 cameras. | Small-camera gameplay variants, editable placement, and a clear reminder to inspect the user's actual game HUD. There is no universally safe corner. |
| [OBS: Aspect Ratio Guide](https://obsproject.com/kb/aspect-ratio-guide) recommends 16:9 production, describes distortion from stretching and lost content from cropping, and demonstrates keeping a retro game's full source while using spare space for chat and other elements. | A real 4:3 composition, proportional resizing, contain for important game content, and an explicit distinction between cropping and scaling. |
| [Restream: Horizontal layouts](https://support.restream.io/en/articles/9140111-use-horizontal-layouts-in-studio) documents media-first, camera-plus-content, two-feed, three-person, picture-in-picture, and freely arranged scenes. | Camera-first, shared-window, reaction split, guest pair/panel, and presentation variants. These patterns are established product capabilities, not evidence of popularity rankings. |
| [Streamlabs: Streaming checklist](https://support.streamlabs.com/hc/en-us/articles/7463705352219-The-Ultimate-Streaming-Checklist) describes cycling through Starting Soon, Live, BRB, and Ending scenes and using chatting or creative activities alongside gameplay. It recommends a test recording. | Include the complete stream flow, not only gameplay. Make break scenes meaningful editable messages, then verify them through a recording/import review. |
| [Streamlabs: Streaming art](https://streamlabs.com/content-hub/post/how-to-stream-art-on-twitch-and-beyond) distinguishes digital work from traditional art and discusses an overhead camera for the latter. | A digital-work layout now; an explicitly deferred second-camera overhead layout rather than pretending Window Capture covers physical art. |
| [Twitch: Stream Together](https://help.twitch.tv/s/article/stream-together) supports individual participant Browser Sources for manual placement, separately from its combined group output. | Independent guest boxes are a credible export path. A layout is not a guest invitation system; account setup and participant links remain the customer's steps. |

## The 24 arrangements

`game` is the existing main-content editor slot. Its exported native type must change to Window Capture for Share & Create and Present together; changing its label alone is insufficient. `camera` is the host Video Capture Device; `chat`, `alerts`, and `goal` are Browser Sources. `guest1`/`guest2` are additional Browser Sources. `title` is actual editable native text, not a disposable setup guide.

All geometry is a starting point. Users retain move, resize, visibility, and precise numeric controls. Frame treatment follows the selected product's genuine design. Default visibility must be exported, including hidden sources.

| Category / key | Arrangement | Distinct use and starting behavior | Required source extension |
| --- | --- | --- | --- |
| Gameplay / `classic` | Classic corners | Full game with a small lower-edge camera and tall chat opposite. Preserve the proven original geometry. | None |
| Gameplay / `square` | Compact conversation | Full game with compact square chat; suited to square product designs without forcing them into a narrow column. | None |
| Gameplay / `top` | Clear lower HUD | Move the camera toward the top for games whose lower edge holds health, inventory, or controls. Users still check upper HUD conflicts. | None |
| Gameplay / `minimal` | Camera only | Full game and a small face camera; chat, goal, and frame start off. Alerts remain optional. | None |
| Gameplay / `nocam` | Game only | Full game with camera, chat, alerts, goal, and frame initially off. Useful for no-camera play and unobstructed walkthroughs. | None |
| Gameplay / `retro` | Retro 4:3 | Fit a 4:3 game into a 1280 × 960 area with camera and square chat beside it. Preserve source proportions and full game content. | None; capture-card users later select the appropriate capture device |
| Sidebar / `classic` | Balanced sidebar | Inset 16:9 game and a dedicated camera/chat column; avoids placing those elements over game content. Preserve original geometry. | None |
| Sidebar / `square` | Square chat stack | A wider camera and square chat stacked beside the game. Demonstrates a square product at a useful native viewport. | None |
| Sidebar / `wide` | Community column | A wider chat column trades some game size for expressive or text-heavy chat. Its purpose must be evident in thumbnails. | None |
| Sidebar / `bottom` | Bottom companion bar | A proportionally smaller game above a horizontal strip containing camera, chat, and goal. Useful when game corners and edges carry dense HUD. | None |
| Chatting / `classic` | Conversation stage | Large landscape host camera beside a dedicated tall chat column. Preserve original geometry. | None |
| Chatting / `square` | Side by side | Large camera and square chat share the stage. Avoid treating square products as a stretched tall-chat skin. | None |
| Chatting / `full` | Camera takes over | Host camera fills the canvas with optional corner overlays. Show the complete frame before allowing the user to crop. | None |
| Chatting / `portrait` | Portrait + community | Tall host crop beside a spacious community area. A portrait-shaped source inside the horizontal canvas, not a vertical broadcast export. | None; explicit camera crop |
| Share & Create / `classic` | Screen + presenter | A large app, slide, or browser window plus a small host camera and separate chat. Keep text and controls legible. | Window Capture |
| Share & Create / `reaction` | Reaction split | Shared content and a substantially larger reaction camera side by side. Both subjects remain visible without relying on picture-in-picture overlap. | Window Capture |
| Share & Create / `creative` | Creative desk | A large digital-art/design/coding window with a compact community column. Preserve the whole application workspace. | Window Capture |
| Share & Create / `focus` | Focus session | Nearly full-canvas work window with a quiet small camera; chat and alerts start off. A goal is optional, not a working session timer. | Window Capture |
| Guests / `classic` | Two-person conversation | Equal-size host and remote guest boxes, with shared chat below. Avoid suggesting automatic speaker switching. | `guest1` Browser Source |
| Guests / `panel` | Three-person panel | Host plus two individually positioned guests. Maintain room for faces and readable chat rather than squeezing in more people. | `guest1`, `guest2` Browser Sources |
| Guests / `presentation` | Present together | Large shared window above host and guest, with chat outside the main content. | Window Capture and `guest1` Browser Source |
| Breaks / `starting` | Starting soon | Editable welcome message with optional chat. Camera, capture, alerts, and goal start hidden. | Native Text |
| Breaks / `brb` | Be right back | Large centered pause message. Camera, capture, chat, alerts, and goal start hidden. | Native Text |
| Breaks / `ending` | Thanks for watching | Editable sign-off and optional final chat messages. Camera, capture, alerts, and goal start hidden. | Native Text |

The camera-only and no-camera variants differ through meaningful default visibility. The other variants should be recognizable through composition, not only labels or different colors.

## Geometry, resizing, and genuine product behavior

Use a single 1920 × 1080 geometry model for browser preview and export. A starting margin of 32–48 pixels and 16–24 pixel gutters is a Senergy design choice, not an OBS or Twitch standard. Keep shapes within the canvas and retain a predictable source stacking order. The [OBS Sources Guide](https://obsproject.com/kb/sources-guide) documents source ordering, visibility, transform controls, and cropping; export each of those decisions rather than only source names.

Keep **browser viewport size** separate from **on-canvas bounds**. OBS Browser Source Width and Height define the web page's viewport, not its final scene placement. Increasing that viewport can reflow a widget; scaling a fixed viewport changes its apparent size. The editor should make this distinction understandable, and its preview must use the exact exported viewport dimensions. [OBS Browser Source documentation](https://obsproject.com/kb/browser-source)

For each genuine product, start from its actual working viewport and retain its proportions when scaling. Offer an intentional shape/reflow choice where the product supports one. A theme switch should preserve the user's placement; a separate recommended-size action can apply that product's preferred proportions. Test tall, square, and wide chat with short messages, multiline messages, long names, and emotes. Test alert entrance/exit space and goal labels at minimum usable sizes. Cropping may hide intentional borders, shadows, or animations; it should never happen silently.

Prefer contain for game capture, slides, documents, and digital-art workspaces. Camera cover/cropping may be useful, especially in Portrait + community, but disclose and preview the lost edges. Guest feeds can contain their own letterboxing or nameplates, so inspect an actual feed before claiming a particular crop is appropriate. Never distort a face or pixel-art game simply to fill its box.

## Baseline previews and provider truthfulness

There is no single universal standard Twitch/StreamElements/Streamlabs overlay appearance. StreamElements permits chat theme, font, color, size, shadow, and layout changes; Streamlabs offers chat styles and appearance settings. A baseline should therefore be named **plain demo** or **illustrative baseline**, with fictional messages and events. It must not imply an authenticated provider connection or an exact provider-default rendering. [StreamElements chat setup](https://support.streamelements.com/hc/en-us/articles/18771535988370-Adding-a-Twitch-Chat-Overlay-to-your-Stream), [Streamlabs Chat Box setup](https://streamlabs.com/content-hub/post/chatbox-widget-setup)

Use dynamic DOM chat, alerts, and goals; illustrated or generated-code camera/game simulations; and clearly fictional guest feeds. Share & Create needs a relevant simulated app, presentation, or creative workspace, not the gameplay demo with a renamed label. Break scenes need real editable text. Product styles should execute genuine product preview code so typography, animation, frame construction, message flow, and aspect behavior remain faithful. A fixed screenshot is insufficient for testing these behaviors.

Alert layouts and animations also vary by provider and settings. The plain demo can explain placement, while a real provider URL is still required after import. [Streamlabs alert setup](https://streamlabs.com/content-hub/post/setting-up-your-streamlabs-alerts)

## Native export contract and remaining customer steps

| Role | Native OBS source / customer setup | Verification requirement |
| --- | --- | --- |
| PC gameplay | Game Capture; customer selects the game and confirms it renders. Game Capture's specific-window mode is not a replacement for non-game Window Capture. [OBS Game Capture](https://obsproject.com/kb/game-capture-source) | Preserve the existing successful Live-scene proof and regression geometries. |
| Shared app, reaction content, art workspace | Window Capture; export without a selected customer window. Customer opens the app, selects its window, checks cursor and capture behavior. [OBS Window Capture](https://obsproject.com/kb/window-capture-sources) | Import a native fixture in the isolated collection and verify its transform and visibility. Do not serialize a relabeled Game Capture. |
| Host camera / capture card | Video Capture Device; customer selects the hardware and supported resolution/FPS. Devices and unsupported modes can otherwise render blank. [OBS Video Capture](https://obsproject.com/kb/video-capture-sources) | Check crop, bounding mode, aspect ratio, and sizing with a known source. Real hardware selection remains manual. |
| Chat, alerts, goal | Browser Source; customer creates/configures the provider widget and pastes their own URL. Keep URLs blank in the shareable collection and provide the matching viewport dimensions. | Check independent viewport and transform sizes, source visibility, and setup-guide removal. A provider event test is a later customer step. |
| Remote guests | Separate Browser Sources; customer starts their provider session and adds each participant link. Do not include private links in fixtures, screenshots, or exported examples. | Verify each guest box independently; no claim of a real call or microphone setup from simulated preview alone. |
| Break message | Native Text, with the user's actual message and intended alignment. On Windows this is Text (GDI+). [OBS Text Sources](https://obsproject.com/kb/text-sources) | The message survives hiding setup guides; background and message remain visible while camera/capture start hidden. |

For Twitch guests, link the customer directly to [Stream Together setup](https://help.twitch.tv/s/article/stream-together). Its individual links are under Settings → Browser Sources. Each copied participant link goes into a separate OBS Browser Source. Twitch currently documents a 1920 × 1080 feed default and recommends entering an 800 × 600 browser viewport; treat that as provider-specific guidance, not a reason to force every guest box to that ratio. Confirm the resulting image before choosing contain or cover. Its audio options can duplicate call audio when both desktop capture and browser audio carry the call, so the customer must test their chosen audio route.

Source type names in this document are conceptual OBS capabilities. Serialize new fields from an actual native OBS fixture, and verify the imported result. Documentation alone does not prove a particular JSON shape works.

No working countdown is included in the text-based break presets. A future timer needs a tested Browser Source or separately verified packaged local HTML. Optional animated media needs a real Media Source and a portable-file strategy; [OBS Media Sources](https://obsproject.com/kb/media-sources) documents local file, looping, and activation behavior. Neither should be implied by a static title or progress goal.

## Editor accessibility and review cases

Dragging must have a non-drag alternative: editable X, Y, width, height, and click/tap nudge controls. Keyboard support is useful in addition to that alternative. [WCAG 2.2: Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)

Use predictable arrow nudges, larger modified nudges, clear selection, undo, and reset. StreamElements itself documents 1-pixel arrow moves and 10-pixel Shift-arrow moves, making these reasonable familiar choices. [StreamElements editor shortcuts](https://docs.streamelements.com/overlays/overlay-editor-shortcuts)

Play/Pause should stop all demo time, including CSS movement and iframe event generation. Respect reduced motion; pause when the page is hidden. Keep fictional chat/events bounded so a preview can run for a long time. Provide one-event buttons to inspect chat, alerts, and goals while paused. [WCAG: Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)

Review every arrangement with baseline and genuine product styles. Pay particular attention to long chat text, very small boxes, moving beyond canvas edges, resize handles at the outer edge, overlapping sources, hidden-source persistence, square/tall viewport changes, portrait camera crop, 4:3 capture preservation, guest aspect ratios, and break message persistence. Test screen content at realistic reading size rather than judging only a full-width desktop screenshot.

Defer vertical output, physical overhead/dual-camera layouts, automatic speaker switching, active guest invitations, functional countdowns, and media packaging until their source models and export/import paths are explicitly implemented and verified. The existing 16:9 proof should remain a release constraint while the finite layout inventory expands.
