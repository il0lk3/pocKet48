# Sprint 2 — AC-to-Test Results & Verification Report

**Project:** Pocket48 — Personal Money and Expense Logging System  
**Sprint:** Sprint 2 (`F-07` Manage Transaction, `F-08` Filter Transactions, `F-09` Monthly Summary, `F-10` Category Lifecycle, `F-11` Account Admin, `F-12` Form Usability)  
**Contracts Reference:** [`docs/sprints/sprint-2/contracts.md`](./contracts.md) (`v0.1`, tag `sprint2-contracts-v0.1`)  
**Linked Integration Issue:** `#66` (`S2-INT`)

---

## 1. Sprint 2 Feature Completion Summary (`F-07`–`F-12`)

| Feature | Scope | Implementation PRs | Status |
|---|---|---|---|
| **F-07** | Manage a transaction (View, Edit, Delete, `D-07`) | PR `#77` (`#58`), PR `#81` (`#59`) | **Implemented & Tested on `staging`** |
| **F-08** | Filter transactions (`month`, `type`, `categoryId`) | PR `#86` (`#60`), polish PR `#98` | **Implemented & Tested on `staging`** |
| **F-09** | Monthly summary (`BigInt` satang, `NFR-04` benchmark) | PR `#78` (`#61`), PR `#83` (`#62`) | **Implemented & Tested on `staging`** |
| **F-10** | Category lifecycle (Admin rename & deactivate) | PR `#87` (`#63`) | **Implemented & Tested on `staging`** |
| **F-11** | Account admin & `BR-06` session revocation | PR `#79` (`#64`) | **Implemented & Tested on `staging`** |
| **F-12** | Form usability, ARIA errors & keyboard E2E (`NFR-06`) | PR `#98` (`#65`) | **Implemented & Tested on `staging`** |

---

## 2. Sprint 2 AC-to-Test Verification Matrix (`TEST-20` to `TEST-54`)

| Planned Test ID | Linked Feature / AC | Test Level | Actual Test File & Test Case / Script | Command | Status |
|---|---|---|---|---|---|
| **TEST-20** | `F-07` / `AC-07-01` | Integration (API) | `server/src/tests/transactions_manage.test.ts` — `TEST-20 (AC-07-01)` | `npm test --prefix server` | **PASS** |
| **TEST-21** | `F-07` / `AC-07-02` | Integration (API) | `server/src/tests/transactions_manage.test.ts` — `TEST-21 (AC-07-02)` | `npm test --prefix server` | **PASS** |
| **TEST-22** | `F-07` / `AC-07-02 (D-07)` | Integration (API) | `server/src/tests/transactions_manage.test.ts` — `TEST-22 (AC-07-02 / D-07)` | `npm test --prefix server` | **PASS** |
| **TEST-23** | `F-07` / `AC-07-03` | Integration (API) | `server/src/tests/transactions_manage.test.ts` — `TEST-23 (AC-07-03)` | `npm test --prefix server` | **PASS** |
| **TEST-24** | `F-07` / `AC-07-04` | Integration (Security) | `server/src/tests/transactions_manage.test.ts` — `TEST-24 (AC-07-04)` | `npm test --prefix server` | **PASS** |
| **TEST-25** | `F-07` / `AC-07-05` | Integration (API) | `server/src/tests/transactions_manage.test.ts` — `TEST-25 (AC-07-05)` | `npm test --prefix server` | **PASS** |
| **TEST-26** | `F-07` / `AC-07-06` | Integration (Security) | `server/src/tests/transactions_manage.test.ts` — `TEST-26 (AC-07-06)` | `npm test --prefix server` | **PASS** |
| **TEST-27** | `F-07` / `AC-07-02, AC-07-05` | Component (UI) | `client/src/__tests__/TransactionsManage.test.tsx` — `TEST-27a..d` | `npm test --prefix client` | **PASS** |
| **TEST-28** | `F-07` / `AC-07-02, AC-07-05` | E2E (Playwright) | `client/e2e/sprint2-manage-transaction.spec.ts` — `TEST-28` | `npm run test:e2e --prefix client` | **PASS** |
| **TEST-29** | `F-08` / `AC-08-01` | Integration (API) | `server/src/tests/transactions_filter.test.ts` — `TEST-29 (AC-08-01)` | `npm test --prefix server` | **PASS** |
| **TEST-30** | `F-08` / `AC-08-02` | Integration (API) | `server/src/tests/transactions_filter.test.ts` — `TEST-30 (AC-08-02)` | `npm test --prefix server` | **PASS** |
| **TEST-31** | `F-08` / `AC-08-03` | Integration (API) | `server/src/tests/transactions_filter.test.ts` — `TEST-31 (AC-08-03)` | `npm test --prefix server` | **PASS** |
| **TEST-32** | `F-08` / `AC-08-04` | Integration (API) | `server/src/tests/transactions_filter.test.ts` — `TEST-32 (AC-08-04)` | `npm test --prefix server` | **PASS** |
| **TEST-33** | `F-08` / `AC-08-05` | Integration (Security) | `server/src/tests/transactions_filter.test.ts` — `TEST-33 (AC-08-05)` | `npm test --prefix server` | **PASS** |
| **TEST-34** | `F-08` / `AC-08-06` | Integration + UI | `server/src/tests/transactions_filter.test.ts` (`TEST-34`) & `client/src/__tests__/TransactionsFilter.test.tsx` (`TEST-34 UI`) | `npm test --prefix server` / `client` | **PASS** |
| **TEST-35** | `F-09` / `AC-09-01, AC-09-02` | Integration (API) | `server/src/tests/summary.test.ts` — `TEST-35` | `npm test --prefix server` | **PASS** |
| **TEST-36** | `F-09` / `AC-09-03 (NFR-07)` | Unit (Domain) | `server/src/tests/summary.test.ts` — `TEST-36` (`0.10 + 0.20 = 0.30`) | `npm test --prefix server` | **PASS** |
| **TEST-37** | `F-09` / `AC-09-04` | Integration (Security) | `server/src/tests/summary.test.ts` — `TEST-37` | `npm test --prefix server` | **PASS** |
| **TEST-38** | `F-09` / `AC-09-05, AC-09-06` | Integration (API) | `server/src/tests/summary.test.ts` — `TEST-38` | `npm test --prefix server` | **PASS** |
| **TEST-39** | `F-09` / `AC-09-07 (NFR-04)` | Performance Script | `server/scripts/benchmark_nfr04.ts` (`1000` rows, `n=30`, `p95=16.28ms` & `10.62ms <= 500ms`) | `npm run benchmark:nfr04 --prefix server` | **PASS** |
| **TEST-40** | `F-09` / `AC-09-01, AC-09-03` | Component (UI) | `client/src/__tests__/SummaryPage.test.tsx` — `TEST-40a..c` | `npm test --prefix client` | **PASS** |
| **TEST-41** | `F-10` / `AC-10-01` | Integration (API) | `server/src/tests/categories_lifecycle.test.ts` — `TEST-41` | `npm test --prefix server` | **PASS** |
| **TEST-42** | `F-10` / `AC-10-02, AC-10-03` | Integration (API) | `server/src/tests/categories_lifecycle.test.ts` — `TEST-42` | `npm test --prefix server` | **PASS** |
| **TEST-43** | `F-10` / `AC-10-04` | Integration (Security) | `server/src/tests/categories_lifecycle.test.ts` — `TEST-43` | `npm test --prefix server` | **PASS** |
| **TEST-44** | `F-10` / `AC-10-01, AC-10-02` | Component (UI) | `client/src/__tests__/AdminCategoriesLifecycle.test.tsx` — `TEST-44` | `npm test --prefix client` | **PASS** |
| **TEST-45** | `F-11` / `AC-11-01, AC-11-02` | Integration (API) | `server/src/tests/admin_users.test.ts` — `TEST-45` | `npm test --prefix server` | **PASS** |
| **TEST-46** | `F-11` / `AC-11-03` | Integration (Security) | `server/src/tests/admin_users.test.ts` — `TEST-46` | `npm test --prefix server` | **PASS** |
| **TEST-47** | `F-11` / `AC-11-04` | Integration (Security) | `server/src/tests/admin_users.test.ts` — `TEST-47` | `npm test --prefix server` | **PASS** |
| **TEST-48** | `F-11` / `AC-11-05, AC-11-06` | Integration (Security) | `server/src/tests/admin_users.test.ts` — `TEST-48` | `npm test --prefix server` | **PASS** |
| **TEST-49** | `F-11` / `AC-11-01, AC-11-02` | Component (UI) | `client/src/__tests__/AdminUsers.test.tsx` — `TEST-49` | `npm test --prefix client` | **PASS** |
| **TEST-50** | `F-12` / `AC-12-01, AC-12-02` | Component (UI) | `client/src/__tests__/FormUsability.test.tsx` — `TEST-50` | `npm test --prefix client` | **PASS** |
| **TEST-51** | `F-12` / `AC-12-03` | E2E (Playwright) | `client/e2e/sprint2-keyboard-flow.spec.ts` — `TEST-51` | `npm run test:e2e --prefix client` | **PASS** |
| **TEST-52** | `S2-INT` Cross-Feature | Integration (API) | `server/src/tests/sprint2_integration.test.ts` — `TEST-52` | `npm test --prefix server` | **PASS** |
| **TEST-53** | `S2-INT` Cross-Feature | Integration (API) | `server/src/tests/sprint2_integration.test.ts` — `TEST-53` | `npm test --prefix server` | **PASS** |
| **TEST-54** | `S2-INT` Cross-Feature | Integration (Security) | `server/src/tests/sprint2_integration.test.ts` — `TEST-54` | `npm test --prefix server` | **PASS** |
