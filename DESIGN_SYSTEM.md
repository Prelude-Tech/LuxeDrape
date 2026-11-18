# LuxeDrape Global Design System (Part 2)

> **Source of Truth:** [`client/src/styles/tokens.css`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/src/styles/tokens.css) · [`client/src/index.css`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/src/index.css) · [`client/index.html`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/index.html)

---

## 1. Colour Palette & Proportion Law

**No fourth dominant colour may be introduced.** Every surface, interactive control, and status indicator derives strictly from this three-anchor + neutral family:

| Role | Token | Hex | Target Share | Usage |
| :--- | :--- | :--- | :---: | :--- |
| **Secondary (Ground)** | `--ld-ivory` | `#E9DCC5` | **50%** | Main backgrounds, cards, surfaces, editorial layouts |
| **Primary (Brand)** | `--ld-mulberry` | `#682E3B` | **30%** | Brand backgrounds, primary buttons, headings, navigation details |
| **Supporting Neutrals** | `--ld-ink`, `--ld-soft-white`, `--ld-warm-grey`, `--ld-dusty-rose`, `--ld-olive` | `#211B1B`, `#FFFCF6`, `#A69D90`, `#B98283`, `#777B50` | **15%** | Deep copy ink, cream elevated cards, botanical/rose/grey accents |
| **Accent (Restrained)** | `--ld-copper` | `#C16B45` | **5%** | Accent highlights, editorial annotations, active ticks, restrained CTAs |

### Palette Restraint Rules
- **Avoid generic gradients everywhere.** Prefer flat archival grounds (`#E9DCC5`, `#FFFCF6`), deep Ink/Mulberry blocks (`#211B1B`, `#682E3B`), and hairline separations over gradient fills.
- **Burnt Copper stays at ≤ 5%.** When a page fills with copper buttons or borders, contrast collapses and luxury warmth turns loud. Reserve Burnt Copper for single focal callouts, active state markers, and small typographic annotations.

---

## 2. WCAG AA Contrast Matrix & Surface Variations

Light and dark surfaces are scoped cleanly via `[data-surface="light"]`, `[data-surface="dark"]`, and `[data-surface="mulberry"]` (or helper classes `.ld-surface-light`, `.ld-surface-dark`, `.ld-surface-mulberry`).

### Light Editorial Surface (`[data-surface="light"]` — Default)
- **Ground:** `--ld-ivory` (`#E9DCC5`) / Elevated Card `--ld-soft-white` (`#FFFCF6`)
- **Primary Ink:** `--ld-ink` (`#211B1B`) — ~12.2:1 on `#E9DCC5` (AAA)
- **Heading Ink:** `--ld-mulberry` (`#682E3B`) — ~7.6:1 on `#E9DCC5`, ~10.0:1 on `#FFFCF6` (AAA)
- **Muted / Meta Ink:** `--ld-grey-ink` (`#645B51`) instead of raw `#A69D90` on light paper to ensure ≥ 4.9:1 AA contrast for small captions and codes.
- **Copper Annotation Ink:** `--ld-copper-ink` (`#8E4322`) instead of raw `#C16B45` for readable body/meta text on Ivory (≥ 5.4:1 AA).
- **Accent CTA Background:** `--ld-copper-deep` (`#964827`) with `#FFFCF6` text (≥ 6.2:1 AA), reserving raw `#C16B45` for large display accents, hairlines, or `#211B1B` ink fills.

### Dark Editorial Surfaces (`[data-surface="dark"]` & `[data-surface="mulberry"]`)
- **Ink Monitor Surface (`dark`):** Ground `#211B1B`, Elevated `#2C2424`, Ink `#FFFCF6`, Heading `#E9DCC5`, Muted `#CFC5B7`, Copper annotation `#E2A284`.
- **Mulberry Atelier Surface (`mulberry`):** Ground `#682E3B`, Elevated `#7E3C4B`, Recessed `#4F212B`, Ink `#FFFCF6`, Heading `#E9DCC5`, Muted `#E3D6C3`.

---

## 3. Typography Rules

Loaded globally in [`client/index.html`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/index.html):

| Role | Family | Fallback Stack | Responsive Tokens | Usage Rules |
| :--- | :--- | :--- | :--- | :--- |
| **Display** | `Instrument Serif` | `Georgia, 'Times New Roman', serif` | `--text-display-xl` (`clamp(2.75rem, 5.2vw + 1rem, 5.25rem)`) down to `--text-display-sm` | Hero headlines, editorial statements, collection/garment titles. Mix regular and italic deliberately; keep tight `-0.025em` tracking and weight `400`. |
| **Interface** | `Manrope` | `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif` | `--text-body-lg`, `--text-body` (`16px`), `--text-body-sm` (`14px`) | Navigation, body copy, forms, buttons, descriptions. Generous `1.6` line height for readability. |
| **Metadata** | `IBM Plex Mono` | `ui-monospace, SFMono-Regular, Menlo, monospace` | `--text-meta` (`clamp(0.75rem, ...)`), `--text-micro` (`11px`) | Product SKUs/codes, INR `₹` pricing (`tabular-nums`), weave tags, campaign stamps, admin timestamps. Always tabular numbers. |

---

## 4. Spacing, Radii, Shadows & Borders

### 4px Spacing Scale
`--space-1` (`4px`), `--space-2` (`8px`), `--space-3` (`12px`), `--space-4` (`16px`), `--space-5` (`20px`), `--space-6` (`24px`), `--space-8` (`32px`), `--space-10` (`40px`), `--space-12` (`48px`), `--space-16` (`64px`), `--space-20` (`80px`), `--space-24` (`96px`), `--space-32` (`128px`).

### Corner Radii
- `--radius-sm`: `6px` — inputs, primary/accent buttons, tabular chips
- `--radius-md`: `12px` — garment cards, admin panels
- `--radius-lg`: `20px` — feature containers, modal drawers
- `--radius-editorial`: `28px` — campaign frames, lookbook plates
- `--radius-pleat`: `28px 6px 28px 6px` — occasional asymmetrical pleat silhouette (restrained use)

### Shadow Primitives
1. **Fabric Ambient (`--shadow-fabric` / `--shadow-fabric-hover`):** Soft, warm Ink/Mulberry multi-stop lift mimicking folded heavy silk.
2. **Satin Highlight (`--shadow-satin`):** Subtle top-edge inner cream sheen (`rgba(255, 252, 246, 0.72)`) + lower weave edge.
3. **Recessed Input (`--shadow-recessed`):** Subtle inward impression for text fields, filters, and search wells.
4. **Layered Glass (`--shadow-glass`):** Ambient depth combined with hairline specular rim for `.ld-glass-light` / `.ld-glass-dark`.

### Borders
- **Hairline (`--border-hairline`):** `1px solid var(--surface-border)` — primary card & grid dividers.
- **Editorial (`--border-editorial`):** `1px solid var(--surface-border-strong)` — active focus plates and showcase frames.
- **Irregular Selvedge (`--border-irregular` / `.ld-selvedge-rule`):** Fine dashed Mulberry hairline used sparingly for lookbook notes, pleat guides, and receipt/spec separations.

---

## 5. Visual Reference Calibration

Aligned with the studio editorial reference:
- **Top Atelier Ribbon:** Full-bleed Mulberry Wine (`#682E3B`) utility/announcement bar (`--ld-mulberry`) framing the warm Antique Ivory (`#E9DCC5`) canvas below.
- **High-Contrast Mixed Display:** Oversized `Instrument Serif` headlines mixing crisp upright display capitals with expressive italic connective words (`...in Your *Own* Story`) in Mulberry Wine / Ink.
- **Subtle Monogram Watermark:** Architectural large-scale background monogram/emblem (`--ld-watermark-ink`, ~5.5% opacity) behind hero photography—adding depth without competing with the draped subject.
- **Disciplined Navigation & Actions:** Clean single-row spaced `Manrope` navigation links, crisp `IBM Plex Mono` editorial index markers (`01 ———— 03`), and structured low-radius (`0px–6px`) Mulberry Wine primary CTAs with generous surrounding negative space.

