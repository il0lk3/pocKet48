# Change / Defect Register & Remaining-Work Plan: Pocket48

**Version:** 1.0 (Deliverable 2 — Parts A, C & E)  
**Project:** Pocket48 — Personal Money and Expense Logging System (`Team แพรและแพรว`)  
**Linked Issue:** `#72` (`D2-3`)  
**Related Documents:**
- [`docs/labs/lab-06/triage.md`](./labs/lab-06/triage.md) (`#51`)
- [`docs/labs/lab-06/retest-and-signoff.md`](./labs/lab-06/retest-and-signoff.md) (`#52`, `#53`)
- [`docs/traceability.md`](./traceability.md) (`#71`)
- [`docs/sprints/sprint-2/contracts.md`](./sprints/sprint-2/contracts.md), [`docs/sprints/sprint-3/contracts.md`](./sprints/sprint-3/contracts.md)

---

## 1. Change & Defect Register (Lab 5, Lab 6 UAT & Maintenance)

| ID | Source | Affected Req / Feature | Accepted Decision | Status | Fix / Change Release | Re-test Outcome |
|---|---|---|---|---|---|---|
| **`CHG-01`** | Lab 5 Deployment (`PR #37`–`#47`) | `F-06` (`NFR-05`, `NFR-08`) | Adapted `server/prisma/seed.ts` to make `DEMO_USER_PASSWORD` optional in non-`--demo` Cloud Run migrations, added `/api/ready` DB healthcheck, and configured keyless WIF Cloud Run deploy (`s90606c10`) | **Closed** | `main @ lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`), Cloud Run `s90606c10-00008-c2z` | **PASS** — Verified via `deploy/smoke_test.py` (`/api/health`, `/api/ready`, `/`) |
| **`CHG-02`** | Sprint 2 Governance (`#56`) | `F-07`, `F-10`, `F-11`, `FR-11`, `FR-12` (`D-07`–`D-12`) | Formalized Sprint 2 design decisions: unchanged inactive category allowed on edit (`D-07`), permanent hard delete (`D-08`), atomic session revocation on deactivation (`D-09`), `Asia/Bangkok` month bounds (`D-10`), self-deactivation guard (`D-11`), historical category visibility (`D-12`) | **Closed** | `staging @ 0455095` (`docs/sprints/sprint-2/contracts.md`, PR `#77`–`#87`) | **PASS** — Verified in Sprint 2 integration & unit suites (`TEST-20`–`TEST-54`) |
| **`DEF-01`** (`#89`) | Lab 6 UAT (`No Mercy` — `UAT-03`, `EXP-08`) | `F-01`, `F-05` (`FR-01`, `NFR-01`, SDS §4.1) | **Accepted Major Defect:** Removed raw `req.cookies?.pocket48_session` fallback in `auth.ts`/`middleware/auth.ts` so only HMAC-signed cookies authenticate | **Closed** | `PR #95` → `main @ 482ab69` (`s90606c10-00010-6lm`); back-merged to `staging` (`PR #100`) | **PASS (`Accepted`)** — Partner retested `2026-11-29 16:48 ICT`: unsigned cookie returns `401` |
| **`DEF-02`** (`#90`) | Lab 6 UAT (`No Mercy` — `UAT-01`, `UAT-02`, `EXP-07`) | `F-02` (`AC-02-01`, `AC-02-02`) | **Accepted Major Defect:** Reset `/transactions/new` form state and validation errors across Submit / Cancel transitions in `TransactionsPage.tsx` | **Closed** | `PR #97` → `main @ 482ab69` (`s90606c10-00010-6lm`); back-merged to `staging` (`PR #100`) | **PASS (`Accepted`)** — Partner retested `2026-11-29 16:48–16:58 ICT`: clean reset on Cancel & Save |
| **`DEF-03`** (`#91`) | Lab 6 UAT (`No Mercy` — `UAT-01`, `EXP-09`) | `F-03` (`FR-05`) | **Accepted Minor Defect:** Fixed negative Net Balance KPI sign placement (`-฿100.00` instead of `฿-100.00`) in `TransactionsPage.tsx` | **Closed** | `PR #97` → `main @ 482ab69` (`s90606c10-00010-6lm`); back-merged to `staging` (`PR #100`) | **PASS (`Accepted`)** — Partner retested `2026-11-29 16:48 ICT`: renders `-฿100.00` |
| **`DEF-04`** (`#92`) | Lab 6 UAT (`No Mercy` — `UAT-04`, `EXP-10`) | `F-04` (`AC-04-01`) | **Accepted Minor Defect:** Applied `form-select-hidden` class to `<select id="category-type">` in `AdminCategoriesPage.tsx:178` to remove duplicate visible selector | **Closed** | `PR #97` → `main @ 482ab69` (`s90606c10-00010-6lm`); back-merged to `staging` (`PR #100`) | **PASS (`Accepted`)** — Partner retested `2026-11-29 16:48 ICT`: single selector visible |
| **`DEF-05`** (`#93`) | Lab 6 UAT (`No Mercy` — `EXP-11`, `EXP-12`) | `F-01`–`F-05` JSON Error Envelope | **Accepted Minor Defect:** Added JSON `SyntaxError` handler and `/api/*` JSON 404 catch-all in `server/src/app.ts` | **Closed** | `PR #95` → `main @ 482ab69` (`s90606c10-00010-6lm`); back-merged to `staging` (`PR #100`) | **PASS (`Accepted`)** — Partner retested `2026-11-29 16:48 ICT`: `400`/`404` JSON verified |
| **`DEF-06`** (`#94`) | Lab 6 UAT (`No Mercy` — `UAT-04`, `EXP-13`, `EXP-14`) | `F-01`, `F-03`, `F-05` | **Accepted Minor Defect:** Disabled `x-powered-by`, added `nosniff`/`DENY`/`no-store` headers, and aligned `clearCookie` attributes in `auth.ts` | **Closed** | `PR #95` → `main @ 482ab69` (`s90606c10-00010-6lm`); back-merged to `staging` (`PR #100`) | **PASS (`Accepted`)** — Partner retested `2026-11-29 16:48 ICT`: headers & cookie flags verified |

---

## 2. Remaining-Work Plan (Sprint 3 & Final Delivery by 13 December 2026)

> **Scheduling Note:** Final exams run **1–11 December 2026**; all remaining Sprint 3 code reviews, release-candidate deployment, and final PDF packaging are scheduled to complete cleanly on or before **12 December 2026** (ahead of the **13 December 2026** deadline).

| Feature / Task ID | Current Status (Achieved AC & Tested Commit) | Remaining Action | Owner & Target Date |
|---|---|---|---|
| **`F-14` (`#67`)** — CSV Export | **Done on `staging`** (`0455095`, PR `#99`): `AC-14-01`–`AC-14-04` (`TEST-60`–`TEST-63`) passed in CI | Include in `staging` → `main` Deliverable 2 release candidate (`#73`) | `@Achikan` / `@il0lk3` — **By 30 Nov 2026** |
| **`F-13` (`#68`)** — Monthly Budgets | **PR Open (`PR #102` → `staging`)**: Prisma `Budget` model/migration, `/api/budgets`, `/api/summary` over-budget warning, Summary UI, `TEST-55`–`TEST-59` implemented; local client Vitest (`31/31`) & TS builds pass | Teammate review (`@il0lk3`), verify GitHub Actions CI (`budgets.test.ts` + Prisma migration), and merge into `staging` | `@il0lk3` (Reviewer) / `@Achikan` — **By 02 Dec 2026** |
| **`F-15` (`#69`)** — Responsive 375 px | **PR Open (`PR #105` → `staging`)**: `@media (max-width: 640px)` overflow hardening + Playwright `sprint3-responsive.spec.ts` (`TEST-64`–`TEST-66`); local client Vitest (`30/30`) & build pass | Teammate review (`@il0lk3`), verify GitHub Actions Playwright `375x812` E2E pass, and merge into `staging` | `@il0lk3` (Reviewer) / `@Achikan` — **By 02 Dec 2026** |
| **`D2-2` (`#71`)** — Traceability Matrix | **PR Open (`PR #103` → `staging`)**: `docs/traceability.md` v2.0 covers `FR-01`–`FR-16`, `BR-01`–`BR-10`, `NFR-01`–`NFR-09` | Review & merge PR `#103` into `staging`; refresh `F-13`/`F-15` statuses to `PASS` after `#102` & `#105` merge | `@il0lk3` / `@Achikan` — **By 03 Dec 2026** |
| **`D2-4` (`#73`)** — Release Candidate & Readiness Review | **Unblocked** (Lab 6 `Accepted` sign-off complete in PR `#104`) | Merge `staging` → `main`, tag release candidate, verify WIF Cloud Run deploy + `/api/health`, capture program demo evidence & Readiness Review | `@Achikan` (Owner) / `@il0lk3` — **By 12 Dec 2026** |
| **`D2-5` (`#74`)** — Deliverable 2 Final PDF (Parts A–E) | **Pending `#71`–`#73` completion** | Compile self-contained PDF with exact page-number navigation, cover metadata, evidence IDs, and zero secrets; submit via LEB2 | Both (`@Achikan` & `@il0lk3`) — **By 12 Dec 2026** *(before 13 Dec deadline)* |
