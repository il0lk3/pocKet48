# Requirements Traceability Matrix: Pocket48

**Version:** 2.0 (Updated for Project Deliverable 2 — Sprint 1 Deployed, Sprint 2 Complete on `staging`, Sprint 3 Progress)  
**Requirement Reference:** [`docs/srs.md`](./srs.md) (`v1.1`)  
**Feature Inventory:** [`docs/features.md`](./features.md) (`v1.1`)  
**Sprint Contracts & Test Results:**
- Sprint 1: [`docs/sprints/sprint-1/contracts.md`](./sprints/sprint-1/contracts.md), [`docs/sprints/sprint-1/test-results.md`](./sprints/sprint-1/test-results.md)
- Sprint 2: [`docs/sprints/sprint-2/contracts.md`](./sprints/sprint-2/contracts.md) (results tracked in `#66` / PR `#101`)
- Sprint 3: [`docs/sprints/sprint-3/contracts.md`](./sprints/sprint-3/contracts.md) (F-14 implemented on `staging`; F-13 PR `#102` pending review/CI; F-15 planned for 13 Dec)
- Lab 6 Hotfixes: [`docs/labs/lab-06/triage.md`](./labs/lab-06/triage.md)

---

## 1. Functional Requirements (`FR-01`–`FR-16`)

| Requirement | Feature | Sprint | AC / NFR Verification | Planned Test | Actual File/Test or Measurement | Result & Tested Version |
|---|---|:---:|---|---|---|---|
| **FR-01** | `F-01` | 1 | `AC-01-01`, `AC-01-02` (valid login sets signed HttpOnly cookie; invalid login returns generic 401) | `TEST-01`, `TEST-02` | `server/src/tests/auth.test.ts`; `client/src/__tests__/AppShellAndAuth.test.tsx`; `client/e2e/sprint1-journey.spec.ts` | **PASS** — `main @ lab5-final` (`482ab69`) & `staging` (`4eab39a`) |
| **FR-02** | `F-01` | 1 | `AC-01-03` (logout clears cookie & deletes DB session) | `TEST-03` | `server/src/tests/auth.test.ts`; `client/src/__tests__/AppShellAndAuth.test.tsx` | **PASS** — `main @ lab5-final` (`482ab69`) & `staging` (`4eab39a`) |
| **FR-03** | `F-01` | 1 | `AC-01-04` (`GET /api/auth/me` returns DB-backed role & profile) | `TEST-14` | `server/src/tests/auth.test.ts`; `client/src/__tests__/AppShellAndAuth.test.tsx` | **PASS** — `main @ lab5-final` (`482ab69`) & `staging` (`4eab39a`) |
| **FR-04** | `F-02` | 1 | `AC-02-01` (create income/expense with exact satang & active category) | `TEST-04`, `TEST-13` | `server/src/tests/transactions_create.test.ts`; `client/src/__tests__/TransactionsAndCategories.test.tsx`; `client/e2e/sprint1-journey.spec.ts` | **PASS** — `main @ lab5-final` (`482ab69`) & `staging` (`4eab39a`) |
| **FR-05** | `F-03` | 1 | `AC-03-01`, `AC-03-02` (list own transactions newest first, empty state) | `TEST-08`, `TEST-15` | `server/src/tests/transactions_list.test.ts`; `client/src/__tests__/TransactionsAndCategories.test.tsx` | **PASS** — `main @ lab5-final` (`482ab69`) & `staging` (`4eab39a`) |
| **FR-06** | `F-04` | 1 | `AC-04-01` (Admin creates category; User receives 403) | `TEST-16` | `server/src/tests/categories.test.ts`; `client/src/__tests__/TransactionsAndCategories.test.tsx` | **PASS** — `main @ lab5-final` (`482ab69`) & `staging` (`4eab39a`) |
| **FR-07** | `F-04` | 1 | `AC-04-04` (any signed-in user lists active categories) | `TEST-19` | `server/src/tests/categories.test.ts`; `client/src/__tests__/TransactionsAndCategories.test.tsx` | **PASS** — `main @ lab5-final` (`482ab69`) & `staging` (`4eab39a`) |
| **FR-08** | `F-07` | 2 | `AC-07-01` (`GET /api/transactions/:id` owner view; non-owner `404`) | `TEST-20`, `TEST-21` | `server/src/tests/transactions_manage.test.ts`; `client/src/__tests__/TransactionsManage.test.tsx` | **PASS** — `staging` (`4eab39a`, PR `#77`, `#81`) |
| **FR-09** | `F-07` | 2 | `AC-07-02`, `AC-07-03`, `AC-07-04` (`PUT /api/transactions/:id` full validation + `D-07` unchanged inactive category) | `TEST-22`–`TEST-25` | `server/src/tests/transactions_manage.test.ts`; `client/src/__tests__/TransactionsManage.test.tsx`; `client/e2e/sprint2-manage-transaction.spec.ts` | **PASS** — `staging` (`4eab39a`, PR `#77`, `#81`) |
| **FR-10** | `F-07` | 2 | `AC-07-05`, `AC-07-06` (`DELETE /api/transactions/:id` + UI confirmation) | `TEST-26`–`TEST-28` | `server/src/tests/transactions_manage.test.ts`; `client/src/__tests__/TransactionsManage.test.tsx`; `client/e2e/sprint2-manage-transaction.spec.ts` | **PASS** — `staging` (`4eab39a`, PR `#77`, `#81`) |
| **FR-11** | `F-08` | 2 | `AC-08-01`–`AC-08-04` (filter by `month`, `type`, `categoryId` + clear filters) | `TEST-29`–`TEST-33` | `server/src/tests/transactions_filter.test.ts`; `client/src/__tests__/TransactionsFilter.test.tsx` | **PASS** — `staging` (`4eab39a`, PR `#75`, `#86`) |
| **FR-12** | `F-09` | 2 | `AC-09-01`–`AC-09-04` (monthly income, expense, net balance, category breakdown) | `TEST-34`–`TEST-40` | `server/src/tests/summary.test.ts`; `client/src/__tests__/SummaryPage.test.tsx` | **PASS** — `staging` (`4eab39a`, PR `#78`, `#83`) |
| **FR-13** | `F-10` | 2 | `AC-10-01`–`AC-10-05` (rename, deactivate, reactivate category; historical visibility `D-12`) | `TEST-41`–`TEST-44` | `server/src/tests/categories_lifecycle.test.ts`; `client/src/__tests__/AdminCategoriesLifecycle.test.tsx` | **PASS** — `staging` (`4eab39a`, PR `#87`) |
| **FR-14** | `F-11` | 2 | `AC-11-01`–`AC-11-05` (Admin lists users without `passwordHash`; deactivate/activate + self-deactivation guard `D-11`) | `TEST-45`–`TEST-48` | `server/src/tests/admin_users.test.ts`; `client/src/__tests__/AdminUsers.test.tsx` | **PASS** — `staging` (`4eab39a`, PR `#79`) |
| **FR-15** | `F-13` | 3 | `AC-13-01`, `AC-13-02` (set/update monthly budget & over-budget warning on summary) | `TEST-55`, `TEST-56`, `TEST-59` | Planned / In PR `#102` (`server/src/tests/budgets.test.ts`, `client/src/__tests__/Budgets.test.tsx`) | **IN PROGRESS (PR `#102` pending review/CI on `staging`)** — Target final completion by 13 Dec |
| **FR-16** | `F-14` | 3 | `AC-14-01`–`AC-14-04` (`GET /api/transactions/export.csv` RFC-4180 + formula-injection neutralization + UI button) | `TEST-60`–`TEST-63` | `server/src/tests/transactions_export.test.ts`; `client/src/__tests__/TransactionsExport.test.tsx` | **PASS** — `staging` (`4eab39a`, PR `#99` / `#67`) |

---

## 2. Business Rules (`BR-01`–`BR-10`)

| Requirement | Feature | Sprint | AC / NFR Verification | Planned Test | Actual File/Test or Measurement | Result & Tested Version |
|---|---|:---:|---|---|---|---|
| **BR-01** | `F-02`, `F-07` | 1–2 | `AC-02-02`, `AC-07-03` (amount `0.01`..`9999999.99`, max 2 decimals, integer satang) | `TEST-05`, `TEST-22` | `server/src/tests/transactions_create.test.ts`; `server/src/tests/transactions_manage.test.ts` | **PASS** — `main @ lab5-final` & `staging` (`4eab39a`) |
| **BR-02** | `F-02`, `F-07`, `F-10` | 1–2 | `AC-02-03`, `AC-07-04`, `AC-10-04` (category type match & active check; `D-07` unchanged edit) | `TEST-06`, `TEST-23`, `TEST-43` | `server/src/tests/transactions_create.test.ts`; `server/src/tests/transactions_manage.test.ts`; `server/src/tests/categories_lifecycle.test.ts` | **PASS** — `staging` (`4eab39a`) |
| **BR-03** | `F-02`, `F-07` | 1–2 | `AC-02-04`, `AC-07-03` (valid `YYYY-MM-DD`, not later than today in `Asia/Bangkok`) | `TEST-07`, `TEST-22` | `server/src/tests/transactions_create.test.ts`; `server/src/tests/transactions_manage.test.ts` | **PASS** — `main @ lab5-final` & `staging` (`4eab39a`) |
| **BR-04** | `F-03`, `F-05`, `F-07`, `F-08`, `F-13`, `F-14` | 1–3 | `AC-05-02`, `AC-07-01`, `AC-08-03`, `AC-14-04` (strict per-user ownership isolation -> `404`) | `TEST-09`, `TEST-21`, `TEST-31`, `TEST-62` | `server/src/tests/transactions_list.test.ts`, `transactions_manage.test.ts`, `transactions_filter.test.ts`, `transactions_export.test.ts` | **PASS** for Sprint 1–2 & `F-14` (`staging @ 4eab39a`); `F-13` `TEST-58` in PR `#102` |
| **BR-05** | `F-04`, `F-10` | 1–2 | `AC-04-02`, `AC-10-02` (case-insensitive unique category name per type) | `TEST-12`, `TEST-42` | `server/src/tests/categories.test.ts`; `server/src/tests/categories_lifecycle.test.ts` | **PASS** — `staging` (`4eab39a`) |
| **BR-06** | `F-11` | 2 | `AC-11-03`, `AC-11-04` (deactivated user sessions revoked atomically; login blocked with generic 401) | `TEST-46`, `TEST-47`, `TEST-54` | `server/src/tests/admin_users.test.ts`; `server/src/tests/lab6_backend_defects.test.ts` | **PASS** — `staging` (`4eab39a`, PR `#79`, `#95`) |
| **BR-07** | `F-05`, `F-07`–`F-09`, `F-13`, `F-14` | 1–3 | `AC-05-03`, `AC-09-04`, `AC-14-04` (Administrator receives `403` on all personal financial endpoints) | `TEST-11`, `TEST-39`, `TEST-62` | `server/src/tests/transactions_list.test.ts`, `summary.test.ts`, `transactions_export.test.ts` | **PASS** for Sprint 1–2 & `F-14` (`staging @ 4eab39a`); `F-13` `TEST-58` in PR `#102` |
| **BR-08** | `F-09` | 2 | `AC-09-01`, `AC-09-02` (net balance computed as `totalIncome - totalExpense`, never persisted) | `TEST-34`, `TEST-35` | `server/src/tests/summary.test.ts` | **PASS** — `staging` (`4eab39a`, PR `#78`) |
| **BR-09** | `F-13` | 3 | `AC-13-01`–`AC-13-05` (positive budget amount, active `EXPENSE` category only, unique per user+category+month) | `TEST-55`–`TEST-59` | Planned / In PR `#102` (`server/src/tests/budgets.test.ts`, `client/src/__tests__/Budgets.test.tsx`) | **IN PROGRESS (PR `#102` pending review/CI on `staging`)** — Target final completion by 13 Dec |
| **BR-10** | `F-04`, `F-05`, `F-10`, `F-11` | 1–2 | `AC-04-03`, `AC-10-05`, `AC-11-05` (only `ADMINISTRATOR` manages categories & user accounts; `USER` gets `403`) | `TEST-10`, `TEST-44`, `TEST-48` | `server/src/tests/categories.test.ts`, `categories_lifecycle.test.ts`, `admin_users.test.ts` | **PASS** — `staging` (`4eab39a`) |

---

## 3. Non-Functional Requirements (`NFR-01`–`NFR-09`)

| Requirement | Feature | Sprint | AC / NFR Verification | Planned Test | Actual File/Test or Measurement | Result & Tested Version |
|---|---|:---:|---|---|---|---|
| **NFR-01** | `F-05`, `F-14` | 1–3 | `AC-05-01` (every protected API route rejects unauthenticated requests with `401`) | `TEST-17`, `TEST-62` | `server/src/tests/auth.test.ts`, `transactions_manage.test.ts`, `summary.test.ts`, `admin_users.test.ts`, `transactions_export.test.ts` | **PASS** — `main @ lab5-final` & `staging` (`4eab39a`) |
| **NFR-02** | `F-01`, `F-11` | 1–2 | `AC-01-01`, `AC-11-01` (bcrypt salted hashes; zero `passwordHash` in API responses) | `TEST-01`, `TEST-45` | `server/src/tests/auth.test.ts`; `server/src/tests/admin_users.test.ts` | **PASS** — `main @ lab5-final` & `staging` (`4eab39a`) |
| **NFR-03** | `F-01`, `F-11` | 1–2 | `AC-01-03` (8-hour DB-backed session expiry, HttpOnly/SameSite cookie, immediate logout/deactivation revocation) | `TEST-03`, `TEST-46` | `server/src/tests/auth.test.ts`; `server/src/tests/admin_users.test.ts` | **PASS** — `main @ lab5-final` & `staging` (`4eab39a`) |
| **NFR-04** | `F-09`, `F-03` | 2 | `AC-09-05` (`p95 <= 500 ms` across 1,000 transactions for list & summary) | `TEST-38` | `server/scripts/benchmark_nfr04.ts` (`p95 <= 16.3 ms` recorded in PR `#78`) | **PASS** — `staging` (`4eab39a`, PR `#78`) |
| **NFR-05** | `F-06` | 1, Lab 5 | `AC-06-01` (clean Docker Compose + GCP Cloud Run deploy + `/ready` DB probe) | `TEST-13` | `.github/workflows/ci-docker.yml`, `deploy/deploy.sh`, `server/src/tests/ready.test.ts`, `deploy/tests/test_smoke.py` | **PASS** — `main @ lab5-final` (`482ab69`) & `staging` (`4eab39a`) |
| **NFR-06** | `F-12`, `F-02`, `F-07` | 2 | `AC-12-01`–`AC-12-03` (visible `<label>`, inline ARIA errors, keyboard-only login & transaction flows) | `TEST-49`–`TEST-51` | `client/src/__tests__/FormUsability.test.tsx`; `client/e2e/sprint2-keyboard-flow.spec.ts` | **PASS** — `staging` (`4eab39a`, PR `#98`) |
| **NFR-07** | `F-09`, `F-02` | 1–2 | `AC-09-03` (exact `BigInt` satang arithmetic; `0.10 + 0.20 === 0.30` with zero float drift) | `TEST-36`, `TEST-40` | `server/src/tests/summary.test.ts`; `client/src/__tests__/SummaryPage.test.tsx` | **PASS** — `staging` (`4eab39a`, PR `#78`, `#83`) |
| **NFR-08** | `F-06` | 1, Lab 5 | `AC-06-02` (zero committed `.env`/secrets, `.env.example` present, security headers on `/api`) | `TEST-18` | `server/src/tests/repo_hygiene.test.ts`; `server/src/tests/lab6_backend_defects.test.ts` | **PASS** — `main @ lab5-final` (`482ab69`) & `staging` (`4eab39a`) |
| **NFR-09** | `F-15` | 3 | `AC-15-01`–`AC-15-03` (375 px mobile viewport usable with zero horizontal overflow) | `TEST-64`–`TEST-66` | Planned (`client/e2e/sprint3-responsive.spec.ts` not yet implemented) | **PLANNED (Not Yet Executed)** — Target final completion by 13 Dec (`#69`) |

---

## 4. Coverage Summary & Honest Checkpoint Status

- **Baseline Allocation:** All 16 Functional Requirements (`FR-01`–`FR-16`), 10 Business Rules (`BR-01`–`BR-10`), and 9 Non-Functional Requirements (`NFR-01`–`NFR-09`) are mapped to Features (`F-01`–`F-15`). Zero unallocated requirements.
- **Implemented & Verified (`main @ lab5-final` + `staging @ 4eab39a`):**
  - Sprint 1 (`F-01`–`F-06`): `FR-01`–`FR-07`, `BR-01`–`BR-05`, `BR-07`, `BR-10`, `NFR-01`–`NFR-03`, `NFR-05`, `NFR-08`.
  - Sprint 2 (`F-07`–`F-12`): `FR-08`–`FR-14`, `BR-06`, `BR-08`, `NFR-04`, `NFR-06`, `NFR-07` (with Lab 6 fixes back-merged via PR `#100`).
  - Sprint 3 Progress (`F-14` CSV Export): `FR-16` implemented and tested on `staging` (PR `#99`).
- **In Progress / Planned Sprint 3 Items (Target: 13 Dec 2026):**
  - `F-13` (`FR-15`, `BR-09` Monthly Budgets): Implementation & tests submitted in PR `#102` (pending review, CI, and merge into `staging`).
  - `F-15` (`NFR-09` Responsive Layout 375 px): Contract defined in `docs/sprints/sprint-3/contracts.md`; Playwright viewport tests (`TEST-64`–`TEST-66`) remain **Planned / Not Yet Executed** (`#69`).
