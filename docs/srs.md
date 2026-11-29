# Software Requirements Specification: Pocket48

**Version:** 1.2 (Updated for Lab 7 Adaptive Maintenance — `CR-L7-01` / Issue `#112`)  
**Project:** Pocket48, CPE 334 Group Project (Section 1, Team `แพรและแพรว`)  
**Theme:** Personal Money and Expense Logging System (`User` / `Administrator`)  
**Baseline Tag:** `lab5-final` (Sprint 1 deployed) · **Accepted Sprint 1:** `main @ 482ab69` · **Pre-Change Tag:** `deliverable2-rc` (`6c1efc6`)

## Revision History

| Version | Date | Author / Reviewer | Changes | Reason |
|---|---|---|---|---|
| 0.1 | 10 Nov 2026 | Team | Initial baseline SRS (FR-01..FR-16, BR-01..BR-10, NFR-01..NFR-09, A-01..Q-02) | Deliverable 1 baseline (`#1`) |
| 1.0 | 14 Nov 2026 | `@il0lk3` / `@Achikan` | Finalized Sprint 1 baseline & verified scope against `group_work_specs.docx` | Issue `#3` review (`PR #25`) |
| 1.1 | 29 Nov 2026 | `@il0lk3` / `@Achikan` | Resolved `Q-01`; recorded approved Sprint 2 & Lab 5 decisions (`D-07`–`D-13`) without altering baseline FR/BR/NFR IDs | Deliverable 2 Part D (`#70`, PR `#85`) |
| 1.2 | 29 Nov 2026 | `@il0lk3` / Pending `@Achikan` | Extended `BR-01` with `BR-01a` (mandatory audit note `>= 5` trimmed chars for `EXPENSE >= 10,000.00 THB`) and `BR-01b` (per-user `50,000.00 THB/day` cumulative `EXPENSE` cap in `Asia/Bangkok`) plus Decision `D-14` prior to code implementation | Lab 7 Adaptive Maintenance `CR-L7-01` (`#112`) |

---

## 1. Stakeholder Problem and Context

Many people track their income and spending in chat notes or spreadsheets. Entries are inconsistent, easy to lose, and hard to total at the end of the month. The result is that people cannot answer simple questions such as "how much did I spend on food this month?" or "am I over what I planned?".

This product is a web application in which a signed-in person records income and expenses, assigns each to a category, and reviews their own history and monthly totals. An administrator maintains the shared category list and the user accounts. Each person's financial records are private to that person.

Context: individual, personal use. All amounts are in Thai Baht (THB). Dates and "today" use the `Asia/Bangkok` time zone (`UTC+7`).

## 2. Actors and Responsibilities

| Actor | Description | Responsibilities |
|---|---|---|
| User | An authenticated person using the app for their own money | Log in and out; create, view, edit, delete their own transactions; filter them; view monthly summary; set budgets; export their data |
| Administrator | An authenticated operator of the system | Create, rename, deactivate shared categories; list user accounts and activate/deactivate them. Cannot read or change any user's transactions |
| Anonymous visitor | Not signed in | Can only reach the login screen and public health/readiness endpoints (`/api/health`, `/api/ready`) |

Accounts are created by the idempotent seed (`server/prisma/seed.ts`). Self-registration, password recovery, and advanced account administration are out of scope.

## 3. Product Scope

### 3.1 In scope
- Authentication with server-side database sessions, two roles (`USER`, `ADMINISTRATOR`)
- Income and expense transactions with category, amount (integer satang), date (`Asia/Bangkok`), optional note
- Shared category catalogue maintained by the Administrator (create, rename, deactivate)
- Per-user transaction management (view, edit, delete), filtering, monthly summary, monthly budgets with warning, CSV export of own data
- Administrator account listing and activation/deactivation with immediate session revocation

### 3.2 Explicit exclusions
- Bank or card synchronisation, receipt or file upload, OCR
- Multiple currencies or exchange rates
- Shared, family, or group wallets
- Self-registration, password recovery, social login
- Real payments or notifications by email/SMS
- Native mobile application (the web UI must work on a phone-width screen, see `NFR-09`)

## 4. Functional Requirements (FR)

| ID | Requirement (observable behaviour) |
|---|---|
| FR-01 | A person with an active account can log in with email and password. Wrong email or wrong password is rejected with the same generic error message. |
| FR-02 | A signed-in person can log out. After logout, the previous session is rejected by every protected endpoint. |
| FR-03 | The app can retrieve the current signed-in user (id, display name, role) from the session. The role is never chosen by the client. |
| FR-04 | A User can create a transaction with type (income or expense), amount, date, category, and optional note. It is saved to the database under that User. |
| FR-05 | A User can list their own transactions, newest transaction date first. |
| FR-06 | An Administrator can create a category with a name and a type (income or expense). |
| FR-07 | Any signed-in person can list the active categories (used by the transaction form). |
| FR-08 | A User can view one of their own transactions in full. |
| FR-09 | A User can edit their own transaction. The same validation as creation applies. |
| FR-10 | A User can delete their own transaction after confirmation. |
| FR-11 | A User can filter their own transactions by month, type, and category. |
| FR-12 | A User can see, for a chosen month, total income, total expense, balance, and expense total per category. |
| FR-13 | An Administrator can rename a category and deactivate it. |
| FR-14 | An Administrator can list user accounts and activate or deactivate a User account. |
| FR-15 | A User can set a monthly budget for an expense category. When the month's expense total in that category exceeds the budget, the summary shows a warning. |
| FR-16 | A User can export their own transactions as a CSV file. |

## 5. Business Rules (BR)

| ID | Rule |
|---|---|
| BR-01 | A transaction amount must be greater than 0, have at most 2 decimal places, and not exceed 9,999,999.99 THB (with `EXPENSE` further bounded by `BR-01a` and `BR-01b` per Lab 7 `CR-L7-01`). |
| BR-01a | *(Lab 7 `CR-L7-01` / `#112`)* Any `EXPENSE` transaction with `amount >= 10,000.00 THB` (`>= 1,000,000` satang) must include a non-empty trimmed `note` of 5 to 200 characters. `EXPENSE <= 9,999.99 THB` and all `INCOME` transactions keep `note` optional. |
| BR-01b | *(Lab 7 `CR-L7-01` / `#112`)* A User's cumulative `EXPENSE` total on a single `transactionDate` (`YYYY-MM-DD`, `Asia/Bangkok`) must not exceed `50,000.00 THB` (`5,000,000` satang), computed per `userId` in exact `BigInt` satang (excluding the edited transaction itself on `PUT /api/transactions/:id`). `INCOME` is exempt. |
| BR-02 | A transaction must use an active category whose type equals the transaction type (an expense cannot use an income category). |
| BR-03 | A transaction date cannot be later than today (`Asia/Bangkok`). |
| BR-04 | A User can read, change, or delete only their own transactions. A request for another user's transaction returns "not found" (`404`) and no data. |
| BR-05 | A category name is 1 to 40 characters and unique within its type, ignoring letter case. |
| BR-06 | A deactivated account cannot log in, and its existing sessions are rejected. |
| BR-07 | An Administrator cannot read or change any user's transactions. |
| BR-08 | Balance equals total income minus total expense. It is computed from stored transactions and is never stored separately. |
| BR-09 | A budget is unique per user, expense category, and month, and its amount must be greater than 0. |
| BR-10 | Only an Administrator can create, rename, or deactivate a category, or change an account's active state. A User attempting this is refused (`403`). |

## 6. Non-Functional Requirements (NFR)

| ID | Requirement and measurable target | Verification | Sprint |
|---|---|---|---|
| NFR-01 | An unauthenticated request to any protected endpoint is rejected (`401`) without returning private data. | API test over every protected route | 1 |
| NFR-02 | Passwords are stored only as salted hashes; no response ever contains a password or hash. | Test that the stored value differs from the plain password and that API responses lack the field | 1 |
| NFR-03 | A session expires 8 hours after login and is invalidated on logout. Sessions live in the database. | API test with an expired and a logged-out session | 1 |
| NFR-04 | The transaction list and the monthly summary respond in 500 ms or less (95th percentile) with 1,000 transactions for one user on a developer machine. | Timing test script (`server/scripts/benchmark_nfr04.ts`) | 2 |
| NFR-05 | A fresh clone can be set up, migrated, seeded, tested, and started using only the commands in the README and `.env.example`. | Run the README commands on a clean clone & Docker fresh build (Lab 5 C-03) | 1 |
| NFR-06 | Every form field has a visible label and a visible error message; main flows work by keyboard only. | UI tests selecting fields by label; Playwright keyboard-only E2E check | 2 |
| NFR-07 | Money is exact: the summary of `0.10 + 0.20` equals `0.30` and no value shows floating-point rounding errors. | Unit & API tests on summary calculation (`BigInt` satang) | 2 |
| NFR-08 | No secret (password, session secret, connection string) is committed to Git or sent to the client; all are read from environment variables. | Automated hygiene test (`TEST-18`) and `.env.example` / Secret Manager audit | 1 |
| NFR-09 | All screens are usable without horizontal scrolling at `375 px` width. | Playwright viewport tests (`375x812`) | 3 |

## 7. Assumptions, Decisions, and Open Questions

| ID | Type | Statement | Status |
|---|---|---|---|
| A-01 | Assumption | All users are in the `Asia/Bangkok` time zone (`UTC+7`); the server decides "today" and month boundaries. | Decided |
| A-02 | Assumption | Demo accounts come from the seed; their passwords come from environment variables / Secret Manager and are shared privately. | Decided |
| D-01 | Decision | The Administrator cannot see individual transactions. Money data is private, and admins only manage the category catalogue and user accounts. | Decided |
| D-02 | Decision | Categories are global and managed by the Administrator; Users cannot create their own. | Decided |
| D-03 | Decision | Amounts are stored as integer satang (`BigInt`, 1/100 THB) to avoid IEEE 754 floating-point errors. | Decided |
| D-04 | Decision | Another user's transaction returns `404` (not `403`), so its existence is not revealed. | Decided |
| D-05 | Decision | Deleting a transaction is a permanent hard delete after explicit UI confirmation. | Decided |
| D-06 | Decision | Stack: React 18 + TypeScript + Vite, Express + TypeScript, Prisma, PostgreSQL 16, Vitest, and Playwright. Signed HTTP-only cookie with session rows in PostgreSQL. | Decided |
| D-07 | Decision | **Editing a transaction whose category was later deactivated (Sprint 2 `#56`):** Allowed (`200 OK`) if `categoryId` is unchanged (preserving historical category reference per `Q-02`); rejected (`400`) if changed to a different inactive category (`BR-02`). | Decided (v1.1) |
| D-08 | Decision | **Ownership isolation on manage endpoints (Sprint 2 `#56`):** `GET`, `PUT`, and `DELETE /api/transactions/:id` check existence + ownership before validation and return `404 Not Found` for foreign IDs with zero disclosure or mutation. | Decided (v1.1) |
| D-09 | Decision | **Deactivated account login & session revocation (Sprint 2 `#56`):** Deactivated users receive the exact same generic `401` (`"Invalid email or password"`) as wrong password on login; deactivating an account atomically deletes all active rows in `sessions` for that user (`BR-06`). | Decided (v1.1) |
| D-10 | Decision | **Month boundaries (Sprint 2 `#56`):** Month filtering (`?month=YYYY-MM`) and monthly summaries (`GET /api/summary?month=YYYY-MM`) match `transactionDate` calendar ranges `YYYY-MM-01` through `YYYY-MM-<lastDay>` inclusive using `Asia/Bangkok`. | Decided (v1.1) |
| D-11 | Decision | **Admin self-deactivation guard (Sprint 2 `#56`):** Administrators attempting `PATCH /api/admin/users/:id` with `{ "isActive": false }` on their own account are refused (`400`) to prevent system lock-out. | Decided (v1.1) |
| D-12 | Decision | **Category rename & inactive visibility (Sprint 2 `#56`):** Renaming updates `categories.name` in place so old transactions reflect the new name via `categoryId`. `GET /api/categories` stays active-only (`AC-04-04`); `GET /api/categories?includeInactive=true` is restricted to `ADMINISTRATOR` (`USER` gets `403`). | Decided (v1.1) |
| D-13 | Decision | **Production release & visibility (Lab 5 `#21`):** Deployed as a unified single-container image on GCP Cloud Run (`s90606c10`, `asia-southeast1`) backed by Cloud SQL PostgreSQL 16, Secret Manager, and keyless WIF CI/CD; `GET /api/health` and UI footer expose public `version` and `commit` SHA. | Decided (v1.1) |
| D-14 | Decision | **High-value expense audit & daily expense cap (Lab 7 `CR-L7-01` / `#112`):** `EXPENSE >= 10,000.00 THB` requires a trimmed audit `note` (`5..200` chars, `BR-01a`); per-user cumulative daily `EXPENSE` is capped at `50,000.00 THB` (`5,000,000n` satang, `BR-01b`) using existing `[userId, transactionDate]` index with self-exclusion on `PUT /api/transactions/:id`. Historical data needs no migration; `INCOME` keeps full `9,999,999.99 THB` bound. | Decided (v1.2) |
| Q-01 | Question | Does the Sprint 1 example in `group_work_specs.docx` for this theme require something this draft omits? | Answered: verified complete in Deliverable 1 & Lab 6 UAT (`PR #25`, `PR #55`) |
| Q-02 | Question | Should a deactivated category stay visible on old transactions? | Answered: yes (`BR-02` restricts new use; `D-07` allows editing unchanged category) |
