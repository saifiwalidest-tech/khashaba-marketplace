# KHASHABA Design System (UI/UX Pro Max Standard)

## 1. Semantic Color Tokens
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--color-forest` | `#173F35` | Primary brand headers, primary CTAs, dark-mode surfaces |
| `--color-green` | `#4C956C` | Eco-impact highlights, active states, secondary actions |
| `--color-wood` | `#BA824A` | Wood material accent, primary shimmer CTAs, focus rings |
| `--color-beige` | `#F5F1E8` | Light-mode canvas background |
| `--color-charcoal` | `#252D2A` | Primary body text (light mode) & card surfaces (dark mode) |

## 2. Typography & RTL/LTR
- **Arabic:** `Cairo` (Headings/UI) & `Tajawal` (Body copy), `dir="rtl"`
- **French / English:** `Inter`, `dir="ltr"`

## 3. Accessibility & Interaction Rules (Priority 1–3)
- **Focus Visibility:** Global `:focus-visible` `2px solid #BA824A` ring.
- **Reduced Motion:** Global `@media (prefers-reduced-motion: reduce)` disables continuous animations.
- **ARIA Labels:** All icon-only controls (`Navbar`, `AIModal`, `Toast`, `Products`) include descriptive `aria-label` and `aria-expanded` attributes.
- **Toast Feedback:** Accessible `role="status"` / `aria-live="polite"` toast stack replaces blocking browser `alert()` dialogs.
- **Performance:** Route-level `React.lazy` + `Suspense` code-splitting and `loading="lazy" decoding="async"` on marketplace imagery.
