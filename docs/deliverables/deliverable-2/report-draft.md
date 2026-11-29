# CPE 334 Project Deliverable 2: Pocket48 (Parts A–E) — Final Source Report (`#74`)

**Course:** CPE 334 Software Engineering — Semester 1/2026 (Section 1, 70 Points)  
**Team:** `แพรและแพรว` (`Pocket48` — Personal Money and Expense Logging System)  
**Students:** Achiraya Inta (`67070505229`, `@Achikan`) & Thanakorn Pahunrat (`67070505217`, `@il0lk3`)  
**Repository:** `https://github.com/il0lk3/pocKet48`  
**Immutable Submitted Tag / Commit:** `deliverable2-rc` / `main @ 6c1efc6cdd7a95c4fbf210dedfce3da017552bde`  
**Deployed Cloud Run URL & Revision:** `https://s90606c10-4d7hbszvwq-as.a.run.app` · **`s90606c10-00011-l7n`** (`v1.0.0 (6c1efc6)`)  
**Deploy Run:** [Deploy demo `#46269376073`](https://github.com/il0lk3/pocKet48/actions/runs/46269376073) (**114 passed, 0 failed, 0 skipped**)  
**Secret Hygiene:** Zero real passwords, session tokens, or connection strings appear in this report, PDF, or Git.

---

## Contents & Rubric Mapping (Official CPE 334 Deliverable 2 — 70 Points)

| Part | Rubric Scope & Embedded Source Documents | Points | Evidence IDs |
|---|---|---:|---|
| **Part A** | Sprint 1 Continuity & Change Status (`sprint1-release` -> `lab5-final` -> `482ab69` -> `deliverable2-rc`), Approved Baseline Revisions, & Complete Change/Defect Register ([`change-defect-register-and-plan.md`](./change-defect-register-and-plan.md)) | 5 | `E-A01`, `E-A02` |
| **Part B** | Sprint 2 Contracts (`F-07`–`F-12`, [`sprint-2/contracts.md`](../../sprints/sprint-2/contracts.md)), Complete Feature Completion Table ([`sprint-2/test-results.md`](../../sprints/sprint-2/test-results.md)), 2 Verbatim Automated Test Excerpts + TDD RED/GREEN Proof, & 2 Issue/PR Review Chains | 25 | `E-B01`–`E-B05` |
| **Part C** | Sprint 3 Contracts (`F-13`–`F-15`, [`sprint-3/contracts.md`](../../sprints/sprint-3/contracts.md)), Verified Sprint 3 Progress ([`sprint-3/test-results.md`](../../sprints/sprint-3/test-results.md)), & Exam-Aware Remaining-Work Plan (by 13 Dec 2026) | 15 | `E-C01`–`E-C02` |
| **Part D** | Complete Current SRS ([`docs/srs.md`](../../srs.md) `v1.1`), Feature Inventory ([`docs/features.md`](../../features.md) `v1.1`), System-Level SDS ([`docs/system-sds.md`](../../system-sds.md) `v1.1`), & Full Requirements-to-Test Traceability Matrix ([`docs/traceability.md`](../../traceability.md) `v2.2`) | 10 | `E-D01` |
| **Part E** | Integrated Release Candidate Version Table, CI/Deploy Output (`114/114`), Live `/api/health` & `/api/ready`, Captioned Live Cloud Run Program Demonstrations (`Figs. 1–4`), Setup Summary, Readiness Review ([`readiness-review.md`](./readiness-review.md)), Team Contributions, & AI-Use Declaration | 15 | `E-E01`–`E-E05` |

---

## Verbatim Selected Process & Verification Artifacts (Embedded in Self-Contained PDF)

### Automated Test Excerpt #1 — Backend Security & Signed-Cookie Integrity (`E-B02`, `lab6_backend_defects.test.ts`)
- **TDD Proof:** RED `500c884` (`3 failed (3)`) → GREEN `5b3f07e` (`7 files / 38 passed`, `tsc 0 errors`, PR `#95` → `main @ 482ab69`, back-merged via PR `#100`, passing in `deliverable2-rc` `6c1efc6`).

### Automated Test Excerpt #2 — Cross-Feature User Deactivation Revocation (`E-B03`, `sprint2_integration.test.ts:248-265`)
- Verifies `TEST-54` (`F-11` + `F-01` + `F-09` + `F-14` / `BR-06`): deactivating signed-in `user2` atomically revokes `/api/auth/me`, `/api/transactions`, `/api/summary`, and `/api/transactions/export.csv` (`401`) and returns generic `"Invalid email or password"` on login (`PR #101`, passing on `deliverable2-rc` `6c1efc6`).

### Issue / PR Review Chain #1 — Lab 6 Frontend Hotfix (`#90`–`#92` / PR `#97`, `E-B04`)
- Branch `fix/lab6-frontend-ux` (`@Achikan`), RED `4647278` (`3 failed`) → GREEN `391adba` (`3 files / 14 passed`), reviewed & `APPROVED` by `@il0lk3` (`2026-11-29 16:32 ICT`, CI Run `#46247426366`) → merged to `main @ 482ab69` → independently retested `PASS` by Team No Mercy → back-merged to `staging` (PR `#100`).

### Issue / PR Review Chain #2 — Sprint 3 Monthly Budgets (`#68` / PR `#102`, `E-B05`)
- Branch `feat/68-monthly-budgets` (`@Achikan`), initial commit `21f7c2f` failed CI Run `#46252136374` on 3 strict `.toEqual(...)` assertions in `summary.test.ts` (`TEST-35`, `TEST-36`, `TEST-38`).
- `@il0lk3` posted `CHANGES_REQUESTED` citing exact lines (`:211`, `:249`, `:283`) + `TEST-57` boundary checks (`-10`, `10000000`) & `prisma.$disconnect()`.
- `@Achikan` pushed `d2d3ebb` & `e13581b`, CI `test-and-docker` turned green (`1m56s`) → `@il0lk3` `APPROVED` & merged into `staging` (`8c70606`) → promoted to `main @ deliverable2-rc` (`6c1efc6`) via Release PR `#110`.

---

## Team Contributions & AI-Use Declaration

- **Achiraya Inta (`67070505229`, `@Achikan`):** Sprint 2 `F-07b` (PR `#81`), `F-08` (PR `#86`), `F-09b` (PR `#83`), `F-10` (PR `#87`), `F-12` (PR `#98`), `S2-INT` (`#66`, PR `#101`); Sprint 3 `F-14` (`#67`, PR `#99`), `F-13` (`#68`, PR `#102`), `F-15` (`#69`, PR `#105`); Traceability Matrix (`#71`, PR `#103`); Lab 6 Frontend Hotfix (`#90`–`#92`, PR `#97`); Deliverable 2 draft scaffolds (PR `#108`, `#109`); peer reviews & merges (`#75`, `#77`, `#78`, `#79`, `#85`, `#95`, `#100`, `#104`, `#107`, Release PR `#110`).
- **Thanakorn Pahunrat (`67070505217`, `@il0lk3`):** Sprint 2/3 Contracts (`#56`, `#57`, PR `#75`); updated `SRS`, `Features`, `System SDS` `v1.1` (`#70`, PR `#85`); Sprint 2 `F-07a` (PR `#77`), `F-09a` + `NFR-04` benchmark (PR `#78`), `F-11` (PR `#79`); Lab 6 Backend Hotfix (`#89`, `#93`, `#94`, PR `#95`) & back-merge (PR `#100`); Change/Defect Register & Plan (`#72`, PR `#107`); Release PR `#110` (`deliverable2-rc`), live Cloud Run verification (`s90606c10-00011-l7n`), final Deliverable 2 PDF/DOCX compilation (`#73`, `#74`); peer reviews & merges (`#81`, `#83`, `#86`, `#87`, `#97`, `#98`, `#99`, `#101`, `#102`, `#103`, `#105`).
- **AI-Use Declaration:** Both team members used the Google Antigravity / Gemini AI coding assistant to help draft engineering contracts, scaffold RED/GREEN Vitest and Playwright tests, cross-check PR diffs and CI logs, navigate live browser demonstrations, and format the final Deliverable 2 PDF/DOCX. Every code change, automated test run, Cloud Run deployment/migration, live verification check, and PR review was independently verified against actual execution outputs by both students. Zero evidence, metrics, or sign-offs were fabricated.
