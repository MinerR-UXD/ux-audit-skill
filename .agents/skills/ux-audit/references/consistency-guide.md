# Consistency & Design System Alignment Playbook

Use this reference for `/ux-audit full`, `/ux-audit consistency`, and `/ux-audit figma`.
Inconsistency erodes user trust, inflates cognitive load, and slows down engineering. Evaluate across **5 concrete layers** (0–4 each, Total `/20`).

---

## Step 0: Establish the Source of Truth
Before judging consistency, discover what normative references exist in the project:
1. `DESIGN.md` / `PRODUCT.md` (if present)
2. Token files: `tokens.json`, `design-tokens.*`, `tailwind.config.{js,ts,mjs}`, CSS `:root` variables (`globals.css`, `variables.css`), theme objects (`theme.ts`, `ThemeData` in Flutter, `ColorScheme` in Android, `Assets.xcassets` in iOS)
3. Shared component library (`src/components/ui/`, `packages/ui/`, `components/common/`)
4. Connected Figma file (if provided via `/ux-audit figma` or Figma MCP)

If **no formal Design System exists**, evaluate **Internal Self-Consistency** (do buttons, cards, colors, spacing, and copy stay consistent across the project's own files?) and explicitly note *"No formal token spec found — audited against internal self-consistency"* in the report.

---

## The 5 Consistency Layers

### Layer 1: Visual & Design Token Consistency
**What to inspect (combine `audit-scan.mjs` + manual review):**
- **Color Drift:** Hard-coded hex (`#3b82f6`), `rgb()`, `hsl()`, `Color(0xFF...)`, or `UIColor(...)` scattered inside UI components instead of semantic tokens (`var(--color-primary)`, `bg-primary`, `theme.colors.surface`).
- **Spacing & Radius Drift:** Arbitrary values (`p-[17px]`, `gap-[13px]`, `rounded-[7px]`, `margin: 14px`) breaking the 4px/8px spatial rhythm.
- **Typography Drift:** Random font sizes (`text-[13px]`, `fontSize: 15`) or mixed font families instead of defined type roles (Display, Heading, Title, Body, Label, Caption).
- **Elevation & Borders:** Mixing flat bordered cards on one screen with heavy drop-shadow cards on another without semantic meaning.
- **Dark / Light Mode Parity:** Missing dark-mode tokens, hard-coded `#ffffff` or `#000000` backgrounds/text that break contrast when switching theme.

**Score 0–4:**
- `0`: Hard-coded values everywhere; no coherent palette/scale.
- `1`: Tokens exist but ignored in most components; heavy arbitrary drift.
- `2`: Partial adoption; core layout uses tokens, feature pages hard-code styles.
- `3`: Strong token usage; minor isolated hard-coded values.
- `4`: Semantic tokens throughout; dark/light themes and scales strictly honored.

---

### Layer 2: Component & Interaction Pattern Consistency
**What to inspect:**
- **Duplicate / Divergent Components:** Multiple custom buttons, modals, inputs, or badges re-implemented ad-hoc instead of reusing shared UI primitives.
- **Button Hierarchy & Placement:** Primary vs Secondary vs Destructive action styling and ordering consistent across all forms and dialogs (e.g., always `[Cancel] [Confirm]` on the right, never swapped on half the modals).
- **Interactive States Coverage:** Do all clickable components consistently implement `default`, `hover` (web), `focus-visible`, `active/pressed`, `disabled`, and `loading` states?
- **Iconography Unity:** Single coherent icon set, consistent stroke width and sizing (`16px` / `20px` / `24px`), not mixing Lucide + Heroicons + FontAwesome + raw emoji as UI icons.
- **Feedback Patterns:** Same type of event uses the same feedback mechanism (e.g., save success = toast, destructive delete = confirmation dialog, field error = inline text below field).

**Score 0–4:**
- `0`: Every screen invents its own buttons, modals, and icons.
- `1`: Frequent divergent patterns and missing states across features.
- `2`: Shared primitives exist but bypassed in several screens; state gaps remain.
- `3`: Mostly unified components and states; occasional one-off deviations.
- `4`: Single cohesive component language; predictable interactions everywhere.

---

### Layer 3: UX Copy & Terminology Consistency (Thai & English)
**What to inspect:**
- **Terminology Mapping:** The same concept/action must use one canonical word across the entire product. Flag drift such as:
  - Mixing `"ลบ"` / `"นำออก"` / `"ลบทิ้ง"` / `"Delete"` / `"Remove"` for the same action.
  - Mixing `"ตกลง"` / `"ยืนยัน"` / `"บันทึก"` / `"OK"` / `"Confirm"` inconsistently on identical dialogs.
  - Mixing `"เข้าสู่ระบบ"` / `"ล็อกอิน"` / `"Sign in"` / `"Log in"`.
- **Tone & Politeness (Thai Context):** Consistent politeness level (e.g., polite neutral `"กรุณากรอก..."` vs casual `"ใส่..."` vs robotic literal translations).
- **Button Label Grammar:** Action-oriented verbs (`"บันทึกการเปลี่ยนแปลง"`, `"สร้างโปรเจกต์"`) rather than ambiguous nouns or generic `"ตกลง"`.
- **Error Message Structure:** Consistent pattern across forms (`[อะไรผิดพลาด] + [ต้องแก้อย่างไร]`), avoiding mixing English backend errors into a Thai UI.
- **Formatting Standards:** Consistent date format (พ.ศ. vs ค.ศ., `DD/MM/YYYY`), currency (`฿1,200` vs `1,200 บาท` vs `THB 1,200`), and number separators.

**Score 0–4:**
- `0`: Chaotic mix of Thai/English, conflicting terms, raw system errors.
- `1`: Many conflicting labels and inconsistent tone across screens.
- `2`: Core flows consistent, secondary dialogs/errors diverge.
- `3`: Clear, consistent vocabulary with minor copy polish needed.
- `4`: Crisp, unified product voice and terminology glossary honored everywhere.

---

### Layer 4: Layout, Responsive & Cross-Platform Consistency
**What to inspect:**
- **Grid & Container Rhythm:** Consistent page max-width, page padding, section spacing, and header structure across routes.
- **Breakpoint Behavior:** Consistent responsive rules across Mobile (`<=640px`), Tablet (`641–1024px`), and Desktop (`>1024px`).
- **Cross-Platform Balance (Web + Mobile):** Shared brand identity (color roles, typography voice, terminology) while respecting each OS's native ergonomics (iOS safe areas/tab bar/edge-swipe back, Android Material 3/predictive back/48dp targets — never shipping a raw web UI awkwardly inside a mobile shell).

**Score 0–4:**
- `0`: Every page has different margins/headers; broken responsive/platform behavior.
- `1`: Noticeable layout jumps between pages or off-platform mobile ports.
- `2`: Main shell consistent, inner feature pages drift in spacing/breakpoints.
- `3`: Clean layout rhythm and platform conventions with minor edge deviations.
- `4`: Rock-solid spatial grammar across all viewports and target platforms.

---

### Layer 5: Source-of-Truth Alignment (Code ↔ `DESIGN.md` / Figma)
**What to inspect:**
- Compare implemented tokens, component variants, and spacing against `DESIGN.md` or Figma (if available via Figma MCP / exported specs).
- Identify **Systemic Drift**: cases where code diverged from design specs (e.g., Figma defines `radius-md = 8px` and `#1D4ED8`, while code uses `rounded-xl` and `#2563EB`).
- If neither `DESIGN.md` nor Figma is provided in this run, score as `n/a` (renormalize Consistency total from `/20` to `/16`) and recommend documenting a baseline `DESIGN.md` or connecting Figma next time.

**Score 0–4:**
- `0`: Code bears little resemblance to the design system / Figma.
- `1`: Major token and component mismatches across screens.
- `2`: Core palette matches, typography/spacing/variants drifted.
- `3`: High fidelity with minor undocumented deviations.
- `4`: Tight 1:1 token and component alignment between Design and Code.

---

## Consistency Rating Bands (Percentage-based to support `/20` or `/16`)
- `90–100%` (`18–20/20`): Excellent (Cohesive, token-driven system)
- `70–89%` (`14–17/20`): Good (Minor drift to tighten)
- `50–69%` (`10–13/20`): Acceptable (Noticeable token/copy/component drift)
- `30–49%` (`6–9/20`): Poor (Systemic fragmentation)
- `<30%` (`0–5/20`): Critical (No shared visual or interaction system)
