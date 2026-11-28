# Feature Inventory: Pocket48

**Version:** 1.1 (Updated for Project Deliverable 2 — Sprint 2 Completion & Sprint 3 Progress)  
**Requirement Reference:** [`docs/srs.md`](./srs.md) (`v1.1`)  
**Contracts References:** [`docs/sprints/sprint-1/contracts.md`](./sprints/sprint-1/contracts.md) (`v1.2`), [`docs/sprints/sprint-2/contracts.md`](./sprints/sprint-2/contracts.md) (`v0.1`), [`docs/sprints/sprint-3/contracts.md`](./sprints/sprint-3/contracts.md) (`v0.1`)

## Revision History

| Version | Date | Author / Reviewer | Changes | Reason |
|---|---|---|---|---|
| 0.1 | 10 Nov 2026 | Team | Initial feature inventory (`F-01`–`F-15`) mapped to FR/BR/NFR and 3 sprints | Deliverable 1 baseline (`#1`) |
| 1.1 | 29 Nov 2026 | `@il0lk3` / Pending `@Achikan` | Added honest per-feature checkpoint status, linked GitHub Issues/PRs, and updated `F-06` Lab 5 deployment status | Deliverable 2 Part D (`#70`) |

---

## Feature Inventory Table (`F-01` to `F-15`)

| ID | Feature / Responsibility | Description | Requirements | Depends On | Sprint | Checkpoint Status (as of `D2-1`) |
|---|---|---|---|---|:---:|---|
| **F-01** | Authentication and session | Login with email and password, logout, current-user retrieval, 8-hour DB-backed session, password hashing | `FR-01`, `FR-02`, `FR-03`, `NFR-02`, `NFR-03` | none | 1 | **Accepted & Deployed** (`lab5-final`, PR `#27`, `#28`) |
| **F-02** | Record a transaction | Create an income or expense with amount (integer satang), date (`Asia/Bangkok`), category, note, and server/UI validation | `FR-04`, `BR-01`, `BR-02`, `BR-03` | `F-01`, `F-04` | 1 | **Accepted & Deployed** (`lab5-final`, PR `#30`, `#31`) |
| **F-03** | My transactions list | List the signed-in User's own transactions, newest first, with KPI totals | `FR-05`, `BR-04` | `F-01`, `F-02` | 1 | **Accepted & Deployed** (`lab5-final`, PR `#30`, `#32`) |
| **F-04** | Category catalogue | Seeded categories; Administrator creates a category (case-insensitive unique); any signed-in user lists active categories | `FR-06`, `FR-07`, `BR-05`, `BR-10` | `F-01` | 1 | **Accepted & Deployed** (`lab5-final`, PR `#29`, `#30`) |
| **F-05** | Access control and data ownership (cross-cutting) | Backend role checks, record ownership checks (`404`), anonymous rejection (`401`), Administrator denial of user financial data (`403`) | `NFR-01`, `BR-04`, `BR-07`, `BR-10` | `F-01` | 1 (applies to all later features) | **Accepted & Deployed** (`lab5-final`; continuously extended across Sprint 2/3 endpoints) |
| **F-06** | Delivery baseline & CI/CD (cross-cutting) | Environment-based config, `.env.example`, Prisma migrations, idempotent seed, Docker Compose + unified Dockerfile, GitHub Actions CI (`test-and-docker`), keyless WIF Cloud Run deploy & rollback | `NFR-05`, `NFR-08` | none | 1 (local); Lab 5 (GCP) | **Accepted & Deployed** (`lab5-final`, PR `#37`–`#47`) |
| **F-07** | Manage a transaction | View full transaction (`GET /:id`), edit with full validation & `D-07` inactive-category rule (`PUT /:id`), permanent delete after confirmation (`DELETE /:id`), UI + Playwright E2E (`TEST-28`) | `FR-08`, `FR-09`, `FR-10`, `BR-01`, `BR-02`, `BR-03`, `BR-04`, `D-07`, `D-08` | `F-02`, `F-03` | 2 | **Implemented & Tested on `staging`** (`#58` PR `#77`, `#59` PR `#81`) |
| **F-08** | Filter transactions | Filter User's own transactions by month (`YYYY-MM`), type (`INCOME`/`EXPENSE`), and category (API query params & UI filter bar) | `FR-11`, `BR-04`, `D-10` | `F-03` | 2 | **Contracted (`v0.1`) — Open for Sprint 2 Implementation** (`#60`) |
| **F-09** | Monthly summary | Total income, total expense, derived net balance (`BR-08`), and expense per category for a chosen month using exact `BigInt` satang (`NFR-07`) + `NFR-04` 1,000-row benchmark (`p95 <= 16.3 ms`) | `FR-12`, `BR-08`, `NFR-04`, `NFR-07`, `D-10` | `F-03` | 2 | **Implemented & Tested on `staging`** (`#61` PR `#78`, `#62` PR `#83`) |
| **F-10** | Category lifecycle | Administrator renames (case-insensitive unique per type) and deactivates a category (`PATCH /api/categories/:id`); historical transactions remain visible (`Q-02`, `D-12`) | `FR-13`, `BR-02`, `BR-05`, `BR-10`, `D-12` | `F-04` | 2 | **Contracted (`v0.1`) — Open for Sprint 2 Implementation** (`#63`) |
| **F-11** | Account administration | Administrator lists accounts (zero `passwordHash`) and activates/deactivates Users; self-deactivation guarded (`D-11`); deactivation atomically revokes sessions (`BR-06`, `D-09`) | `FR-14`, `BR-06`, `BR-10`, `NFR-02`, `D-09`, `D-11` | `F-01` | 2 | **Implemented & Tested on `staging`** (`#64` PR `#79`) |
| **F-12** | Form usability | Visible `<label>` association on every field, visible inline error text, keyboard-only Login & Transaction flows verified via component & Playwright tests | `NFR-06` | `F-02`, `F-07` | 2 | **Contracted (`v0.1`) — Open for Sprint 2 Implementation** (`#65`) |
| **F-13** | Monthly budgets | Set/update monthly spending budget per expense category (`Budget` model + migration) and show over-budget warning on Monthly Summary | `FR-15`, `BR-09` | `F-09` | 3 | **Contracted (`v0.1`) — Planned for Sprint 3 completion** (`#68`) |
| **F-14** | CSV export | Export User's own transactions (`GET /api/transactions/export.csv`, optional `month` filter) with RFC-4180 quoting & CSV formula-injection defense (`= + - @`) | `FR-16`, `BR-04`, `BR-07`, `NFR-01` | `F-03` | 3 | **Contracted (`v0.1`) — Selected Deliverable 2 Sprint 3 Progress** (`#67`) |
| **F-15** | Responsive layout | All screens usable without horizontal scrolling at `375 px` viewport width (`scrollWidth <= innerWidth`) | `NFR-09` | all UI features | 3 | **Contracted (`v0.1`) — Planned for Sprint 3 completion** (`#69`) |

## Coverage Check

Every baseline requirement (`FR-01`–`FR-16`, `BR-01`–`BR-10`, and `NFR-01`–`NFR-09`) maps to at least one feature above with zero unallocated requirements. See [`docs/traceability.md`](./traceability.md) (updated in `#71` / `D2-2`) for the complete requirement-to-test-to-result traceability matrix.
