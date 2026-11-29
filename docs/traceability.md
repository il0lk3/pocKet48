# Requirements Traceability Matrix: Pocket48

**Version:** 2.3 (Pre-Implementation Lab 7 Contract Revision for `CR-L7-01` / Issue `#112`)  
**Requirement Reference:** [`docs/srs.md`](./srs.md) (`v1.2`)  
**Feature Inventory:** [`docs/features.md`](./features.md) (`v1.1`)  
**Deployed Release Candidate:** Tag `deliverable2-rc` (`main @ 6c1efc6cdd7a95c4fbf210dedfce3da017552bde`, Cloud Run `s90606c10-00011-l7n`, [Deploy Run `#46269376073`](https://github.com/il0lk3/pocKet48/actions/runs/46269376073))  
**Sprint Contracts & Test Results:**
- Sprint 1: [`docs/sprints/sprint-1/contracts.md`](./sprints/sprint-1/contracts.md) (`v1.3`), [`docs/sprints/sprint-1/test-results.md`](./sprints/sprint-1/test-results.md)
- Sprint 2: [`docs/sprints/sprint-2/contracts.md`](./sprints/sprint-2/contracts.md), [`docs/sprints/sprint-2/test-results.md`](./sprints/sprint-2/test-results.md) (PR `#101`)
- Sprint 3: [`docs/sprints/sprint-3/contracts.md`](./sprints/sprint-3/contracts.md), [`docs/sprints/sprint-3/test-results.md`](./sprints/sprint-3/test-results.md) (`F-13` PR `#102`, `F-14` PR `#99`, `F-15` PR `#105` -> Release PR `#110`)
- Lab 6 Hotfixes: [`docs/labs/lab-06/triage.md`](./labs/lab-06/triage.md), [`docs/labs/lab-06/retest-and-signoff.md`](./labs/lab-06/retest-and-signoff.md)
- Lab 7 Adaptive Maintenance (`CR-L7-01` / `#112`): [`docs/labs/lab-07/change-request-and-impact.md`](./labs/lab-07/change-request-and-impact.md) (`v1.0`, pre-implementation contract revision)

---

## 1. Functional Requirements (`FR-01`–`FR-16`)

| Requirement | Feature | Sprint | AC / NFR Verification | Planned Test | Actual File/Test or Measurement | Result & Tested Version |
|---|---|:---:|---|---|---|---|
| **FR-01** | `F-01` | 1 | `AC-01-01`, `AC-01-02` (valid login sets signed HttpOnly cookie; invalid login returns generic 401) | `TEST-01`, `TEST-02` | `server/src/tests/auth.test.ts`; `client/src/__tests__/AppShellAndAuth.test.tsx`; `client/e2e/sprint1-journey.spec.ts` | **PASS** — `main @ 482ab69` & `deliverable2-rc` (`6c1efc6`) |
| **FR-02** | `F-01` | 1 | `AC-01-03` (logout clears cookie & deletes DB session) | `TEST-03` | `server/src/tests/auth.test.ts`; `client/src/__tests__/AppShellAndAuth.test.tsx` | **PASS** — `main @ 482ab69` & `deliverable2-rc` (`6c1efc6`) |
| **FR-03** | `F-01` | 1 | `AC-01-04` (`GET /api/auth/me` returns DB-backed role & profile) | `TEST-14` | `server/src/tests/auth.test.ts`; `client/src/__tests__/AppShellAndAuth.test.tsx` | **PASS** — `main @ 482ab69` & `deliverable2-rc` (`6c1efc6`) |
| **FR-04** | `F-02` | 1 | `AC-02-01` (create income/expense with exact satang & active category) | `TEST-04`, `TEST-13` | `server/src/tests/transactions_create.test.ts`; `client/src/__tests__/TransactionsAndCategories.test.tsx`; `client/e2e/sprint1-journey.spec.ts` | **PASS** — `main @ 482ab69` & `deliverable2-rc` (`6c1efc6`) |
| **FR-05** | `F-03` | 1 | `AC-03-01`, `AC-03-02` (list own transactions newest first, empty state) | `TEST-08`, `TEST-15` | `server/src/tests/transactions_list.test.ts`; `client/src/__tests__/TransactionsAndCategories.test.tsx` | **PASS** — `main @ 482ab69` & `deliverable2-rc` (`6c1efc6`) |
| **FR-06** | `F-04` | 1 | `AC-04-01` (Admin creates category; User receives 403) | `TEST-16` | `server/src/tests/categories.test.ts`; `client/src/__tests__/TransactionsAndCategories.test.tsx` | **PASS** — `main @ 482ab69` & `deliverable2-rc` (`6c1efc6`) |
| **FR-07** | `F-04` | 1 | `AC-04-04` (any signed-in user lists active categories) | `TEST-19` | `server/src/tests/categories.test.ts`; `client/src/__tests__/TransactionsAndCategories.test.tsx` | **PASS** — `main @ 482ab69` & `deliverable2-rc` (`6c1efc6`) |
| **FR-08** | `F-07` | 2 | `AC-07-01` (`GET /api/transactions/:id` owner view; non-owner `404`) | `TEST-20` | `server/src/tests/transactions_manage.test.ts`; `client/src/__tests__/TransactionsManage.test.tsx` | **PASS** — `deliverable2-rc` (`6c1efc6`, PR `#77`, `#81`) |
| **FR-09** | `F-07` | 2 | `AC-07-02`, `AC-07-03`, `AC-07-04` (`PUT /api/transactions/:id` full validation + `D-07` unchanged inactive category) | `TEST-21`–`TEST-24`, `TEST-27`, `TEST-28` | `server/src/tests/transactions_manage.test.ts`; `client/src/__tests__/TransactionsManage.test.tsx`; `client/e2e/sprint2-manage-transaction.spec.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`, live verified) |
| **FR-10** | `F-07` | 2 | `AC-07-05`, `AC-07-06` (`DELETE /api/transactions/:id` + UI confirmation) | `TEST-25`–`TEST-28` | `server/src/tests/transactions_manage.test.ts`; `client/src/__tests__/TransactionsManage.test.tsx`; `client/e2e/sprint2-manage-transaction.spec.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`, live verified) |
| **FR-11** | `F-08` | 2 | `AC-08-01`–`AC-08-06` (filter by `month`, `type`, `categoryId` + clear filters) | `TEST-29`–`TEST-34` | `server/src/tests/transactions_filter.test.ts`; `client/src/__tests__/TransactionsFilter.test.tsx` | **PASS** — `deliverable2-rc` (`6c1efc6`, PR `#86`, live verified) |
| **FR-12** | `F-09` | 2 | `AC-09-01`–`AC-09-07` (monthly income, expense, net balance, category breakdown) | `TEST-35`–`TEST-40` | `server/src/tests/summary.test.ts`; `client/src/__tests__/SummaryPage.test.tsx` | **PASS** — `deliverable2-rc` (`6c1efc6`, PR `#78`, `#83`, live verified) |
| **FR-13** | `F-10` | 2 | `AC-10-01`–`AC-10-04` (rename, deactivate, reactivate category; historical visibility `D-12`) | `TEST-41`–`TEST-44` | `server/src/tests/categories_lifecycle.test.ts`; `client/src/__tests__/AdminCategoriesLifecycle.test.tsx` | **PASS** — `deliverable2-rc` (`6c1efc6`, PR `#87`) |
| **FR-14** | `F-11` | 2 | `AC-11-01`–`AC-11-06` (Admin lists users without `passwordHash`; deactivate/activate + self-deactivation guard `D-11`) | `TEST-45`–`TEST-49` | `server/src/tests/admin_users.test.ts`; `client/src/__tests__/AdminUsers.test.tsx` | **PASS** — `deliverable2-rc` (`6c1efc6`, PR `#79`) |
| **FR-15** | `F-13` | 3 | `AC-13-01`, `AC-13-02` (set/update monthly budget & over-budget warning on summary) | `TEST-55`, `TEST-56`, `TEST-59` | `server/src/tests/budgets.test.ts`; `client/src/__tests__/Budgets.test.tsx` | **PASS** — `deliverable2-rc` (`6c1efc6`, PR `#102`, live verified `Over budget by ฿361.50`) |
| **FR-16** | `F-14` | 3 | `AC-14-01`–`AC-14-04` (`GET /api/transactions/export.csv` RFC-4180 + formula-injection neutralization + UI button) | `TEST-60`–`TEST-63` | `server/src/tests/transactions_export.test.ts`; `client/src/__tests__/TransactionsExport.test.tsx` | **PASS** — `deliverable2-rc` (`6c1efc6`, PR `#99`) |

---

## 2. Business Rules (`BR-01`–`BR-10`)

| Requirement | Feature | Sprint | AC / NFR Verification | Planned Test | Actual File/Test or Measurement | Result & Tested Version |
|---|---|:---:|---|---|---|---|
| **BR-01** | `F-02`, `F-07` | 1–2, Lab 7 | `AC-02-02`, `AC-07-03`, `AC-02-05`–`AC-02-08` (amount `0.01`..`9999999.99`, max 2 decimals; `BR-01a` high-value `EXPENSE >= 10,000` audit note; `BR-01b` `50,000/day` per-user `EXPENSE` cap) | `TEST-05`, `TEST-23`, `TEST-67`–`TEST-73` | `server/src/tests/transactions_create.test.ts`; `server/src/tests/transactions_manage.test.ts`; `server/src/tests/lab7_expense_policy.test.ts` *(planned)*; `client/src/__tests__/Lab7ExpensePolicy.test.tsx` *(planned)* | **PASS** (`BR-01` baseline `6c1efc6`); `BR-01a`/`BR-01b` **Contracted (`#112`, pending TDD)** |
| **BR-02** | `F-02`, `F-07`, `F-10` | 1–2 | `AC-02-03`, `AC-07-02`, `AC-07-03`, `AC-10-03` (category type match & active check; `D-07` unchanged edit) | `TEST-06`, `TEST-22`, `TEST-23`, `TEST-42`, `TEST-53` | `server/src/tests/transactions_create.test.ts`; `transactions_manage.test.ts`; `categories_lifecycle.test.ts`; `sprint2_integration.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`) |
| **BR-03** | `F-02`, `F-07` | 1–2 | `AC-02-04`, `AC-07-03` (valid `YYYY-MM-DD`, not later than today in `Asia/Bangkok`) | `TEST-07`, `TEST-23` | `server/src/tests/transactions_create.test.ts`; `server/src/tests/transactions_manage.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`) |
| **BR-04** | `F-03`, `F-05`, `F-07`–`F-09`, `F-13`, `F-14` | 1–3 | `AC-05-02`, `AC-07-04`, `AC-08-05`, `AC-09-04`, `AC-13-05`, `AC-14-01` (strict per-user ownership isolation -> `404`) | `TEST-09`, `TEST-24`, `TEST-33`, `TEST-37`, `TEST-59`, `TEST-60` | `server/src/tests/transactions_list.test.ts`, `transactions_manage.test.ts`, `transactions_filter.test.ts`, `summary.test.ts`, `budgets.test.ts`, `transactions_export.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`) |
| **BR-05** | `F-04`, `F-10` | 1–2 | `AC-04-02`, `AC-10-01` (case-insensitive unique category name per type) | `TEST-12`, `TEST-41` | `server/src/tests/categories.test.ts`; `server/src/tests/categories_lifecycle.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`) |
| **BR-06** | `F-11` | 2 | `AC-11-03`, `AC-11-04` (deactivated user sessions revoked atomically; login blocked with generic 401) | `TEST-46`, `TEST-47`, `TEST-54` | `server/src/tests/admin_users.test.ts`; `server/src/tests/sprint2_integration.test.ts`; `server/src/tests/lab6_backend_defects.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`) |
| **BR-07** | `F-05`, `F-07`–`F-09`, `F-13`, `F-14` | 1–3 | `AC-05-03`, `AC-09-04`, `AC-13-05`, `AC-14-01` (Administrator receives `403` on all personal financial endpoints) | `TEST-11`, `TEST-26`, `TEST-37`, `TEST-48`, `TEST-59`, `TEST-60` | `server/src/tests/transactions_list.test.ts`, `transactions_manage.test.ts`, `summary.test.ts`, `admin_users.test.ts`, `budgets.test.ts`, `transactions_export.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`) |
| **BR-08** | `F-09` | 2 | `AC-09-01`, `AC-09-02` (net balance computed as `totalIncome - totalExpense`, never persisted) | `TEST-35`, `TEST-52` | `server/src/tests/summary.test.ts`; `server/src/tests/sprint2_integration.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`) |
| **BR-09** | `F-13` | 3 | `AC-13-01`–`AC-13-05` (positive budget amount, active `EXPENSE` category only, unique per user+category+month) | `TEST-55`–`TEST-59` | `server/src/tests/budgets.test.ts`; `client/src/__tests__/Budgets.test.tsx` | **PASS** — `deliverable2-rc` (`6c1efc6`, PR `#102`, live verified) |
| **BR-10** | `F-04`, `F-05`, `F-10`, `F-11` | 1–2 | `AC-04-03`, `AC-10-04`, `AC-11-05` (only `ADMINISTRATOR` manages categories & user accounts; `USER` gets `403`) | `TEST-10`, `TEST-43`, `TEST-48` | `server/src/tests/categories.test.ts`, `categories_lifecycle.test.ts`, `admin_users.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`, live `403` `/api/admin/users` verified) |

---

## 3. Non-Functional Requirements (`NFR-01`–`NFR-09`)

| Requirement | Feature | Sprint | AC / NFR Verification | Planned Test | Actual File/Test or Measurement | Result & Tested Version |
|---|---|:---:|---|---|---|---|
| **NFR-01** | `F-05`, `F-13`, `F-14` | 1–3 | `AC-05-01`, `AC-13-05`, `AC-14-04` (every protected API route rejects unauthenticated requests with `401`) | `TEST-17`, `TEST-59`, `TEST-63` | `server/src/tests/auth.test.ts`, `transactions_manage.test.ts`, `summary.test.ts`, `admin_users.test.ts`, `budgets.test.ts`, `transactions_export.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`, live `401` on all 5 routes verified) |
| **NFR-02** | `F-01`, `F-11` | 1–2 | `AC-01-01`, `AC-11-01` (bcrypt salted hashes; zero `passwordHash` in API responses) | `TEST-01`, `TEST-45` | `server/src/tests/auth.test.ts`; `server/src/tests/admin_users.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`) |
| **NFR-03** | `F-01`, `F-11` | 1–2 | `AC-01-03` (8-hour DB-backed session expiry, HttpOnly/SameSite cookie, immediate logout/deactivation revocation) | `TEST-03`, `TEST-46` | `server/src/tests/auth.test.ts`; `server/src/tests/admin_users.test.ts`; `server/src/tests/lab6_backend_defects.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`) |
| **NFR-04** | `F-09`, `F-03` | 2 | `AC-09-07` (`p95 <= 500 ms` across 1,000 transactions for list & summary) | `TEST-39` | `server/scripts/benchmark_nfr04.ts` (`p95 = 16.28 ms` list, `10.62 ms` summary `<= 500 ms`, PR `#78`) | **PASS** — `deliverable2-rc` (`6c1efc6`, PR `#78`) |
| **NFR-05** | `F-06` | 1, Lab 5 | `AC-06-01` (clean Docker Compose + GCP Cloud Run deploy + `/ready` DB probe) | `TEST-13` | `.github/workflows/ci-docker.yml`, `deploy/deploy.sh`, `server/src/tests/ready.test.ts`, `deploy/tests/test_smoke.py` | **PASS** — `deliverable2-rc` (`6c1efc6`, Run `#46269376073`, `s90606c10-00011-l7n`) |
| **NFR-06** | `F-12`, `F-02`, `F-07` | 2 | `AC-12-01`–`AC-12-03` (visible `<label>`, inline ARIA errors, keyboard-only login & transaction flows) | `TEST-50`–`TEST-51` | `client/src/__tests__/FormUsability.test.tsx`; `client/e2e/sprint2-keyboard-flow.spec.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`, PR `#98`) |
| **NFR-07** | `F-09`, `F-02`, `F-13` | 1–3 | `AC-09-03` (exact `BigInt` satang arithmetic; `0.10 + 0.20 === 0.30` with zero float drift) | `TEST-36`, `TEST-40` | `server/src/tests/summary.test.ts`; `server/src/tests/budgets.test.ts`; `client/src/__tests__/SummaryPage.test.tsx` | **PASS** — `deliverable2-rc` (`6c1efc6`) |
| **NFR-08** | `F-06` | 1, Lab 5 | `AC-06-02` (zero committed `.env`/secrets, `.env.example` present, security headers on `/api`) | `TEST-18` | `server/src/tests/repo_hygiene.test.ts`; `server/src/tests/lab6_backend_defects.test.ts` | **PASS** — `deliverable2-rc` (`6c1efc6`, live headers verified) |
| **NFR-09** | `F-15` | 3 | `AC-15-01`–`AC-15-03` (375 px mobile viewport usable with zero horizontal overflow) | `TEST-64`–`TEST-66` | `client/e2e/sprint3-responsive.spec.ts` (`5/5` Playwright E2E passed on Run `#46269376073`) | **PASS** — `deliverable2-rc` (`6c1efc6`, PR `#105`, live `375x812` screenshots verified) |

---

## 4. Coverage Summary & Honest Post-Exam Remaining Scope

- **100% Baseline Coverage Verified on `deliverable2-rc` (`main @ 6c1efc6` / Cloud Run `s90606c10-00011-l7n`):**
  - All **16 Functional Requirements (`FR-01`–`FR-16`)**, **10 Business Rules (`BR-01`–`BR-10`)**, and **9 Non-Functional Requirements (`NFR-01`–`NFR-09`)** across all **15 Features (`F-01`–`F-15`)** are implemented, automated-tested (**114 passed, 0 failed, 0 skipped** in Deploy Run `#46269376073`), and deployed on GCP Cloud Run.
  - Zero uncovered baseline requirements and zero open Sprint 1/2/3 defects.
- **Bounded Remaining Work Before Final Delivery (13 Dec 2026, after 1–11 Dec exams):**
  - Minor mobile UX polish (`POL-01`: tighten `.table-responsive` columns on `/summary` at `375 px` so actions need minimal inner scrolling), final pre-submission regression & UAT check (`FIN-01`), and final end-to-end walkthrough video + delivery package (`FIN-02`).
