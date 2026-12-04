# Website brand icons

The owner's approved source is `public/images/SG logo/8ee83ffe50d615d161d7af76d95b6686.jpg`
(280 × 280). The original JPEG is preserved.

The owner's December 4 refinement removes the cream outer square and rounded
corners. Two context-specific versions share the SG window, blue chat bubble and
mint backdrop:

- `public/brand/sg-circle-master.png`: transparent circular cutout edited with
  the built-in image generation tool, exported to the favicon and touch icons.
  The cream **inside** the chat window stays; the outer cream box is removed.
- `public/brand/sg-desktop.svg`: a native 32-pixel SVG adaptation matching the
  other desktop icons. It uses a stepped mint circle, square window frame,
  bitmap SG lettering and a hard shadow; no rounded tile or CSS border radius.

`public/brand/` contains the multi-resolution ICO (16, 24, 32, 48, 64, 128, 256 px),
16/32/48 px PNG favicons, a 180 px Apple touch icon, and 96/192 px circular exports.
The shared HTML head includes versioned favicon links; `/favicon.ico` also serves
the conventional fallback. Increment the URL version when replacing the artwork.

The brand icon replaces the generic computer on **My Senergy**, **About Senergy**,
their window title bars, Start menu entries and running taskbar buttons. It also
appears on the **Start button**, welcome heading and classic page header. Store,
builder and utility icons retain their distinctive function-specific artwork.
Decorative images have empty alt text; existing link/button labels remain accessible.

Regenerate raster sizes from the saved circular master, from `LandingPage`:

```powershell
..\.venv\Scripts\python.exe scripts\build-brand-icons.py
```

December 4, 2026 validation: the initial integration passed all 64 existing tests
and desktop/phone review. The refinement also passed all 64 tests and desktop visual review: all nine
rendered brand images loaded with pixelated rendering and zero border radius;
the welcome window opens correctly and no console errors were observed. Direct
HTTP checks verify revised favicon links on `/`, `/store`, `/stream-setup`,
`/about` and `/claim`, plus successful ICO/PNG/SVG responses and alpha-transparent
corners. The browser automation extension overlays its own temporary tab badge,
so favicon asset and HTML-link verification is performed directly over HTTP.

## Image-edit prompts and provenance

Built-in image tool, background-extraction edit of the supplied original JPEG:

> Remove ONLY the outer cream square background outside the pale mint circular
> disc, leaving actual alpha transparency in all four corners and beyond the
> disc. Retain the full mint circle, retro blue chat.exe window, navy SG lettering,
> three-dot chat bubble, inner cream window face, proportions and colors. Output
> a centered circular favicon master on a transparent square canvas. No outer
> rectangle, rounded rectangle, new text or extra artwork.

Cleanup pass used the first cutout as its edit target:

> Clean the alpha edge: remove stray white or colored flecks outside the mint
> disc and extraction remnants. The mint disc meets transparency at a circular
> edge without a perimeter stroke, border, glow or fringe. Preserve the SG
> letters, chat.exe window, blue speech bubble, interior cream face, composition
> and colors. Single circular logo, approximately 5% transparent margin.

The desktop SVG was authored directly in the existing code-native icon style.
Pillow only exports the saved raster master at the required sizes and ICO format;
regeneration does not call an image API or modify the original JPEG.
