# Pocket48 — Personal Money and Expense Logging System

> **CPE 334 Introduction to Software Engineering in the Age of AI Agents**  
> Group Project (Sprints 1–3), Labs 5–7, and Cloud Deployment on Google Cloud Platform (GCP) — Section 1, Team `แพรและแพรว`.

Pocket48 is a full-stack personal money and expense logging web application designed for individual financial tracking in Thai Baht (THB, exact integer satang `BigInt`, `Asia/Bangkok` timezone). It delivers all 15 planned features (`F-01`–`F-15`) across Sprints 1–3 plus Lab 7 adaptive maintenance (`CR-L7-01` / `#112`): recording, viewing, editing, and deleting transactions with high-value expense audit controls and a per-user daily cumulative expense cap, multi-criteria filtering, monthly summaries, per-category monthly budgets with over-budget warnings, formula-safe CSV export, shared category lifecycle management, user account administration with immediate session revocation, and 375 px responsive layouts.

---

## 1. Live Demo, Versions & Feature Overview

* **Live Cloud Run URL:** https://s90606c10-4d7hbszvwq-as.a.run.app
* **Verify Running Commit:** Check `GET /api/health` (`"commit"` field) at https://s90606c10-4d7hbszvwq-as.a.run.app/api/health or the web UI footer (`· v1.0.0 (<7-char SHA>)`).
* **Database Readiness Probe:** `GET /api/ready` at https://s90606c10-4d7hbszvwq-as.a.run.app/api/ready (`SELECT 1` connectivity check).

### Release Tags & Version Provenance
> **Immutability Note:** Prior submission tags (`lab5-final`, `deliverable2-rc`) are never moved or overwritten. Subsequent documentation and Lab 7 maintenance changes integrate through `staging` and release cleanly to `main` under their own version tags.

| Tag / Milestone | Branch | Target Commit / Status | Cloud Run Revision | Scope & Automated Suite |
|---|---|---|---|---|
| `sprint1-release` | `main` | Sprint 1 local baseline | Local Docker Compose | Deliverable 1 — Sprint 1 core (`F-01`–`F-06`, `TEST-01`–`TEST-19`) |
| `lab5-final` | `main` | `298cfa7` | `s90606c10-00008-c2z` | Lab 5 — First keyless WIF GCP Cloud Run + Cloud SQL deployment |
| Lab 6 Accepted Sprint 1 | `main` | `482ab69` (`PR #95`, `#97`) | `s90606c10-00010-6lm` | Lab 6 — 6/6 independent UAT defects fixed via TDD (`Accepted` by Team No Mercy) |
| `sprint2-contracts-v0.1` | `staging` | `PR #75` contracts freeze | — | Pre-implementation Sprint 2 & Sprint 3 contracts (`AC-07-01`–`AC-15-03`) |
| `deliverable2-rc` | `main` | `6c1efc6` (`PR #110`) | `s90606c10-00011-l7n` | **Deliverable 2 RC** — Complete Sprints 1–3 (`F-01`–`F-15`), **114/114** CI tests PASS (`74` server, `31` client, `5` E2E, `4` deploy) |
| Lab 7 Adaptive Maintenance (`lab7-final`) | `staging` → `main` | `CR-L7-01` (`#112`, `PR #113`, `PR #114`) | Next `main` release | **Lab 7** — `BR-01a` high-value expense audit note + `BR-01b` `฿50,000/day` cumulative expense cap + updated `README.md`, **123/123** CI tests PASS (`81` server, `33` client, `5` E2E, `4` deploy) |

### Feature Summary (`F-01`–`F-15` + Lab 7 `CR-L7-01`)
* **Sprint 1 (`F-01`–`F-06`, maintained in Lab 6 & Lab 7):**
  * `F-01` Signed HTTP-only cookie authentication (`8h` PostgreSQL session TTL, `bcrypt`, logout revocation).
  * `F-02` Record income/expense transactions in exact `BigInt` satang (`BR-01`, `BR-02`, `BR-03` `Asia/Bangkok` date cap) + **Lab 7 `CR-L7-01`**: mandatory `5..200`-char audit note for `EXPENSE >= ฿10,000.00` (`BR-01a`) and per-user `฿50,000.00/day` cumulative `EXPENSE` cap with live UI allowance meter (`BR-01b`).
  * `F-03` Chronological own-transaction ledger with Income/Expense/Net Balance KPI cards (`BR-08`).
  * `F-04` Shared category catalogue (Admin creates case-insensitive unique categories; all signed-in users list active categories).
  * `F-05` Cross-cutting RBAC & record ownership isolation (`401`/`403`/`404`).
  * `F-06` Unified Docker/Cloud Run containerization, `/api/health` & `/api/ready` probes, and zero-secret hygiene (`TEST-18`).
* **Sprint 2 (`F-07`–`F-12`):**
  * `F-07` View, edit (enforcing `BR-01a`/`BR-01b` with edit self-exclusion + Decision `D-07` unchanged inactive category), and confirmation-gated permanent delete (`D-05`).
  * `F-08` Combined transaction filters by `month`, `type`, and `categoryId` with clear-filters control.
  * `F-09` Monthly summary with exact `BigInt` satang KPIs, category expense breakdown, and `NFR-04` indexed performance (`p95 <= 16.3 ms` at 1,000 rows).
  * `F-10` Admin category lifecycle (inline rename + confirmation-gated deactivation/reactivation).
  * `F-11` Admin user account listing (zero `passwordHash` exposure) and activation/deactivation with self-deactivation guard (`D-11`) and atomic session revocation (`BR-06`).
  * `F-12` Form usability, visible labels, ARIA error linkage, and keyboard-only E2E workflow (`NFR-06`).
* **Sprint 3 (`F-13`–`F-15`):**
  * `F-13` Monthly expense category budgets (`budgets` table migration) with over-budget warning badges (`BR-09`).
  * `F-14` RFC-4180 formula-safe CSV export (`GET /api/transactions/export.csv`, neutralizing `=`, `+`, `-`, `@`, leading tab/CR).
  * `F-15` Mobile responsive layout at `375 px` viewport width (`scrollWidth <= innerWidth`, Playwright `TEST-64`–`TEST-66`).

### Roles & Access Summary (`BR-04`, `BR-07`, `BR-10`, `NFR-01`)
| Role | Allowed Capabilities | Explicitly Denied |
|---|---|---|
| **User (`USER`)** | Log in/out; create, view, edit, delete, filter, and export **only their own** transactions; view monthly summary; manage monthly budgets; list active categories | Cannot access `/admin/*` or `/api/admin/*` (`403 Forbidden`); cannot inspect or mutate another user's transactions (`404 Not Found`) |
| **Administrator (`ADMINISTRATOR`)** | Log in/out; create, rename, deactivate, and list all categories (`?includeInactive=true`); list user accounts and activate/deactivate users (excluding self per `D-11`) | **Cannot read, create, edit, delete, or export any user's financial transactions, summaries, or budgets (`403 Forbidden`, `BR-07`)** |
| **Anonymous Visitor** | Access `/login`, `GET /api/health`, `GET /api/ready` | Rejected (`401 Unauthorized`) on every protected API endpoint (`NFR-01`) |

### Technology Stack & Runtime Modes
* **Stack:** React 18 + TypeScript + Vite · Node.js 24 + Express + TypeScript · PostgreSQL 16 + Prisma ORM · Vitest + Playwright Chromium · GCP Cloud Run, Cloud SQL, Artifact Registry, Secret Manager, and GitHub Actions keyless WIF.
* **Local Docker Compose (`docker-compose.yml`):** 4 services — `db` (PostgreSQL 16 on `:5432`), `migrate` (Prisma migrate + seed), `server` (Express API on `:3000`), and `client` (nginx on `:5173` proxying `/api` to `server:3000`).
* **Unified Production Image (root `Dockerfile` / Cloud Run):** Single multi-stage container on port `3000` serving both `/api/*` and compiled `client/dist` on the same origin.

---

## 2. Project Documentation

All engineering specifications, sprint contracts/results, lab reports, and deliverable records are version-controlled in [`docs/`](./docs):

| Document | Purpose |
|---|---|
| [`docs/srs.md`](./docs/srs.md) | Software Requirements Specification (`v1.2`: Scope, `FR-01`–`16`, `BR-01`–`10` + `BR-01a`/`BR-01b`, `NFR-01`–`09`, `D-01`–`14`) |
| [`docs/features.md`](./docs/features.md) | Feature Inventory (`v1.1`: `F-01`–`F-15` mapped to requirements and sprints) |
| [`docs/traceability.md`](./docs/traceability.md) | Requirements-to-Feature-to-Test Traceability Matrix (`v2.4`, `TEST-01`–`TEST-73`) |
| [`docs/system-sds.md`](./docs/system-sds.md) | System-Level Software Design Specification (`v1.2`: Architecture, ERD, Prisma schema, API, Security & Lab 7 helpers) |
| [`docs/sprints/plan.md`](./docs/sprints/plan.md) | Three-Sprint Delivery Plan (Sprints 1–3 milestones, dependencies & demo scenarios) |
| [`docs/sprints/sprint-1/contracts.md`](./docs/sprints/sprint-1/contracts.md) & [`test-results.md`](./docs/sprints/sprint-1/test-results.md) | Sprint 1 Contracts (`v1.3` with Lab 7 `AC-02-05`–`08` & `TEST-67`–`73`) and Execution Report |
| [`docs/sprints/sprint-2/contracts.md`](./docs/sprints/sprint-2/contracts.md) & [`test-results.md`](./docs/sprints/sprint-2/test-results.md) | Sprint 2 Contracts (`F-07`–`F-12`, `D-07`–`D-12`, `TEST-20`–`54`) and Execution Report |
| [`docs/sprints/sprint-3/contracts.md`](./docs/sprints/sprint-3/contracts.md) & [`test-results.md`](./docs/sprints/sprint-3/test-results.md) | Sprint 3 Contracts (`F-13`–`F-15`, `TEST-55`–`66`) and Verified Execution Report |
| [`docs/labs/lab-05/deployment.md`](./docs/labs/lab-05/deployment.md) | Lab 5 Deployment Guide, Release & Rollback Procedures, and Evidence Index (`C-01`–`C-06`) |
| [`docs/labs/lab-06/triage.md`](./docs/labs/lab-06/triage.md) & [`retest-and-signoff.md`](./docs/labs/lab-06/retest-and-signoff.md) | Lab 6 Independent UAT Defect Triage (`#89`–`#94`) and Bilateral `Accepted` Retest Sign-off |
| [`docs/labs/lab-07/change-request-and-impact.md`](./docs/labs/lab-07/change-request-and-impact.md) | Lab 7 Adaptive Maintenance Change Request (`CR-L7-01` / `#112`), Impact Analysis & Pre-Code Contract Revision |
| [`docs/deliverables/deliverable-2/`](./docs/deliverables/deliverable-2/) | Deliverable 2 Change/Defect Register & Remaining-Work Plan, Readiness Review, and Report Draft |
| [`docs/gcp-first-lab.md`](./docs/gcp-first-lab.md), [`docs/auto-deploy.md`](./docs/auto-deploy.md), [`docs/gcp-cicd-guide.md`](./docs/gcp-cicd-guide.md) | GCP provisioning, automated Cloud Run deploy/rollback, and CI/CD reference guides |

---

## 3. Quick Start, Seeding & Verification (`NFR-05`, `R-02`, `R-12`)

> **Environment & Secrets Policy (`R-02`, `R-12`):** All runtime settings come from environment variables. **Never commit `.env` files, real passwords, session secrets, or connection strings** — only `.env.example` / `server/.env.example` / `client/.env.example` placeholders belong in Git.

### Prerequisites
* Docker & Docker Compose
* Node.js 24+ and npm (for local test suites and benchmarks outside Docker)

### Option A: Run Full Stack with Docker Compose (Recommended)
```bash
# 1. Copy root environment template (POSTGRES_PASSWORD matches DATABASE_URL defaults)
cp .env.example .env

# 2. If an older PostgreSQL volume exists with different credentials, reset it first:
# docker compose down -v

# 3. Build and start services (db, migrate, server, client)
docker compose up --build -d

# 4. Verify health & database readiness
curl --fail http://localhost:3000/api/health
curl --fail http://localhost:3000/api/ready

# 5. Access the web app
# Frontend: http://localhost:5173
# API Server: http://localhost:3000
```

Stop services while retaining PostgreSQL data:
```bash
docker compose down
```

### Seeded Accounts & `SEED_DEMO_DATA` Behavior
`server/prisma/seed.ts` runs idempotently on migration (`npx prisma migrate deploy && npm run prisma:seed`):
* Always upserts **`admin@pocket48.local`** (`ADMINISTRATOR`, requires `ADMIN_PASSWORD`) and the **8 baseline categories** (`Food & Beverage`, `Transportation`, `Utilities`, `Housing`, `Entertainment`, `Salary`, `Freelance`, `Investment`).
* Upserts **`user1@pocket48.local`** and **`user2@pocket48.local`** (`USER`) **only when `DEMO_USER_PASSWORD` is provided** — `seed.ts` does **not** inject fake sample transactions.
* **Cloud Run setting:** Provisioned via `deploy/deploy.sh --demo`, which sets **`SEED_DEMO_DATA=true`** on the `s90606c10-migrate` Cloud Run job and mounts `s90606c10-demo-password` from GCP Secret Manager as `DEMO_USER_PASSWORD` (no demo credentials are stored in Git or logs).

### Option B: Run Automated Tests & Performance Benchmark Locally
```bash
# 1. Configure root .env and server/.env (POSTGRES_PASSWORD matches DATABASE_URL)
cp .env.example .env
cp server/.env.example server/.env

# 2. Start PostgreSQL container
docker compose up -d db

# 3. Install dependencies for server and client
npm ci --prefix server && npm ci --prefix client

# 4. Apply all Prisma migrations (including Sprint 3 budgets) and seed accounts/categories
npm run prisma:migrate
npm run prisma:seed

# 5. Run full backend (81 tests / 16 files) and frontend (33 tests / 12 files) Vitest suites
npm test
# Or individually:
npm test --prefix server
npm test --prefix client

# 6. Install Playwright Chromium (first time only) and run all 5 Playwright E2E tests
npx --prefix client playwright install chromium
npm run test:e2e --prefix client

# 7. Run offline deploy & smoke script checks (4 checks in deploy/tests/)
bash deploy/tests/test_deploy_stub.sh
bash deploy/tests/test_release_stub.sh
python3 -m unittest deploy/tests/test_smoke.py

# 8. Run NFR-04 performance benchmark (1,000 rows, n=30 requests; target p95 <= 500 ms)
npm run benchmark:nfr04 --prefix server
```
*(Total automated suite: **123 checks** on Lab 7 — `81` backend + `33` frontend + `5` Playwright E2E + `4` deploy checks; `deliverable2-rc @ 6c1efc6` ran **114** prior to Lab 7's `+9` tests.)*

### Known Limitations
* **`POL-01` (Minor Mobile UX Polish — scheduled post-exam, 11 Dec 2026):** Playwright `TEST-64`–`TEST-66` verify zero page-level horizontal overflow (`scrollWidth <= innerWidth`) across all 6 screens at `375 px`. On `/summary`, wide category/budget tables use inner `.table-responsive` horizontal scrolling on narrow viewports so right-most action controls stay reachable; compact stacked mobile table spacing is scheduled before Final Delivery (`13 Dec 2026`).

---

## 4. Team Workflow & Branching Strategy (`R-09`, `R-10`)

This repository follows the CPE 334 Engineering Workflow protected by `governance-ruleset`:
* **`main`:** Protected production branch. Accepts only reviewed Release Pull Requests from `staging` (`--merge` commit). Every merge to `main` automatically runs `.github/workflows/deploy.yml` (`Deploy demo`) to test, build, migrate Cloud SQL, deploy Cloud Run pinned by `@sha256` digest, and smoke-test the live URL.
* **`staging`:** Protected integration branch. All feature, fix, test, and documentation branches merge here first via Pull Request.
* **Work Branches (`<type>/<issue>-<slug>`):** Branch from `staging` using `feat/`, `fix/`, `test/`, `ci/`, `docs/`, or `chore/` with the linked Issue number (e.g., `docs/112-lab7-change-request-and-contract`, `feat/112-lab7-expense-audit-and-daily-cap`).
* **PR & Merge Gate Rules:** Attach applicable milestone/type labels (e.g., `sprint-1` / `sprint-2` / `sprint-3`, `lab5` / `lab6` / `lab7`, `deliverable-2`, `feature` / `bug` / `docs` / `test`), request peer review from the teammate (no self-approval), and pass the required `CI & Docker Build / test-and-docker` check before merging.
