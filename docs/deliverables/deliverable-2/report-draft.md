# CPE334 Project Deliverable 2: Pocket48 (Parts A–E) — Master Draft

> **Status:** `DRAFT` (`#74` / `D2-5`) — Aligned to the official **CPE334 Deliverable 2 Rubric (Parts A–E, 70 pts)**. Remaining `[TBD]` deployment/page fields will be filled immediately after PR `#105` merges into `staging`, `staging` promotes to `main`, Cloud Run deploys, and the final PDF is exported.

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
| Part | Title & Embedded Content (Rubric Section 1 & 4.1) | Points | PDF Pages | Evidence IDs |
|---|---|---:|---|---|
| **Part A** | Sprint 1 Continuity & Change Status (Accepted Tag/Commit, Continuity Evidence, Approved Baseline Revisions, Change/Defect Register) | 5 | `[p. TBD]` | `E-A01`, `E-A02` |
| **Part B** | Sprint 2 Contracts (`F-07`–`F-12`), Working Increment, Program Demos, 2 Automated Test Excerpts + TDD RED/GREEN Proof, 2 Issue/PR Review Chains | 25 | `[p. TBD]` | `E-B01`–`E-B05` |
| **Part C** | Sprint 3 Contracts (`F-13`–`F-15`), Working Progress (`F-14`, `F-13`, `F-15`), & Remaining-Work Plan (by 13 Dec 2026) | 15 | `[p. TBD]` | `E-C01`–`E-C03` |
| **Part D** | Updated Requirements (`SRS v1.1`, `Features v1.1`, `System SDS v1.1`) & Full Requirements-to-Test Traceability Matrix (`docs/traceability.md v2.1`) | 10 | `[p. TBD]` | `E-D01` |
| **Part E** | Integrated Release Candidate Version Table, Live `/api/health` & `/api/ready`, Captioned Program Demos, Setup Summary, Readiness Review, Team Contributions & AI-Use | 15 | `[p. TBD]` | `E-E01`–`E-E06` |

---

## Part A: Sprint 1 Continuity & Change Status (5 Points)

### A.1 Accepted Sprint 1 Continuity & Approved Baseline Revisions (`E-A01`)
- **Sprint 1 Accepted Release:** Tag `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`, rev `s90606c10-00008-c2z`) → Lab 6 Hotfix Accepted Release `main @ 482ab6942c17cc20b7c77e3f43bca6fb029f1e4b` (rev `s90606c10-00010-6lm`, signed off `Accepted` by Team `No Mercy` on `2026-11-29`, back-merged to `staging` via PR `#100`).
- **Approved Baseline Revisions (`v1.1`):** Updated `docs/srs.md`, `docs/features.md`, and `docs/system-sds.md` via PR `#85` (`D-07`–`D-12` Sprint 2 decisions, `Budget` schema, `BigInt` satang summary, CSV formula defense, and Lab 6 security headers).

### A.2 Change & Defect Register (`E-A02`)
*(Embed complete Change & Defect Register from `docs/deliverables/deliverable-2/change-defect-register-and-plan.md` covering Lab 5 `CHG-01`, Sprint 2 `CHG-02`, and Lab 6 `DEF-01`–`DEF-06` / `#89`–`#94`.)*

---

## Part B: Sprint 2 Contracts & Working Increment (25 Points)

### B.1 Sprint 2 Contracts & Feature Completion (`F-07`–`F-12`, `TEST-20`–`TEST-54`) (`E-B01`)
- **Contract Reference:** `docs/sprints/sprint-2/contracts.md` (`F-07` Manage Transaction, `F-08` Filter Transactions, `F-09` Monthly Summary & `NFR-04` benchmark `p95 <= 16.3 ms`, `F-10` Category Lifecycle, `F-11` Account Administration, `F-12` Form Usability `NFR-06`, plus `S2-INT` `TEST-52`–`TEST-54`).
- **Test Results:** Recorded in `docs/sprints/sprint-2/test-results.md` (PR `#101` merged to `staging`).

### B.2 Automated Test Excerpt #1 — Lab 6 Backend Security & Cookie Integrity (`E-B02`)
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
- **RED (`500c884`):** `lab6_backend_defects.test.ts` — `3 failed (3)`.
- **GREEN (`5b3f07e`, PR `#95`):** `npm test --prefix server && npm run build --prefix server` — `7 files / 38 passed (0 failed), tsc: 0 errors`.

### B.3 Automated Test Excerpt #2 — Sprint 2 Cross-Feature Integration (`E-B03`)
```ts
// server/src/tests/sprint2_integration.test.ts:248-265 (TEST-54 / BR-06)
  it('TEST-54: Deactivating a signed-in user revokes access across /me, /transactions, /summary, /export.csv, and /login (BR-06)', async () => {
    const deactRes = await request(app)
      .patch(`/api/admin/users/${user2Id}`)
      .set('Cookie', adminCookie)
      .send({ isActive: false });
    expect(deactRes.status).toBe(200);

    expect((await request(app).get('/api/auth/me').set('Cookie', user2Cookie)).status).toBe(401);
    expect((await request(app).get('/api/transactions').set('Cookie', user2Cookie)).status).toBe(401);
    expect((await request(app).get('/api/summary?month=2026-11').set('Cookie', user2Cookie)).status).toBe(401);
    expect((await request(app).get('/api/transactions/export.csv').set('Cookie', user2Cookie)).status).toBe(401);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: user2Email, password });
    expect(loginRes.status).toBe(401);
    expect(loginRes.body.error.message).toBe('Invalid email or password');
  });
```
- **Command & Result:** `npm test --prefix server` in GitHub Actions CI (`PR #101` → `staging @ 88b0003`) — **All server suites passed (`0 failed`)**.

### B.4 Issue / PR Review Chain #1 — Frontend Lab 6 Hotfix (`#90`–`#92` / PR `#97`) (`E-B04`)
- **Issues:** `#90` (`DEF-02` Major: stale form/error on `/transactions/new`), `#91` (`DEF-03` Minor: `฿-100.00`), `#92` (`DEF-04` Minor: duplicate `<select>`).
- **TDD Commits:** `4647278` (`RED`: 3 failed) → `391adba` (`GREEN`: 3 files / 14 passed, `vite build`: 0 errors).
- **Peer Review (`@il0lk3` — `APPROVED`, 2026-11-29 16:32 ICT, CI Run `#46247426366` green):** Verified `resetFormState()`, `Math.abs(...)`, and `form-select-hidden` → Merged to `main @ 482ab69`.

### B.5 Issue / PR Review Chain #2 — Sprint 3 Monthly Budgets (`#68` / PR `#102`) (`E-B05`)
- **Issue:** `#68` (`F-13` Monthly Budgets with Over-Budget Warning).
- **Review Cycle (`@il0lk3` — `CHANGES_REQUESTED`, CI Run `#46252136374`):** Identified 3 strict `.toEqual(...)` assertions in `summary.test.ts` (`TEST-35`, `TEST-36`, `TEST-38`) and boundary polish in `budgets.test.ts` (`TEST-57`).
- **Resolution (`@Achikan` — commits `d2d3ebb` & `e13581b`):** Updated `summary.test.ts` to `toMatchObject`, added `-10` / `10000000` boundary assertions + `prisma.$disconnect()` in `budgets.test.ts`; CI `test-and-docker` green → **Approved & Merged into `staging`**.

---

## Part C: Sprint 3 Contracts & Working Progress (15 Points)

### C.1 Sprint 3 Contracts & Progress (`F-13`, `F-14`, `F-15`) (`E-C01`)
- **Contract Reference:** `docs/sprints/sprint-3/contracts.md` (`TEST-55`–`TEST-66`).
- **`F-14` (`#67` CSV Export):** Implemented & tested on `staging` (PR `#99`, `TEST-60`–`TEST-63` `PASS`).
- **`F-13` (`#68` Monthly Budgets):** **Approved & Merged** into `staging` via PR `#102` (`Budget` Prisma migration, `/api/budgets`, `/api/summary` over-budget warning, `TEST-55`–`TEST-59`).
- **`F-15` (`#69` Responsive 375 px):** PR `#105` approved (`client/e2e/sprint3-responsive.spec.ts`, `TEST-64`–`TEST-66`), CSS merge conflict resolved (`6ade277`), pending final CI & merge into `staging`.

### C.2 Remaining-Work Plan (Targeting 13 December 2026) (`E-C02`)
*(Embed Remaining-Work Table from `docs/deliverables/deliverable-2/change-defect-register-and-plan.md`, planned around the 1–11 Dec final exam period.)*

---

## Part D: Updated Requirements & Test Traceability (10 Points)

### D.1 Current Baseline Specifications (`v1.1`)
- `docs/srs.md` (`v1.1`), `docs/features.md` (`v1.1`), and `docs/system-sds.md` (`v1.1`) updated via PR `#85`.

### D.2 Full Requirements & Test Traceability Matrix (`E-D01`)
*(Embed complete matrix from `docs/traceability.md` `v2.1` covering all `FR-01`–`FR-16`, `BR-01`–`BR-10`, and `NFR-01`–`NFR-09`, including baseline changes & coverage status.)*

---

## Part E: Integrated Release Candidate, Setup & Readiness Review (15 Points)

### E.1 Version Table, Live Health & Setup Summary (`E-E01`)
- **Tech Stack & Setup:** React 18 + Vite + TypeScript, Node 24 + Express + Prisma ORM 5.x, PostgreSQL 16; `docker compose up --build` applies `20261114000000_init` + `20261129000000_add_budgets`; CI/CD via `.github/workflows/ci-docker.yml` and keyless WIF `deploy.yml`.
- **Deployed Release Evidence:** *(Embed Version Table, `/api/health`, `/api/ready`, and CI/deploy output from `docs/deliverables/deliverable-2/readiness-review.md` once `staging` → `main` deploys.)*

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
  - **Achiraya Inta (`67070505229`, `@Achikan`):** Sprint 2 `F-07b`, `F-08`, `F-09b`, `F-10` (PR `#87`), `F-12`, `S2-INT` (`#66`, PR `#101`), Sprint 3 `F-14` (`#67`, PR `#99`), `F-13` (`#68`, PR `#102`), `F-15` (`#69`, PR `#105`), Traceability Matrix (`#71`, PR `#103`), Lab 6 Frontend Hotfix (`#90`–`#92`, PR `#97`), Lab 6 UAT execution & PR reviews (`#95`, `#100`, `#104`, `#107`).
  - **Thanakorn Pahunrat (`67070505217`, `@il0lk3`):** Sprint 2/3 Contracts (`#56`, `#57`, PR `#75`), `SRS`/`Features`/`SDS` `v1.1` (PR `#85`), `F-07a` (PR `#77`), `F-09a` (PR `#78`), `F-11` (PR `#79`), Change/Defect Register (`#72`, PR `#107`), Lab 6 Backend Hotfix (`#89`, `#93`, `#94`, PR `#95`), Back-merge (`PR #100`), Lab 6 UAT execution/retest & PR reviews (`#81`, `#83`, `#86`, `#87`, `#97`, `#98`, `#99`, `#101`, `#102`, `#103`, `#105`).
- **AI-Use Declaration:** Both team members used Google Antigravity / Gemini AI coding assistant to help draft contracts/tests, troubleshoot CI failures, cross-check PR diffs, and format documentation. Every code change, automated test run, live Cloud Run check, and PR review was independently verified against actual execution outputs by both students. Zero evidence or sign-offs were fabricated.
