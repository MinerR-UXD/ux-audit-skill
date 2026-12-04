# รายงานตรวจสอบคุณภาพ UX, WCAG 2.2 AA & Consistency (ตัวอย่าง)
โปรเจกต์ : `Checkout & Payment Flow (examples/fixtures)`

> **Audited At:** `2026-12-02 16:37 (+07:00)`  
> **Target:** `examples/fixtures/` (`CheckoutModal` & `PaymentHeader`)  
> **Platform:** Mixed (`web`, `react-native`)  
> **Audit Mode:** Full (`WCAG 2.2 AA + Screen Reader + UX Heuristics + Consistency`)  
> **Coverage Provenance:** `Code-Only Static Audit (audit-scan.mjs + Manual Source Review)`  
> **Baseline Reference:** Internal Self-Consistency *(ไม่พบ `DESIGN.md` หรือไฟล์ Token กลาง)*  
> **Visual Evidence:** ไม่มีภาพหน้าจอ (Code-Only Static Audit)  
> **Audit Scope & Limitations:** ตรวจสอบโค้ดทั้งหมด 3 ไฟล์ตัวอย่าง (Web TSX, CSS, React Native TSX) — ยังไม่ได้ตรวจสอบ Pixel Contrast และ Focus Order บน Live Browser / Simulator

> [!NOTE]
> **Disclaimer (วัตถุประสงค์และหลักการตรวจสอบ):**  
> รายงานฉบับนี้จัดทำขึ้นเพื่อช่วยทีมตรวจสอบและยกระดับคุณภาพด้าน UX, ความเข้าถึงได้ (Accessibility) และความสอดคล้องของระบบ (Consistency) ร่วมกันอย่างสร้างสรรค์ **โดยไม่มีเจตนาลดทอนคุณค่า (Discredit) หรือตำหนิผลงานของทีมออกแบบและทีมพัฒนาแต่อย่างใด**  
> ข้อมูลและข้อเสนอแนะทั้งหมดประเมินตามหลักการสากลที่เป็นกลาง ได้แก่ **WCAG 2.2 Level AA** (POUR + Screen Reader Readiness), **Nielsen's 10 Usability Heuristics**, **Cognitive Load ($\le 4$ Rule)**, **iOS HIG / Material Design 3** (สำหรับ Mobile) และ **Design System / Token Consistency** อ้างอิงจากหลักฐานจริงในโค้ด/UI ที่เข้าถึงได้ในรอบการตรวจนี้ ทั้งนี้การตัดสินใจนำไปปรับปรุงขึ้นอยู่กับดุลยพินิจและบริบทของทีมเป็นสำคัญ

---

## 1. Executive Health Dashboard

| เสาหลัก (Pillar) | คะแนน (Score) | ร้อยละ (%) | ระดับ (Rating) | ประเด็นสำคัญที่สุด (Key Finding) |
| :--- | :---: | :---: | :---: | :--- |
| **1. WCAG 2.2 AA & Screen Reader** | `5/20` | `25%` | Critical | พบ `aria-hidden="true"` บนปุ่มที่โฟกัสได้, ปุ่ม Icon-only ไม่มี `aria-label`, Modal ขาด `role="dialog"` |
| **2. UX Heuristics & Cognitive Load** | `16/32` *(2 n/a)* | `50%` | Acceptable | ข้อความ Error กว้างเกินไป (`"เกิดข้อผิดพลาด"`) ไม่มีทางออกหรือคำแนะนำแก้ไข |
| **3. Consistency & Design System** | `6/16` *(1 n/a)* | `38%` | Poor | ผสม Icon Library 2 ชุด (`lucide-react` + `@heroicons/react`) และใช้ Hard-coded Hex ทั่วโค้ด |
| **ภาพรวม (Overall Health)** | — | **`38%`** | **`Poor`** | **พบปัญหาทั้งหมด 13 รายการ (P0: 5 · P1: 5 · P2: 2 · P3: 1)** |

*หมายเหตุการคำนวณ: `Overall Health (%)` = ค่าเฉลี่ยร้อยละของเสาหลักที่ตรวจทั้งหมด (Unweighted Average ปัดเป็นจำนวนเต็ม)*

```mermaid
xychart-beta
    title "Audit Health Score by Pillar (%)"
    x-axis ["WCAG & SR", "UX Heuristics", "Consistency", "Overall"]
    y-axis "Score (%)" 0 --> 100
    bar [25, 50, 38, 38]
```

> [!CAUTION]
> **Top Critical Blockers (ต้องแก้ไขทันทีก่อนปล่อยงาน — P0):**
> 1. **[P0] ใส่ `aria-hidden="true"` บนปุ่มยืนยัน** — ผู้ใช้ VoiceOver/NVDA ไม่ได้ยินปุ่มยืนยันการชำระเงิน ([web-sample.tsx](file:///examples/fixtures/web-sample.tsx#L39-L41))
> 2. **[P0] ปุ่มปิดแบบ Icon-only ไม่มี `aria-label` และใช้ `<div onClick>`** — ผู้ใช้คีย์บอร์ดและ Screen Reader กดปิด Modal ไม่ได้ ([web-sample.tsx](file:///examples/fixtures/web-sample.tsx#L27-L36))
> 3. **[P0] ปุ่ม Back บน React Native ไม่มี `accessibilityLabel`** — TalkBack/VoiceOver อ่านไม่ได้ว่าปุ่มนี้ทำหน้าที่อะไร ([mobile-sample.tsx](file:///examples/fixtures/mobile-sample.tsx#L14-L16))

---

## 2. Pillar 1: WCAG 2.2 Level AA & Screen Reader Readiness

### 2.1 คะแนนรายมิติ WCAG (Score: `5/20`)
| # | มิติ (Dimension) | คะแนน | ประเด็นหลักที่พบ |
| :---: | :--- | :---: | :--- |
| 1 | Perceivable (Alt, Contrast, Color, Reflow) | `1/4` | `<img>` ไม่มี `alt` attribute |
| 2 | Operable (Keyboard, Focus, Targets, Motion) | `1/4` | `outline: none` ไม่มี `focus-visible`, `tabIndex={2}`, ปุ่มขนาด `16×16px` (`w-4 h-4`), ขาด `prefers-reduced-motion` |
| 3 | Understandable (Lang, Labels, Errors) | `1/4` | Input อีเมลใช้ `placeholder` แทน `<label>`, Error ไม่ระบุสาเหตุ |
| 4 | Robust & Screen Reader Code Readiness | `1/4` | ขาด `role="dialog"`, ขาด `aria-live`, ใส่ `aria-hidden="true"` บนปุ่ม |
| 5 | Touch, Responsive & Platform A11y | `1/4` | React Native ปิด `allowFontScaling={false}` ล็อกขนาดฟอนต์ระบบ |

### 2.2 Screen Reader Code Readiness Inventory (การฝังโค้ดรองรับ Screen Reader)

| หมวดการฝังโค้ด Screen Reader | สถานะ | หลักฐานที่พบในโค้ด (Code Evidence) | จุดที่ต้องปรับปรุง |
| :--- | :---: | :--- | :--- |
| **1. Document Language & Landmarks** (`lang`, `<main>`, `<nav>`) | `บางส่วน` | พบ `<header>` 1 จุด (ไม่พบ `<main>` หรือ `<html lang>`) | เพิ่ม `lang="th"` ที่ root layout และครอบเนื้อหาหลักด้วย `<main>` |
| **2. Heading Outline & Semantic Tables** (`h1–h6`) | `บางส่วน` | พบ `<h1>` กระโดดไป `<h3>` ข้าม `<h2>` | ปรับ `<h3>` เป็น `<h2>` เพื่อให้โครงสร้าง Heading ต่อเนื่อง |
| **3. Accessible Names & Form Labels** (`<label>`, `aria-label`, `accessibilityLabel`) | `บางส่วน` | พบ `<label htmlFor="coupon-code">` และ `accessibilityLabel` 1 จุด แต่ปุ่ม icon-only และ input อีเมลยังขาด | เพิ่ม `<label>` ให้ช่องอีเมล และใส่ `aria-label` / `accessibilityLabel` ทุกปุ่มไอคอน |
| **4. Decorative Hiding & `.sr-only`** (`aria-hidden="true"`, `alt=""`) | `ยังไม่พบ` | พบ `aria-hidden="true"` วางผิดที่บน `<button>` และ inline `<svg>` ไม่ได้ซ่อน | เอา `aria-hidden` ออกจาก `<button>` และย้ายไปใส่บน `<svg>` แทน |
| **5. Dynamic Live Regions** (`aria-live`, `role="alert"`, `role="status"`) | `ยังไม่พบ` | `errorMessage` แสดงเป็น `<p>` ธรรมดา ไม่มีการแจ้งเตือน Screen Reader | เพิ่ม `role="alert"` (หรือ `aria-live="assertive"`) บนข้อความ error |
| **6. Stateful Widgets & Modals** (`role="dialog"`, `aria-modal`, Focus Trap) | `ยังไม่พบ` | `CheckoutModal` ใช้ `<div>` เปล่าไม่มี `role="dialog"` และ `aria-modal="true"` | เพิ่ม `role="dialog" aria-modal="true" aria-labelledby` และ Focus Trap |

---

## 3. Pillar 2: UX Heuristics, Cognitive Load & Personas

### 3.1 Nielsen's 10 Usability Heuristics (Score: `16/32` — `50%` Acceptable)
| # | Heuristic | Score | Key Issue / Observation |
| :---: | :--- | :---: | :--- |
| 1 | Visibility of System Status | `1/4` | ไม่มี Loading state ขณะกดยืนยันชำระเงิน |
| 2 | Match Between System and Real World | `3/4` | ใช้ภาษาไทยเข้าใจง่าย (`ชำระเงิน`, `รหัสส่วนลด`) |
| 3 | User Control and Freedom | `2/4` | มีปุ่มปิด แต่กด `Esc` ปิด Modal ไม่ได้ |
| 4 | Consistency and Standards | `1/4` | ปุ่มปิดมีทั้งข้อความ `"ปิด"` และไอคอน `X` ซ้ำซ้อนกันใน Modal เดียว |
| 5 | Error Prevention | `2/4` | ยังไม่มีการตรวจสอบรูปแบบอีเมลก่อนกดยืนยัน |
| 6 | Recognition Rather Than Recall | `2/4` | ช่องอีเมลใช้ placeholder ซึ่งหายไปทันทีที่เริ่มพิมพ์ |
| 7 | Flexibility and Efficiency of Use | `n/a` | Component ระดับ Modal ชำระเงินสั้น ไม่จำเป็นต้องมี shortcut ซับซ้อน |
| 8 | Aesthetic and Minimalist Design | `2/4` | มีปุ่มปิดซ้ำ 2 จุดและไอคอนลอย (`XMarkIcon`) ไม่มีหน้าที่ชัด |
| 9 | Help Users Recognize, Diagnose, and Recover from Errors | `1/4` | ข้อความ `"เกิดข้อผิดพลาด"` ไม่บอกว่าผิดตรงไหนและต้องแก้อย่างไร |
| 10 | Help and Documentation | `n/a` | อยู่นอกขอบเขตของ Modal ตัวอย่างนี้ |

### 3.2 Cognitive Load Assessment
- **ผลประเมิน:** `Moderate` (ไม่ผ่าน `2/8` ข้อ)
- จุดที่เพิ่มภาระความจำ/ความสับสน:
  - **Clear Hierarchy:** มีปุ่มปิดซ้ำซ้อน 2 จุดใน Modal เดียว (ข้อความ `"ปิด"` และไอคอน `X`) พร้อมไอคอน `XMarkIcon` ลอยอยู่โดยไม่มีบทบาทชัดเจน
  - **No Memory Bridge:** ช่องกรอกอีเมลใช้ `placeholder` แทน `<label>` ทำให้ผู้ใช้เสียบริบทของช่องทันทีที่เริ่มพิมพ์

### 3.3 Persona Simulate (จำลองการใช้งานจริง 2–3 Personas)

| Persona (บทบาท) | จุดที่ติดขัด (Element / Flow) | สิ่งที่พบจากการจำลอง (Simulated Experience & Impact) | ระดับ |
| :--- | :--- | :--- | :---: |
| **Sam** *(Screen Reader / Keyboard User)* | `CheckoutModal` (ปุ่มยืนยัน + Error message) | เปิด Modal แล้วไม่รู้ว่าอยู่ในหน้าต่างชำระเงิน (ไม่มี `role="dialog"`), Tab ไปเจอปุ่มยืนยันที่ถูกซ่อน (`aria-hidden="true"`), และพอกดส่งแล้วไม่รู้ว่าเกิด Error เพราะไม่มี `role="alert"` | `P0` |
| **Casey** *(Mobile User)* | ปุ่มปิด `w-4 h-4` + `PaymentHeader` | ปุ่มปิดขนาด `16×16px` เล็กเกินกว่าจะใช้นิ้วโป้งแตะโดนได้ง่าย และหน้า Mobile ล็อก `allowFontScaling={false}` ทำให้ผู้ที่ตั้งค่าฟอนต์ใหญ่บนเครื่องอ่านลำบาก | `P1` |

---

## 4. Pillar 3: Consistency & Design System Alignment (Score: `6/16` — `38%` Poor)

| # | ชั้นการตรวจ (Consistency Layer) | คะแนน | ประเด็นหลักที่พบ |
| :---: | :--- | :---: | :--- |
| 1 | Visual & Design Token Consistency | `1/4` | ใช้สี Hard-coded (`#fafafa`, `#e5e7eb`, `#f8fafc`, `#333333`) และค่า Tailwind Arbitrary (`p-[17px]`, `rounded-[9px]`, `bg-[#ffffff]`, `text-[#dc2626]`) กระจายทั้ง 3 ไฟล์ |
| 2 | Component & Interaction Consistency | `1/4` | ผสม Icon Library 2 ชุด (`lucide-react` และ `@heroicons/react`), ปุ่มปิดมี 2 รูปแบบซ้ำซ้อนใน Modal เดียว, และใช้ `z-[9999]` / `z-index` สูงผิดปกติ |
| 3 | UX Copy & Terminology (TH/EN) | `2/4` | คำปุ่มหลักเป็นภาษาไทยสอดคล้องกัน แต่ข้อความ Error (`"เกิดข้อผิดพลาด"`) ไม่ตามแพตเทิร์น `[สาเหตุ] + [วิธีแก้ไข]` |
| 4 | Layout, Responsive & Platform Consistency | `2/4` | โครงสร้างพื้นฐานแบ่งส่วนชัดเจน แต่ Mobile ล็อก `allowFontScaling={false}` และขนาดปุ่มปิดบนเว็บเล็กกว่ามาตรฐาน (`16×16px`) |
| 5 | Source-of-Truth Alignment (Code ↔ DESIGN.md / Figma) | `n/a` | ไม่พบ `DESIGN.md` หรือไฟล์ Figma ในรอบการตรวจนี้ (ประเมินแบบ Internal Self-Consistency และปรับคะแนนเต็มเป็น `/16`) |

---

## 5. รายละเอียดปัญหาและแนวทางแก้ไข (ตัวอย่าง P0 / P1)

### 🔴 P0 — Blocking

#### [P0-1] ปุ่มยืนยันใส่ `aria-hidden="true"` และ Modal ขาด `role="dialog"`
- **Pillar:** Screen Reader / WCAG 2.2 AA
- **Owner:** `Frontend Dev`
- **Location:** [web-sample.tsx](file:///examples/fixtures/web-sample.tsx#L19-L41)
- **Standard:** `WCAG 2.2 SC 4.1.2 (Name, Role, Value)`
- **ปัญหาและผลกระทบ:** การใส่ `aria-hidden="true"` บน `<button>` ทำให้คีย์บอร์ดโฟกัสเข้าไปได้แต่ Screen Reader ไม่อ่านออกเสียง ผู้ใช้ตาบอดจะไม่สามารถชำระเงินได้เลย
- **แนวทางแก้ไข (Concrete Fix):**
  ```tsx
  // ❌ Before
  <div className="modal-overlay">
    <button aria-hidden="true" onClick={handleSubmit}>ยืนยัน</button>
  </div>

  // ✅ After
  <div
    role="dialog"
    aria-modal="true"
    aria-labelledby="checkout-title"
    className="modal-overlay"
  >
    <h1 id="checkout-title">ชำระเงิน</h1>
    <button type="button" onClick={handleSubmit}>ยืนยันการชำระเงิน</button>
  </div>
  ```

### 🟠 P1 — Major

#### [P1-1] Error Message ไม่ระบุสาเหตุและไม่มี `role="alert"`
- **Pillar:** Screen Reader & UX Heuristics
- **Owner:** `Shared (Design + Dev)`
- **Location:** [web-sample.tsx](file:///examples/fixtures/web-sample.tsx#L15-L54)
- **Standard:** `WCAG 2.2 SC 4.1.3 (Status Messages)`, `Nielsen #9`
- **แนวทางแก้ไข:** เปลี่ยนข้อความเป็นระบุสาเหตุ+วิธีแก้ เช่น `"ไม่สามารถชำระเงินได้ กรุณาตรวจสอบอีเมลและลองใหม่อีกครั้ง"` พร้อมใส่ `role="alert"`

---

## 6. ปัญหาเชิงระบบที่เกิดซ้ำ (Systemic Patterns)

สรุปรูปแบบปัญหาที่เกิดซ้ำตั้งแต่ 3 ไฟล์ขึ้นไป หรือเกิดซ้ำตั้งแต่ 5 ครั้งขึ้นไป:
- **Hard-coded Colors (`consistency-hardcoded-color`):** พบ 4 จุดกระจายครบทั้ง 3 ไฟล์ (`web-sample.tsx`, `styles-sample.css`, `mobile-sample.tsx`) — ควรนิยาม Semantic Color Tokens กลาง (CSS Variables / Tailwind theme / React Native theme) เพื่อรองรับ Dark Mode และป้องกันสีเพี้ยน
- **Arbitrary Utility Values & Inline Styles:** พบค่า Tailwind แบบกำหนดเอง (`bg-[#ffffff]`, `p-[17px]`, `rounded-[9px]`, `text-[#dc2626]`) ร่วมกับ inline `style={{ ... }}` — ควรบังคับใช้ Design Scale และเพิ่ม Lint rule

---

## 7. สิ่งที่ทีมทำได้ดีอยู่แล้ว (Positive Findings)
- ช่องกรอกรหัสส่วนลดผูก `<label htmlFor="coupon-code">` กับ `id="coupon-code"` ถูกต้องตามมาตรฐาน Screen Reader
- ปุ่มลบสินค้าใช้ `aria-label="ลบสินค้าออกจากตะกร้า"` ร่วมกับ `<Trash2 aria-hidden="true" />` เป็นตัวอย่างที่ดีสำหรับขยายใช้กับปุ่มไอคอนอื่น
- ปุ่มช่วยเหลือบน React Native กำหนด `accessibilityRole="button"` และ `accessibilityLabel` ชัดเจน

---

## 8. แผนการปรับปรุงสำหรับทีม (Prioritized Team Roadmap)

### สำหรับทีม Engineering (Frontend / Mobile Dev)
- [ ] **[Quick Win / P0]** ลบ `aria-hidden="true"` ออกจากปุ่มยืนยัน และเปลี่ยน `<div onClick>` เป็น `<button type="button">`
- [ ] **[Quick Win / P0]** ใส่ `accessibilityLabel` และ `accessibilityRole="button"` ให้ปุ่ม Back บน React Native (`PaymentHeader`)
- [ ] **[Quick Win / P0]** เพิ่ม `role="dialog" aria-modal="true"` ให้ `CheckoutModal` และใส่ `role="alert"` ให้ข้อความ error
- [ ] **[Pre-Release / P1]** ลบ `allowFontScaling={false}` บน Mobile และเพิ่ม `:focus-visible` ring ทดแทน `outline: none`
- [ ] **[Systemic Refactor / P2]** ยุบ Icon Library ให้เหลือชุดเดียว (`lucide-react`) และสร้าง Design Tokens แทน Hard-coded Hex

### สำหรับทีม Design (UX / UI Designer)
- [ ] **[Pre-Release / P1]** กำหนด Error Copy Pattern ภาษาไทยที่ระบุสาเหตุ + วิธีแก้ไขแทนคำว่า `"เกิดข้อผิดพลาด"`
- [ ] **[Design System / P2]** ระบุขนาด Touch Target ขั้นต่ำ (`44×44px` Web / `44pt` iOS / `48dp` Android) และ Focus Ring Spec ใน `DESIGN.md`
