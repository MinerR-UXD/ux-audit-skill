# Thai Artifact Report Template (`/ux-audit`)

Write the complete audit deliverable as a user-facing Artifact (`ux-audit-report-YYYYMMDD-HHmm.md`) in **Thai**, keeping standard English WCAG, ARIA, UX, and engineering terms (`WCAG 2.2 SC 1.4.3`, `aria-live`, `Focus Trap`, `Design Tokens`, `Cognitive Load`, etc.).

### Timestamp & Visual Evidence Rules
- **Timestamp (Mandatory):** Always populate `**Audited At:**` using the actual current local date, time, and timezone (`YYYY-MM-DD HH:mm (TZ)`, e.g., `2026-12-02 16:37 (+07:00)`) and include `YYYYMMDD-HHmm` in the Artifact filename so re-audits preserve history. Never fabricate or omit the timestamp.
- **Embedding UI Screenshots (Controlled by Hard Invariant #5):**
  - If the user chose **ไม่มีภาพประกอบ**: omit the visual overview section and image lines cleanly, and note `ไม่มีภาพประกอบ (ตามความต้องการของผู้ใช้)` in `**Visual Evidence:**`.
  - If the user chose **มีภาพประกอบ** and visual UI sources exist (Live Browser captures for Desktop & Mobile `320px–375px`, Figma MCP `get_screenshot`, or user-provided screenshots):
    - **Required Path Rule:** Always copy or save screenshot files into `<Artifact Directory>/screenshots/<slug>.png` BEFORE embedding, and embed using the **absolute path**: `![คำอธิบายตำแหน่งบนหน้าจอ](/absolute/path/to/artifact-dir/screenshots/slug.png)`.
    - Place a **Visual Overview** (`carousel` or images) right after the Executive Dashboard when multiple screens/viewports were captured, and embed targeted screenshots inside `#### [P0-x]` / `#### [P1-x]` cards under `- **ภาพประกอบ (Visual Evidence):**` so Designers & Devs can immediately see the exact UI spot to fix.
  - If running a **Code-Only Static Audit** with no live URL, Figma, or user screenshots (even if the user answered Yes to images): omit the visual overview section and image lines cleanly without asking again (never insert broken or placeholder image links), set `**Visual Evidence:**` to `ไม่มีภาพหน้าจอ (Code-Only Static Audit)`, and note in `Audit Scope & Limitations` that no UI screenshots were captured.

Omit sections that were not in scope for focused sub-commands (e.g., `/ux-audit sr` focuses on Screen Reader Readiness + relevant WCAG items, omitting UX Heuristics & Consistency scorecards).

---

## Required Report Skeleton

`````markdown
# รายงานตรวจสอบคุณภาพ UX, WCAG 2.2 AA & Consistency
โปรเจกต์ : `<ชื่อโปรเจกต์>`

> **Audited At:** `<YYYY-MM-DD HH:mm (TZ)>` *(เช่น `2026-12-02 16:37 (+07:00)`)*  
> **Target:** `<resolved target path / URL / Figma link>`  
> **Platform:** `<Web / React Native / Flutter / iOS / Android / Figma / Mixed>`  
> **Audit Mode:** `<Full / WCAG / Screen Reader / UX / Consistency / Figma / PR Diff>`  
> **Coverage Provenance:** `<Full Coverage (Static Scan + Live UI/Figma) | Code-Only Static Audit | ⚠️ DEGRADED: reason>`  
> **Baseline Reference:** `<DESIGN.md / tailwind.config / Figma Variables / Internal Self-Consistency>`  
> **Visual Evidence:** `<แนบภาพหน้าจอ X ภาพ (Desktop / Mobile 320px–375px / Figma) | ไม่มีภาพประกอบ (ตามความต้องการของผู้ใช้) | ไม่มีภาพหน้าจอ (Code-Only Static Audit)>`  
> **Audit Scope & Limitations:** ระบุสั้นๆ ว่าตรวจอะไรไปบ้าง (จำนวนไฟล์, URL, Figma Frame) และส่วนไหนที่ยังไม่ได้ตรวจ (เช่น ไม่ได้วัด pixel contrast บน Live Browser)

> [!NOTE]
> **Disclaimer (วัตถุประสงค์และหลักการตรวจสอบ):**  
> รายงานฉบับนี้จัดทำขึ้นเพื่อช่วยทีมตรวจสอบและยกระดับคุณภาพด้าน UX, ความเข้าถึงได้ (Accessibility) และความสอดคล้องของระบบ (Consistency) ร่วมกันอย่างสร้างสรรค์ **โดยไม่มีเจตนาลดทอนคุณค่า (Discredit) หรือตำหนิผลงานของทีมออกแบบและทีมพัฒนาแต่อย่างใด**  
> ข้อมูลและข้อเสนอแนะทั้งหมดประเมินตามหลักการสากลที่เป็นกลาง ได้แก่ **WCAG 2.2 Level AA** (POUR + Screen Reader Readiness), **Nielsen's 10 Usability Heuristics**, **Cognitive Load ($\le 4$ Rule)**, **iOS HIG / Material Design 3** (สำหรับ Mobile) และ **Design System / Token Consistency** อ้างอิงจากหลักฐานจริงในโค้ด/UI ที่เข้าถึงได้ในรอบการตรวจนี้ ทั้งนี้การตัดสินใจนำไปปรับปรุงขึ้นอยู่กับดุลยพินิจและบริบทของทีมเป็นสำคัญ

---

## 1. Executive Health Dashboard

| เสาหลัก (Pillar) | คะแนน (Score) | ร้อยละ (%) | ระดับ (Rating) | ประเด็นสำคัญที่สุด (Key Finding) |
| :--- | :---: | :---: | :---: | :--- |
| **1. WCAG 2.2 AA & Screen Reader** | `??/20` | `??%` | `<Band>` | `<1-line most critical finding>` |
| **2. UX Heuristics & Cognitive Load** | `??/40` *(หรือ `/32`)* | `??%` | `<Band>` | `<1-line most critical finding>` |
| **3. Consistency & Design System** | `??/20` *(หรือ `/16`)* | `??%` | `<Band>` | `<1-line most critical finding>` |
| **ภาพรวม (Overall Health)** | — | **`??%`** | **`<Band>`** | **พบปัญหาทั้งหมด N รายการ (P0: x · P1: y · P2: z · P3: w)** |

*หมายเหตุการคำนวณ: `Overall Health (%)` = ค่าเฉลี่ยร้อยละของเสาหลักที่ตรวจทั้งหมด (Unweighted Average ปัดเป็นจำนวนเต็ม) เพื่อไม่ให้เสาหลักที่มีคะแนนเต็มสูงกว่า (เช่น Pillar 2 `/40`) ถ่วงน้ำหนักมากกว่าเสาหลักอื่น (`/20`)*

```mermaid
xychart-beta
    title "Audit Health Score by Pillar (%)"
    x-axis ["WCAG & SR", "UX Heuristics", "Consistency", "Overall"]
    y-axis "Score (%)" 0 --> 100
    bar [65, 72, 55, 64]
```

> [!CAUTION]
> **Top Critical Blockers (ต้องแก้ไขก่อนปล่อยงาน — P0/P1):**
> 1. **[P0] <ชื่อปัญหา>** — `<ผลกระทบต่อผู้ใช้แบบ 1 บรรทัด>` (`[File.tsx](file:///abs/path/File.tsx#L10-L20)`)
> 2. **[P0/P1] <ชื่อปัญหา>** — `<ผลกระทบต่อผู้ใช้แบบ 1 บรรทัด>`
> 3. **[P1] <ชื่อปัญหา>** — `<ผลกระทบต่อผู้ใช้แบบ 1 บรรทัด>`

### 1.1 ภาพรวมหน้าจอที่ตรวจสอบ (Visual UI Evidence) *(แสดงเมื่อมีภาพจาก Live Browser / Figma / ภาพที่ผู้ใช้แนบ)*

````carousel
![Desktop Overview — แสดงภาพรวมหน้าจอที่ตรวจ](/absolute/path/to/artifact-dir/screenshots/overview-desktop.png)
<!-- slide -->
![Mobile 320px–375px Reflow — ตรวจสอบการล้นจอที่ 320px (WCAG SC 1.4.10) และภาพรวมมือถือที่ 375px](/absolute/path/to/artifact-dir/screenshots/overview-mobile-375.png)
````

---

## 2. Pillar 1: WCAG 2.2 Level AA & Screen Reader Readiness

### 2.1 คะแนนรายมิติ WCAG (Score: `??/20`)
| # | มิติ (Dimension) | คะแนน | ประเด็นหลักที่พบ |
| :---: | :--- | :---: | :--- |
| 1 | Perceivable (Alt, Contrast, Color, Reflow) | `?/4` | ... |
| 2 | Operable (Keyboard, Focus, Targets, Motion) | `?/4` | ... |
| 3 | Understandable (Lang, Labels, Errors) | `?/4` | ... |
| 4 | Robust & Screen Reader Code Readiness | `?/4` | ... |
| 5 | Touch, Responsive & Platform A11y | `?/4` | ... |

### 2.2 Screen Reader Code Readiness Inventory (การฝังโค้ดรองรับ Screen Reader)
*สรุปจากการสแกน `audit-scan.mjs` (`srSignals`) ร่วมกับการอ่านโค้ดจริงเพื่อประเมินความพร้อมสำหรับ VoiceOver / NVDA / JAWS / TalkBack:*

| หมวดการฝังโค้ด Screen Reader | สถานะ | หลักฐานที่พบในโค้ด (Code Evidence) | จุดที่ต้องปรับปรุง |
| :--- | :---: | :--- | :--- |
| **1. Document Language & Landmarks** (`lang`, `<main>`, `<nav>`, Skip Link) | `พร้อม / บางส่วน / ยังไม่พบ` | เช่น พบ `<main>` 1 จุด, ไม่พบ `lang="th"` | ... |
| **2. Heading Outline & Semantic Tables** (`h1–h6`, `<th scope>`) | `...` | ... | ... |
| **3. Accessible Names & Form Labels** (`<label>`, `aria-label`, `accessibilityLabel`) | `...` | ... | ... |
| **4. Decorative Hiding & `.sr-only`** (`aria-hidden="true"`, `alt=""`, `.sr-only`) | `...` | ... | ... |
| **5. Dynamic Live Regions** (`aria-live`, `role="alert"`, `role="status"`, `aria-describedby`) | `...` | ... | ... |
| **6. Stateful Widgets & Modals** (`role="dialog"`, `aria-modal`, `aria-expanded`, Focus Trap) | `...` | ... | ... |

---

## 3. Pillar 2: UX Heuristics, Cognitive Load & Personas

### 3.1 Nielsen's 10 Usability Heuristics (Score: `??/<applicable max>`)
| # | Heuristic | Score | Key Issue / Observation |
| :---: | :--- | :---: | :--- |
| 1 | Visibility of System Status | `?/4` | ... |
| 2 | Match Between System and Real World | `?/4` | ... |
| 3 | User Control and Freedom | `?/4` | ... |
| 4 | Consistency and Standards | `?/4` | ... |
| 5 | Error Prevention | `?/4` | ... |
| 6 | Recognition Rather Than Recall | `?/4` | ... |
| 7 | Flexibility and Efficiency of Use | `?/4` หรือ `n/a` | ... |
| 8 | Aesthetic and Minimalist Design | `?/4` | ... |
| 9 | Help Users Recognize, Diagnose, and Recover from Errors | `?/4` | ... |
| 10 | Help and Documentation | `?/4` หรือ `n/a` | ... |

### 3.2 Cognitive Load Assessment
- **ผลประเมิน:** `<Low / Moderate / High>` (ไม่ผ่าน `X/8` ข้อ)
- ระบุจุดที่มีตัวเลือกเกิน 4 ตัวเลือกพร้อมกัน (Working Memory Overload) หรือจุดที่ต้องจำข้อมูลข้ามหน้าจอ

### 3.3 Persona Simulate (จำลองการใช้งานจริง 2–3 Personas)
*ระบุจุดติดขัดจากการจำลองใช้งานแบบเฉพาะเจาะจงที่ element/flow จริง (ห้ามเขียนคำอธิบาย Persona แบบกว้างๆ):*

| Persona (บทบาท) | จุดที่ติดขัด (Element / Flow) | สิ่งที่พบจากการจำลอง (Simulated Experience & Impact) | ระดับ |
| :--- | :--- | :--- | :---: |
| **<ชื่อ Persona>** *(เช่น Screen Reader / Keyboard User)* | `<ระบุ Component / Flow จริง>` | `<ระบุสิ่งที่ผู้ใช้ทำไม่ได้หรือสับสนจริง>` | `P0 / P1` |
| **<ชื่อ Persona>** *(เช่น Mobile / Older Adult)* | `<ระบุ Component / Flow จริง>` | `<ระบุสิ่งที่ผู้ใช้ทำไม่ได้หรือสับสนจริง>` | `P1 / P2` |

---

## 4. Pillar 3: Consistency & Design System Alignment (Score: `??/<20 หรือ 16>`)

| # | ชั้นการตรวจ (Consistency Layer) | คะแนน | ประเด็นหลักที่พบ |
| :---: | :--- | :---: | :--- |
| 1 | Visual & Design Token Consistency | `?/4` | ... |
| 2 | Component & Interaction Consistency | `?/4` | ... |
| 3 | UX Copy & Terminology (TH/EN) | `?/4` | ... |
| 4 | Layout, Responsive & Platform Consistency | `?/4` | ... |
| 5 | Source-of-Truth Alignment (Code ↔ DESIGN.md / Figma) | `?/4` หรือ `n/a` | ... |

---

## 5. รายละเอียดปัญหาและแนวทางแก้ไข (Detailed Findings Backlog)

*เรียงลำดับตามความรุนแรง: `P0 Blocking` → `P1 Major` → `P2 Minor` → `P3 Polish` (เก็บ P3 ให้น้อยที่สุดเพื่อไม่ให้กลบประเด็นสำคัญ)*

### 🔴 P0 — Blocking (ต้องแก้ทันที ขวางการใช้งานหรือผิด WCAG Level A / Screen Reader ใช้งานไม่ได้)

#### [P0-1] `<ชื่อปัญหาที่ชัดเจน>`
- **Pillar:** `<WCAG / Screen Reader / UX / Consistency>`
- **Owner:** `<Frontend Dev | Mobile Dev | Designer | Shared (Design + Dev)>`
- **Location:** `[Component.tsx](file:///absolute/path/to/Component.tsx#L42-L58)` *(หรือ Figma Node)*
- **Standard / Heuristic:** เช่น `WCAG 2.2 SC 4.1.2 (Name, Role, Value)` / `Nielsen #9`
- **ภาพประกอบ (Visual Evidence):** *(ใส่เมื่อมีภาพหน้าจอ/UI ที่ชี้จุดเกิดปัญหาได้ชัดเจน — คัดลอกไฟล์ไว้ใน `<Artifact Directory>/screenshots/` ก่อนเสมอ)*
  ![จุดที่พบปัญหา P0-1 บนหน้าจอ](/absolute/path/to/artifact-dir/screenshots/p0-1-issue.png)
- **ปัญหาและผลกระทบ (What & Impact):** อธิบายให้ชัดว่าผิดตรงไหน และส่งผลต่อผู้ใช้จริงอย่างไร
- **แนวทางแก้ไข (Concrete Fix):**
  ```tsx
  // ❌ Before
  <div onClick={onClose}><CloseIcon /></div>

  // ✅ After
  <button type="button" onClick={onClose} aria-label="ปิดหน้าต่างชำระเงิน">
    <CloseIcon aria-hidden="true" />
  </button>
  ```

### 🟠 P1 — Major (ควรแก้ก่อน Release — ผิด WCAG AA หรือ UX/Consistency Drift สูง)
*(ใช้โครงสร้างเดียวกับ P0)*

### 🟡 P2 — Minor (ควรแก้ใน Sprint ถัดไป — มี workaround แต่ลดคุณภาพ)
*(ใช้โครงสร้างเดียวกับ P0)*

### ⚪ P3 — Polish (ปรับเพิ่มความเนี้ยบเมื่อมีเวลา)
*(สรุปสั้นเป็น Bullet List ไม่เกิน 3–5 ข้อ)*

---

## 6. ปัญหาเชิงระบบที่เกิดซ้ำ (Systemic Patterns)

สรุปรูปแบบปัญหาที่เกิดซ้ำตั้งแต่ 3 ไฟล์ขึ้นไป หรือเกิดซ้ำตั้งแต่ 5 ครั้งขึ้นไป (ควรแก้ที่ระดับ Design System / Lint / Base Component มากกว่าไล่แก้ทีละหน้า):
- เช่น *"พบ Hard-coded Hex Color กระจายใน 12 ไฟล์ — ควรย้ายไปใช้ CSS Variables / Tailwind semantic tokens"*
- เช่น *"Inline `<svg>` ในปุ่มไม่มี `aria-hidden="true"` ทั่วทั้งโฟลเดอร์ `components/` — ควรตั้ง default ใน Icon wrapper"*

---

## 7. สิ่งที่ทีมทำได้ดีอยู่แล้ว (Positive Findings)

ระบุจุดแข็งที่ตรวจพบจริงในโปรเจกต์เพื่อรักษาและขยายผลต่อ (อย่างน้อย 2–3 ข้อ):
- เช่น ...

---

## 8. แผนการปรับปรุงสำหรับทีม (Prioritized Team Roadmap)

### สำหรับทีม Engineering (Frontend / Mobile Dev)
- [ ] **[Quick Win / P0]** ...
- [ ] **[Pre-Release / P1]** ...
- [ ] **[Systemic Refactor / P2]** ...

### สำหรับทีม Design (UX / UI Designer)
- [ ] **[Pre-Release / P1]** ...
- [ ] **[Design System / P2]** ...
`````

---

## Quality Guardrails for Report Writing

- **Constructive, Objective & Non-Discrediting Tone:** Use neutral, factual, collaborative Thai phrasing focused on user impact and standards. **NEVER** use belittling or subjective taste-judging words such as *"ล้าสมัย"*, *"เชย"*, *"แย่"*, *"ห่วย"*, *"พัง"*, *"outdated"*, *"ugly"*, or *"sloppy"*. Frame every finding around observable evidence and actionable improvement (e.g., *"ลำดับสายตายังไม่ชัดเจน"* instead of *"ดีไซน์ล้าสมัย"*).
- **Always include a real timestamp:** Populate `**Audited At:**` with the actual local date/time/timezone and use `ux-audit-report-YYYYMMDD-HHmm.md` as the Artifact filename.
- **Copy screenshots before embedding:** Every embedded `![caption](/abs/path)` must point to a real image file already copied into `<Artifact Directory>/screenshots/`. Never invent or link placeholder images.

- **Never invent paths or line numbers:** Every `file://` link must come from files you actually read or scanner output you verified.
- **Avoid generic advice:** Replace *"ควรปรับปรุง accessibility ให้ดีขึ้น"* with exact attributes, ARIA roles, token names, or pixel/pt targets.
- **Keep Mermaid valid:** In `xychart-beta`, quote axis labels containing spaces or special characters, and use plain numeric values `0`–`100`.
- **Keep severity calibrated:** Everything cannot be `P0`. Reserve `P0` for showstoppers (task blocked, keyboard trap, `aria-hidden` on focusable controls, WCAG A failure, broken screen reader core flow).
- **Don't forget Positive Findings:** Good audits build team momentum, not just criticism.
