# Figma Design & Design-to-Code Audit Playbook

Use this reference for `/ux-audit figma [figma-url]` or whenever the user supplies a Figma URL/frame alongside codebase targets.

---

## Step 1: Check Tool Availability (MCP vs Fallback)

### Path A: Figma MCP Connected (`figma-dev-mode-mcp-server`)
Extract `fileKey` and `nodeId` from the user's Figma URL (e.g., `https://www.figma.com/design/<fileKey>/...?node-id=<nodeId>` — convert `-` to `:` in `nodeId` if required by tool schema).

Gather evidence read-only using Figma MCP tools:
1. `get_screenshot` — **Always** inspect visual hierarchy, spacing, density, states, and readability directly. Only if the user opted in to Visual Evidence in `SKILL.md` Hard Invariant #5, save/copy key frame screenshots into `<Artifact Directory>/screenshots/` to embed in the Artifact report (Visual Overview and P0/P1 findings). If the user opted out, use the screenshot for analysis only and omit images from the report.
2. `get_design_context` — Extract layout structure (Auto Layout), typography, colors, dimensions, and component hierarchy.
3. `get_variable_defs` — Inspect bound Figma Variables / Design Tokens vs hard-coded raw values.
4. `get_code_connect_map` *(optional, when codebase is present)* — Check which Figma components map to real production code components.

### Path B: Figma MCP Unavailable (Graceful Fallback)
Never silently guess Figma contents. Declare `⚠️ DEGRADED: Figma MCP unavailable` in the report header and work with whichever inputs the user provides:
- Exported frame PNG/JPG screenshots (always inspect via `read_file`; copy into `<Artifact Directory>/screenshots/` to embed as Visual Evidence only if the user opted in to Visual Evidence)
- Exported Figma Variables JSON / Style Dictionary tokens
- Project `DESIGN.md` compared against codebase implementation

---

## Step 2: 3-Pillar Audit on Figma Designs

### 1. WCAG 2.2 AA & Screen Reader Spec on Design
- **Color Contrast (SC 1.4.3, 1.4.11):** Check foreground vs background hex pairs from `get_design_context` / `get_variable_defs`:
  - Body text / input placeholder / helper text: $\ge 4.5:1$
  - Large text ($\ge 24\text{px}$ regular or $\ge 18.66\text{px}$ bold) & UI boundaries (input borders, icons, toggles, focus rings): $\ge 3:1$
- **Touch Target Size (SC 2.5.8 / Mobile HIG & M3):**
  - Web: $\ge 24\times24\text{px}$ minimum (recommend $44\times44\text{px}$ on mobile web)
  - iOS: $\ge 44\times44\text{pt}$; Android: $\ge 48\times48\text{dp}$ with $\ge 8\text{dp}$ spacing
  - Flag cramped icon rows (e.g., 16px edit/delete icons placed 4px apart with no padded hit area).
- **Non-Color Indicators (SC 1.4.1):** Error states, status tags, and active nav items must include icons, text, underlines, or borders — not red/green fill alone.
- **Focus & Screen Reader Handoff Readiness:**
  - Does the design spec define `:focus-visible` ring styles?
  - Are icon-only buttons accompanied by accessibility label / tooltip notes?
  - Is reading order obvious in complex multi-column layouts or overlays?
- **Text Expansion & Thai Script Safety:** Thai diacritics/tone marks (`วรรณยุกต์ / สระบน-ล่าง`) require adequate line-height ($\ge 1.4$–$1.6$) and container padding so top/bottom vowels never clip; verify labels allow 20–30% expansion without breaking Auto Layout.

### 2. UX Heuristics & State Completeness on Design
- **Missing Essential States:** Flag if the Figma file only shows the "happy path" and omits:
  - Empty state (0 items + helpful next action)
  - Loading / Skeleton state
  - Error state (inline field error + full-screen/API retry state)
  - Disabled / Hover / Pressed / Focus states
  - Overflow / long-text truncation state (especially long Thai product names or user names)
- **Cognitive Load & Hierarchy:** Check Miller's $\le 4$ choices rule per decision point, single clear Primary CTA per screen/modal, and clear escape hatches (Back / Cancel / Close).

### 3. Design System & Code Consistency
- **Variable / Token Binding:** Flag detached/raw hex fills, unlinked text styles, or arbitrary spacing/radius values that deviate from Figma Variables.
- **Component Hygiene:** Flag detached frames that duplicate existing Design System components (buttons, inputs, cards, badges).
- **Auto Layout & Responsive Spec:** Verify responsive constraints (Mobile / Tablet / Desktop frames) instead of fixed-pixel desktop-only frames.
- **Design ↔ Code Drift (when codebase is also provided):** Compare Figma Variables & Component Props against `DESIGN.md`, `tailwind.config.*`, CSS `:root`, or component source files, and list exact mismatches (e.g., *"Figma `color/brand/primary` = `#1D4ED8`, Code `tokens.css` = `#2563EB`"*).

---

## Step 3: Tag Ownership Clearly in Report
- Issues inside the Figma file itself (missing states, contrast in palette, detached styles, tiny frame targets) → Owner: **`Designer`**
- Drift where Figma is correct but implementation diverges → Owner: **`Frontend Dev`** or **`Mobile Dev`**
- Ambiguous spec or missing Design Token standard → Owner: **`Shared (Design + Dev)`**
