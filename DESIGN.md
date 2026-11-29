# Pendulum Design System

## Visual Direction
- **Hero Preservation:** `Hero.tsx` and `PendulumScene.tsx` retain the signature light lavender/sky radial canvas, faint grid, Three.js glass pendulum bob with violet core, and floating glass badges.
- **Below-Hero Surfaces:** Spacious light SaaS layout (`#F8FAFC` canvas, `#FFFFFF` cards, `#E8ECF3` borders) paired with high-contrast dark ink (`#20243A` primary, `#505D72` / `#64748B` secondary).
- **Mode Accents (WCAG AA Verified):**
  - **Voice with Career:** `#635BDB` (`violet-600`) primary, `#5046C7` (`violet-700`) hover/text.
  - **Voice with Content:** `#11846E` (`tealbrand-600`) primary filled buttons/active tabs (4.68:1+ contrast with `#FFFFFF`), `#106959` (`tealbrand-700`) text accent.
  - **Highlight Accent:** `#FFB547` (`amberbrand-400`) / `#D97706` (`amber-600`).

## Craft Rules
- Minimum `12px` (`text-xs`) for all interactive and content-bearing labels/badges.
- Minimum `4.5:1` contrast for all body text, button labels, and input placeholders (`#64748B` placeholder ink).
- Flat internal card hierarchy using `1px` dividers and generous spacing rather than nested bordered cards.
- Offset elevation shadows (`shadow-md`, `shadow-card`) rather than zero-offset neon halos on interactive controls.
