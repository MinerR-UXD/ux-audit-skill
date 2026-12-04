# UX Heuristics, Cognitive Load & Persona Evaluation Playbook

Use this reference for `/ux-audit full` and `/ux-audit ux`.
Evaluate usability through three complementary lenses: **Nielsen's 10 Usability Heuristics**, **Cognitive Load (Working Memory $\le 4$ rule)**, and **Persona-Based Walkthroughs**.

---

## Part 1: Nielsen's 10 Usability Heuristics (Score 0–4)

Score each heuristic honestly on a `0–4` scale. A `4` means genuinely exemplary; most production apps score `20–32 / 40`.

### Mode Applicability & `n/a` Renormalization
If a heuristic genuinely does not apply to the surface under audit (for example, **#7 Flexibility & Efficiency** or **#10 Help & Documentation** on a marketing landing page or simple portfolio), mark its score as `n/a` with a one-line reason and **renormalize the denominator** (`applicable max = 4 × scored heuristics`, e.g., `/32` instead of `/40`). Never print `/40` over a partial set. Compute rating bands by percentage (`>=90%` Excellent, `>=70%` Good, `>=50%` Acceptable, `>=30%` Poor, `<30%` Critical).

### 1. Visibility of System Status
Keep users informed about what is happening through timely, clear feedback.
- **Check:** Loading/skeleton indicators on async calls; save/submit/delete confirmations (toast/banner); multi-step progress indicators; active navigation state & breadcrumbs; inline validation feedback.
- **0:** No feedback; user guesses if clicks worked. **2:** Main actions show feedback, async/edge states silent. **4:** Every state transition is immediate, clear, and accessible.

### 2. Match Between System and Real World
Speak the user's language (natural Thai/English matching the domain), follow real-world mental models, and present info in logical order.
- **Check:** Plain language without dev/API jargon (`"404"`, `"Null pointer"`, `"Invalid payload"`); recognizable icons paired with text; logical field ordering (e.g., Thai address / date / currency conventions).
- **0:** Raw system jargon. **2:** Mixed natural language and internal terms. **4:** Effortless, domain-fluent language throughout.

### 3. User Control and Freedom
Provide clear "emergency exits" from unwanted states without penalty.
- **Check:** Cancel/Close buttons (`Esc` key) on modals & drawers; Back/Undo/Redo for destructive or multi-step actions; easy Clear Filter / Reset Search; ability to exit wizards without losing draft progress.
- **0:** Users get trapped or lose all input. **2:** Happy-path exits exist, edge flows trap users. **4:** Safe undo, cancel, back, and escape everywhere.

### 4. Consistency and Standards
Same words, icons, and actions must mean and behave the same everywhere; respect Web/iOS/Android conventions.
- **Check:** Consistent button placement (Primary vs Cancel), terminology, link styling, and interaction behaviors across screens. (Cross-reference Pillar 3 Consistency findings.)
- **0:** Feels like unrelated apps stitched together. **2:** Core flows match, secondary screens drift. **4:** Cohesive, predictable system throughout.

### 5. Error Prevention
Prevent errors before they happen rather than merely showing error messages after failure.
- **Check:** Confirmation dialogs (with clear consequence copy) before destructive deletes; input constraints (date pickers, masked phone/card inputs, disabled invalid dates); smart defaults; autosave / unsaved-changes guard.
- **0:** Easy to trigger accidental data loss. **2:** Common form checks exist, destructive actions unprotected. **4:** Guardrails proactively prevent mistakes.

### 6. Recognition Rather Than Recall
Minimize memory load; keep options, context, and instructions visible when needed.
- **Check:** Text labels on icons (avoid mysterious icon-only navigation); visible active filters/selections; inline field format hints (`เช่น 081-234-5678`) outside the placeholder; recent items/autocomplete; summary visible during checkout/multi-step flows.
- **0:** Users must memorize hidden paths or prior-step values. **2:** Main actions visible, secondary options hidden. **4:** Everything discoverable at the point of need.

### 7. Flexibility and Efficiency of Use
Accelerators speed up frequent users without cluttering the interface for beginners.
- **Check:** Keyboard shortcuts (`Cmd+K`, `Enter` to submit, `Esc` to close); bulk/batch actions in tables/lists; saved filters/favorites; autofill/autocomplete attributes on forms. *(May be `n/a` on simple marketing pages.)*
- **0:** Rigid single slow path. **2:** Basic keyboard submit only. **4:** Thoughtful accelerators that stay invisible to novices.

### 8. Aesthetic and Minimalist Design
Every visible element should support the user's primary task; remove decorative clutter and competing noise.
- **Check:** Clear visual hierarchy (1 primary CTA per viewport/dialog, 1–2 secondary); clean whitespace & grouping; no redundant badges, repeated banners, or walls of unchunked text competing for attention.
- **0:** Overwhelming visual noise; everything shouts equally. **2:** Main area clear, sidebars/cards cluttered. **4:** Crisp hierarchy; every element earns its space.

### 9. Help Users Recognize, Diagnose, and Recover from Errors
Error messages must use plain language, pinpoint the exact problem, and tell the user how to fix it without wiping their input.
- **Check:** Specific error text (`"กรุณากรอกอีเมลให้ถูกต้อง เช่น name@company.com"` instead of `"Invalid input"` or `"เกิดข้อผิดพลาด"`); displayed inline next to the offending field; form values preserved on failed submit; retry action on network failure.
- **0:** Silent failure or raw error codes. **2:** Names error vaguely without recovery path. **4:** Pinpoints issue, guides recovery, preserves user data.

### 10. Help and Documentation
When needed, contextual help is concise, task-focused, and accessible without leaving the current workflow.
- **Check:** Inline helper text, tooltips on complex metrics/fields, empty-state guidance explaining what to do next, searchable help/FAQ link when domain is complex. *(May be `n/a` on self-evident simple pages.)*
- **0:** Complex workflow with zero guidance. **2:** External FAQ only, no contextual cues. **4:** Right guidance at the exact decision point.

---

## Part 2: Cognitive Load Assessment

Evaluate against the **8-Point Cognitive Load Checklist** and **Miller/Cowan Working Memory Rule ($\le 4$ concurrent choices at any decision point)**:

- [ ] **Single Focus:** Primary task stands out immediately without competing banners/popups.
- [ ] **Chunking:** Data and form fields are grouped into digestible chunks ($\le 4$ items per group).
- [ ] **Visual Grouping:** Related controls share clear proximity, spacing, or containers.
- [ ] **Clear Hierarchy:** Primary, secondary, and tertiary actions are visually distinct.
- [ ] **One Decision at a Time:** Complex tasks are sequenced into steps rather than dumped on one screen.
- [ ] **Minimal Choices ($\le 4$ Rule):** No decision point forces choosing among 8+ ungrouped options at once.
- [ ] **No Memory Bridge:** User never has to remember values from Step 1 to decide in Step 3.
- [ ] **Progressive Disclosure:** Advanced filters/settings stay collapsed until requested.

**Cognitive Load Rating:**
- `0–1 failures`: Low Cognitive Load (Good)
- `2–3 failures`: Moderate Cognitive Load (Simplify soon)
- `4+ failures`: High Cognitive Load (Critical UX friction)

---

## Part 3: Persona-Based Walkthrough (Select 2–3 Relevant Personas)

Auto-select personas based on interface type (or add a project-specific persona if `PRODUCT.md` defines the target audience):

| Interface Type | Recommended Personas |
| :--- | :--- |
| **Dashboard / Admin / SaaS Tool** | Alex (Power User), Sam (Accessibility), Riley (Stress Tester) |
| **E-Commerce / Checkout / Booking** | Casey (Mobile), Jordan (First-Timer), Riley (Stress Tester) |
| **Form / Onboarding / Wizard** | Jordan (First-Timer), Sam (Accessibility), Casey (Mobile) |
| **Landing Page / Marketing** | Jordan (First-Timer), Casey (Mobile), Sam (Accessibility) |
| **Mobile App (iOS / Android)** | Casey (Mobile), Sam (Accessibility), Jordan (First-Timer) |

### The 5 Personas (Persona Simulate)

1. **Alex — Impatient Power User:** Expects speed, keyboard shortcuts, batch actions.
   - *Simulated friction:* Forced unskippable onboarding, no `Esc` dismiss, no keyboard/search shortcuts, tedious 1-by-1 flows where batch actions belong.
2. **Jordan — Confused First-Timer:** Reads literally, hesitates on unfamiliar icons/jargon, abandons if stuck.
   - *Simulated friction:* Icon-only nav without labels, unexplained internal acronyms/jargon, unclear next step after submit, dead-end empty states.
3. **Sam — Accessibility & Screen Reader User:** Navigates via VoiceOver/NVDA/TalkBack and keyboard only; uses 200% zoom or high contrast.
   - *Simulated friction:* Click-only `<div>` controls, invisible focus ring, unlabeled icon buttons, unannounced errors (`aria-live` missing), color-only status indicators.
4. **Riley — Edge-Case Stress Tester:** Tests 0 items, 1,000 items, long Thai strings without spaces, refresh mid-flow, network failure.
   - *Simulated friction:* Layout breaks on long Thai words (`word-break` / overflow), empty state says `"No data"` with no CTA, form loses data on error/refresh, silent API failure.
5. **Casey — Distracted One-Handed Mobile User:** Uses thumb only on the go, gets interrupted, slow network.
   - *Simulated friction:* Primary CTA pinned out of thumb reach at top-left, tiny `<44px` tap targets crowded together, heavy typing where pickers/autocomplete would work, state lost on app switch.

> **Rule:** Never write generic persona bios. Name the **exact component, screen, or interaction** that breaks for each selected persona.
