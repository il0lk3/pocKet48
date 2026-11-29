# Sprint 3 — Verification & Test Results Report (Deliverable 2)

**Project:** Pocket48 — Personal Money and Expense Logging System  
**Sprint:** Sprint 3 (`F-13` Monthly Budgets, `F-14` CSV Export, `F-15` Responsive Layout `375 px`)  
**Contracts Reference:** [`docs/sprints/sprint-3/contracts.md`](./contracts.md) (`v0.1`)  
**Verified Release Candidate:** `main @ 6c1efc6cdd7a95c4fbf210dedfce3da017552bde` (Tag `deliverable2-rc`, Cloud Run `s90606c10-00011-l7n`, [Deploy Run `#46269376073`](https://github.com/il0lk3/pocKet48/actions/runs/46269376073))

---

## 1. Sprint 3 Feature & AC-to-Test Verification Matrix (`TEST-55` to `TEST-66`)

All 3 Sprint 3 features (`F-13`, `F-14`, `F-15`) were implemented via teammate-reviewed PRs (`#99`, `#102`, `#105`), merged into `staging`, promoted to `main` via Release PR `#110`, and verified in GitHub Actions CI (**114 passed, 0 failed, 0 skipped**) and live on Cloud Run (`s90606c10-00011-l7n`).

| Planned Test ID | Linked Feature / AC | Test Level | Actual Test File & Verified Case | Command | Result (`deliverable2-rc` / `6c1efc6`) |
|---|---|---|---|---|---|
| **TEST-55** | `F-13` / `AC-13-01` | Integration (API) | `server/src/tests/budgets.test.ts` — `TEST-55` (unique upsert `201` → `200`, `300000` → `250050` satang) | `npm test --prefix server` | **PASS** (PR `#102`, Run `#46269376073`) |
| **TEST-56** | `F-13` / `AC-13-02` | Unit & Integration | `server/src/tests/budgets.test.ts` — Unit + `TEST-56` (`overBudget: false` when `<=`, `true` when `>`, exact `remainingSatang`) | `npm test --prefix server` | **PASS** + live Cloud Run `Over budget by ฿361.50` |
| **TEST-57** | `F-13` / `AC-13-03` | Integration (API) | `server/src/tests/budgets.test.ts` — `TEST-57` (`0`, `-10`, `100.123`, `10000000` -> `400 VALIDATION_ERROR`) | `npm test --prefix server` | **PASS** + live UI `0` THB rejection alert |
| **TEST-58** | `F-13` / `AC-13-04` | Integration (API) | `server/src/tests/budgets.test.ts` — `TEST-57/58` (`INCOME` category & inactive `EXPENSE` category -> `400`) | `npm test --prefix server` | **PASS** (PR `#102`, Run `#46269376073`) |
| **TEST-59** | `F-13` / `AC-13-05` & UI | Integration & UI | `server/src/tests/budgets.test.ts` (`TEST-58`: `401` anon, `403` Admin, `404` foreign delete) & `client/src/__tests__/Budgets.test.tsx` (`TEST-59` UI) | `npm test --prefix server` / `client` | **PASS** + live `401` `/api/budgets` check |
| **TEST-60** | `F-14` / `AC-14-01` | Integration (Security) | `server/src/tests/transactions_export.test.ts` (own CSV export only & Admin `403`, PR `#99` / `#67`) | `npm test --prefix server` | **PASS** (Run `#46269376073`) |
| **TEST-61** | `F-14` / `AC-14-02` | Integration (API) | `server/src/tests/transactions_export.test.ts` (exact header `date,type,category,amount_thb,note`, 2-decimal amounts, empty month header-only) | `npm test --prefix server` | **PASS** (Run `#46269376073`) |
| **TEST-62** | `F-14` / `AC-14-03` | Unit & API | `server/src/tests/transactions_export.test.ts` (`formatTransactionsCsv` formula-injection `'=CMD()` / `'+` / `'-` / `'@` & RFC-4180 escaping) | `npm test --prefix server` | **PASS** (Run `#46269376073`) |
| **TEST-63** | `F-14` / `AC-14-04` | Integration & UI | `server/src/tests/transactions_export.test.ts` (`401` & `text/csv` attachment headers) + `client/src/__tests__/TransactionsExport.test.tsx` | `npm test --prefix server` / `client` | **PASS** + live filtered `Export CSV` URL & `401` |
| **TEST-64** | `F-15` / `AC-15-01` | E2E (Playwright) | `client/e2e/sprint3-responsive.spec.ts` (`375x812`: `/login`, `/transactions`, `/transactions/new`, `/summary` `scrollWidth <= innerWidth`) | `npm run test:e2e --prefix client` | **PASS** (PR `#105`, Run `#46269376073`) |
| **TEST-65** | `F-15` / `AC-15-02` | E2E (Playwright) | `client/e2e/sprint3-responsive.spec.ts` (`375x812`: `/admin/categories`, `/admin/users` `scrollWidth <= innerWidth`) | `npm run test:e2e --prefix client` | **PASS** (PR `#105`, Run `#46269376073`) |
| **TEST-66** | `F-15` / `AC-15-03` | E2E (Playwright) | `client/e2e/sprint3-responsive.spec.ts` (`375x812`: mobile sign-in & record transaction flow without clipped controls) | `npm run test:e2e --prefix client` | **PASS** (PR `#105`, Run `#46269376073`) |

> **Honest Minor Polish Note (Scheduled Post-Exam, 11 Dec 2026):** While `TEST-64`–`TEST-66` confirm zero page-level horizontal overflow (`scrollWidth <= innerWidth`) across all 6 screens at `375x812`, visual inspection of `/summary` on live Cloud Run showed that wide data tables rely on `.table-responsive` inner horizontal scroll on narrow mobile viewports (so right-most columns such as the `Delete` button require scrolling inside the table card). Compact mobile table column spacing is scheduled for post-exam polish before Final Delivery (`13 Dec 2026`).
