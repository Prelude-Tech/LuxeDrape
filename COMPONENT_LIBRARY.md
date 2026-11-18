# LuxeDrape Tactile Interface Component Library (Part 5)

> **Stylesheet:** [`client/src/styles/components.css`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/src/styles/components.css) · **React Components:** [`client/src/components/ui/LuxeUI.jsx`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/src/components/ui/LuxeUI.jsx) · **Loaders:** [`LoadingSpinner.jsx`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/src/components/ui/LoadingSpinner.jsx) · [`SkeletonCard.jsx`](file:///C:/Users/asus/.gemini/antigravity-ide/scratch/Catalog%20Application/client/src/components/ui/SkeletonCard.jsx)

---

## 1. Button Hierarchy & Interaction States

Every `SilkButton` (`.ld-btn`) guarantees **≥ 44px height**, clean `6px` corners (avoiding excessive pill shapes), visible Burnt Copper focus rings, travelling satin hover/tap reflection, inset pressed compression, disabled opacity, and inline `SilkRibbonLoader` loading feedback.

| Variant | Class / Prop | Background | Text | Behaviour |
| :--- | :--- | :--- | :--- | :--- |
| **Primary** | `.ld-btn--primary` | `#682E3B` Mulberry satin | `#FFFCF6` (`10:1` AAA) | Travelling satin highlight on hover/active, deep seam compression on press |
| **Secondary** | `.ld-btn--secondary` | `#E9DCC5` Ivory woven ground | `#682E3B` (`7.6:1` AAA) | Border `#682E3B`, subtle woven texture background, recessed ivory press state |
| **Accent** | `.ld-btn--accent` | `#C16B45` upper sheen into `#964827` base | `#FFFCF6` (`≥ 6.0:1` AA) | Uses contrast-verified Burnt Copper satin tone so white copy meets WCAG AA cleanly |
| **Outline** | `.ld-btn--outline` | Transparent | Surface heading (`#682E3B` / `#FFFCF6`) | Border `#B98283` Dusty Rose, soft silk sheen wash on hover/tap |

---

## 2. Core Interface Primitives

- **Navigation (`.ld-nav-link`):** Editorial uppercase `Manrope` links (`min-height: 44px`) with animated slanted pleat underline indicator (`Mulberry -> Burnt Copper`).
- **Tactile Cards (`.ld-tactile-card`):** Soft fabric shadows, crisp borders, hover lift, and `:active` scale compression on `@media (hover: none)` touch devices.
- **Inputs (`SilkInput` / `.ld-input`):** Clean untextured `#FFFCF6` recessed ivory fields (`min-height: 44px`), accessible placeholder contrast, `#682E3B` focus border with soft Burnt Copper halo, and `aria-invalid` error messaging.
- **Dropdowns (`SilkDropdown` / `.ld-dropdown-panel`):** Satin gradient listbox with `Escape` and outside-click dismissal, `44px` menu rows, and active monogram mark.
- **Modals (`SilkModal` / `.ld-modal-backdrop`):** Translucent blurred backdrop paired with subtle woven-grain ivory dialog frame, `Escape` support, and `44×44px` close button.
- **Tabs (`SilkTabs` / `.ld-tablist`):** ARIA `tablist` supporting `ArrowLeft`/`ArrowRight` keyboard switching with Mulberry active indicator.
- **Badges (`WovenBadge` / `.ld-woven-badge`):** Sewn selvedge-tag aesthetic (`4px` corners + dashed stitched inner edge) rather than pills.
- **Loaders (`LoadingSpinner`, `SkeletonCard`):** Flowing SVG silk ribbon wave animation (`.ld-silk-loader-path`) and warm Ivory satin shimmer (`.ld-silk-skeleton`).
- **Floating Panel (`SilkCartPanel` / `.ld-cart-panel`):** Mulberry satin floating selection/cart drawer with tabular mono counter badge.
- **Tooltip (`SilkTooltip` / `.ld-tooltip`):** Translucent Ink surface (`rgba(33, 27, 27, 0.92)`) accessible via mouse hover, keyboard focus, AND touch tap toggle.

