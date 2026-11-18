# LuxeDrape Analog Silk Effects Engine (Part 3)

> **Location:** [`client/src/styles/effects.css`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/src/styles/effects.css) · [`client/src/lib/analogSilk.js`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/src/lib/analogSilk.js) · [`client/src/components/fx/AnalogSilk.jsx`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/src/components/fx/AnalogSilk.jsx) · [`client/public/assets/svg/`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/public/assets/svg/)

---

## 1. Architecture & Technical Discipline

1. **CSS First:** Scanlines, gradient sheen, risograph edge offsets, halftone patterns, and hover chromatic displacement run natively in CSS without main-thread frame loops.
2. **SVG Filters Mounted Once:** `<AnalogSilkDefs />` mounts reusable SVG distortion filters (`#ld-silk-ripple`, `#ld-crt-curvature`, `#ld-crt-tracking`, `#ld-glass-refract`) globally in [`App.jsx`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/src/App.jsx).
3. **One-Shot Canvas Processing:** Ordered 4×4 Bayer dithering (`renderOrderedBayerDither`) runs **once** on load at a capped `<= 420–640px` width into LuxeDrape's palette (`#211B1B`, `#682E3B`, `#C16B45`, `#E9DCC5`) — never continuously on full-resolution photography.
4. **Offscreen Pausing & Motion Safety:** `useOffscreenEffect()` and `observeOffscreenEffects()` attach `data-fx-offscreen="true"` via `IntersectionObserver` to pause offscreen CSS keyframe animations automatically. `@media (prefers-reduced-motion: reduce)` disables ambient motion, tracking pulses, chromatic layers, and hover turbulence.
5. **Control & Copy Isolation:** Distortion filters are scoped solely to `.ld-crt-frame__media`, `.ld-silk-displace__media`, and decorative rims—never text nodes, INR pricing, form inputs, or navigation buttons.

---

## 2. CSS Effects Reference

| Family | Classes | Underlying Tech | Intended Use |
| :--- | :--- | :--- | :--- |
| **CRT** | `.ld-crt-scanlines`, `.ld-crt-chromatic`, `.ld-crt-frame`, `.ld-crt-phosphor`, `.ld-crt-noise`, `.ld-crt-tracking.is-tracking` | `repeating-linear-gradient`, `mix-blend-mode` + `translate3d`, `#ld-crt-curvature`, `#ld-crt-tracking`, SVG noise | Selected campaign frames, editorial hover depth, decorative campaign tags, occasional transitions |
| **Silk** | `.ld-silk-satin`, `.ld-silk-weave`, `.ld-silk-pleats`, `.ld-silk-float`, `.ld-silk-displace`, `.ld-silk-mask` | Linear sheen animation, SVG repeat patterns (`woven-grain.svg`, `pleat-geometry.svg`), `#ld-silk-ripple`, CSS `clip-path` fallback | Lookbook dividers, drapery reveals, subtle campaign plates |
| **Print** | `.ld-riso-plate`, `.ld-print-halftone`, `.ld-print-dither`, `.ld-paper-grain` | Offset registration pseudos, `halftone-tile.svg`, `bayer-dither.svg`, `paper-grain.svg` | Archival sections, exhibition notes, quiet ground textures |
| **Glass** | `.ld-glass-optical`, `.ld-glass-refract-edge` | `backdrop-filter: blur(14px)`, specular rim gradient, `#ld-glass-refract` | Floating headers, translucent action shelves with solid fallback |

---

## 3. Original SVG Assets (`client/public/assets/svg/`)

- `woven-grain.svg` — Fine warp/weft mulberry-and-ink textile weave tile
- `pleat-geometry.svg` — Repeating vertical drape pleat curves with selvedge stitch rule
- `halftone-tile.svg` — Dual-channel Mulberry + Burnt Copper halftone dot screen
- `bayer-dither.svg` — 4×4 ordered matrix stipple overlay
- `paper-grain.svg` — `feTurbulence` cotton archival paper texture
- `monogram-watermark.svg` — LuxeDrape interlocking monogram & 4-point star atelier mark

---

## 4. JavaScript & React API

- **Capabilities & Safety:** `detectAnalogSilkCapabilities()` marks `.ld-no-svg-filters` / `.ld-no-backdrop` fallbacks cleanly on `<html>`; `prefersReducedMotion()` checks user motion preferences.
- **Lifecycle Observers:** `observeOffscreenEffects(root)` / `useOffscreenEffect()` toggle `data-fx-offscreen`.
- **Interactive Pulse:** `triggerTrackingPulse(el, durationMs)` fires a single short tracking shift on slide/campaign transitions.
- **Components ([`AnalogSilk.jsx`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/src/components/fx/AnalogSilk.jsx)):**
  - `<AnalogSilkDefs />` — global SVG `<defs>` registry
  - `<CampaignFrame variant="silk|crt|riso|glass" chromatic scanlines curvature>` — safe media showcase wrapper
  - `<MonogramWatermark />` — background architectural emblem
  - `<BayerDitherCanvas src maxWidth tone />` — one-shot palette-mapped ordered Bayer canvas with `.ld-print-dither` image fallback

