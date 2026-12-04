# Website brand icons

The owner's approved source is `public/images/SG logo/8ee83ffe50d615d161d7af76d95b6686.jpg`
(280 × 280). The original JPEG is preserved. Derived assets retain the complete
artwork, colors and background; they are resized, not redrawn or cropped.

`public/brand/` contains the multi-resolution ICO (16, 24, 32, 48, 64, 128, 256 px),
16/32/48 px PNG favicons, a 180 px Apple touch icon, and 96/192 px interface logos.
The shared HTML head includes versioned favicon links; `/favicon.ico` also serves
the conventional fallback. Increment the URL version when replacing the artwork.

The brand icon replaces the generic computer on **My Senergy**, **About Senergy**,
their window title bars, Start menu entries and running taskbar buttons. It also
appears on the **Start button**, welcome heading and classic page header. Store,
builder and utility icons retain their distinctive function-specific artwork.
Decorative images have empty alt text; existing link/button labels remain accessible.

Regenerate from the original file, from `LandingPage`:

```powershell
..\.venv\Scripts\python.exe scripts\build-brand-icons.py
```

December 4, 2026 validation: all 64 existing tests passed with loopback access;
desktop and 390 px phone browser review passed; logo images loaded, welcome/Start
interactions worked, and no browser console errors were observed. The browser
automation extension overlays its own temporary tab badge, so favicon asset and
HTML-link verification is performed directly over HTTP as well.
