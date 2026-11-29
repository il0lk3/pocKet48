# Deliverable 2: Release Candidate Evidence & Readiness Review (`#73` — Draft)

> **Status:** `DRAFT` — Prepared ahead of the `staging` → `main` Deliverable 2 release PR. Fill `[TBD]` fields after PR `#105` merges into `staging`, `staging` promotes to `main`, and automated WIF Cloud Run deployment completes.

**Course:** CPE334 Software Engineering — Semester 1/2026  
**Project:** Pocket48 — Personal Money and Expense Logging System (`Team แพรและแพรว`)  
**Repository:** `https://github.com/il0lk3/pocKet48`  
**Deployed Service URL:** `https://s90606c10-4d7hbszvwq-as.a.run.app`  
**Linked Issue:** `#73` (`D2-4`)

---

## 1. Version & Deployment Traceability Table

| Release Stage / Tag | Branch | Commit SHA | CI Run Link | Cloud Run Revision | `/api/health` & `/api/ready` Verification |
|---|---|---|---|---|---|
| **`sprint1-release`** (Deliverable 1) | `main` | Local baseline tag | Local verification | — | Sprint 1 Deliverable 1 local baseline (`F-01`–`F-06`) |
| **`lab5-final`** (Cloud Baseline) | `main` | `298cfa78e0e5aebf730f63c71131702608871695` | `test-and-docker` + WIF deploy | `s90606c10-00008-c2z` | `200 OK` (`version: 1.0.0`, `database: connected`) |
| **Lab 6 Accepted Sprint 1** | `main` | `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b` | [Deploy Run `#46247936437`](https://github.com/il0lk3/pocKet48/actions/runs/46247936437) | `s90606c10-00010-6lm` | `200 OK` (`commit: 482ab69...`, `Accepted` by `No Mercy`) |
| **Sprint 2 + 3 Integration (`staging`)** | `staging` | `[TBD after PR #105 merge]` | `[TBD: CI Run URL]` | — | `test-and-docker` green (`S2-INT`, `F-13` merged PR `#102`, `F-14`, `F-15`) |
| **Deliverable 2 Release Candidate (`deliverable2-rc`)** | `main` | `[TBD after staging -> main merge]` | `[TBD: Deploy Run URL]` | `[TBD: s90606c10-...]` | `[TBD: live curl /api/health & /api/ready output]` |

---

## 2. Live Verification Evidence Placeholders (Complete Post-Deploy)

### 2.1 Live `/api/health` & `/api/ready` Probe
```bash
curl -sS -i https://s90606c10-4d7hbszvwq-as.a.run.app/api/health
curl -sS https://s90606c10-4d7hbszvwq-as.a.run.app/api/ready
```
- **Observed Output:** `[TBD after main deploy]`

### 2.2 Captioned Program Demonstration Checklist
Each demonstration below must include **Feature/AC IDs, role, preconditions, numbered steps, expected vs. actual output, tested version/revision, and backend/API persistence or `403`/`404` evidence**:

1. **Sprint 1 Continuity Journey (`F-01`–`F-05`):**
   - Sign in as `USER`, record a transaction, reload page, verify DB persistence, and confirm `403` for `ADMINISTRATOR` on `/api/transactions`.
2. **Sprint 2 Feature 1 — Manage Transaction (`F-07`, `AC-07-01`–`AC-07-06`):**
   - Edit an existing transaction's amount/note, verify updated KPI & DB persistence, then delete with confirmation dialog (`DELETE /api/transactions/:id`).
3. **Sprint 2 Feature 2 — Monthly Summary (`F-09`, `AC-09-01`–`AC-09-04`, `NFR-07`):**
   - Open `/summary`, select month (`YYYY-MM`), verify exact satang totals (`totalIncome`, `totalExpense`, `balance`) and category breakdown.
4. **Sprint 2 Feature 3 — Account Administration & Revocation (`F-11`, `AC-11-01`–`AC-11-04`, `BR-06`):**
   - Sign in as `ADMINISTRATOR` on `/admin/users`, deactivate a test user, and confirm existing session + subsequent login return `401` (`"Invalid email or password"`).
5. **Sprint 3 Feature — Formula-Safe CSV Export (`F-14`, `AC-14-01`–`AC-14-04`):**
   - Click **Export CSV** on `/transactions` (`GET /api/transactions/export.csv`), verify downloaded CSV header/rows and formula-injection neutralization (`'=CMD()`).
6. **Sprint 3 Feature — Monthly Budgets & 375 px Responsive (`F-13`, `F-15`):**
   - *(If included in RC)* Set a monthly budget on `/summary`, exceed it to trigger `Over budget by ฿...`, and verify `375x812` mobile layout with zero horizontal scroll.

---

## 3. Setup Summary (Repo, Docker, Environment & Migrations)

- **Repository & Documentation:** `README.md`, `docs/srs.md` (`v1.1`), `docs/features.md` (`v1.1`), `docs/system-sds.md` (`v1.1`), `docs/traceability.md` (`v2.1`, merged via PR `#103`), `docs/deliverables/deliverable-2/change-defect-register-and-plan.md`.
- **Environment Hygiene:** Root `.env.example` and `server/.env.example` document all required variables (`DATABASE_URL`, `SESSION_SECRET`, `ADMIN_PASSWORD`, `DEMO_USER_PASSWORD`, `TZ=Asia/Bangkok`); zero real secrets committed.
- **Database Migrations:** `server/prisma/migrations/20261114000000_init` + `20261129000000_add_budgets` (additive `budgets` table for `F-13`), applied cleanly via `npx prisma migrate deploy` in CI and Cloud Run migration job.
- **Container Stack:** `docker-compose.yml` (`postgres:16-alpine` + `server` + `client`) and root multi-stage `Dockerfile` verified via `CI & Docker Build / test-and-docker`.

---

## 4. Readiness Review

- **Scope & Quality:** All Sprint 1 (`F-01`–`F-06`) and Sprint 2 (`F-07`–`F-12`) features plus Sprint 3 (`F-13`, `F-14`, `F-15`) are implemented with automated unit, integration, component, and Playwright E2E coverage.
- **Security & Access Control:** Signed HMAC cookies (`DEF-01` fixed), strict per-user `404` ownership isolation (`BR-04`), `403` Administrator financial-data denial (`BR-07`), `no-store` headers on `/api/*`, and formula-safe CSV escaping (`F-14`).
- **Operations & Rollback:** Keyless WIF deployment (`deploy/deploy.sh`) and documented revision rollback (`deploy/release.sh` / Cloud Run traffic shift) verified in Lab 5 and Lab 6 (`s90606c10-00010-6lm`).
- **Remaining Risks / Actions:**
  - **Deliverable 2 Checkpoint (`29 Nov 2026`, `#74`):** Merge PR `#105` into `staging`, promote `staging` → `main`, capture live Cloud Run revision + demo screenshots above, and compile the self-contained Deliverable 2 PDF.
  - **Final Delivery (`13 Dec 2026`):** Complete final full regression, walkthrough video, and final project submission.
