# Lab 7 — Part A: Change Request, Impact Analysis & Pre-Implementation Contract Revision (`CR-L7-01`)

**Project:** Pocket48 — Personal Money and Expense Logging System (CPE 334, Section 1, Team `แพรและแพรว`)  
**Students:** Thanakorn Pahunrat (`67070505217`, `@il0lk3`) & Achiraya Inta (`67070505229`, `@Achikan`)  
**Repository:** `https://github.com/il0lk3/pocKet48` · **Live Cloud Run:** `https://s90606c10-4d7hbszvwq-as.a.run.app`  
**Change Request Issue:** `#112` (`CR-L7-01`)  
**Document Version:** `1.0` (Authored & peer-reviewed **before** any implementation commit)  
**Date:** `2026-11-29`

---

## 1. Starting Baseline, Pre-Change Version & Intervening Development

| Release Milestone | Branch / Tag | Commit SHA | Deployed Cloud Run Revision | Scope & Role in Lab 7 |
|---|---|---|---|---|
| **Lab 5 Cloud Baseline** | `lab5-final` (`main`) | `298cfa78e0e5aebf730f63c71131702608871695` | `s90606c10-00008-c2z` | First GCP Cloud Run deployment of Sprint 1 (`F-01`–`F-06`) |
| **Accepted Sprint 1 Baseline (Lab 6)** | `main` (`PR #95`, `#97`) | `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b` | `s90606c10-00010-6lm` | **Accepted Sprint 1 reference** (6/6 Lab 6 defects fixed, `Accepted` by Team No Mercy; original `F-02` / `BR-01` behavior lived here) |
| **Actual Pre-Change Production Version** | `main` / tag `deliverable2-rc` (`PR #110`) | `6c1efc6cdd7a95c4fbf210dedfce3da017552bde` | `s90606c10-00011-l7n` | **Actual pre-change deployed code** (Sprint 1 + Sprint 2 `F-07`–`F-12` + Sprint 3 `F-13`–`F-15`; `114/114` tests PASS, `F-02`/`BR-01` unchanged) |
| **Actual Pre-Change Staging Head** | `staging` (`PR #111`) | `2d982a33426389cca6f5818427716ca839101a17` | — | Pre-change integration branch head (`deliverable2-rc` + Deliverable 2 finalized docs) |

**Intervening Development Summary (`482ab69` → `6c1efc6` / `2d982a3`):**
Between the Lab 6 accepted Sprint 1 release (`482ab69`) and the pre-change release (`6c1efc6`), the team delivered Sprint 2 (`F-07` Edit/Delete transactions reusing Sprint 1 validators, `F-08` Filters, `F-09` Monthly Summary, `F-10` Category Lifecycle, `F-11` User Account Admin + `BR-06` revocation, `F-12` Form Usability & Keyboard E2E) and Sprint 3 (`F-13` Monthly Budgets with `budgets` table migration, `F-14` Formula-Safe CSV Export, `F-15` 375px Responsive Layout). Because `F-07` (`PUT /api/transactions/:id`) invokes the same Sprint 1 domain validators as `F-02` (`POST /api/transactions`), our impact analysis explicitly traces both Sprint 1 creation and Sprint 2 editing.

---

## 2. Approved Change Request Specification (`CR-L7-01` / Issue `#112`)

### 2.1 Approval Record
- **Governance Notice:** Per Prof. Suthep Madarasmi's CPE 334 Facebook Group Lab 7 Spec Sheet Change announcement (*"You need not get Instructor or TA Approval for your change request to Sprint 1. Think of a good change to Sprint 1 among yourselves, but do try to make it a complex enough added feature and not just a trivial change."*).
- **Approval Status:** **Approved (Joint Team Self-Approval)**
- **Approvers & Date:** Thanakorn Pahunrat (`67070505217`, `@il0lk3`) & Achiraya Inta (`67070505229`, `@Achikan`) — **`2026-11-29`** (prior to any implementation commit).

### 2.2 Old Sprint 1 Behavior vs. Approved New Behavior

| Aspect | Old Sprint 1 Behavior (`482ab69` & `6c1efc6`) | Approved New Behavior (`CR-L7-01`) |
|---|---|---|
| **Requirement / Rule** | `FR-04` / `BR-01` (`F-02` Record a Transaction) + caller `FR-09` (`F-07` Edit) | `FR-04` / `BR-01` extended with **`BR-01a`** (High-Value Expense Audit Note) and **`BR-01b`** (Per-User Daily Cumulative Expense Cap) + Decision **`D-14`** |
| **Audit Note Rule** | `note` is unconditionally optional (`0..200` chars) for every `INCOME` and `EXPENSE` regardless of amount. | **`BR-01a`:** Any `EXPENSE` with `amountSatang >= 1,000,000n` (`>= 10,000.00 THB`) **MUST** include a non-empty trimmed `note` of `5..200` characters. `EXPENSE <= 9,999.99 THB` (`<= 999,999n`) and all `INCOME` retain optional `note`. |
| **Daily Spending Cap** | No cumulative daily expense limit; single `EXPENSE` up to `9,999,999.99 THB` accepted on any day. | **`BR-01b`:** Cumulative `EXPENSE` per `USER` per calendar `transactionDate` (`YYYY-MM-DD`, `Asia/Bangkok`) **MUST NOT exceed `50,000.00 THB` (`5,000,000n` satang)**, computed in exact `BigInt` satang via DB aggregation scoped to `userId = req.user.id`. `INCOME` retains the `9,999,999.99 THB` single-transaction upper bound (`BR-01`) and never counts against the daily expense cap. |
| **Sprint 2 Edit Caller (`F-07`)** | Reused `validateAmount` / `validateNote` without aggregate cap. | `PUT /api/transactions/:id` enforces `BR-01a` + `BR-01b` while **excluding the edited transaction itself** (`id: { not: existing.id }`) so updating a same-day expense evaluates `(otherSameDayExpenseSatang + updatedAmountSatang) <= 5,000,000n` without double-counting. |
| **Balance & Persistence Effect** | Valid request persists row; invalid request returns `400`. | Any `BR-01a` or `BR-01b` violation returns `HTTP 400 VALIDATION_ERROR` (for `BR-01b`, including the exact remaining daily allowance in THB), persists **zero** rows, and leaves derived balances (`BR-08`) unchanged. |
| **UI Feedback (`TransactionsPage.tsx`)** | Static optional Note input; no daily cap visibility. | Live **Daily Expense Cap (`฿50,000.00 / day`)** meter showing same-day spent & remaining allowance for the chosen `transactionDate`; Note label dynamically switches to **Required (`min 5 chars`)** when `EXPENSE >= 10,000.00`; client-side pre-validation + `role="alert"` server error display. |

### 2.3 Exact Boundaries, Invalid Cases & Access Control Expectations
- **Exact `BR-01a` Boundaries:**
  - `EXPENSE` `9,999.99 THB` (`999,999n` satang), empty note → `201 Created` (accepted).
  - `EXPENSE` `10,000.00 THB` (`1,000,000n` satang), note `""` / `"     "` / `"abcd"` (4 trimmed chars) → `400 VALIDATION_ERROR`, zero DB write.
  - `EXPENSE` `10,000.00 THB`, note `"Rent!"` (5 trimmed chars) → `201 Created`, persisted as `1000000` satang.
  - `INCOME` `10,000.00 THB` or `9,999,999.99 THB`, empty note → `201 Created` (exempt from `BR-01a` & `BR-01b`).
- **Exact `BR-01b` Boundaries:**
  - User A already has `40,000.00 THB` (`4,000,000n`) `EXPENSE` on `2026-11-28`; adds `10,000.00 THB` (`1,000,000n`, valid note) → total `50,000.00 THB` (`5,000,000n`) → `201 Created`.
  - User A attempts one more `0.01 THB` (`1n`) `EXPENSE` on `2026-11-28` (total `50,000.01 THB` = `5,000,001n`) → `400 VALIDATION_ERROR` (`remaining: ฿0.00`), zero DB write, balance unaffected.
  - User A records `10,000.00 THB` `EXPENSE` (valid note) on a different day (`2026-11-27`) → `201 Created` (per-day isolation).
  - User A edits existing `30,000.00 THB` expense on `2026-11-26` to `45,000.00 THB` (valid note) → `200 OK` (self-exclusion prevents false `75,000.00` overflow).
- **Access & Ownership Expectations (Preserved Unchanged):**
  - Unauthenticated calls to `/api/transactions` → `401 Unauthorized` (`NFR-01`).
  - `ADMINISTRATOR` calling `POST`/`PUT`/`GET /api/transactions` → `403 Forbidden` (`BR-07`).
  - User A reaching `50,000.00 THB` daily cap on `2026-11-28` **never** blocks User B from recording expenses on `2026-11-28` (`BR-04` per-user isolation); User B attempting `GET`/`PUT`/`DELETE` on User A's transaction still returns `404 Not Found` (`D-04`).

---

## 3. Compact Impact Traceability Table

| Impact Dimension | Affected Artifact / Module | Concrete Change or Reason for N/A | Linked Req / AC / STS |
|---|---|---|---|
| **Requirements (SRS)** | `docs/srs.md` (§5 `BR-01`, §7 `D-14`, rev `v1.1` → `v1.2`) | Add `BR-01a` (high-value expense note `>= 10,000 THB`, min 5 trimmed chars), `BR-01b` (per-user `50,000 THB/day` cumulative expense cap), and Decision `D-14` without altering baseline IDs. | `FR-04`, `FR-09`, `BR-01`, `BR-04`, `BR-08`, `NFR-07` |
| **Sprint 1 Feature Contract & STS** | `docs/sprints/sprint-1/contracts.md` (`F-02`, §2 STS, rev `v1.2` → `v1.3`) | Update `F-02` UI/API specs; add `AC-02-05`–`AC-02-08` & `TEST-67`–`TEST-73`; document legitimate revision of `TEST-05` upper-bound `9,999,999.99` case from `EXPENSE` to `INCOME`. | `AC-02-02`, `AC-02-05`–`AC-02-08`, `TEST-05`, `TEST-67`–`TEST-73` |
| **System-Level SDS** | `docs/system-sds.md` (§1.2 Domain Validation, §3.1 Screens 3–4, rev `v1.1` → `v1.2`) | Document new `transactionValidation.ts` helpers, indexed daily `BigInt` aggregate check on `POST`/`PUT`, `F-07` self-exclusion, and live UI Daily Expense Cap meter. | `F-02`, `F-07`, `D-14` |
| **Traceability Matrix** | `docs/traceability.md` (rev `v2.2` → `v2.3`) | Link `FR-04`, `FR-09`, and `BR-01` to `AC-02-05`–`AC-02-08` and `TEST-67`–`TEST-73`. | `FR-04`, `FR-09`, `BR-01` |
| **Backend Domain Validator** | `server/src/utils/transactionValidation.ts` | Add `HIGH_VALUE_EXPENSE_THRESHOLD_SATANG = 1_000_000n`, `HIGH_VALUE_NOTE_MIN_LENGTH = 5`, `DAILY_EXPENSE_CAP_SATANG = 5_000_000n`, `validateHighValueExpenseNote()`, and `validateDailyExpenseCap()` using pure `BigInt` satang math. | `BR-01a`, `BR-01b`, `NFR-07` |
| **Backend API Callers** | `server/src/routes/transactions.ts` (`POST /api/transactions` Sprint 1 `F-02`; `PUT /api/transactions/:id` Sprint 2 `F-07`) | Enforce `validateHighValueExpenseNote()` + Prisma indexed `aggregate(_sum: { amountSatang: true })` scoped by `{ userId, type: 'EXPENSE', transactionDate }` (plus `id: { not: existing.id }` on `PUT`). | `AC-02-05`–`AC-02-07`, `TEST-67`–`TEST-71` |
| **Frontend UI Validation & UX** | `client/src/pages/TransactionsPage.tsx` | Add live same-day `EXPENSE` cap meter (`฿50,000.00 / day` spent & remaining), dynamic required-note indicator & client validation for `EXPENSE >= 10,000.00`, preserving `NFR-06` labels/ARIA and `NFR-09` 375px layout. | `AC-02-08`, `NFR-06`, `NFR-09`, `TEST-72`, `TEST-73` |
| **Roles & Ownership (`BR-04`, `BR-07`, `NFR-01`)** | `server/src/middleware/auth.ts`, `transactionsRouter.use(requireRole(['USER']))` | **Unchanged & explicitly protected:** Aggregate query filters strictly by `req.user!.id`; `401` (unauth), `403` (Admin), and `404` (foreign ID) execute before business-rule validation. | `TEST-09`, `TEST-11`, `TEST-17`, `TEST-71` |
| **Persistence, Historical Data & Migrations** | `server/prisma/schema.prisma`, `server/prisma/migrations/` | **N/A — No schema migration required:** `transactions` already stores `amountSatang BigInt`, `transactionDate String`, `note VarChar(200)`, and composite index `@@index([userId, transactionDate])`, making daily per-user aggregation indexed with zero DDL risk. Existing historical rows remain readable, filterable, exportable, and deletable without backfill. | `D-03`, `NFR-04` |
| **Unaffected Dependent Modules** | `routes/auth.ts`, `routes/categories.ts`, `routes/admin.ts`, `routes/summary.ts`, `routes/budgets.ts`, `utils/csvExport.ts` | **No code changes required:** `F-01`, `F-03`, `F-04`, `F-05`, `F-08`–`F-15` continue consuming validated `transactions` rows; protected by full existing regression suite. | `TEST-01`–`TEST-66` |

---

## 4. Preserved Unaffected Behavior & Regression Protection Plan

| Preserved Sprint 1 / Cross-Sprint Behavior | Protection Suite & Verification Method |
|---|---|
| Signed-cookie login/logout/session revocation (`F-01`, `DEF-01`, `BR-06`) | `server/src/tests/auth.test.ts`, `lab6_backend_defects.test.ts`, `sprint2_integration.test.ts` |
| Standard transaction creation `0.01..9,999.99 THB` (`F-02`, `BR-01`, `BR-02`, `BR-03`) | `server/src/tests/transactions_create.test.ts` (`TEST-04`, revised `TEST-05`, `TEST-06`, `TEST-07`) |
| Exact `BigInt` satang totals, derived balance, monthly summary & budgets (`F-03`, `F-09`, `F-13`, `BR-08`, `NFR-07`) | `transactions_list.test.ts`, `summary.test.ts`, `budgets.test.ts`, `SummaryPage.test.tsx` |
| Cross-user `404` isolation, Admin `403` denial, Anonymous `401` rejection (`F-05`, `BR-04`, `BR-07`, `NFR-01`) | `transactions_list.test.ts`, `transactions_manage.test.ts`, `admin_users.test.ts`, `lab7_expense_policy.test.ts` + live Cloud Run checks |
| Category catalogue, filters, CSV formula-injection defense, keyboard & 375px E2E (`F-04`, `F-08`, `F-10`, `F-12`, `F-14`, `F-15`) | All 15+ server Vitest files, 11+ client Vitest files, and 5 Playwright Chromium E2E specs in CI |
