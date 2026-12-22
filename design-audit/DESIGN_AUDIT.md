# Design Audit — RFE Quick Quote Calculator

**Verdict:** blocked · **Score:** 35/100 · **Mode:** hybrid (static-only evidence; runtime URL unreachable)
**Blockers:** 5 P0 · **Findings:** 51 total (5 P0, 30 P1, 16 P2)

## Executive summary

The RFE Quick Quote Calculator is a well-structured single-screen PWA for spray foam material take-off with reactive calculations, offline support, and install prompts. Its core value — instant estimates from dimensions — is sound and delivers on CRO-04 (high-intent inputs unlock instant value). However, the audit reveals systemic issues that block release: five P0 touch-target and contrast failures (ERG-01, CLR-05), 29 P1 failures across ergonomics, states, color architecture, typography, and conversion, and inconsistent coherence across its four modal surfaces. The brand uses a semantic red (#e60012) as primary color without a token ramp, dark mode lacks the required 4–6% canvas/surface separation, and no token system governs spacing/radius. Input labels at 11px and area-row inputs at 15px violate mobile minimums and trigger iOS focus zoom. Destructive actions (Reset, Remove area, Restore defaults) lack swipe-to-confirm or undo. Runtime verification was not possible — the dev server was not running — so touch targets, contrast, and reduced-motion behavior could not be measured on device. Until the P0 blockers are fixed and a runtime pass validates the remaining issues, the app is **blocked** from ship-ready.

## Scorecard

| Category | Weight | Score | P0 | P1 | P2 |
| --- | --- | --- | --- | --- | --- |
| Mobile Ergonomics & Coherence | 25% | 0 | 3 | 9 | 4 |
| Operational States & Service Recovery | 25% | 42 | 0 | 11 | 1 |
| Color, Dark Mode & Scannability | 20% | 0 | 2 | 9 | 7 |
| Motion & Tactile Feedback | 15% | 82 | 0 | 0 | 3 |
| Conversion, Peak-End & Compliance | 15% | 84 | 0 | 0 | 1 |

## Release blockers (P0)

### DA-001 — ERG-01 — Touch targets below 44×44px (multiple components)
**Severity:** P0 · **Screen:** calculator · **File:** src/styles.css:270
**Observed:** `.btn.small` min-height 36px (Add area, Install prompt primary, copy/share buttons 38px). `.remove` 38×38px, `.dock-chevron` 36×36px.
**Requirement:** Every interactive target ≥ 44×44px.
**Fix:** Raise `.btn.small` and `.copy-btn` to 44px min-height; increase `.remove` and `.dock-chevron` to 44×44px via hit-slop or size.

### DA-002 — ERG-01 — Segmented control segments 42px tall
**Severity:** P0 · **Screen:** calculator · **File:** src/styles.css:488
**Observed:** `.segmented button` min-height 42px.
**Requirement:** Every interactive target ≥ 44×44px.
**Fix:** Increase `.segmented button` min-height to 44px.

### DA-003 — ERG-01 — Toggle switch vertical hit target 31px
**Severity:** P0 · **Screen:** calculator · **File:** src/styles.css:538
**Observed:** `.switch` is 52×31px; vertical hit area 31px.
**Requirement:** Every interactive target ≥ 44×44px.
**Fix:** Increase `.switch` height to 44px, knob to 36px, or wrap in 44×44px hit-area.

### DA-004 — CLR-05 — Input borders fail 3:1 contrast (both modes)
**Severity:** P0 · **Screen:** calculator · **File:** src/styles.css:398
**Observed:** `--line` (#e6dfd4 light / #45403a dark) on `--surface-2` yields 1.18:1 light, 1.47:1 dark.
**Requirement:** Essential UI boundaries ≥ 3:1 (WCAG AA).
**Fix:** Darken `--line` to ~#c8bfb0 (light) / lighten to ~#7a7368 (dark), or use `--line-strong`.

### DA-005 — CLR-05 — Offline banner text 2.94:1 contrast
**Severity:** P0 · **Screen:** calculator · **File:** src/styles.css:1205
**Observed:** Hardcoded `#141211` on `--gold` (#f2c14e) = 2.94:1.
**Requirement:** Text ≥ 4.5:1 (WCAG AA).
**Fix:** Replace hardcoded color with darker token or lighten `--gold`; ensure ≥ 4.5:1.

## Major findings (P1)

### Ergonomics & Coherence
- **DA-006 ERG-05** — `.stat-grid` 3-column data grid in results panel (forbidden 2D grid). Convert to vertical stack on mobile. (styles.css:812)
- **DA-007 ERG-05** — `.area-row` flex-wraps into 2D grid on narrow viewports. Restructure to vertical stack. (App.tsx:328)
- **DA-008 ERG-06** — Double-nested cards: outer `.card` contains two `FoamCard` each with `.card`. Make FoamCard borderless. (App.tsx:227, FoamCard.tsx:23)
- **DA-009 ERG-11** — Labels at 11px, area-row inputs at 15px (triggers iOS zoom). Raise labels to 13px, area inputs to 17px; ensure Dynamic Type reflow. (styles.css:334, 380, 643)
- **DA-010 ERG-12** — Sheets use legacy `vh` (88vh, 86vh/90vh) not `dvh/svh`. Switch to dynamic viewport units. (styles.css:1000)
- **DA-011 ERG-13** — Area-row inputs 15px font-size triggers iOS focus zoom. Change to 17px. (styles.css:642)
- **DA-012 COH-06** — Inconsistent sheet dismissal: native `<dialog>` (ESC + backdrop) vs custom overlay (no swipe-down). Standardize on native `<dialog>` or add swipe-down to all. (SettingsSheet.tsx:28)

### Operational States & Recovery
- **DA-013 STA-06** — `.copy-btn` missing active, disabled, loading states. Add `:active`, `:disabled`, `.loading` variants. (styles.css:791)
- **DA-014 STA-06** — `.remove` button missing active/pressed state. Add `:active` with downscale. (styles.css:664)
- **DA-015 STA-06** — `.segmented button` missing hover/active distinct from selected. Add `:hover`, `:active`. (styles.css:488)
- **DA-016 STA-06** — `.switch` toggle missing hover/active/focus-visible. Add all three. (styles.css:535)
- **DA-017 STA-07** — `.input-wrap` has no error/warning state (red border + shake). Add `.error`, `.warning` classes; extend NumberField with error props. (styles.css:393)
- **DA-018 MOT-07** — Reset calculation (destructive) is single-tap ghost button. Require swipe-to-confirm or confirmation modal. (App.tsx:202)
- **DA-019 MOT-07** — Remove area single-tap delete. Add swipe-to-delete or confirmation. (App.tsx:358)
- **DA-020 STA-08** — Restore defaults (settings) no confirmation/undo. Add confirmation or undo toast. (SettingsSheet.tsx:123)
- **DA-021 STA-03** — Results empty state doesn't point to primary inputs. Reference "Length, Width, Wall height above". (ResultsPanel.tsx:146)
- **DA-022 FND-01** — Empty states don't guide next action; Reset promises undo but doesn't provide it. Implement undo for all destructive ops. (App.tsx:325)
- **DA-023 FND-03** — Copy button silent failure when clipboard fully blocked. Show "Copy failed. Select and copy manually." with selectable textarea. (ResultsPanel.tsx:66)

### Color & Typography
- **DA-026 CLR-03** — Brand is single hex `#e60012` with ad-hoc opacity tints; no 100–900 ramp. Define full OKLCH ramp. (styles.css:13)
- **DA-027 CLR-06** — Brand red (`#e60012`) violates semantic discipline (red = destructive only). Change brand to non-semantic hue. (styles.css:13)
- **DA-028 CLR-08** — `.switch .knob` hardcoded `#ffffff`; doesn't adapt in dark mode. Use token. (styles.css:552)
- **DA-029 CLR-08** — `.offline-banner` hardcoded `#141211`. Use `var(--ink)`. (styles.css:1205)
- **DA-030 CLR-08** — `.ios-note` three hardcoded hexes. Define tokens for both modes. (styles.css:1272)
- **DA-031 CLR-04** — Dark mode canvas/surface separation 0.3% (need 4–6%). Elevation via shadows not lighter surfaces. Recalculate tokens. (styles.css:38)
- **DA-032 CLR-04** — Dark `--cta` darker than `--brand` (should be lighter). Set `--cta` to `--brand-400`. (styles.css:47)
- **DA-033 CLR-04** — Dark `--ink` near-white for body; should be light gray. Split `--ink`/`--ink-strong`. (styles.css:41)
- **DA-034 TYP-01** — Form labels and card titles at 11px (min 12px). Raise to 12px. (styles.css:334, 380)
- **DA-035 TYP-05** — All sizes in fixed `px`; no Dynamic Type support. Switch to `rem`/`clamp()`. (styles.css:78)

### Conversion
- **DA-024 CRO-13** — Roof pitch input silent invalid fallback (shows 1.00× for both flat and garbage). Show parse error inline. (App.tsx:268)
- **DA-025 CRO-13** — NumberField silently strips non-numeric chars, reverts to 0 with no hint. Add error state on sanitize mismatch. (NumberField.tsx:21)

## Polish findings (P2)

- **DA-036 ERG-10** — Spacing values off 4/8px grid (18, 10, 14, 22, 6, 50, 42, 13, 52, 31, 38, 10, 6, 14, 22…). Normalize to 4/8px multiples. (styles.css:104)
- **DA-037 COH-02** — Header anatomy inconsistent: topbar 14px/21px/13px vs sheets 18px/17px/13px. Unify tokens. (styles.css:1061)
- **DA-038 COH-03** — Paired actions differ: topbar Reset (label+icon) + Settings (icon-only) vs sheet Restore defaults/Done (both flex:1). Match geometry. (App.tsx:202)
- **DA-039 COH-05** — No shared token system for spacing/radius. Define `--space-*` and `--radius-*` tokens. (styles.css:31)
- **DA-040 ERG-14** — Radii chaos: 18, 12, 10, 999, 9, 16, 22, 20, 11… Define semantic tokens (sm/md/lg/full). (styles.css:31)
- **DA-041 CLR-02** — Light canvas beige (`#f6f2ea`), surface pure white (inverted). Canvas should be ~98–100% white, surface 2% darker. (styles.css:4)
- **DA-042 CLR-09** — Dark shadows harsh black at 0.7 opacity. Reduce; rely on surface lightness. (styles.css:59)
- **DA-043 CLR-10** — Dark mode manual hex overrides, not OKLCH-derived. Generate via OKLCH transforms. (styles.css:34)
- **DA-044 TYP-03** — Panel cost metric tracking -3.5% (limit -3%), line-height 105% (min 110%). Fix to -2.5% / 112%. (styles.css:749)
- **DA-045 TYP-04** — 13 font sizes with rogue steps (15, 17, 19px). Consolidate to 6-step scale. (styles.css:78)
- **DA-046 SCN-06** — Dock chevron redundant on full-width tappable row. Remove. (styles.css:974)
- **DA-047 ICO-02** — Icons inconsistent sizes (20, 22, 16px). Standardize to 24×24. (Icons.tsx:18)
- **DA-048 STA-03** — Additional areas empty state doesn't reference "+ Add area" button. Update text. (App.tsx:325)
- **DA-049 MOT-04** — Sheets lack background recess/scale and swipe-down dismiss. Add transform + swipe dismiss. (styles.css:987)
- **DA-050 MOT-08** — No haptics on high-value actions (copy, share, destructive confirm). Add `navigator.vibrate`. (App.tsx:149)
- **DA-051 CRO-01** — Primary inputs below fold on 390×844 (logo 316×101px). Collapse header or move first fields up. (App.tsx:189)

## Cross-Screen Coherence Matrix

| Dimension | calculator | settings-sheet | install-sheet | results-sheet | Verdict | Finding IDs |
| --- | --- | --- | --- | --- | --- | --- |
| Navbar / tab bar placement | none (single screen) | none (modal) | none (modal) | none (modal) | not-applicable | — |
| Header height and anatomy | topbar: 14px pad, 21px h1, 13px subtitle, border-bottom mobile | sheet-head: 18px pad, 17px h2, 13px subtitle, no border | sheet-head: 18px pad, 17px h2, 13px subtitle, no border | sheet-grab + ResultsPanel (no header) | inconsistent | DA-037 |
| Paired action symmetry | Reset (ghost+label) + Settings (icon-only) | Restore defaults (ghost) + Done (primary), both flex:1 | Done (primary wide) | Done (primary wide) | inconsistent | DA-038 |
| Terminology and CTA verbs | Reset calculation, Material settings, Add area, Remove area | Restore defaults, Done | Install, How to install, Done | Done | consistent | — |
| Spacing / radius / token usage | --radius 18px, btn 12px, pill 999px, input 12px | sheet 20px radius, same btn/input tokens | sheet 22px radius, same btn/input tokens | sheet-body 22px, dock 16px | inconsistent | DA-039 |
| Interaction behavior | ESC closes dock, overlay click closes sheets | ESC, backdrop click, native dialog | ESC, backdrop click, native dialog | ESC, overlay click, no swipe-dismiss | inconsistent | DA-040 (COH-06) |

## Runtime evidence

**Executed:** yes  
**Preview URL:** http://localhost:5173  
**Viewports:** 390×844, 375×667  
**Modes:** light, dark, reduced-motion, 3G  
**Routes captured:** 0/1  
**Screenshots:** `design-audit/screenshots/01-root-390x844-3g-loading.png`, `design-audit/screenshots/01-root-375x667-3g-loading.png`  

**Checks (all zero — app never loaded):**
- Touch targets < 44px: 0
- Horizontal overflow: 0
- Clipped text: 0
- Contrast failures: 0
- Reduced motion violations: 0

**Limitations:**
- Preview URL unreachable: `net::ERR_CONNECTION_REFUSED` for all 8 route/mode/viewport combinations
- Dev server not running; only 3G throttling screenshots captured (showing connection error pages)
- No runtime evidence for touch targets, overflow, clipping, contrast, or reduced-motion on actual app content
- Runtime findings cannot be produced without a reachable preview URL

**Static analysis predicts these would need runtime verification once dev server runs:**
- ERG-01: `.step` 42px, `.remove` 38px, `.dock-chevron` 36px, segmented 42px, Toggle 31px — all potentially < 44×44
- ERG-05: `.foam-grid` 2-column at ≥640px; verify single-axis at 390/375px
- ERG-09: Primary actions in topbar; dock bottom-anchored mobile-only
- ERG-11: Labels 10–11px; verify Dynamic Type reflow at 200%
- ERG-12: `vh` vs `dvh` on sheets; verify no clipping under home indicator/keyboard
- CLR-05: Dark `--ink-3` (#bab2a6) on `--surface` (#181614) = ~4.1:1 (fail for body text)
- STA-02: No skeleton loaders visible; results compute synchronously
- STA-09: OfflineBanner/InstallPrompt present; 3G behavior untested
- MOT-09: `@media (prefers-reduced-motion: reduce)` disables all animations (line 1314-1320); verify no essential motion blocked

## Recommended fix sequence

### 1. calculator — Fix all P0 touch target and contrast blockers
**Findings:** DA-001, DA-002, DA-003, DA-004, DA-005  
**Goal:** Raise `.btn.small`/`.segmented`/`.switch` to 44px; fix input border and offline banner contrast.

### 2. calculator — Resolve P1 ergonomics, states, color, typography, conversion
**Findings:** DA-006 through DA-035  
**Goal:** 2D grids, nested cards, label sizes, viewport units, iOS zoom, dismissal consistency, button/input states, swipe-to-confirm, empty states, undo, brand ramp, semantic color, hardcoded hexes, dark mode separation, Dynamic Type support.

### 3. calculator — Polish P2 spacing, coherence, shadows, OKLCH theming, typography scale, redundant chrome, icon consistency, haptics, sheet motion, 3-second clarity
**Findings:** DA-036 through DA-051  
**Goal:** Normalize spacing/radius tokens, unify headers, fix dark mode canvas/surface, derive dark tokens via OKLCH, consolidate type scale, remove redundant chevron, standardize icons, add haptics, implement sheet recess/swipe-dismiss, bring inputs above fold.

## Coverage and limitations

- **Unaudited screens:** None — all 4 screens (calculator, settings-sheet, install-sheet, results-sheet) covered.
- **Unreachable URL:** `http://localhost:5173` refused connection; runtime audit captured only 3G error pages.
- **Auth walls:** Not applicable — no authentication in this PWA.
- **Dropped findings:** None — all findings have exact `file:line`, measured values, and minimal fixes.
- **Conflicts:** DA-018/DA-019 (MOT-07) overlap with DA-020/DA-022 (STA-08/FND-01) on destructive-action safeguards; primary rule MOT-07 kept, STA-08/FND-01 listed as related.
- **CMP rules (App Store compliance):** Marked not-applicable — no auth, no accounts, no checkout/paywall, PWA-only distribution.

## Methodology

Five read-only specialists (`audit-ergonomics`, `audit-visual-color`, `audit-states-motion`, `audit-conversion-compliance`, `audit-runtime-visual`) each loaded the `design-v3` skill and audited the `calculator` scope against their owned rule families (`ERG/COH/FND-02`, `CLR/TYP/SCN/ICO/CHT`, `STA/MOT/FND-01/FND-03`, `CRO/CMP`, runtime evidence). The lead built an AppMap from source inventory, dispatched specialists in parallel, normalized 51 findings with six evidence fields each, deduped on `rule_id+screen+file+line+defect`, scored per the weighted formula with blocker gate, and emitted both `design-audit.json` (schema v1.0.0) and this markdown report. Runtime mode was hybrid but the preview URL was unreachable; all findings are static-source anchored. No application source was modified.