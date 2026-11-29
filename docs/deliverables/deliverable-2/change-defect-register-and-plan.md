# Deliverable 2: Change & Defect Register and Remaining-Work Plan (by 13 Dec 2026)

**Project:** Pocket48 — Personal Money and Expense Logging System (CPE 334, Section 1, Team `แพรและแพรว`)  
**Repository:** `https://github.com/il0lk3/pocKet48`  
**Live Cloud Run URL:** `https://s90606c10-4d7hbszvwq-as.a.run.app`  
**Deployed Release Candidate:** Tag `deliverable2-rc` (`main @ 6c1efc6cdd7a95c4fbf210dedfce3da017552bde`, Cloud Run `s90606c10-00011-l7n`)  
**Author:** Thanakorn Pahunrat (`67070505217`, `@il0lk3`) | **Reviewer:** Achiraya Inta (`67070505229`, `@Achikan`)  
**Linked Issue:** `#72` (`[D2-3]`) · **Deliverable 2 Rubric Mapping:** Part A (5 pts), Part C (15 pts), Part E (15 pts)  
**Document Version:** 1.1 (Updated post-deploy on `deliverable2-rc`) · **Date:** 29 November 2026

---

## 1. Sprint 1 Continuity Baseline & Release Provenance

| Milestone | Branch / Tag | Commit SHA | Cloud Run Revision | Verification Summary |
|---|---|---|---|---|
| **Sprint 1 Baseline (Local / D1)** | `sprint1-release` | Sprint 1 final | Local Docker Compose | All Sprint 1 features (`F-01`–`F-06`) verified (`TEST-01`–`TEST-19` PASS). |
| **Lab 5 Cloud Deployment Baseline** | `lab5-final` (`main`) | `298cfa78e0e5aebf730f63c71131702608871695` | `s90606c10-00008-c2z` | Deployed to GCP Cloud Run via keyless WIF; initial Lab 6 UAT by Team No Mercy returned `Not Accepted` (`#89`–`#94`). |
| **Lab 6 Accepted Sprint 1 Release** | `main` (PR `#95` + `#97`) | `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b` | `s90606c10-00010-6lm` | All 6 Lab 6 defects fixed via TDD off `main`, deployed automatically (Run `#46247936437`), independently retested **6/6 PASS → Final Decision: `Accepted` (0 open defects, 0 known limitations)**. |
| **Deliverable 2 Integrated Release Candidate** | `main` / tag `deliverable2-rc` (Release PR `#110`) | `6c1efc6cdd7a95c4fbf210dedfce3da017552bde` | **`s90606c10-00011-l7n`** | Sprint 1 (`F-01`–`F-06` + Lab 6 fixes) + complete Sprint 2 (`F-07`–`F-12`, `S2-INT`) + complete Sprint 3 (`F-13`, `F-14`, `F-15`) deployed via [Deploy Run `#46269376073`](https://github.com/il0lk3/pocKet48/actions/runs/46269376073) (**114/114 tests passed**, migration `s90606c10-migrate-7fht9` applied `budgets` table, live verification PASS). |

---

## 2. Change & Defect Register (Lab 5 Deployment, Lab 6 UAT & Maintenance Findings)

| ID | Source | Affected Req / Feature | Accepted Decision | Status | Fix / Change Release | Re-test Outcome |
|---|---|---|---|---|---|---|
| **CHG-L5-01** | Lab 5 Cloud Deployment (`#16`, `#21` / PR `#38`, `#44`, `#45`) | `NFR-05`, `F-06` (Containerization & Health Provenance) | `accepted change` — Unified multi-stage `Dockerfile`, `/api/ready` DB connectivity probe, and `APP_COMMIT_SHA` / `VITE_APP_COMMIT_SHA` provenance in `/api/health` and UI footer | **Resolved** | `lab5-final` (`298cfa7`) & preserved on `deliverable2-rc` (`6c1efc6`) | **PASS** — Verified via `ready.test.ts`, `deploy/tests/test_smoke.py`, and live `/api/health` (`6c1efc6`). |
| **CHG-L5-02** | Lab 5 CI/CD & Cloud SQL (`#17`, `#18` / PR `#39`–`#42`) | `NFR-05`, `NFR-08`, `F-06` (Keyless Deploy & Seeding) | `accepted change` — GitHub Actions keyless WIF (`deploy.yml`), Cloud Run migration job (`s90606c10-migrate`), and optional `DEMO_USER_PASSWORD` idempotent seeding | **Resolved** | `lab5-final` (`298cfa7`) & `deliverable2-rc` (`6c1efc6`, Run `#46269376073`) | **PASS** — Verified live deployment, `s90606c10-migrate-7fht9`, traffic pinning, and rollback capability. |
| **CHG-L5-03** | Lab 5 Security Hygiene & Docs (`#15`, `#23` / PR `#37`, `#46`, `#47`) | `NFR-08`, `F-06` (Secret & Artifact Hygiene) | `accepted change` — Added `server/src/tests/repo_hygiene.test.ts` (`TEST-18`), root `.env.example`, and `.dockerignore` enforcing zero committed `.env` or secret files | **Resolved** | `lab5-final` (`298cfa7`) & `deliverable2-rc` (`6c1efc6`) | **PASS** — `repo_hygiene.test.ts` passes on every CI run. |
| **DEF-01** (`#89`) | Lab 6 Independent UAT (No Mercy `@lmaybelgracel`, `UAT-03` / `EXP-08`) | `F-01`, `F-05`, `NFR-03` (SDS §4.1 Signed Cookie Integrity) | `accepted defect` (**Major**) — Removed unsigned `req.cookies?.pocket48_session` fallback in `middleware/auth.ts` & `routes/auth.ts`; enforce HMAC-signed `req.signedCookies` only | **Resolved** | PR `#95` (`@il0lk3`, RED `500c884` → GREEN `5b3f07e`) → `482ab69`; back-merged PR `#100` → `deliverable2-rc` (`6c1efc6`) | **PASS** — Vitest `lab6_backend_defects.test.ts` + live partner retest (`401 UNAUTHORIZED` on raw cookie). |
| **DEF-02** (`#90`) | Lab 6 Independent UAT (No Mercy `@lmaybelgracel`, `UAT-01` / `UAT-02`) | `F-02`, `FR-04`, `AC-02-01` / `AC-02-02` (`/transactions/new` Form State) | `accepted defect` (**Major**) — Added `resetFormState()` on entering `isNewMode` and after successful submit in `TransactionsPage.tsx` | **Resolved** | PR `#97` (`@Achikan`, RED `4647278` → GREEN `391adba`) → `482ab69`; back-merged PR `#100` → `deliverable2-rc` (`6c1efc6`) | **PASS** — Vitest `Lab6DefectFixes.test.tsx` + live partner retest across Cancel & Save (`errCount: 0`). |
| **DEF-03** (`#91`) | Lab 6 Independent UAT (No Mercy `@lmaybelgracel`, `UAT-01` / `EXP-09`) | `F-03`, `FR-05` (Negative Net Balance Formatting) | `accepted defect` (**Minor**) — Computed `Math.abs(incomeSatang - expenseSatang)` so negative Net Balance renders `-฿100.00` instead of `฿-100.00` | **Resolved** | PR `#97` (`391adba`) → `482ab69`; back-merged PR `#100` → `deliverable2-rc` (`6c1efc6`) | **PASS** — Verified in `Lab6DefectFixes.test.tsx`, partner retest, and live `6c1efc6` (`-฿447.00` filtered view). |
| **DEF-04** (`#92`) | Lab 6 Independent UAT (No Mercy `@lmaybelgracel`, `UAT-04` / `EXP-10`) | `F-04`, `FR-06` (`/admin/categories` Duplicate Select Control) | `accepted defect` (**Minor**) — Applied `form-select-hidden` to `<select id="category-type">` in `AdminCategoriesPage.tsx:178` | **Resolved** | PR `#97` (`391adba`) → `482ab69`; back-merged PR `#100` → `deliverable2-rc` (`6c1efc6`) | **PASS** — Verified in `Lab6DefectFixes.test.tsx` + partner retest. |
| **DEF-05** (`#93`) | Lab 6 Independent UAT (No Mercy `@lmaybelgracel`, `EXP-11` / `EXP-12`) | `F-02`, `F-05` (Sprint 1 Structured JSON Error Contract) | `accepted defect` (**Minor**) — Added JSON `SyntaxError` (`400`) and catch-all `/api/*` (`404`) JSON handlers in `server/src/app.ts` | **Resolved** | PR `#95` (`5b3f07e`) → `482ab69`; back-merged PR `#100` → `deliverable2-rc` (`6c1efc6`) | **PASS** — Vitest `lab6_backend_defects.test.ts` + live HTTP `400`/`404` JSON checks. |
| **DEF-06** (`#94`) | Lab 6 Independent UAT (No Mercy `@lmaybelgracel`, `UAT-04` / `EXP-13/14`) | `F-01`, `NFR-03`, `NFR-08` (Logout Cookie Flags & Security Headers) | `accepted defect` (**Minor**) — Mirrored `clearCookie` attributes, disabled `X-Powered-By`, and added `nosniff`, `DENY`, `no-referrer`, `Cache-Control: no-store` on `/api` | **Resolved** | PR `#95` (`5b3f07e`) → `482ab69`; back-merged PR `#100` → `deliverable2-rc` (`6c1efc6`) | **PASS** — Verified in `lab6_backend_defects.test.ts` + live `6c1efc6` headers. |
| **MNT-01** | Maintenance Back-Merge (`PR #100`) | `F-02`, `F-03`, `F-07`, `F-08` (`TransactionsPage.tsx` Merge Conflict) | `accepted maintenance` — Reconciled Lab 6 `resetFormState()` & `-฿` formatting alongside Sprint 2 filters, edit/delete, and `D-07` | **Resolved** | PR `#100` (`4eab39a`) → `deliverable2-rc` (`6c1efc6`) | **PASS** — Full `staging` & `main` CI green (`114/114` tests). |
| **MNT-02** | Sprint 3 CI Failure (`PR #102`, Run `#46252136374`) | `F-09`, `F-13` (`summary.test.ts` vs. `GET /api/summary` Budget Fields) | `accepted defect` (**Minor**) — Updated `TEST-35`, `TEST-36`, `TEST-38` to `toMatchObject` with explicit budget fields (`d2d3ebb`) and expanded `TEST-57` boundaries (`e13581b`) | **Resolved** | PR `#102` (`8c70606`) → Release PR `#110` (`deliverable2-rc` / `6c1efc6`) | **PASS** — All 15 server test files / 74 tests pass on `6c1efc6` (Run `#46269376073`). |
| **MNT-03** | Peer Review of Traceability (`PR #103`) | Deliverable 2 Part D (`docs/traceability.md` `AC-ID` / `TEST-ID` Alignment) | `accepted maintenance` — Aligned all `FR`/`BR`/`NFR` `AC-ID` and `TEST-ID` references (`c286405`, `v2.1` → `v2.2`) | **Resolved** | PR `#103` (`08a8724`) → Release PR `#110` (`deliverable2-rc` / `6c1efc6`) | **PASS** — Verified line-by-line against `sprint-2/contracts.md`, `test-results.md`, and `sprint-3/contracts.md`. |
| **MNT-04** | Sprint 3 E2E CI Failure (`PR #105`, Run `#46256539697`) | `F-15`, `NFR-09` (`sprint3-responsive.spec.ts` `TEST-65` + CSS EOF conflict) | `accepted defect` (**Minor**) — Fixed `ADMIN_PASSWORD` env var + `/category catalogue/i` heading (`fe00c7b`) and merged `F-13`/`F-15` CSS cleanly (`6ade277`) | **Resolved** | PR `#105` (`da3baad`) → Release PR `#110` (`deliverable2-rc` / `6c1efc6`) | **PASS** — All 5 Playwright Chromium E2E tests pass in `9.8s` on `6c1efc6` (Run `#46269376073`). |

> **Current Open Defect Summary (as of `deliverable2-rc` / 29 Nov 2026):** **0 open Sprint 1 / Lab 6 defects**, **0 open Sprint 2 defects**, and **0 open Sprint 3 defects**. All 114 automated tests pass on `main @ 6c1efc6` (`s90606c10-00011-l7n`).

---

## 3. Approved Baseline Revisions & Rationale

All baseline requirements (`FR-01`–`FR-16`, `BR-01`–`BR-10`, `NFR-01`–`NFR-09`) remain intact with zero dropped requirements or renumbered IDs:

| Baseline Document | Revision | Approved Via | Key Changes & Rationale |
|---|---|---|---|
| **SRS (`docs/srs.md`)** | `v0.1` → `v1.0` → `v1.1` | PR `#25` (`#3`), PR `#85` (`#70`) | Resolved open question `Q-01` (`Asia/Bangkok` month boundaries); recorded Sprint 2 & Lab 5 decisions (`D-07`–`D-13`). |
| **Feature Inventory (`docs/features.md`)** | `v0.1` → `v1.1` | PR `#25`, PR `#85` (`#70`) | Added per-feature checkpoint status, linked Issues/PRs, and updated `F-06` for GCP Cloud Run delivery. |
| **System-Level SDS (`docs/system-sds.md`)** | `v0.1` → `v1.0` → `v1.1` | PR `#34`, PR `#85` (`#70`) | Aligned Prisma schema (`BigInt`, `String` date, indexes, `Budget`), documented all 7 UI screens, full RBAC matrix, and live GCP Cloud Run/SQL/Secret Manager architecture. |
| **Sprint 1 Contracts (`docs/sprints/sprint-1/contracts.md`)** | `v1.0` → `v1.2` | PR `#25`, `#30`, `#34` | Locked integer-satang arithmetic, `Asia/Bangkok` date validation, `404` ownership isolation (`D-04`), and Lab 6 security/UX hardening (`#89`–`#94`). |
| **Sprint 2 Contracts (`docs/sprints/sprint-2/contracts.md`)** | `v0.1` (tag `sprint2-contracts-v0.1`) | `#56` / PR `#75` | Specified `F-07`–`F-12`, decisions `D-07`–`D-12`, `AC-07-01`–`AC-12-03`, and `TEST-20`–`TEST-54` prior to implementation. |
| **Sprint 3 Contracts (`docs/sprints/sprint-3/contracts.md`)** | `v0.1` | `#57` / PR `#75` | Specified `F-13` (`Budget` schema & `/api/budgets`), `F-14` (formula-safe CSV export), and `F-15` (`375x812` responsive checks), `AC-13-01`–`AC-15-03`, `TEST-55`–`TEST-66`. |

---

## 4. Remaining-Work Plan for Final Delivery (by 13 December 2026)

Because **all 15 planned features (`F-01`–`F-15`) are already implemented, verified (114/114 tests PASS), and deployed on GCP Cloud Run (`s90606c10-00011-l7n`) by 29 November 2026**, the **1–10 December university final examination period** stays completely free of feature development. Post-exam work (`11–13 December`) is strictly bounded to minor UX polish, final regression/UAT verification, and final video/submission packaging.

| Feature / Task ID | Current Status (Achieved AC & Tested Commit) | Dependencies | Remaining Action (Missing Polish, Verification, or Deliverable) | Owner & Target Date |
|---|---|---|---|---|
| **D2-4 & D2-5** (`#73`, `#74`) — Deliverable 2 Evidence & PDF Submission | **Deployed & Captured** (`deliverable2-rc` / `6c1efc6` / `s90606c10-00011-l7n`; all 9 live screenshots & CI/deploy logs verified). | Merge of final Deliverable 2 docs PR into `staging` | Merge finalized `#73`/`#74` docs PR, audit final self-contained Deliverable 2 PDF & DOCX for zero secrets and exact Contents Table page numbers, and submit to LEB2. | **Thanakorn (`@il0lk3`)** & **Achiraya (`@Achikan`)** · **29 Nov 2026** |
| **POL-01** — Minor Mobile Table Column Polish (`F-15` UX refinement) | **`F-15` `AC-15-01`–`AC-15-03` PASS** (`TEST-64`–`TEST-66` green on `6c1efc6`, zero page-level overflow). Live `375x812` check observed inner-card horizontal scroll on wide `/summary` tables. | Post-exam window (`11 Dec`) | Tighten mobile table padding / stack budget actions cleanly inside `.table-responsive` on `/summary` and re-run Playwright `sprint3-responsive.spec.ts`. | **Achiraya Inta (`@Achikan`)** (CSS) & **Thanakorn (`@il0lk3`)** (review) · **11 Dec 2026** |
| **FIN-01** — Final Sprint 1–3 Regression, UAT Re-check & `final-release` Tag | **Planned** — Automated CI (`114/114`) & keyless WIF deploy already operational (`Run #46269376073`). | Completion of `POL-01` | Run full local + CI regression (including `NFR-04` benchmark re-check & Admin live verification on `/admin/users` + `/admin/categories`), deploy `final-release` to Cloud Run, and confirm `/api/health` + `/api/ready` + persistence. | **Thanakorn Pahunrat (`@il0lk3`)** & **Achiraya Inta (`@Achikan`)** · **12 Dec 2026** |
| **FIN-02** — Final Walkthrough Video & Final Project Delivery | **Planned** — All user & admin journeys already live on `https://s90606c10-4d7hbszvwq-as.a.run.app`. | Live `final-release` Cloud Run revision (`FIN-01`) | Record end-to-end walkthrough video covering Sprint 1–3 workflows (including Budgets, CSV Export, Admin controls, and `375 px` mobile view), run final secret-hygiene audit, and submit final package. | **Both Students (`@Achikan` & `@il0lk3`)** · **13 Dec 2026** |
