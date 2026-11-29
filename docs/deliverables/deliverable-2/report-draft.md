# CPE334 Project Deliverable 2: Pocket48 (Parts A–E) — Master Draft

> **Status:** `DRAFT` (`#74` / `D2-5`) — Pre-populated with all verified Sprint 1–3 contracts, traceability, TDD excerpts, PR review chains, Change/Defect Register, and Setup Summary. Remaining `[TBD]` fields will be completed immediately after `staging` merges to `main`, Cloud Run deploys, and the final PDF is exported.

---

## 0. Cover Metadata & Contents Navigation

### Project & Submission Metadata
| Field | Value |
|---|---|
| **Course** | CPE334 Software Engineering — Semester 1/2026 (Section 1) |
| **Team Name** | `แพรและแพรว` (`Pocket48`) |
| **Student 1** | Achiraya Inta (`67070505229`, GitHub: `@Achikan`) |
| **Student 2** | Thanakorn Pahunrat (`67070505217`, GitHub: `@il0lk3`) |
| **Theme** | Personal Finance — Personal Money and Expense Logging System (`Pocket48`) |
| **Repository URL** | `https://github.com/il0lk3/pocKet48` |
| **Immutable Release Tag / Commit** | `[TBD: e.g., deliverable2-rc / <40-char SHA on main>]` |
| **Deployed Cloud Run URL & Revision** | `https://s90606c10-4d7hbszvwq-as.a.run.app` (`[TBD: s90606c10-...]`) |
| **Secret Hygiene** | Zero real passwords, session tokens, or connection strings appear in this document or Git. |

### Contents & Page Navigation Table
| Part | Title & Embedded Content | PDF Pages | Evidence IDs |
|---|---|---|---|
| **Part A** | Scope, Updated SRS/Features/SDS, Sprint 2 & Sprint 3 Contracts (`AC`, `STS`, `DoD`) | `[p. TBD]` | `E-A01`, `E-A02` |
| **Part B** | Architecture, Environment Setup Summary, Docker & Prisma Migrations | `[p. TBD]` | `E-B01` |
| **Part C** | Complete Traceability Matrix (`FR-01`–`FR-16`, `BR-01`–`BR-10`, `NFR-01`–`NFR-09`), 2 Automated Test Excerpts + TDD RED/GREEN Proof, 2 Issue/PR Review Chains | `[p. TBD]` | `E-C01`–`E-C04` |
| **Part D** | Change/Defect Register (Lab 5, Lab 6 `#89`–`#94`, Maintenance) & Remaining-Work Plan (by 13 Dec 2026) | `[p. TBD]` | `E-D01` |
| **Part E** | Deployed Release Candidate Version Table, Captioned Program Demonstrations, Readiness Review, Team Contributions & AI-Use Declaration | `[p. TBD]` | `E-E01`–`E-E06` |

---

## Part A: Updated Scope & Engineering Contracts (Sprint 1–3)

### A.1 Baseline Documentation Updates
- **SRS (`docs/srs.md` `v1.1`):** Clarified `F-07` edit behavior for inactive categories (`D-07`), permanent hard delete (`D-08`), atomic session revocation on user deactivation (`D-09` / `BR-06`), `Asia/Bangkok` month bounds (`D-10`), and self-deactivation guard (`D-11`).
- **Feature Inventory (`docs/features.md` `v1.1`):** Tracks `F-01`–`F-15` across Sprint 1 (deployed & Lab 6 `Accepted`), Sprint 2 (`F-07`–`F-12`, complete on `staging`), and Sprint 3 (`F-13` Monthly Budgets, `F-14` CSV Export, `F-15` Responsive 375 px).
- **System-Level SDS (`docs/system-sds.md` `v1.1`):** Updated API routing, Prisma `Budget` schema, `BigInt` satang calculation (`summaryCalculation.ts`), CSV formula-injection neutralization (`csvExport.ts`), and security headers (`DEF-05`, `DEF-06`).

### A.2 Sprint 2 & Sprint 3 Contracts (`AC`, `STS`, `DoD`)
- **Sprint 2 (`docs/sprints/sprint-2/contracts.md`):** Features `F-07`–`F-12`, Acceptance Criteria `AC-07-01`–`AC-12-03`, Software Test Specification `TEST-20`–`TEST-54` (including `S2-INT` cross-feature integration tests `TEST-52`–`TEST-54`), and `NFR-04` 1,000-row benchmark (`p95 <= 16.3 ms`).
- **Sprint 3 (`docs/sprints/sprint-3/contracts.md`):** Features `F-13` (Monthly Budgets, `AC-13-01`–`AC-13-05`), `F-14` (CSV Export, `AC-14-01`–`AC-14-04`), and `F-15` (Responsive 375 px, `AC-15-01`–`AC-15-03`), mapped to `TEST-55`–`TEST-66`.

---

## Part B: Architecture & Setup Summary

- **Tech Stack:** React 18 + TypeScript + Vite (`client/`), Node.js 24 + Express + TypeScript (`server/`), PostgreSQL 16 + Prisma ORM 5.x (`server/prisma/schema.prisma`).
- **Local & Container Setup:**
  - Copy `.env.example` → `.env` (and `server/.env.example` → `server/.env`); zero secrets committed (`repo_hygiene.test.ts`).
  - `docker compose up --build` starts `postgres:16-alpine`, runs `npx prisma migrate deploy` (`20261114000000_init` + `20261129000000_add_budgets`), seeds accounts/categories, and serves the unified production image on port `3000`.
- **CI/CD & Cloud Run:** `.github/workflows/ci-docker.yml` runs offline deploy checks, server & client Vitest suites, Playwright Chromium E2E tests, and Docker build; `.github/workflows/deploy.yml` deploys to GCP Cloud Run (`s90606c10`) via keyless WIF.

---

## Part C: Traceability, Automated Test Excerpts & Issue/PR Review Chains

### C.1 Full Requirements & Test Traceability Matrix
*(Embed complete table from `docs/traceability.md` covering all `FR-01`–`FR-16`, `BR-01`–`BR-10`, and `NFR-01`–`NFR-09` with exact final `staging` / `main` status and commit SHAs.)*

### C.2 Automated Test Excerpt #1 — Lab 6 Backend Security & Cookie Integrity (`E-C01`)
```ts
// server/src/tests/lab6_backend_defects.test.ts (RED 500c884 -> GREEN 5b3f07e)
it('DEF-01 (#89): rejects raw unsigned and tampered pocket48_session cookies with 401', async () => {
  const loginRes = await request(app).post('/api/auth/login')
    .send({ email: testEmail, password: testPassword });
  const signedCookie = (loginRes.headers['set-cookie'] as string[])
    .find((c) => c.startsWith('pocket48_session='))!;
  expect((await request(app).get('/api/auth/me').set('Cookie', [signedCookie])).status).toBe(200);

  const sessionRow = await prisma.session.findFirst({ where: { user: { email: testEmail } } });
  const unsignedMe = await request(app).get('/api/auth/me')
    .set('Cookie', [`pocket48_session=${sessionRow!.id}`]);
  expect(unsignedMe.status).toBe(401);
  expect(unsignedMe.body.error?.code).toBe('UNAUTHORIZED');
});
```
- **RED (`500c884`):** `lab6_backend_defects.test.ts` — `3 failed (3)` (`unsignedMe.status: expected 200 to be 401`).
- **GREEN (`5b3f07e`, PR `#95`):** `npm test --prefix server && npm run build --prefix server` — `7 files / 38 passed (0 failed), tsc: 0 errors`.

### C.3 Automated Test Excerpt #2 — Sprint 2 Cross-Feature Integration (`E-C02`)
```ts
// server/src/tests/sprint2_integration.test.ts (TEST-54 / BR-06)
it('TEST-54 (F-11 + F-01 + F-09a + F-14): deactivating signed-in user revokes session and blocks financial endpoints & login', async () => {
  const deactivateRes = await request(app)
    .patch(`/api/admin/users/${targetUserId}`)
    .set('Cookie', [adminCookie])
    .send({ isActive: false });
  expect(deactivateRes.status).toBe(200);

  expect((await request(app).get('/api/auth/me').set('Cookie', [targetCookie])).status).toBe(401);
  expect((await request(app).get('/api/summary?month=2026-11').set('Cookie', [targetCookie])).status).toBe(401);
  expect((await request(app).get('/api/transactions/export.csv').set('Cookie', [targetCookie])).status).toBe(401);
});
```
- **Command & Result:** `npm test --prefix server` in GitHub Actions CI (`PR #101` → `staging @ 88b0003`) — **All server suites passed (`0 failed`)**.

### C.4 Issue / PR Review Chain #1 — Frontend Lab 6 Hotfix (`#90`–`#92` / PR `#97`) (`E-C03`)
- **Issues:** `#90` (`DEF-02` Major: stale form/error on `/transactions/new`), `#91` (`DEF-03` Minor: `฿-100.00`), `#92` (`DEF-04` Minor: duplicate `<select>`).
- **TDD Commits:** `4647278` (`RED`: 3 failed) → `391adba` (`GREEN`: 3 files / 14 passed, `vite build`: 0 errors).
- **Peer Review (`@il0lk3` — `APPROVED`, 2026-11-29 16:32 ICT, CI Run `#46247426366` green):** Verified `resetFormState()`, `Math.abs(...)` negative sign placement, and `form-select-hidden` class with zero Sprint 2 scope creep → Merged to `main @ 482ab69`.

### C.5 Issue / PR Review Chain #2 — Sprint 3 Monthly Budgets (`#68` / PR `#102`) (`E-C04`)
- **Issue:** `#68` (`F-13` Monthly Budgets with Over-Budget Warning).
- **Review Cycle (`@il0lk3` — `CHANGES_REQUESTED`, CI Run `#46252136374`):** Identified 3 strict `.toEqual(...)` assertions in `summary.test.ts` (`TEST-35`, `TEST-36`, `TEST-38`) failing on newly added `F-13` fields and suggested boundary polish in `budgets.test.ts` (`TEST-57`).
- **Resolution (`@Achikan` — commits `d2d3ebb` & `e13581b`):** Updated `summary.test.ts` to `toMatchObject`, added `-10` and `10000000` boundary tests + `prisma.$disconnect()` in `budgets.test.ts`; CI `test-and-docker` turned green → `[TBD: Approved & Merged into staging]`.

---

## Part D: Change/Defect Register & Remaining-Work Plan (by 13 Dec 2026)

*(Embed `docs/deliverables/deliverable-2/change-defect-register-and-plan.md` updated with final merged PR statuses.)*

---

## Part E: Release Candidate Evidence, Program Demos & Readiness Review

### E.1 Version Table & Live `/api/health` Verification (`E-E01`)
*(Embed from `docs/deliverables/deliverable-2/readiness-review.md` once `staging` → `main` deploys.)*

### E.2 Captioned Program Demonstrations (`E-E02`–`E-E06`)
- `[TBD: Insert captioned screenshots & API/DB persistence checks after main deploy for:]`
  - `E-E02`: Sprint 1 continuity journey (`F-01`–`F-05`)
  - `E-E03`: `F-07` Edit & Delete transaction (`AC-07-02`, `AC-07-05`)
  - `E-E04`: `F-09` Monthly Summary (`AC-09-01`–`AC-09-04`, `NFR-07`)
  - `E-E05`: `F-11` Account Deactivation (`BR-06`) & `F-14` Formula-Safe CSV Export (`AC-14-01`–`AC-14-03`)
  - `E-E06`: `F-13` Over-Budget Warning & `F-15` 375 px Mobile Layout (`NFR-09`)

### E.3 Readiness Review, Team Contributions & AI-Use Declaration
- **Readiness Review:** *(Sync from `docs/deliverables/deliverable-2/readiness-review.md`.)*
- **Team Contributions:**
  - **Achiraya Inta (`67070505229`, `@Achikan`):** Sprint 2 `F-07b`, `F-08`, `F-09b`, `F-12`, `S2-INT` (`#66`), Sprint 3 `F-13` (`#68`), `F-15` (`#69`), Traceability Matrix (`#71`), Lab 6 Frontend Hotfix (`#90`–`#92`, PR `#97`), Lab 6 UAT execution & PR reviews (`#95`, `#100`, `#104`, `#107`).
  - **Thanakorn Pahunrat (`67070505217`, `@il0lk3`):** Sprint 2/3 Contracts (`#56`, `#57`), `F-07a`, `F-09a`, `F-10`, `F-11`, `F-14` (`#67`), Change/Defect Register (`#72`), Lab 6 Backend Hotfix (`#89`, `#93`, `#94`, PR `#95`), Lab 6 UAT execution, retest & PR reviews (`#97`, `#101`, `#102`, `#105`).
- **AI-Use Declaration:** Both team members used Google Antigravity / Gemini AI coding assistant to help draft contracts/tests, troubleshoot CI failures, cross-check PR diffs, and format documentation. Every code change, automated test run, live Cloud Run check, and PR review was independently verified against actual execution outputs by both students. Zero evidence or sign-offs were fabricated.
