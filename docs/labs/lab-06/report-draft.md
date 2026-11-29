# CPE334 Lab 6: Independent User Acceptance Testing and Defect Management

**Course:** CPE334 Software Engineering — Semester 1/2026 (Section 1)  
**Theme:** Personal Finance (`Pocket48` — Personal Money and Expense Logging System)  
**Submission Files:** `lab6_sec1_Pocket48.pdf` (primary grading surface) & `lab6_sec1_Pocket48.docx`  
**Linked Issues:** `#48`, `#49`, `#50`, `#51`, `#52`, `#53`, `#54`, `#89`–`#94`

---

## 1. Document Metadata & Teams

### Product Team (`Pocket48` / Team `แพรและแพรว`)
| Field | Value |
|---|---|
| **Team Name** | `แพรและแพรว` (`Pocket48`) |
| **Student 1** | Achiraya Inta (`67070505229`, GitHub: `@Achikan`) |
| **Student 2** | Thanakorn Pahunrat (`67070505217`, GitHub: `@il0lk3`) |
| **Repository URL** | `https://github.com/il0lk3/pocKet48` |
| **Sprint 1 Scope** | `F-01`–`F-05` (`FR-01`–`FR-07`, `BR-01`–`BR-05`, `BR-07`, `BR-10`, `NFR-01`–`NFR-03`) per `docs/sprints/sprint-1/contracts.md` v1.2 |
| **Initial Tested Baseline (`Not Accepted`)** | Tag `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`), Cloud Run rev `s90606c10-00008-c2z` |
| **Corrected Accepted Release** | `main` @ `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b`, Cloud Run rev **`s90606c10-00010-6lm`** |
| **Deployed Application URL** | `https://s90606c10-4d7hbszvwq-as.a.run.app` |
| **Final Independent UAT Decision (Our Product)** | **`Accepted`** *(0 open defects, 0 known limitations; signed off by `No Mercy` on `2026-11-29`)* |

### Partner UAT Team (`No Mercy` / `TH-024` — `Pollipop`)
| Field | Value |
|---|---|
| **Partner Team Name** | `No Mercy` (`TH-024`) |
| **Partner Member 1** | ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, GitHub: `@phatthidawadi`) |
| **Partner Member 2** | ปทิตญา แก้ววิเชียร (`67070505220`, GitHub: `@lmaybelgracel`) |
| **Partner Repository URL** | `https://github.com/phatthidawadi/pollipop` |
| **Partner Initial Tested Baseline** | `main` @ `049a2203620ef935fe1325a3ee471f57fa0235ec`, Cloud Run rev `sda0ec11f-00007-ngv` |
| **Partner Corrected Accepted Release** | `main` @ `fe794183cd54d527b3fe5780e161293cc969cb7e`, Cloud Run rev **`sda0ec11f-00008-2pw`** |
| **Partner Deployed Application URL** | `https://sda0ec11f-4d7hbszvwq-as.a.run.app` |
| **Our Final Independent UAT Decision (Partner App)** | **`Accepted`** *(0 open defects, 0 known limitations; signed off by `Pocket48` on `2026-11-29`)* |

---

## 2. Contents Navigation (Mirrored in Final PDF with Exact Page Numbers)

| Section | Description | Evidence IDs | Source Document |
|---|---|---|---|
| **Part A (20 pts)** | Sprint 1 UAT Plan (`UAT-01`–`UAT-05`) & Safe Handoff (`#48`, `#49`) | `E-A01`, `E-A02` | `uat-plan.md`, `handoff.md` |
| **Part B (25 pts)** | Independent UAT Execution on `Pollipop` (`UAT-01`–`UAT-06`, `#50`) | `E-B01`–`E-B06` | `uat-execution-partner.md` |
| **Part C (20 pts)** | Outgoing Defect Reports (`pollipop#50`–`#52`) & Incoming Triage (`pocKet48#89`–`#94`, `#51`) | `E-C01`–`E-C03` | `uat-execution-partner.md`, `triage.md` |
| **Part D (35 pts)** | RED/GREEN Resolution (`PR #95`, `PR #97`), CI/Redeploy (`s90606c10-00010-6lm`), & Bilateral Independent Retest Sign-Off (`#52`, `#53`) | `E-D01`–`E-D05` | `triage.md`, `retest-and-signoff.md` |
| **Summary** | Version Traceability Table, Contribution Table, AI-Use Declaration & Known Limitations | — | Section 7 below |

---

## 3. Part A — UAT Preparation & Safe Handoff (`#48`, `#49`)

- Full executable Sprint 1 UAT plan (`UAT-01`–`UAT-05`) in [`docs/labs/lab-06/uat-plan.md`](./uat-plan.md) and safe handoff package in [`docs/labs/lab-06/handoff.md`](./handoff.md) (embedded in full inside `lab6_sec1_Pocket48.pdf`).
- Verified live pre-flight endpoints (`E-A01`) and private Secret Manager credential handoff (`E-A02`, zero passwords in Git/PDF).

---

## 4. Part B — Independent UAT Execution on Partner App (`Pollipop`, `#50`)

- Executed all 6 agreed cases (`UAT-01`–`UAT-06`) across both teammates (`@Achikan`: `UAT-01`, `UAT-02`, `UAT-05`; `@il0lk3`: `UAT-03`, `UAT-04`, `UAT-06`) against `main @ 049a220` (`sda0ec11f-00007-ngv`) — **6/6 PASS** with actual HTTP/UI observations and screenshots (`E-B01`–`E-B06`). Full log in [`docs/labs/lab-06/uat-execution-partner.md`](./uat-execution-partner.md).

---

## 5. Part C — Defect Reporting & Triage (`#50`, `#51`)

- **Outgoing Defect Reports (`Pocket48` → `No Mercy`):** 3 reproducible Minor defects filed directly on `phatthidawadi/pollipop`: `#50` (`DEF-P-01`, `@il0lk3`), `#51` (`DEF-P-02`, `@il0lk3` & `@Achikan`), `#52` (`DEF-P-03`, `@Achikan`). All 3 were accepted and fixed by `No Mercy`.
- **Incoming Findings Triage (`No Mercy` → `Pocket48`, `#51`):** 6 legitimate findings received (`#89`–`#94`: 2 Major `#89`, `#90` + 4 Minor `#91`–`#94`), all 6 classified as `accepted defect` and resolved in full. Full triage table in [`docs/labs/lab-06/triage.md`](./triage.md).

---

## 6. Part D — Resolution, RED/GREEN, Redeploy & Bilateral Independent Retest (`#52`, `#53`)

- **Backend/Security Hotfix (`@il0lk3`, PR `#95` → `main`, reviewed by `@Achikan`):** Resolved `#89` (`DEF-01` Major), `#93` (`DEF-05`), `#94` (`DEF-06`); RED `500c884` (`3 failed`) → GREEN `5b3f07e` (`7 files / 38 passed`, `tsc 0 errors`).
- **Frontend UX Hotfix (`@Achikan`, PR `#97` → `main`, reviewed by `@il0lk3`):** Resolved `#90` (`DEF-02` Major), `#91` (`DEF-03`), `#92` (`DEF-04`); RED `4647278` (`3 failed`) → GREEN `391adba` (`3 files / 14 passed`, `vite build 0 errors`).
- **Cloud Run Redeployment (`E-D03`):** `Deploy demo` Run [`#46247936437`](https://github.com/il0lk3/pocKet48/actions/runs/46247936437) deployed `main @ 482ab6942c17cc20b7c77e3f43bca6fb029f1e4b` to **`s90606c10-00010-6lm`** (verified live via `/api/health`, `/api/ready`, malformed JSON `400 JSON`, unknown `/api/*` `404 JSON`, and security/no-cache headers). Fixes back-merged into `staging` via PR `#100`.
- **Partner Retest & Sign-Off on `Pocket48` (`#52`, `E-D04`):** `No Mercy` (`@lmaybelgracel` & `@phatthidawadi`, `2026-11-29 16:47–16:58 ICT`) verified 6/6 fixes + `UAT-01`–`05` regression → **`Accepted` (`0` open defects, `0` known limitations)**.
- **Our Retest & Sign-Off on `Pollipop` (`#53`, `E-D05`):** `Pocket48` (`@il0lk3` & `@Achikan`, `2026-11-29 17:09–17:17 ICT`) verified 3/3 fixes (`#50`, `#51`, `#52`) + `AC-36`/`UAT-03` regression on `fe79418` / `sda0ec11f-00008-2pw` → **`Accepted` (`0` open defects, `0` known limitations)**. Full sign-off record in [`docs/labs/lab-06/retest-and-signoff.md`](./retest-and-signoff.md).

---

## 7. Team Contribution, AI-Use Declaration & Known Limitations

### 7.1 Team Contribution Table
| Member | Product Team (`Pocket48`) | UAT Team (`Pollipop`) | Reviews & Report |
|---|---|---|---|
| **Achiraya Inta (`67070505229`, `@Achikan`)** | Authored `#48` UAT Plan (PR `#55`), `#49` Handoff (PR `#76`), `#50` execution log (PR `#80`, `#88`), `#54` draft (PR `#82`); fixed Frontend defects `#90` (Major), `#91`, `#92` via TDD in **PR `#97`** → `main` | Executed `UAT-01`, `UAT-02` (Steps 1–7), `UAT-05` (`PASS`); filed [`pollipop#52`](https://github.com/phatthidawadi/pollipop/issues/52) (`DEF-P-03`); co-signed final `Accepted` decision | Reviewed & merged PR `#84`, PR `#95` (Backend Hotfix), PR `#96` (Triage), PR `#100` (Back-merge) |
| **Thanakorn Pahunrat (`67070505217`, `@il0lk3`)** | Authored `#51`–`#53` Triage & Retest templates/logs (PR `#84`, `#96`, `#101`); fixed Backend/Security defects `#89` (Major), `#93`, `#94` via TDD in **PR `#95`** → `main`; back-merged `main` → `staging` (PR `#100`) | Executed `UAT-03`, `UAT-04`, `UAT-06` (`PASS`); filed [`pollipop#50`](https://github.com/phatthidawadi/pollipop/issues/50) (`DEF-P-01`) & [`#51`](https://github.com/phatthidawadi/pollipop/issues/51) (`DEF-P-02`); led Independent Retest on `fe79418`/`sda0ec11f-00008-2pw` & co-signed `Accepted` | Reviewed PR `#55` (`REQUEST_CHANGES` → `APPROVED`), `#76`, `#80`, `#82` (`REQUEST_CHANGES` → `APPROVED`), `#88`, `#97` (Frontend Hotfix); compiled final Lab 6 PDF/DOCX |

### 7.2 AI-Use Declaration
- **Tools Used:** Google Antigravity / Gemini AI assistant (used by `@il0lk3` and `@Achikan` during Lab 6 preparation, test scaffolding, browser-assisted UAT execution, code review cross-checking, and report formatting).
- **Verification Statement:** All Sprint 1 UAT plans, automated RED/GREEN regression tests (`lab6_backend_defects.test.ts`, `Lab6DefectFixes.test.tsx`), backend/frontend fixes, live browser UAT & retest runs on Cloud Run, GitHub PR reviews, and acceptance sign-offs were executed and verified directly by the two student authors against live deployed systems and real CI outputs. No evidence, test output, defect report, or partner sign-off was fabricated.

### 7.3 Known Limitations
- **Sprint 1 Acceptance Limitations:** **None (`0` open defects, `0` documented minor limitations)** on both `Pocket48` (`482ab69` / `s90606c10-00010-6lm`) and `Pollipop` (`fe79418` / `sda0ec11f-00008-2pw`).
- **Scope Boundary Note:** Sprint 2 & Sprint 3 features (`F-07`–`F-15`) developed in parallel on `staging` were intentionally kept isolated from `main` during Lab 6 so Sprint 1 acceptance strictly tested `F-01`–`F-05` + accepted Sprint 1 defect fixes.
