# Lab 6 Part C: Received Findings & Defect Triage Register (Pocket48)

**Course:** CPE334 — Lab 6 (Part C: Defect Triage & Disposition)  
**Product Team:** Team `แพรและแพรว` (`Pocket48`) — Achiraya Inta (`67070505229`, `@Achikan`), Thanakorn Pahunrat (`67070505217`, `@il0lk3`)  
**Partner UAT Team:** `No Mercy` (`TH-024`) — ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`), ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`)  
**Assessed Sprint 1 Baseline:** Tag `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`), Cloud Run Revision `s90606c10-00008-c2z`, URL `https://s90606c10-4d7hbszvwq-as.a.run.app`  
**Partner Full UAT Report:** [`phatthidawadi/pollipop` — `docs/labs/lab-06/partner-uat-results.md`](https://github.com/phatthidawadi/pollipop/blob/docs/lab6-partner-uat/docs/labs/lab-06/partner-uat-results.md)  
**Initial Partner UAT Decision (2026-11-29):** **`Not Accepted`** *(blocked by 2 Major defects: `#89` and `#90`)*  
**Contract Reference:** `docs/sprints/sprint-1/contracts.md` (`v1.2`) & `docs/system-sds.md`  
**Linked Issue:** `#51`

---

## 1. Triage Classification & Disposition Policy (Lab 6 Section 3.3)

- **`accepted defect`:** Confirmed violation of an agreed Sprint 1 requirement / Acceptance Criterion (`F-01`–`F-05` in `docs/sprints/sprint-1/contracts.md` or `docs/system-sds.md`).
  - **`Critical` / `Major`:** **Release-blocking.** Must be reproduced via an automated `RED` test, fixed (`GREEN`) + full regression, peer-reviewed via PR, deployed to Cloud Run, and independently re-tested by `No Mercy` before Sprint 1 can be accepted.
  - **`Minor`:** Must either be fixed through the same process **or** explicitly accepted by `No Mercy` as a documented known limitation. **Team Decision:** All 4 Minor defects (`#91`–`#94`) are also accepted and fixed alongside the 2 Major defects so Pocket48 achieves clean Sprint 1 acceptance with zero lingering limitations.
- **`duplicate`:** Already reported under an earlier Finding/Issue ID; link directly to the original Issue ID.
- **`not-defect`:** Observed behavior matches the agreed Sprint 1 contract (reproduce and clarify with the partner reporter before dismissing).
- **`enhancement`:** Requested behavior falls outside agreed Sprint 1 scope (e.g., Sprint 2/3 feature `F-07`–`F-15`). Never relabel a failing Sprint 1 requirement as an enhancement.

> **Hotfix Branching Strategy (Sprint 1 Scope Isolation):** Because `staging` already contains Sprint 2 expansion PRs (`F-07`–`F-11`), Lab 6 defect hotfixes branch directly off **`main` (`lab5-final` @ `298cfa7`)** into two balanced, peer-reviewed Hotfix PRs targeting `main` (`@il0lk3`: Backend/Security `#89, #93, #94`; `@Achikan`: Frontend UX `#90, #91, #92`). Once both hotfixes merge into `main`, auto-deploy to Cloud Run, and pass partner retest, `main` will be back-merged into `staging`.

---

## 2. Received Findings Triage Table (`Pocket48`)

**Status:** `RESOLVED & DEPLOYED (2026-11-29) — 6/6 findings fixed via peer-reviewed PR #95 & PR #97 into main (482ab69 / s90606c10-00010-6lm); awaiting No Mercy independent retest.`

| Finding ID | GitHub Issue # | Reporter (`No Mercy`) & Date (ICT) | Linked UAT Case / Sprint 1 Req | Summary of Observed Issue | Classification | Rationale Tied to Sprint 1 Contract & Code Root Cause | Severity | Owner | Fix Status & Disposition |
|---|---|---|---|---|---|---|---|---|---|
| **`DEF-01`** | [`#89`](https://github.com/il0lk3/pocKet48/issues/89) | `@lmaybelgracel` & `@phatthidawadi` (2026-11-29) | `UAT-03`, `EXP-08` / `F-01`, `F-05`, SDS §4.1 | Raw unsigned `pocket48_session=<uuid>` cookie authenticates (`200 OK`), bypassing HMAC signature verification | `accepted defect` | Violates SDS §4.1 signed-cookie integrity contract. Confirmed in `server/src/middleware/auth.ts:25` & `server/src/routes/auth.ts:86` (`\|\| req.cookies?.pocket48_session` fallback). | **Major** *(Release-Blocking)* | `@il0lk3` | **Fixed & Deployed** ([PR `#95`](https://github.com/il0lk3/pocKet48/pull/95) → `main`; RED `500c884` → GREEN `5b3f07e`; Rev `s90606c10-00010-6lm`) |
| **`DEF-02`** | [`#90`](https://github.com/il0lk3/pocKet48/issues/90) | `@lmaybelgracel` & `@phatthidawadi` (2026-11-29) | `UAT-01`, `UAT-02`, `EXP-07` / `F-02` (`AC-02-01`, `AC-02-02`) | `/transactions/new` retains stale inputs and prior validation errors across Submit / Cancel transitions | `accepted defect` | Directly degrades consecutive transaction entry & error recovery, creating accidental duplicate-entry risk in Sprint 1 (where Delete `F-07` is out of scope). Confirmed in `client/src/pages/TransactionsPage.tsx` (shared component instance across `/transactions` & `/transactions/new` without form reset). | **Major** *(Release-Blocking)* | `@Achikan` | **Fixed & Deployed** ([PR `#97`](https://github.com/il0lk3/pocKet48/pull/97) → `main`; RED `4647278` → GREEN `391adba`; Rev `s90606c10-00010-6lm`) |
| **`DEF-03`** | [`#91`](https://github.com/il0lk3/pocKet48/issues/91) | `@lmaybelgracel` & `@phatthidawadi` (2026-11-29) | `UAT-01`, `EXP-09` / `F-03` (`FR-05`) | Negative Net Balance KPI card renders `฿-100.00` instead of `-฿100.00` | `accepted defect` | Confirmed in `client/src/pages/TransactionsPage.tsx` (`{summary.isPositive ? '+' : ''}฿{summary.netBalance}` places `฿` before the `-` inside `netBalance`). | **Minor** | `@Achikan` | **Fixed & Deployed** ([PR `#97`](https://github.com/il0lk3/pocKet48/pull/97) → `main`; RED `4647278` → GREEN `391adba`; Rev `s90606c10-00010-6lm`) |
| **`DEF-04`** | [`#92`](https://github.com/il0lk3/pocKet48/issues/92) | `@lmaybelgracel` & `@phatthidawadi` (2026-11-29) | `UAT-04`, `EXP-10` / `F-04` (`AC-04-01`) | `/admin/categories` displays both Expense/Income toggle buttons AND a visible native `<select id="category-type">` dropdown | `accepted defect` | Confirmed in `client/src/pages/AdminCategoriesPage.tsx:178` (`className="form-input form-select-styled"` instead of `form-select-hidden` used on `/transactions/new`). | **Minor** | `@Achikan` | **Fixed & Deployed** ([PR `#97`](https://github.com/il0lk3/pocKet48/pull/97) → `main`; RED `4647278` → GREEN `391adba`; Rev `s90606c10-00010-6lm`) |
| **`DEF-05`** | [`#93`](https://github.com/il0lk3/pocKet48/issues/93) | `@lmaybelgracel` & `@phatthidawadi` (2026-11-29) | `EXP-11`, `EXP-12` / `F-01`–`F-05` JSON Error Contract | Malformed JSON body, unknown `/api/*` paths, and unsupported HTTP methods return Express HTML (`text/html`) instead of `{ error: { code, message } }` JSON | `accepted defect` | Violates uniform `{ error: { code, message } }` JSON API error envelope in Sprint 1 contracts. Confirmed in `server/src/app.ts` (no JSON `SyntaxError` handler or `/api/*` JSON 404 handler). | **Minor** | `@il0lk3` | **Fixed & Deployed** ([PR `#95`](https://github.com/il0lk3/pocKet48/pull/95) → `main`; RED `500c884` → GREEN `5b3f07e`; Rev `s90606c10-00010-6lm`) |
| **`DEF-06`** | [`#94`](https://github.com/il0lk3/pocKet48/issues/94) | `@lmaybelgracel` & `@phatthidawadi` (2026-11-29) | `UAT-04`, `EXP-13`, `EXP-14` / `F-01`, `F-03`, `F-05` | `POST /api/auth/logout` `clearCookie` omits `HttpOnly`/`Secure`/`SameSite=Lax`; financial API endpoints omit `Cache-Control: no-store` and expose `X-Powered-By: Express` | `accepted defect` | Confirmed in `server/src/routes/auth.ts:98` (`clearCookie` only passed `{ path: '/' }`) and `server/src/app.ts` (missing `app.disable('x-powered-by')`, security headers, and `/api` `no-store` header). | **Minor** | `@il0lk3` | **Fixed & Deployed** ([PR `#95`](https://github.com/il0lk3/pocKet48/pull/95) → `main`; RED `500c884` → GREEN `5b3f07e`; Rev `s90606c10-00010-6lm`) |

---

## 3. Resolution & Traceability Register (Accepted Defects — Lab 6 Part C–D)

*(Because 6 legitimate defects were discovered during independent UAT, no Controlled Defect Exercise is needed.)*

| Finding ID | GitHub Issue # | Owner | Branch & PR # | RED Test Commit & Output (`E-D01`) | GREEN Fix Commit & Suite Counts (`E-D02`) | Deployed Revision & Smoke Check (`E-D03`) | Partner Retest Outcome (`E-D04`) |
|---|---|---|---|---|---|---|---|
| **`DEF-01`** (Major) | `#89` | `@il0lk3` | `fix/lab6-backend-security` / [PR `#95`](https://github.com/il0lk3/pocKet48/pull/95) → `main` | `500c884` — `lab6_backend_defects.test.ts`: **3 failed (3)** (`unsignedMe.status: expected 200 to be 401`) | `5b3f07e` — `npm test --prefix server`: **7 files / 38 passed (0 failed)**; `tsc`: **0 errors** | `main @ 482ab69` / Cloud Run **`s90606c10-00010-6lm`** ([Run `#46247936437`](https://github.com/il0lk3/pocKet48/actions/runs/46247936437) — `PASS /api/health`, `/api/ready`, `/`) | `[Pending No Mercy retest]` |
| **`DEF-05`** (Minor) | `#93` | `@il0lk3` | `fix/lab6-backend-security` / [PR `#95`](https://github.com/il0lk3/pocKet48/pull/95) → `main` | `500c884` — `lab6_backend_defects.test.ts`: **3 failed (3)** (`content-type: expected text/html to match application/json`) | `5b3f07e` — `npm test --prefix server`: **7 files / 38 passed (0 failed)**; `tsc`: **0 errors** | `main @ 482ab69` / **`s90606c10-00010-6lm`** (live verified: malformed JSON → `400 JSON`, unknown `/api/*` → `404 JSON`) | `[Pending No Mercy retest]` |
| **`DEF-06`** (Minor) | `#94` | `@il0lk3` | `fix/lab6-backend-security` / [PR `#95`](https://github.com/il0lk3/pocKet48/pull/95) → `main` | `500c884` — `lab6_backend_defects.test.ts`: **3 failed (3)** (`x-powered-by: expected 'Express' to be undefined`) | `5b3f07e` — `npm test --prefix server`: **7 files / 38 passed (0 failed)**; `tsc`: **0 errors** | `main @ 482ab69` / **`s90606c10-00010-6lm`** (live verified: no `X-Powered-By`, `nosniff`, `DENY`, `no-store`) | `[Pending No Mercy retest]` |
| **`DEF-02`** (Major) | `#90` | `@Achikan` | `fix/lab6-frontend-ux` / [PR `#97`](https://github.com/il0lk3/pocKet48/pull/97) → `main` | `4647278` — `Lab6DefectFixes.test.tsx`: **3 failed (3)** (stale form & error persisted after Cancel/Submit) | `391adba` — `npm test --prefix client`: **3 files / 14 passed (0 failed)**; `tsc -b && vite build`: **0 errors** | `main @ 482ab69` / Cloud Run **`s90606c10-00010-6lm`** ([Run `#46247936437`](https://github.com/il0lk3/pocKet48/actions/runs/46247936437)) | `[Pending No Mercy retest]` |
| **`DEF-03`** (Minor) | `#91` | `@Achikan` | `fix/lab6-frontend-ux` / [PR `#97`](https://github.com/il0lk3/pocKet48/pull/97) → `main` | `4647278` — `Lab6DefectFixes.test.tsx`: **3 failed (3)** (rendered `฿-100.00` instead of `-฿100.00`) | `391adba` — `npm test --prefix client`: **3 files / 14 passed (0 failed)**; `tsc -b && vite build`: **0 errors** | `main @ 482ab69` / Cloud Run **`s90606c10-00010-6lm`** ([Run `#46247936437`](https://github.com/il0lk3/pocKet48/actions/runs/46247936437)) | `[Pending No Mercy retest]` |
| **`DEF-04`** (Minor) | `#92` | `@Achikan` | `fix/lab6-frontend-ux` / [PR `#97`](https://github.com/il0lk3/pocKet48/pull/97) → `main` | `4647278` — `Lab6DefectFixes.test.tsx`: **3 failed (3)** (missing `form-select-hidden` class on `#category-type`) | `391adba` — `npm test --prefix client`: **3 files / 14 passed (0 failed)**; `tsc -b && vite build`: **0 errors** | `main @ 482ab69` / Cloud Run **`s90606c10-00010-6lm`** ([Run `#46247936437`](https://github.com/il0lk3/pocKet48/actions/runs/46247936437)) | `[Pending No Mercy retest]` |

---

## 4. Documented Known Minor Limitations (If Any)

- **Planned: None.** All 6 received findings (both 2 Major and all 4 Minor defects) are accepted for resolution in the Lab 6 Sprint 1 hotfix release prior to `No Mercy`'s independent retest (`#52`).
