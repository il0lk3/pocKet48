# Deliverable 2: Release Candidate Evidence & Readiness Review (`#73`)

**Course:** CPE 334 Software Engineering — Semester 1/2026 (Section 1)  
**Project:** Pocket48 — Personal Money and Expense Logging System (`Team แพรและแพรว`)  
**Repository:** `https://github.com/il0lk3/pocKet48`  
**Immutable Submitted Tag / Commit:** `deliverable2-rc` / `main @ 6c1efc6cdd7a95c4fbf210dedfce3da017552bde`  
**Deployed Cloud Run Service & Revision:** `https://s90606c10-4d7hbszvwq-as.a.run.app` · **`s90606c10-00011-l7n`** (100% traffic)  
**Pinned Container Digest:** `asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s90606c10/s90606c10@sha256:17ef024f4eb180984d1b8199a3777a366474e525b81064ebadcb1f92f459a144`  
**Deploy Workflow Run:** [Deploy demo `#46269376073`](https://github.com/il0lk3/pocKet48/actions/runs/46269376073) (`test-and-docker 1m55s` + `deploy 2m04s` — **SUCCESS**)  
**Linked Issue:** `#73` (`D2-4`) · **Verification Date:** `2026-11-29 20:53–21:08 ICT`

---

## 1. Version & Deployment Traceability Table

| Release Stage / Tag | Branch | Commit SHA | CI / Deploy Run | Cloud Run Revision | Verification Summary |
|---|---|---|---|---|---|
| **`sprint1-release`** (Deliverable 1) | `main` | Deliverable 1 baseline | Local CI + Docker Compose | — | Sprint 1 core scope (`F-01`–`F-06`, `TEST-01`–`TEST-19` PASS). |
| **`lab5-final`** (Cloud Baseline) | `main` | `298cfa78e0e5aebf730f63c71131702608871695` | [Deploy Run `#45017460195`](https://github.com/il0lk3/pocKet48/actions/runs/45017460195) | `s90606c10-00008-c2z` | First GCP Cloud Run deploy; Lab 6 Initial UAT: `Not Accepted` (`#89`–`#94`). |
| **Lab 6 Accepted Sprint 1** | `main` (PR `#95`, `#97`) | `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b` | [Deploy Run `#46247936437`](https://github.com/il0lk3/pocKet48/actions/runs/46247936437) | `s90606c10-00010-6lm` | All 6 Lab 6 defects fixed via TDD; Independent Retest **6/6 PASS → `Accepted`**. |
| **Sprint 2 + 3 Integration (`staging`)** | `staging` (PR `#105`) | `da3baad` | [CI Run `#46265611148`](https://github.com/il0lk3/pocKet48/actions/runs/46265611148) | — | All Sprint 2 (`F-07`–`F-12`, `S2-INT`) + Sprint 3 (`F-13`, `F-14`, `F-15`) merged & green. |
| **Deliverable 2 RC (`deliverable2-rc`)** | `main` (Release PR `#110`) | **`6c1efc6cdd7a95c4fbf210dedfce3da017552bde`** | **[Deploy Run `#46269376073`](https://github.com/il0lk3/pocKet48/actions/runs/46269376073)** | **`s90606c10-00011-l7n`** | **114/114 tests PASS** (`0 failed, 0 skipped`), Cloud Run migration `s90606c10-migrate-7fht9` applied `20261129000000_add_budgets`, live smoke & UI demos PASS. |

---

## 2. CI/CD Build, Regression & Live Post-Deployment Verification (`E-E01`)

### 2.1 Automated CI & Deployment Summary (Run `#46269376073` on `6c1efc6`)
- **Offline Deploy Script Checks:** `bash -n`, `test_deploy_stub.sh`, `test_release_stub.sh`, `test_smoke.py` — **4 passed (`0.012s`)**.
- **Database Migrations (`npx prisma migrate deploy`):** Applied `20261114000000_init` and `20261129000000_add_budgets` + idempotent seed.
- **Backend Vitest + TypeScript:** **15 test files / 74 passed (`0 failed, 0 skipped`)**, `tsc` 0 errors.
- **Frontend Vitest + Vite Build:** **11 test files / 31 passed (`0 failed, 0 skipped`)**, `tsc -b && vite build` (`882ms`).
- **Playwright Chromium E2E:** **5 passed (`9.8s`, `0 failed, 0 skipped`)** — `TEST-13` (Sprint 1 journey), `TEST-51` (`F-12` keyboard-only), `TEST-28` (`F-07` edit/delete persistence), `TEST-64 & TEST-66` (`F-15` 375px User + mobile tx), `TEST-65` (`F-15` 375px Admin).
- **Cloud Run Migration & Traffic Cutover:** Execution `s90606c10-migrate-7fht9` succeeded; revision `s90606c10-00011-l7n` serving `100%` traffic; `deploy/smoke_test.py` passed `/api/health`, `/api/ready`, `/`.

### 2.2 Live HTTP Post-Deploy Smoke Checks (`2026-11-29 20:53:39 ICT`)
```text
$ curl -sS -i https://s90606c10-4d7hbszvwq-as.a.run.app/api/health
HTTP/2 200
x-content-type-options: nosniff
x-frame-options: DENY
referrer-policy: no-referrer
cache-control: no-store, no-cache, must-revalidate, private
content-type: application/json; charset=utf-8
{"status":"ok","version":"1.0.0","commit":"6c1efc6cdd7a95c4fbf210dedfce3da017552bde","timestamp":"2026-11-29T13:53:39.373Z"}

$ curl -sS https://s90606c10-4d7hbszvwq-as.a.run.app/api/ready
{"status":"ok","database":"connected","db":"connected"}

# Unauthenticated NFR-01 / AC-05-01 probes across Sprint 1–3 endpoints:
GET /api/transactions            => HTTP 401
GET /api/summary?month=2026-11   => HTTP 401
GET /api/budgets?month=2026-11   => HTTP 401
GET /api/transactions/export.csv => HTTP 401
GET /api/admin/users             => HTTP 401

# Authenticated USER (user1@pocket48.local) forbidden role probe (BR-10 / AC-11-05):
GET /api/admin/users => HTTP 403
{"error":{"code":"FORBIDDEN","message":"Access denied: insufficient permissions"}}
```

---

## 3. Live Captioned Program Demonstrations on `s90606c10-00011-l7n` (`v1.0.0 (6c1efc6)`)

All demonstrations were executed live on `https://s90606c10-4d7hbszvwq-as.a.run.app` (`2026-11-29 20:59–21:08 ICT`, footer confirmed `v1.0.0 (6c1efc6)` on every screen) as `Demo User 1` (`user1@pocket48.local`, role `USER`), with temporary test records cleanly deleted afterward:

1. **Sprint 1 Continuity & `F-07` Create / Edit Persistence (`E-E02`, `20:59–21:01 ICT`):**
   - Baseline `/transactions` confirmed `14 records` (`฿28010.01` / `฿1212.00` / `+฿26798.01`) with Sprint 2/3 controls (`Export CSV`, Filters, `Edit`/`Delete`).
   - Created synthetic expense `D2-Demo =SUM(1,2)` (`฿55.50`, `POST /api/transactions` → `201`, ID `2afe637e-2141-4868-bc94-2b0f07a82152`), hard-reloaded to verify Cloud SQL persistence (`15 records`, `+฿26742.51`).
   - Edited amount `฿55.50` → `฿75.50` (`PUT /api/transactions/2afe637e-...` → `200`), hard-reloaded to confirm `฿75.50` persisted (`Total Expense ฿1287.50`, `Net +฿26722.51`).
2. **`F-08` Combined Filters, `F-14` Dynamic CSV Export & `F-07` Confirmed Delete (`E-E03`, `21:02–21:05 ICT`):**
   - Filtered `Type = EXPENSE` & `Category = Food & Beverage` (`GET /api/transactions?type=EXPENSE&categoryId=86cb8560-...` → `200`), rendering `5 records` (`฿0.00` / `฿447.00` / `-฿447.00`, also confirming `DEF-03` negative sign) and dynamically updating `Export CSV` href to `/api/transactions/export.csv?type=EXPENSE&categoryId=86cb8560-...`.
   - Verified `GET /api/admin/users` as `USER` returned `HTTP 403 FORBIDDEN`.
   - Clicked `Delete` on `D2-Demo` (`฿75.50`), verified **Confirm Delete Transaction** modal, confirmed (`DELETE` → `200`), and hard-reloaded to verify restoration to `14 records` (`+฿26798.01`).
3. **`F-09` Monthly Summary & `F-13` Monthly Budgets + `BR-09` Rejection (`E-E04`, `21:06–21:08 ICT`):**
   - Opened `/summary` (`2026-11`), entered invalid `0` THB budget → inline `role="alert"` rejected `"Budget amount must be between 0.01 and 9,999,999.99 THB."` (zero API write).
   - Saved `Food & Beverage` budget `฿10.00` (`PUT /api/budgets` → `201`, ID `e305fa8e-488b-4af7-b7ef-570d4b84b31a`), hard-reloaded to verify Cloud SQL persistence: `GET /api/summary?month=2026-11` returned exact satang JSON (`totalIncomeSatang: 1001001`, `totalExpenseSatang: 121200`, `balanceSatang: 879801`, `Food & Beverage totalSatang: 37150, budgetSatang: 1000, remainingSatang: -36150, overBudget: true`), rendering crimson badge **`Over budget by ฿361.50`**.
   - Cleaned up temporary budget (`DELETE /api/budgets/e305fa8e-...` → `200`).
4. **`F-15` Responsive Layout at Emulated `375x812` (`E-E05`, `21:07 ICT`):**
   - Emulated `375x812` (`dpr=2, mobile, touch`) on `/summary` and `/transactions`: verified hamburger menu, stacked KPI cards, wrapped action buttons, and zero page-level horizontal overflow (matching Playwright `TEST-64`–`TEST-66` PASS in CI).

---

## 4. Concise Setup & Reproduction Summary

- **Dependencies:** Node.js `24`, npm, PostgreSQL `16` (or Docker Desktop with Compose v2).
- **Environment Variables (Zero real secrets committed):** Copy `.env.example` → `.env` and `server/.env.example` → `server/.env`. Key variables: `PORT=3000`, `NODE_ENV`, `TZ=Asia/Bangkok`, `DATABASE_URL`, `SESSION_SECRET` (32+ chars), `ADMIN_PASSWORD`, `DEMO_USER_PASSWORD`, `SEED_DEMO_DATA`. Production secrets are stored exclusively in GCP Secret Manager (`s90606c10-database-url`, `s90606c10-admin-password`, `s90606c10-demo-password`).
- **Local Build, Migrate, Seed & Test Commands:**
  - `docker compose up --build` (starts PostgreSQL 16 + server + client)
  - `npm ci --prefix server && npm ci --prefix client`
  - `npx prisma generate --schema=server/prisma/schema.prisma && npx prisma migrate deploy --schema=server/prisma/schema.prisma && npm run prisma:seed --prefix server`
  - `npm test --prefix server && npm test --prefix client && npm run test:e2e --prefix client`
- **Cloud Run Deployment & Rollback:** Pushing/merging to `main` automatically runs `.github/workflows/deploy.yml` (`test-and-docker` → keyless WIF auth → Docker build & Artifact Registry push → `deploy/release.sh` running `s90606c10-migrate` + Cloud Run update pinned by `@sha256` digest → `deploy/smoke_test.py`). Manual rollback uses `workflow_dispatch` with an existing 40-char `image_tag` SHA.

---

## 5. Readiness Review

- **Feature & Verification Readiness:** **15/15 features (`F-01`–`F-15`)** and **35/35 baseline requirements (`FR-01`–`16`, `BR-01`–`10`, `NFR-01`–`09`)** pass automated CI (**114/114 tests**) and live Cloud Run verification on `deliverable2-rc` (`6c1efc6` / `s90606c10-00011-l7n`).
- **Security & Data Integrity:** Strict HMAC-signed cookies (`DEF-01`), `401` on all protected routes (`NFR-01`), `403` Administrator isolation (`BR-07`), `404` cross-user isolation (`BR-04`), atomic deactivation revocation (`BR-06`), `BigInt` satang arithmetic (`NFR-07`), RFC-4180 formula-safe CSV escaping (`F-14`), and `nosniff`/`DENY`/`no-store` headers (`DEF-06`).
- **Completion Plan for 13 December 2026:** Feature freeze during 1–10 Dec exams → `11 Dec` minor mobile table spacing polish (`POL-01`) → `12 Dec` final regression & live UAT re-check (`FIN-01`) → `13 Dec` final walkthrough video & submission (`FIN-02`).
