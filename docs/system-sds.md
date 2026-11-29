# System-Level Software Design Specification (SDS): Pocket48

**Version:** 1.2 (Current Product Architecture — Lab 5 Deployed + Sprint 2/3 + Lab 7 `CR-L7-01`)  
**Project:** Pocket48 — Personal Money and Expense Logging System (`User` / `Administrator`)  
**Repository:** `https://github.com/il0lk3/pocKet48`  
**Live Deployment (Cloud Run):** `https://s90606c10-4d7hbszvwq-as.a.run.app`

## Revision History

| Version | Date | Author / Reviewer | Changes | Reason |
|---|---|---|---|---|
| 0.1 | 10 Nov 2026 | Team | Initial system architecture, ERD, Prisma schema draft, UI/API conventions, and planned GCP components | Deliverable 1 baseline (`#1`) |
| 1.0 | 15 Nov 2026 | `@il0lk3` / `@Achikan` | Added Pastel Idol UI theme, `AmbianceSwitcher`, and `GrandCalendarPicker` | Sprint 1 UI alignment (`PR #34`) |
| 1.1 | 29 Nov 2026 | `@il0lk3` / `@Achikan` | Aligned Prisma schema (`BigInt`, `String` date, indexes) with actual `schema.prisma`; documented all 7 screens & full Sprint 2/3 Role-Permission matrix; updated Section 4 to reflect live Lab 5 GCP infrastructure (`cpe-se-course-2026` / `s90606c10`) | Deliverable 2 Part D (`#70`, PR `#85`) |
| 1.2 | 29 Nov 2026 | `@il0lk3` / Pending `@Achikan` | Documented Lab 7 `CR-L7-01` (`BR-01a` high-value expense audit note, `BR-01b` indexed per-user `50,000 THB/day` BigInt cap with `F-07` self-exclusion, no DB migration required, and live UI Daily Expense Cap meter) | Lab 7 Adaptive Maintenance (`#112`) |

---

## 1. Architecture and Component Responsibilities

### 1.1 Architecture Overview
Pocket48 follows a three-tier architecture packaged as both a multi-container local stack (`docker-compose.yml`) and a unified production container (`Dockerfile`) deployed to Google Cloud Run:
1. **Frontend (Presentation Tier):** Single-Page Application (SPA) built with React 18, TypeScript, and Vite.
2. **Backend API (Application Tier):** RESTful HTTP API built with Node.js 24, Express, and TypeScript. Enforces all authentication, authorization, ownership isolation, business rules, and validation.
3. **Database (Data Tier):** PostgreSQL 16 relational database (local Docker container or GCP Cloud SQL `s90606c10-pg`), accessed via Prisma ORM with versioned migrations.

```mermaid
graph TD
    UserClient["Web Browser (User / Admin)"]
    subgraph "Container Boundary (Cloud Run s90606c10 / Local Docker)"
        ExpressApp["Express API Server (Port 3000)<br/>• Session & Role Middleware (requireAuth / requireRole)<br/>• Domain Validation & Exact Satang Calculation<br/>• Static React SPA Assets (/app/client/dist)"]
    end
    Database[("PostgreSQL 16 (Cloud SQL s90606c10-pg)<br/>• users & sessions (8h TTL)<br/>• categories (active/inactive)<br/>• transactions (BigInt satang)")]
    Secrets["GCP Secret Manager<br/>• s90606c10-database-url<br/>• s90606c10-admin-password<br/>• s90606c10-demo-password"]

    UserClient -->|HTTPS / REST API / Signed HttpOnly Cookie| ExpressApp
    ExpressApp -->|Prisma Client / Cloud SQL Unix Socket or TCP| Database
    Secrets -.->|Injected as runtime env vars| ExpressApp
```

### 1.2 Component Responsibilities
* **UI (React 18 + Vite):**
  * Renders screens, forms, tables, KPI cards, confirmation modals, and inline `role="alert"` / `role="status"` feedback.
  * Performs client-side UX pre-validation without replacing server-side authority.
  * Stores **no** security credentials in `localStorage` or memory; relies strictly on `credentials: 'include'` signed HTTP-only session cookies.
  * Communicates with the API over relative paths (`/api/...`) so same-origin cookies work identically behind local nginx and Cloud Run Express static serving.
* **API Server (Express + TypeScript):**
  * **Authentication & Session (`middleware/auth.ts`, `routes/auth.ts`):** Validates bcrypt passwords, manages 8-hour PostgreSQL session rows, sets/clears signed HTTP-only `pocket48_session` cookies, and rejects expired or inactive users (`BR-06`, `NFR-03`).
  * **Authorization & Ownership:** Enforces `requireAuth` (`401`), `requireRole(['USER'])` / `requireRole(['ADMINISTRATOR'])` (`403`), and record-level `WHERE id = :id AND userId = req.user.id` (`404` on foreign ID per `BR-04` / `D-04`).
  * **Domain Validation & Exact Math (`utils/transactionValidation.ts`, `utils/summaryCalculation.ts`):** Enforces `BR-01` (integer satang bounds), **`BR-01a`** (mandatory `5..200`-char trimmed audit note for `EXPENSE >= 10,000.00 THB`), **`BR-01b`** (per-user `50,000.00 THB/day` cumulative `EXPENSE` cap via indexed `BigInt` Prisma aggregation with `id != existing.id` self-exclusion on `PUT /api/transactions/:id`), `BR-02` + `D-07` (category match & unchanged-inactive edit rule), `BR-03` (`Asia/Bangkok` date cap), `BR-05` (case-insensitive unique category names), `BR-08` (derived balance), and `NFR-07` (`BigInt` satang arithmetic).
  * **Health & Release Traceability (`routes/health.ts`):** Exposes `GET /api/health` (`status`, `version`, `commit`, `timestamp`) and `GET /api/ready` (`SELECT 1` database check).
* **Database (PostgreSQL 16 + Prisma):**
  * Persists `users`, `sessions`, `categories`, and `transactions` (plus planned Sprint 3 `budgets` table) with ACID transactions, foreign keys (`ON DELETE RESTRICT` on `categories`), and composite indexes (`[userId, transactionDate]`) meeting `NFR-04` (`p95 <= 16.3 ms` at 1,000 rows).

---

## 2. Data Model and Schema Specification

### 2.1 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o{ Session : "owns"
    User ||--o{ Transaction : "records"
    Category ||--o{ Transaction : "classifies"

    User {
        string id PK "UUID"
        string email UK "Unique lowercase"
        string passwordHash "bcrypt (cost 10)"
        string displayName "1-50 chars"
        string role "USER | ADMINISTRATOR"
        boolean isActive "Default: true (BR-06)"
        datetime createdAt "UTC"
        datetime updatedAt "UTC"
    }

    Session {
        string id PK "UUID (signed in cookie)"
        string userId FK "References User.id (CASCADE)"
        datetime expiresAt "UTC (createdAt + 8h)"
        datetime createdAt "UTC"
    }

    Category {
        string id PK "UUID"
        string name "1-40 chars, unique per type (CI)"
        string type "INCOME | EXPENSE"
        boolean isActive "Default: true (F-10)"
        datetime createdAt "UTC"
        datetime updatedAt "UTC"
    }

    Transaction {
        string id PK "UUID"
        string userId FK "References User.id (CASCADE)"
        string categoryId FK "References Category.id (RESTRICT)"
        string type "INCOME | EXPENSE"
        bigint amountSatang "Integer 1..999,999,999 (D-03)"
        string transactionDate "YYYY-MM-DD (<= today Asia/Bangkok)"
        string note "Optional, <= 200 chars"
        datetime createdAt "UTC"
        datetime updatedAt "UTC"
    }
```

### 2.2 Exact Money & Timezone Representation (`D-03`, `A-01`, `D-10`, `NFR-07`)
* **Amount Storage (`BigInt` Satang):** Monetary amounts are stored strictly as integer satang (`amountSatang BigInt`, where `1` satang = `0.01` THB; valid range `1n` to `999,999,999n`). Monthly totals and balances (`F-09`) accumulate in `BigInt` satang and format via integer division/modulo so `0.10 + 0.20 = 0.30` with zero floating-point drift.
* **Date Storage (`String YYYY-MM-DD`):** Storing `transactionDate` as an ISO calendar date string (`YYYY-MM-DD`) eliminates timezone-shift bugs across UTC database servers and `Asia/Bangkok` (`UTC+7`) clients, while enabling fast indexed range filtering (`gte: "YYYY-MM-01"`, `lte: "YYYY-MM-<lastDay>"`).

### 2.3 Current Prisma Schema (`server/prisma/schema.prisma`)
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  USER
  ADMINISTRATOR
}

enum TransactionType {
  INCOME
  EXPENSE
}

model User {
  id           String        @id @default(uuid())
  email        String        @unique
  passwordHash String
  displayName  String
  role         Role          @default(USER)
  isActive     Boolean       @default(true)
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt
  sessions     Session[]
  transactions Transaction[]

  @@map("users")
}

model Session {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  expiresAt DateTime
  createdAt DateTime @default(now())

  @@index([userId])
  @@map("sessions")
}

model Category {
  id           String          @id @default(uuid())
  name         String
  type         TransactionType
  isActive     Boolean         @default(true)
  createdAt    DateTime        @default(now())
  updatedAt    DateTime        @updatedAt
  transactions Transaction[]

  @@unique([name, type])
  @@map("categories")
}

model Transaction {
  id              String          @id @default(uuid())
  userId          String
  user            User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  categoryId      String
  category        Category        @relation(fields: [categoryId], references: [id], onDelete: Restrict)
  type            TransactionType
  amountSatang    BigInt
  transactionDate String
  note            String?         @db.VarChar(200)
  createdAt       DateTime        @default(now())
  updatedAt       DateTime        @updatedAt

  @@index([userId])
  @@index([userId, transactionDate])
  @@map("transactions")
}
```

> **Planned Sprint 3 Schema Addition (`F-13` Monthly Budgets — `#68`):** A `Budget` model (`id`, `userId`, `categoryId`, `month`, `amountSatang BigInt`, `@@unique([userId, categoryId, month])`, `@@index([userId, month])`) is specified in `docs/sprints/sprint-3/contracts.md` and will ship with its own Prisma migration when `F-13` is implemented.

### 2.4 Migrations & Idempotent Seed (`server/prisma/seed.ts`)
* **Migrations:** Applied via `npx prisma migrate deploy` in local Docker (`migrate` service), CI (`test-and-docker`), and Cloud Run migration job (`s90606c10-migrate`).
* **Seed Data:** Idempotently upserts `admin@pocket48.local` (requires `ADMIN_PASSWORD`), optional demo users `user1@pocket48.local` & `user2@pocket48.local` (seeded when `DEMO_USER_PASSWORD` is provided), and 8 initial categories (`Food & Beverage`, `Transportation`, `Utilities`, `Housing`, `Entertainment`, `Salary`, `Freelance`, `Investment`).

---

## 3. UI, API, and Access Conventions

### 3.1 Main Screens & Shared UI Behavior
1. **Login Screen (`/login`):** Anonymous email/password sign-in with accessible password visibility toggle and generic `401` error banner (`"Invalid email or password"`).
2. **My Transactions (`/transactions`, `USER`):** Chronological ledger (newest first), Income/Expense/Net Balance KPI cards, row-level **Edit** and confirmation-gated **Delete** actions (`F-07b`), transaction filter bar (`F-08`), and **Export CSV** action (`F-14`).
3. **Record Transaction (`/transactions/new`, `USER`):** Validated form with Type toggle, active Category dropdown, Amount input, `GrandCalendarPicker` (`BR-03`), live **Daily Expense Cap (`฿50,000.00/day`)** allowance meter (`BR-01b`), and Note field (optional below `฿10,000`, dynamically required `>= 5` chars for `EXPENSE >= ฿10,000` per `BR-01a`).
4. **Edit Transaction (`/transactions/:id/edit`, `USER`):** Pre-filled edit form (`F-07b`) enforcing `BR-01a`/`BR-01b` (with self-exclusion), supporting Decision `D-07` (`(Inactive)` option when editing a transaction whose category was deactivated), and rendering a clean `Transaction Not Found` view on `404`.
5. **Monthly Summary (`/summary`, `USER`):** Month selector (`Asia/Bangkok` default), exact satang KPI cards, and Expense by Category table with share progress bars (`F-09b`).
6. **Category Catalogue (`/admin/categories`, `ADMINISTRATOR`):** Lists shared categories, creates new categories (`F-04`), and supports inline rename & confirmation-gated deactivation (`F-10`).
7. **User Accounts (`/admin/users`, `ADMINISTRATOR`):** Lists all accounts without password hashes, disables self-deactivation (`D-11`), and toggles active/inactive status with a confirmation dialog and atomic session revocation (`F-11`, `BR-06`).

* **Shared UI States:** Accessible `role="status"` loading/success indicators, custom 3D pastel wallet empty states, inline field validation errors, `role="alert"` server error banners, and `Escape`-dismissible confirmation dialogs (`role="dialog"`, `aria-modal="true"`).
* **Design System:** 48-Group Pastel Palette (BNK48 violet, CGM48 mint, AKB48 pink) with interactive `AmbianceSwitcher` (Sakura Breeze / Idol Sparkle / Fresh Mint / Calm).

### 3.2 API Conventions & HTTP Status Mapping
All API routes live under `/api` and return either `{ "data": ... }` on success or `{ "error": { "code": "...", "message": "..." } }` on failure (except `GET /api/transactions/export.csv` which streams `text/csv; charset=utf-8`):
* `200 OK`: Retrieval, update, or deletion succeeded.
* `201 Created`: Resource created.
* `400 Bad Request`: Validation error (`BR-01`, `BR-02`, `BR-03`, `BR-05`, `D-11`, invalid `month`/`type`).
* `401 Unauthorized`: Missing, invalid, expired, or revoked session (`NFR-01`, `BR-06`).
* `403 Forbidden`: Authenticated user lacks required role (`BR-07`, `BR-10`).
* `404 Not Found`: Entity does not exist **or** belongs to another user (`BR-04`, `D-04`).
* `503 Service Unavailable`: Database unreachable (`/api/ready`).

### 3.3 Role and Permission Matrix (Sprint 1, Sprint 2 & Sprint 3)

| Operation / Endpoint | Anonymous | User (`USER`) | Administrator (`ADMINISTRATOR`) | Sprint / Rule |
|---|:---:|:---:|:---:|---|
| `GET /api/health` | ✅ Allow | ✅ Allow | ✅ Allow | Sprint 1 / Lab 5 (`version`, `commit`) |
| `GET /api/ready` | ✅ Allow | ✅ Allow | ✅ Allow | Sprint 1 / Lab 5 (DB ping) |
| `POST /api/auth/login` | ✅ Allow | ✅ Allow | ✅ Allow | Sprint 1 / `BR-06`, `D-09` (generic `401` if inactive) |
| `POST /api/auth/logout` | ❌ 401 | ✅ Allow | ✅ Allow | Sprint 1 (`FR-02`, `NFR-03`) |
| `GET /api/auth/me` | ❌ 401 | ✅ Allow | ✅ Allow | Sprint 1 (`FR-03`, DB role integrity) |
| `GET /api/categories` | ❌ 401 | ✅ Active only | ✅ Active only | Sprint 1 (`FR-07`, `AC-04-04`) |
| `GET /api/categories?includeInactive=true` | ❌ 401 | ❌ 403 | ✅ All categories | Sprint 2 (`F-10`, `D-12`) |
| `POST /api/categories` | ❌ 401 | ❌ 403 | ✅ Allow | Sprint 1 (`FR-06`, `BR-05`, `BR-10`) |
| `PATCH /api/categories/:id` | ❌ 401 | ❌ 403 | ✅ Allow | Sprint 2 (`F-10`, `FR-13`, `BR-05`, `BR-10`) |
| `GET /api/transactions` *(+ optional filters)* | ❌ 401 | ✅ Own only | ❌ 403 | Sprint 1 & 2 (`F-03`, `F-08`, `BR-04`, `BR-07`) |
| `POST /api/transactions` | ❌ 401 | ✅ Own only | ❌ 403 | Sprint 1 (`F-02`, `BR-01`–`BR-03`, `BR-07`) |
| `GET /api/transactions/:id` | ❌ 401 | ✅ Own only (`404` foreign) | ❌ 403 | Sprint 1 & 2 (`F-07a`, `BR-04`, `D-04`) |
| `PUT /api/transactions/:id` | ❌ 401 | ✅ Own only (`404` foreign) | ❌ 403 | Sprint 2 (`F-07a`, `BR-01`–`BR-04`, `D-07`) |
| `DELETE /api/transactions/:id` | ❌ 401 | ✅ Own only (`404` foreign) | ❌ 403 | Sprint 2 (`F-07a`, `BR-04`, `D-05`, `D-08`) |
| `GET /api/summary?month=YYYY-MM` | ❌ 401 | ✅ Own only | ❌ 403 | Sprint 2 (`F-09a`, `FR-12`, `BR-08`, `NFR-07`) |
| `GET /api/admin/users` | ❌ 401 | ❌ 403 | ✅ Allow (no hash) | Sprint 2 (`F-11`, `FR-14`, `NFR-02`) |
| `PATCH /api/admin/users/:id` | ❌ 401 | ❌ 403 | ✅ Allow (`400` self-off) | Sprint 2 (`F-11`, `BR-06`, `D-09`, `D-11`) |
| `GET /api/transactions/export.csv` | ❌ 401 | ✅ Own only | ❌ 403 | Sprint 3 (`F-14`, `FR-16`, formula-safe CSV) |
| `GET/PUT/DELETE /api/budgets` | ❌ 401 | ✅ Own only | ❌ 403 | Sprint 3 Planned (`F-13`, `FR-15`, `BR-09`) |

### 3.4 Authentication & Session Design
* **Password Security (`NFR-02`):** Salted `bcrypt` hashes (cost factor 10). All Prisma selects explicitly exclude `passwordHash`.
* **Session Storage (`NFR-03`):** Stored in PostgreSQL `sessions` with signed HTTP-only cookie `pocket48_session` (`httpOnly: true`, `secure: NODE_ENV === 'production'`, `sameSite: 'lax'`, `maxAge: 8h`, `signed: true`).
* **Logout, Expiry & Deactivation (`BR-06`, `D-09`):** Logout deletes the session row and clears the cookie; expired sessions are pruned on request; account deactivation deletes all active session rows for that user in a Prisma transaction so existing cookies fail immediately with `401`.

---

## 4. Configuration and Deployed GCP Architecture (Lab 5)

### 4.1 Environment Variables & Build Arguments (`R-02`, `R-12`)

| Variable / Build Arg | Purpose | Secret? | Source (Local / GCP Cloud Run) |
|---|---|:---:|---|
| `PORT` | HTTP listening port (`3000`) | No | `.env` / Cloud Run container port `3000` |
| `NODE_ENV` | Runtime mode (`production` enables `Secure` cookies) | No | `.env` / Cloud Run env var |
| `TZ` | Server timezone (`Asia/Bangkok`, enforces `BR-03` & `D-10`) | No | `.env` / Cloud Run env var |
| `APP_VERSION` / `APP_COMMIT_SHA` | Public release version & 40-char Git SHA shown in `/api/health` & UI footer | No | Dockerfile `--build-arg` (never secret) |
| `DATABASE_URL` | PostgreSQL 16 connection string | **Yes** | Local `.env` / Secret Manager (`s90606c10-database-url`) |
| `SESSION_SECRET` | HMAC signing key for `pocket48_session` cookies | **Yes** | Local `.env` / Cloud Run runtime env |
| `ADMIN_PASSWORD` | Initial password for seeded `admin@pocket48.local` | **Yes** | Local `.env` / Secret Manager (`s90606c10-admin-password`) |
| `DEMO_USER_PASSWORD` | Optional password for seeded demo users (`--demo`) | **Yes** | Local `.env` / Secret Manager (`s90606c10-demo-password`) |

### 4.2 Live GCP Infrastructure & CI/CD Pipeline (`cpe-se-course-2026` / `s90606c10`)
* **Cloud Run Service (`s90606c10`, `asia-southeast1`):** Serves the unified multi-stage Docker image (`node:24-alpine`, non-root `USER node`, port `3000`, `512 MiB`, `1 vCPU`, `max-instances=1`) pinned strictly by immutable `@sha256` digest from Artifact Registry.
* **Cloud Run Migration Job (`s90606c10-migrate`):** Executes `npx prisma migrate deploy` (and idempotent seed) against Cloud SQL before every new service revision rolls out.
* **Cloud SQL (`s90606c10-pg`, PostgreSQL 16, `db-f1-micro`):** Durable managed relational storage connected over Unix socket; verified across restarts, redeployments, rollbacks, and roll-forwards (Lab 5 Check C-05).
* **Artifact Registry (`asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s90606c10/s90606c10`):** Stores commit-tagged immutable container images supporting zero-rebuild rollback via `workflow_dispatch` `image_tag`.
* **CI/CD & Governance:** Protected branches `main` & `staging` (`governance-ruleset` `#27255108`, zero bypass actors) require teammate PR approval and passing `CI & Docker Build / test-and-docker`. Merging into `main` triggers `.github/workflows/deploy.yml` (`Deploy demo`) authenticating via keyless OIDC **Workload Identity Federation (WIF)** with zero JSON keys, followed by automated post-deployment `deploy/smoke_test.py`.
