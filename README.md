# `/ux-audit` — Team Skill สำหรับตรวจ WCAG 2.2 AA, Screen Reader, UX Heuristics & Consistency

Shareable Agent Skill สำหรับทีม Design และ Engineering เพื่อตรวจสอบคุณภาพโปรเจกต์แบบ **Read-Only** แล้วออกรายงานเป็น **Artifact ภาษาไทย** (คงศัพท์เทคนิคมาตรฐานเป็นภาษาอังกฤษ) ที่ระบุคะแนน, จุดที่ต้องแก้พร้อมลิงก์ไฟล์/บรรทัด, ผู้รับผิดชอบ (`Designer` / `Frontend Dev` / `Mobile Dev`) และโค้ดตัวอย่าง Before/After

รองรับครบทั้ง **Web Frontend** (React / Next.js / Vue / HTML & Tailwind), **Mobile** (React Native / Flutter / iOS / Android), และ **Figma Design Files** (ผ่าน Figma MCP หรือเทียบกับ `DESIGN.md`)

---

## คำสั่งที่ใช้เรียกงาน (Usage Cheat Sheet)

หลังติดตั้งแล้ว สามารถเรียกใช้งานได้ 2 วิธี: พิมพ์ Slash Command `/ux-audit ...` หรือพิมพ์ภาษาไทย/อังกฤษแบบธรรมชาติได้เลย

| คำสั่ง | การทำงาน | ตัวอย่าง |
| :--- | :--- | :--- |
| `/ux-audit` | แสดงเมนูโหมดตรวจทั้งหมด (ไม่รันเองอัตโนมัติ) | `/ux-audit` |
| `/ux-audit full [target]` | ตรวจครบทั้ง 3 เสาหลัก (WCAG + Screen Reader + UX + Consistency) | `/ux-audit full src/pages/checkout` |
| `/ux-audit wcag [target]` | เจาะลึก **WCAG 2.2 Level AA** และ Mobile Accessibility | `/ux-audit wcag src/components/` |
| `/ux-audit sr [target]` | เจาะลึก **Screen Reader Readiness** ในโค้ดหน้าบ้านและ Mobile (VoiceOver / NVDA / TalkBack) | `/ux-audit sr src/components/Modal.tsx` |
| `/ux-audit ux [target]` | เจาะลึก **Nielsen's 10 Heuristics**, Cognitive Load ($\le 4$ rule) และ Persona Simulate | `/ux-audit ux http://localhost:3000` |
| `/ux-audit consistency [target]` | เจาะลึก **Design Tokens**, Component Patterns, UX Copy (TH/EN) และ Drift กับ `DESIGN.md` | `/ux-audit consistency src/` |
| `/ux-audit figma [figma-url]` | ตรวจ **Figma Design File** (Contrast, Target Size, States, Detached Tokens/Components) | `/ux-audit figma https://figma.com/design/...` |
| `/ux-audit diff` | ตรวจเฉพาะไฟล์ที่แก้ไขใน `git diff` (เหมาะสำหรับเช็กก่อนเปิด PR) | `/ux-audit diff` |

**ตัวอย่างการสั่งแบบภาษาธรรมชาติ:**
- *"ช่วยตรวจ WCAG กับดูว่าโค้ดหน้าบ้านฝัง Screen Reader ไว้ครบไหม ในโฟลเดอร์ `src/features/checkout`"*
- *"เช็ก Consistency ของปุ่มกับสีทั้งหมดเทียบกับ `DESIGN.md` แล้วออก Artifact Report ให้ทีมหน่อย"*
- *"ก่อนเปิด PR ช่วยรัน `/ux-audit diff` ดูจุดเสี่ยงให้ที"*

---

## วิธีติดตั้งสำหรับเพื่อนร่วมทีม (Installation)

### วิธีที่ 1: ติดตั้งระดับโปรเจกต์ผ่าน Git (แนะนำสำหรับแชร์ทั้งทีม)
คัดลอกโฟลเดอร์ `.agents/skills/ux-audit` ไปวางที่ root ของโปรเจกต์ทีมแล้ว commit ลง Git:

```bash
cp -R .agents/skills/ux-audit /path/to/your-project/.agents/skills/ux-audit
```

- **Antigravity**: ตรวจพบอัตโนมัติจาก `.agents/skills/ux-audit/SKILL.md` ทันทีที่เปิดโปรเจกต์
- **เพื่อนร่วมทีมทุกคน** ที่ `git pull` โปรเจกต์จะได้ใช้ `/ux-audit` เวอร์ชันเดียวกันทันทีโดยไม่ต้องตั้งค่าเพิ่ม

### วิธีที่ 2: ติดตั้งระดับเครื่อง (Global — ใช้ได้กับทุกโปรเจกต์)
รันสคริปต์ติดตั้งที่เตรียมไว้ใน repo นี้ (macOS / Linux):

```bash
# ติดตั้งแบบ Symlink ให้ Antigravity (~/.gemini/config/skills/ux-audit)
./scripts/install-global.sh

# ติดตั้งให้ทั้ง Antigravity, Claude Code และ Cursor พร้อมกัน
./scripts/install-global.sh --target all

# ติดตั้งแบบ Copy (ไม่ผูกกับโฟลเดอร์ repo นี้)
./scripts/install-global.sh --copy --target all
```

---

## โครงสร้างภายใน Skill

```text
.agents/skills/ux-audit/
├── SKILL.md                         # ศูนย์ควบคุม Router, Sub-commands และ Hard Invariants
├── references/
│   ├── wcag-checklist.md            # เกณฑ์ WCAG 2.2 AA (POUR) + Screen Reader Code Audit + Mobile A11y
│   ├── ux-heuristics.md             # Nielsen's 10 Heuristics + Cognitive Load + 5 Personas
│   ├── consistency-guide.md         # เกณฑ์ตรวจ Consistency 5 ชั้น (Tokens, Components, Copy TH/EN, Layout, Figma)
│   ├── figma-audit.md               # Playbook ตรวจ Figma (รองรับ Figma MCP และ Fallback)
│   └── report-template.md           # เทมเพลตรายงาน Artifact ภาษาไทย
└── scripts/
    └── audit-scan.mjs               # Zero-dependency Node.js static scanner (Node 18+)
```

### รัน Static Scanner แยกจาก Terminal (สำหรับ Dev / CI)
สามารถรันสคริปต์สแกนโค้ดได้โดยตรงโดยไม่ต้องลง package เพิ่ม:

```bash
# ดูสรุปแบบ Markdown ใน Terminal
node .agents/skills/ux-audit/scripts/audit-scan.mjs src/

# ดูผลแบบ JSON (รวม Screen Reader Signals Inventory)
node .agents/skills/ux-audit/scripts/audit-scan.mjs src/ --json

# สแกนเฉพาะไฟล์ที่แก้ใน git diff
node .agents/skills/ux-audit/scripts/audit-scan.mjs . --diff
```

---

## ตัวอย่างผลลัพธ์รายงาน

ดูตัวอย่าง Artifact Report ฉบับเต็มได้ที่ [examples/sample-audit-report.md](examples/sample-audit-report.md)

## การปรับแต่งเกณฑ์เฉพาะของทีม (Customizing)

- **เพิ่มคำศัพท์ห้ามใช้ / Glossary ของทีม**: แก้ที่ `.agents/skills/ux-audit/references/consistency-guide.md` (Layer 3)
- **เพิ่ม Rule สแกนโค้ดเฉพาะของทีม** (เช่น ห้ามใช้ legacy class หรือบังคับใช้ wrapper component): เพิ่มใน `.agents/skills/ux-audit/scripts/audit-scan.mjs`
- **ปรับรูปแบบรายงาน**: แก้ที่ `.agents/skills/ux-audit/references/report-template.md`
