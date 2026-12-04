# WCAG 2.2 Level AA & Screen Reader Readiness Playbook

Use this reference for `/ux-audit full`, `/ux-audit wcag`, and `/ux-audit sr`.
Evaluate strictly against **WCAG 2.2 Level AA** (Web) and **iOS HIG / Material Design 3** (Mobile), with a dedicated deep-dive on **Screen Reader code readiness**.

---

## Part 1: Web WCAG 2.2 Level AA (POUR)

### 1. Perceivable
- **Text Alternatives (SC 1.1.1 — A):** Informative `<img>` and `<svg>` have concise, meaningful `alt` or `role="img" aria-label="..."`. Decorative imagery uses `alt=""` or `aria-hidden="true"`.
- **Info & Relationships (SC 1.3.1 — A):** Structure is conveyed in HTML semantics (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `<h1>`–`<h6>`, `<ul>`/`<ol>`, `<table>` with `<th scope>`), never by visual styling alone.
- **Use of Color (SC 1.4.1 — A):** Errors, status badges, active tabs, and required fields never rely on color alone — pair with icons, text labels, borders, or underlines.
- **Contrast Minimum (SC 1.4.3 — AA):** Normal text `< 18pt` (`24px`, or `< 14pt / 18.66px` bold) has contrast $\ge 4.5:1$; large text has contrast $\ge 3:1$. Check both light and dark themes, placeholders, disabled states (note WCAG exempts truly disabled controls, though readable contrast is still better UX), and text over images/gradients.
- **Resize Text & Reflow (SC 1.4.4, 1.4.10 — AA):** Text scales cleanly to 200% without clipping or overlap; layout reflows at `320px` CSS width without horizontal scrolling (except unavoidable data tables/maps).
- **Non-Text Contrast (SC 1.4.11 — AA):** Form input borders, focus rings, icons, switches, and chart indicators achieve $\ge 3:1$ against adjacent backgrounds.

### 2. Operable
- **Keyboard Accessible & No Trap (SC 2.1.1, 2.1.2 — A):** Every interactive action works with `Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`, and Arrow keys (for menus/tabs/radios). Never use `<div onClick>` or `<span onClick>` without native `<button>`/`<a>` or full `role="button" tabIndex={0} onKeyDown`.
- **Bypass Blocks (SC 2.4.1 — A):** Multi-link headers include a "Skip to main content" link (`<a href="#main" class="sr-only focus:not-sr-only">`).
- **Focus Order & Focus Visible / Not Obscured (SC 2.4.3, 2.4.7, 2.4.11 — AA):**
  - Never set positive `tabIndex` (`tabIndex={1}`).
  - Never strip `:focus` / `outline: none` without a clear `:focus-visible` indicator ($\ge 3:1$ contrast).
  - Sticky headers, cookie banners, or floating chat widgets must not completely cover the focused element (WCAG 2.2 SC 2.4.11).
- **Dragging Movements (SC 2.5.7 — AA, WCAG 2.2):** Drag-and-drop, sliders, or carousels have a single-pointer alternative (e.g., move up/down buttons or tap arrows).
- **Target Size Minimum (SC 2.5.8 — AA, WCAG 2.2):** Interactive targets are at least `24×24 CSS px` (or have adequate spacing so a 24px circle centered on the target does not overlap another target). Recommended ergonomic target: `44×44 px` on touch screens.
- **Motion & Animation (SC 2.3.1, 2.3.3):** Respect `@media (prefers-reduced-motion: reduce)` with an intentional reduced-motion fallback (crossfade / instant state change) rather than stripping feedback completely.

### 3. Understandable
- **Language of Page & Parts (SC 3.1.1 — A, 3.1.2 — AA):** Root `<html lang="th">` (or `en`) matches primary content so screen readers load the correct pronunciation engine. Inline foreign passages use `lang="..."` when needed.
- **Consistent Navigation & Identification (SC 3.2.3, 3.2.4 — AA):** Navigation order and component labels remain consistent across pages.
- **Labels, Error Identification & Suggestion (SC 3.3.1, 3.3.2, 3.3.3 — AA):**
  - Every input has a visible persistent label (never placeholder-only).
  - Errors state **which field failed**, **why**, and **how to fix it**, programmatically linked to the input.
- **Accessible Authentication (SC 3.3.8 — AA, WCAG 2.2):** Login/OTP flows allow paste and password managers (do not block `onPaste` on password/OTP inputs).

### 4. Robust
- **Name, Role, Value (SC 4.1.2 — A):** Custom widgets expose accurate ARIA role, accessible name, and dynamic state.
- **Status Messages (SC 4.1.3 — AA):** Async status changes (toast, inline validation summary, loading spinner, search result count) announce to assistive tech without stealing focus.

---

## Part 2: Deep Screen Reader Code Readiness Audit (`/ux-audit sr`)

Inspect frontend and mobile source code specifically to answer: **"Is this codebase actually instrumented for Screen Readers (VoiceOver, NVDA, JAWS, TalkBack)?"**

### Web Screen Reader Checklist (6 Core Categories)

| Category | What Good Code Looks Like | Common Failures to Flag |
| :--- | :--- | :--- |
| **1. Document Language & Landmarks** | `<html lang="th">`, `<header>`, `<nav aria-label="เมนูหลัก">`, `<main id="main">`, `<footer>`, skip link | Missing `lang` (VoiceOver reads Thai with English voice!), `<div>` soup with no `<main>` or `<nav>`, multiple `<nav>` without `aria-label` |
| **2. Heading Outline & Tables** | Single `<h1>` per page, sequential `h1 → h2 → h3`, `<th scope="col">` & `<caption>` on tables | Skipped heading levels (`h1` → `h4`), `<div className="text-xl font-bold">` used as headings, `<table>` built from `<div>` without ARIA table roles |
| **3. Accessible Names & Labels** | `<label htmlFor="email">`, icon buttons with `aria-label="ปิดหน้าต่าง"` or `<span className="sr-only">`, `<button type="button">` | Placeholder-only inputs, icon-only `<button><XIcon /></button>` with no accessible name (announced as just *"button"*), generic `"คลิกที่นี่"` / `"Read more"` links |
| **4. Decorative Hiding & `.sr-only`** | Decorative SVGs/icons have `aria-hidden="true"`, decorative `<img>` has `alt=""`, visually hidden text uses `.sr-only` | Inline `<svg>` without `aria-hidden="true"` (screen reader reads garbage/paths), `aria-hidden="true"` placed on a focusable button/link/modal parent (**P0 blocker!**), using `display: none` instead of `.sr-only` |
| **5. Dynamic Announcements (`aria-live`)** | Toasts/banners use `role="status"` (`aria-live="polite"`), urgent errors use `role="alert"` (`aria-live="assertive"`), inputs link errors via `aria-invalid="true"` + `aria-describedby="err-id"` | Errors/toasts/loading states render visually only — blind users never hear validation failures or save confirmations |
| **6. Stateful Widgets & Modals** | Modals have `role="dialog" aria-modal="true" aria-labelledby="..."` + focus trap + focus return on close; toggles have `aria-expanded` / `aria-pressed` / `aria-selected` / `aria-current="page"` | Modal opens without moving focus or trapping `Tab` (SR reads background page behind overlay); accordion/dropdown never announces expanded/collapsed state |

### Evaluating Screen Reader Readiness Status
For the Artifact Report's **Screen Reader Code Readiness Inventory**, grade each of the 6 categories based on `audit-scan.mjs` (`srSignals` + `sr-*` findings) AND manual file reading:
- **พร้อม (Ready):** Implemented consistently across inspected components with no P0/P1 blockers.
- **บางส่วน (Partial):** Present in some components (e.g., `<button>` labels exist), but missing critical areas (e.g., no `aria-live`, unhidden SVGs, or missing modal ARIA).
- **ยังไม่พบ (Missing / Critical Gap):** Virtually absent or blocked by P0 bugs (e.g., `aria-hidden="true"` on focusable controls, zero landmarks/labels).

---

## Part 3: Mobile Accessibility & Screen Reader (iOS / Android / RN / Flutter)

Check platform-specific code when `react-native`, `flutter`, `ios`, or `android` is detected:

### React Native
- Interactive `Pressable` / `TouchableOpacity` / `TouchableWithoutFeedback` have `accessibilityRole` (`"button"`, `"link"`, `"tab"`, `"checkbox"`) and `accessibilityLabel` (mandatory when icon-only).
- State exposed via `accessibilityState={{ disabled, selected, checked, busy, expanded }}`.
- Live announcements use `accessibilityLiveRegion="polite"|"assertive"` (Android) or `AccessibilityInfo.announceForAccessibility(...)`.
- Never disable font scaling globally (`allowFontScaling={false}` or `maxFontSizeMultiplier={1}` is a P1 WCAG failure).
- Touch target $\ge 44\times44$ pt (iOS) / $48\times48$ dp (Android), using `hitSlop` when visual icon is smaller.

### Flutter
- Custom clickable widgets (`GestureDetector` / `InkWell`) wrapped with `Semantics(button: true, label: '...')` or use `IconButton(tooltip: '...')`.
- Decorative images/icons wrapped with `ExcludeSemantics` or `excludeFromSemantics: true`.
- Group compound list tiles with `MergeSemantics` so VoiceOver/TalkBack reads them as one coherent unit.
- Never lock `MediaQuery.textScaler` / `textScaleFactor: 1.0` to prevent system font scaling.

### Native iOS (SwiftUI / UIKit) & Android (Compose / XML)
- **iOS:** `.accessibilityLabel(...)`, `.accessibilityHint(...)`, `.accessibilityAddTraits(...)`, `.accessibilityHidden(true)` for decorative visuals; Dynamic Type styles (`.body`, `.headline`) instead of fixed point sizes; safe-area insets respected; edge-swipe back preserved; $\ge 44\times44$ pt touch targets; Honor `accessibilityReduceMotion`.
- **Android:** `contentDescription` set on meaningful icons and `null` on decorative icons; Compose `Modifier.semantics { ... }` & `liveRegion`; `sp` units for text; $\ge 48\times48$ dp targets with $\ge 8$ dp spacing; window insets & predictive Back preserved.

---

## Part 4: Scoring Rubric (0–4 per Dimension, Total /20)

| # | Dimension | 0 (Critical) | 1 (Poor) | 2 (Partial) | 3 (Good) | 4 (Excellent) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Perceivable** (Alt, Contrast, Color, Reflow) | Fails basic alt/contrast across app | Frequent contrast/alt gaps; color-only states | Core text ok, icons/dark mode/zoom fail | Mostly WCAG AA; minor edge contrast issues | Full WCAG AA contrast, reflow 200%, non-color cues |
| 2 | **Operable** (Keyboard, Focus, Targets, Motion) | Keyboard unusable / focus traps | Div buttons, missing focus rings, tiny targets | Basic tab works, modals/custom widgets break | Keyboard & focus solid, minor target/motion gaps | Full keyboard parity, visible unobscured focus, reduced motion |
| 3 | **Understandable** (Lang, Forms, Errors) | No lang, unlabeled forms, cryptic errors | Placeholder-only inputs, vague errors | Labels exist on main forms, error recovery weak | Clear labels & inline errors, minor gaps | Fluent lang, clear labels, actionable accessible errors |
| 4 | **Robust & Screen Reader Readiness** | No SR code / `aria-hidden` focus blockers | Few ARIA labels, no landmarks or live regions | Partial ARIA/landmarks, missing `aria-live`/modal ARIA | Good SR instrumentation, minor SVG/state gaps | Full VoiceOver/NVDA/TalkBack readiness verified |
| 5 | **Touch, Responsive & Platform A11y** | Breaks on mobile / ignores OS scaling | Major overflow, `<24px` targets, font scaling locked | Usable on mobile with target/scaling friction | Responsive & compliant targets, minor edge cases | Fluid layout, 44px/48dp targets, OS scaling & insets solid |

**WCAG Rating Bands (`/20`):**
- `18–20`: Excellent (WCAG 2.2 AA Ready)
- `14–17`: Good (Minor AA gaps to close before release)
- `10–13`: Acceptable (Noticeable barriers — P1 sprint needed)
- `6–9`: Poor (Significant accessibility & Screen Reader failure)
- `0–5`: Critical (Inaccessible — fails WCAG Level A)
