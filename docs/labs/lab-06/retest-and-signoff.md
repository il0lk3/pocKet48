# Lab 6 Part D: Independent Retest & Final Sprint 1 Acceptance Decisions

**Course:** CPE334 — Lab 6 (Part D: Resolution, Independent Retest & Acceptance Sign-Off)  
**Product Team (Pocket48):** Team `แพรและแพรว` — Achiraya Inta (`67070505229`, `@Achikan`), Thanakorn Pahunrat (`67070505217`, `@il0lk3`)  
**Partner Team:** `No Mercy` (`TH-024`) — ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`), ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`)  
**Linked Issues:** `#52` (Partner retest & sign-off on `Pocket48`), `#53` (Our retest & sign-off on `Pollipop`)

---

## 0. Agreed Session Schedule & Handoff Coordination Proof (`L6-2`)

| Session Milestone | Completed Date / Time (ICT) | Participants | Evidence ID / Notes |
|---|---|---|---|
| **Handoff & Private Credentials Exchange** | `2026-11-29 02:10–03:20` | Both teams (`Pocket48` & `No Mercy`) | `E-A02` — URLs, frozen commits, UAT plans, and private Secret Manager passwords exchanged via DM (zero secrets in Git/PDF) |
| **Initial Independent UAT Session** | `2026-11-29 02:18–15:20` | Both teams | `Pocket48` (`@Achikan` & `@il0lk3`) ran `UAT-01`–`UAT-06` on `Pollipop` (`PASS 6/6`, 3 Minor defects `#50`–`#52`); `No Mercy` (`@phatthidawadi` & `@lmaybelgracel`) ran `UAT-01`–`UAT-05` + audit on `Pocket48` (`Not Accepted`, 2 Major + 4 Minor `#89`–`#94`) |
| **Defect Triage, RED/GREEN Fixes & Redeploy** | `2026-11-29 15:52–16:38` | Both Product Teams | Pre-deploy notice sent; `Pocket48` fixed 6/6 via PR `#95` & PR `#97` → `main @ 482ab69` / `s90606c10-00010-6lm`; `No Mercy` fixed 3/3 via PR `#55` & `#56` → `main @ fe79418` / `sda0ec11f-00008-2pw` |
| **Independent Retest & Final Sign-Off** | `2026-11-29 16:47–17:17` | Both UAT Teams | `No Mercy` retested `Pocket48` (`16:47–16:58`, **6/6 PASS → `Accepted`**); `Pocket48` retested `Pollipop` (`17:09–17:17`, **3/3 PASS → `Accepted`**) |

---

## 1. Partner Independent Retest & Sign-Off on `Pocket48` (`#52` / `E-D04`)

### 1.1 Corrected Release Provided to `No Mercy`
| Field | Value |
|---|---|
| **Baseline Tested Initially (`Not Accepted`)** | Tag `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`, Cloud Run rev `s90606c10-00008-c2z`) |
| **Corrected Sprint 1 Hotfix Commit** | `main` @ `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b` (PR `#95` + PR `#97`; zero Sprint 2 scope creep) |
| **Corrected Cloud Run Revision** | **`s90606c10-00010-6lm`** (`100%` traffic; Deploy Run [`#46247936437`](https://github.com/il0lk3/pocKet48/actions/runs/46247936437)) |
| **Image Digest** | `asia-southeast1-docker.pkg.dev/cpe-se-course-2026/s90606c10/s90606c10@sha256:01e41b0dbc2c5f1a8117d527a94d882e387cf5d903845ee4ff6948ac303c4d91` |
| **Application URL** | `https://s90606c10-4d7hbszvwq-as.a.run.app` |
| **Pre-Deploy Notification & Retest Handoff** | Sent `2026-11-29 16:15` (pre-deploy notice) & `2026-11-29 16:40` (deployed `482ab69` / `s90606c10-00010-6lm`) |
| **Partner Full Retest Report** | [`phatthidawadi/pollipop` — `docs/labs/lab-06/partner-retest-signoff.md`](https://github.com/phatthidawadi/pollipop/blob/docs/lab6-partner-retest/docs/labs/lab-06/partner-retest-signoff.md) |

### 1.2 Retest Execution Results (Executed & Recorded by `No Mercy`)
| Defect / Case ID | Tester (`No Mercy`) | Date / Time (ICT) | Retested Commit / Revision | Actual Observed Result | Retest Status | Evidence ID |
|---|---|---|---|---|---|---|
| **Pre-flight** | `@lmaybelgracel` | `2026-11-29 16:48` | `482ab69` / `s90606c10-00010-6lm` | `GET /api/health` returned `200 OK` matching exact SHA `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b`; `GET /api/ready` returned `200 OK` (`database: "connected"`) | **PASS** | `E-D04a` (`EV-R01`) |
| **`DEF-01` (`#89`, Major)** | `@lmaybelgracel` | `2026-11-29 16:48` | `482ab69` / `s90606c10-00010-6lm` | Raw unsigned `Cookie: pocket48_session=<uuid>` rejected with `401 UNAUTHORIZED` (`"Authentication required"`); valid signed cookie returned `200 OK` (`user1@pocket48.local`) | **PASS** | `E-D04b` (`EV-R02`) |
| **`DEF-02` (`#90`, Major)** | `@lmaybelgracel` & `@phatthidawadi` | `2026-11-29 16:48 & 16:52–16:58` | `482ab69` / `s90606c10-00010-6lm` | Verified both paths live on `v1.0.0 (482ab69)`: (1) Error (`-50`) → Cancel → reopen `/transactions/new` reset cleanly (`Expense`, empty fields, `0` errors); (2) Valid Save (`EXPENSE Food & Beverage 10.00`, KPI `13 → 14 records`, `+฿26798.01`) → reopen reset cleanly | **PASS** | `E-D04c` (`EV-R03`) |
| **`DEF-03` (`#91`, Minor)** | `@lmaybelgracel` | `2026-11-29 16:48` | `482ab69` / `s90606c10-00010-6lm` | Live SPA bundle `/assets/index-Cj7G7sWz.js` uses `Math.abs(...)` and places `-` before `฿`, rendering `-฿100.00` for negative balances | **PASS** | `E-D04d` (`EV-R05`) |
| **`DEF-04` (`#92`, Minor)** | `@lmaybelgracel` | `2026-11-29 16:48` | `482ab69` / `s90606c10-00010-6lm` | `/admin/categories` displays single visible `.type-toggle-bar`; native `<select id="category-type">` hidden via `form-select-hidden` (`display: none`) | **PASS** | `E-D04e` (`EV-R04`) |
| **`DEF-05` (`#93`, Minor)** | `@lmaybelgracel` | `2026-11-29 16:48` | `482ab69` / `s90606c10-00010-6lm` | Malformed JSON returned `400 VALIDATION_ERROR` JSON; unknown `/api/*` & `DELETE /api/transactions/:id` returned `404 NOT_FOUND` JSON (`application/json`) | **PASS** | `E-D04b` (`EV-R02`) |
| **`DEF-06` (`#94`, Minor)** | `@lmaybelgracel` | `2026-11-29 16:48` | `482ab69` / `s90606c10-00010-6lm` | `Cache-Control: no-store, no-cache, must-revalidate, private`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-Powered-By` absent; logout `Set-Cookie` includes `HttpOnly; Secure; SameSite=Lax` | **PASS** | `E-D04b` (`EV-R02`) |
| **Sprint 1 Regression (`UAT-01`–`05`)** | `@lmaybelgracel` & `@phatthidawadi` | `2026-11-29 16:48–16:58` | `482ab69` / `s90606c10-00010-6lm` | `UAT-05` generic `401`, `UAT-03` `user2` `404` & `admin` `403`, `UAT-04` post-logout replay `401`, and `UAT-01`/`UAT-02` UI flows all passed with zero regressions | **PASS** | `E-D04b–e` |

### 1.3 Final Independent Sprint 1 Decision for `Pocket48` (`No Mercy`)
- **Decision:** **`Accepted`**
- **Tested Release & Revision:** `main` @ `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b` | Cloud Run Revision **`s90606c10-00010-6lm`**
- **UAT Team Sign-Off Names:** ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`), ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`) — Team TH-024 (`No Mercy`)
- **Date (ICT):** `2026-11-29`
- **Reasons / Accepted Minor Limitations / Conditions:** **None (`0` open defects, `0` known limitations).** Both release-blocking Major defects (`#89`, `#90`) and all 4 Minor defects (`#91`–`#94`) were independently verified fixed on `s90606c10-00010-6lm` with zero Sprint 1 regressions.

---

## 2. Our Independent Retest & Final Decision on `Pollipop` / `No Mercy` (`#53` / `E-D05`)

### 2.1 Partner Corrected Release Under Retest
| Field | Value |
|---|---|
| **Partner Team & App** | `No Mercy` (`TH-024`) — `Pollipop` (`https://github.com/phatthidawadi/pollipop`) |
| **Initial Tested Release / Revision** | `main` @ `049a2203620ef935fe1325a3ee471f57fa0235ec` / Cloud Run rev `sda0ec11f-00007-ngv` |
| **Corrected Release Commit & PRs** | `main` @ `fe794183cd54d527b3fe5780e161293cc969cb7e` (PR `#55` RED `cbaad3e` → GREEN `d67e019`, Release PR `#56`) |
| **Corrected Deployed Revision & URL** | **`sda0ec11f-00008-2pw`** (`100%` traffic; Deploy Run [`#46249104374`](https://github.com/phatthidawadi/pollipop/actions/runs/46249104374)) — `https://sda0ec11f-4d7hbszvwq-as.a.run.app` |

### 2.2 Retest Execution Results (Executed by `Pocket48`)
| Defect / Case ID | Tester (`Pocket48`) | Date / Time (ICT) | Retested Version / Revision | Actual Observed Result | Retest Status | Evidence ID |
|---|---|---|---|---|---|---|
| **Pre-flight** | Thanakorn (`@il0lk3`) | `2026-11-29 17:09–17:10` | `fe79418` / `sda0ec11f-00008-2pw` | `GET /api/health` → `200 OK`; `GET /api/ready` → `200 OK` (`"db":"connected"`); confirmed new bundle `/assets/index-Cw_4IyOa.js` | **PASS** | `E-D05a` |
| **`DEF-P-03` (`pollipop#52`, `UAT-05`)** | Thanakorn (`@il0lk3`) *(verifying `@Achikan`'s finding)* | `2026-11-29 17:11` | `fe79418` / `sda0ec11f-00008-2pw` | Wrong password (`owner1`) and nonexistent email (`nonexistent-retest@pollipop.local`) both returned byte-for-byte identical `401` JSON (`content-length: 134`): `{"error":{"code":"INVALID_CREDENTIALS","message":"อีเมลหรือรหัสผ่านไม่ถูกต้อง"}}` | **PASS** | `E-D05b` |
| **`DEF-P-01` (`pollipop#50`, `F-02`)** | Thanakorn (`@il0lk3`) | `2026-11-29 17:11–17:13` | `fe79418` / `sda0ec11f-00008-2pw` | `GET /api/surveys` (`200 OK`) now includes numeric `questionCount`; all cards on `/owner/surveys` and `/surveys` render real counts (`• 1 คำถาม`, `• 3 คำถาม`, `• 6 คำถาม`) with zero blank gaps | **PASS** | `E-D05c` (`E-D04-50-owner`, `E-D04-50-student`) |
| **`DEF-P-02` (`pollipop#51`, `UAT-02`/`06`)** | Thanakorn (`@il0lk3`) | `2026-11-29 17:13–17:16` | `fe79418` / `sda0ec11f-00008-2pw` | Verified all 3 paths on `/surveys/:id`: (1) Answered `ANONYMOUS` (`[UAT-06]`, `student2`): API `answered: true, responseId: null` (`AC-36` preserved), green locked card with zero form/link; (2) `CLOSED` (`[UAT-01]`, `student2`): pink locked card `แบบสอบถามนี้ปิดรับคำตอบแล้ว`, zero form; (3) Answered `IDENTIFIED` (`[UAT-01]`, `student1`): green locked card + `ตรวจสอบคำตอบของฉัน` button to `/responses/cmx19u3gp000js601c8j3b89u` | **PASS** | `E-D05d` (`E-D04-51-answered-anon`, `closed`, `answered-id`) |
| **Regression (`UAT-03` RBAC & `AC-36`)** | Thanakorn (`@il0lk3`) | `2026-11-29 17:16` | `fe79418` / `sda0ec11f-00008-2pw` | `student1` direct `GET /api/surveys/cmx1i08dc0007s601wxmsxb7u` (`DRAFT`) → `404 NOT_FOUND`; `GET /api/surveys/.../summary` → `403 FORBIDDEN`; `[UAT-06]` anonymous privacy intact | **PASS** | `E-D05e` |

*(Independent retest PASS confirmations were posted directly on [`phatthidawadi/pollipop#50`](https://github.com/phatthidawadi/pollipop/issues/50#issuecomment-7254352953), [`#51`](https://github.com/phatthidawadi/pollipop/issues/51#issuecomment-7254354404), and [`#52`](https://github.com/phatthidawadi/pollipop/issues/52#issuecomment-7254355900).)*

### 2.3 Final Independent Sprint 1 Decision for `Pollipop` / `No Mercy` (`Pocket48`)
- **Decision:** **`Accepted`**
- **Tested Release & Revision:** `main` @ `fe794183cd54d527b3fe5780e161293cc969cb7e` | Cloud Run Revision **`sda0ec11f-00008-2pw`**
- **UAT Team Sign-Off Names:** Achiraya Inta (`67070505229`, `@Achikan`), Thanakorn Pahunrat (`67070505217`, `@il0lk3`) — Team Pocket48 (`แพรและแพรว`)
- **Date (ICT):** `2026-11-29`
- **Reasons / Accepted Minor Limitations / Conditions:** **None (`0` open defects, `0` known limitations).** All 6 initial UAT cases (`UAT-01`–`UAT-06`) passed and all 3 reported Minor defects (`#50`, `#51`, `#52`) were verified fixed on `sda0ec11f-00008-2pw` with zero regressions across `AC-36` anonymous privacy and `UAT-03` RBAC.

---

## 3. Version Traceability Summary (`Pocket48` — Lab 6 Section 4.2)

| Stage | Branch / Tag | Commit SHA | Cloud Run Revision | Purpose / Notes |
|---|---|---|---|---|
| **Sprint 1 Assessed Baseline** | `main` / `lab5-final` | `298cfa78e0e5aebf730f63c71131702608871695` | `s90606c10-00008-c2z` | Frozen Sprint 1 release under initial UAT (`Not Accepted`: `#89`–`#94`) |
| **Backend RED Test Commit (`#89, #93, #94`)** | `fix/lab6-backend-security` (PR `#95`) | `500c884936e2969a919567f2246241bc9d116a62` | — | Added `lab6_backend_defects.test.ts` reproducing `DEF-01`, `DEF-05`, `DEF-06` (`3 failed`) |
| **Backend GREEN Fix Commit (`#89, #93, #94`)** | `fix/lab6-backend-security` (PR `#95`) | `5b3f07e89e8c22a4dcba7eaa8dc88cb78ef83d8e` | — | Fixed signed cookies, JSON error envelope, headers (`7 files / 38 passed`, `tsc 0 errors`) |
| **PR `#95` Merge to `main`** | `main` | `d1b2bb47e0326671855d3e227150cec25433a286` | `s90606c10-00009-*` | Reviewed & merged by `@Achikan` (merge commit combining `5b3f07e` onto `main`) |
| **Frontend RED Test Commit (`#90, #91, #92`)** | `fix/lab6-frontend-ux` (PR `#97`) | `4647278a10a264b9418a22cd19ff842c823639b7` | — | Added `Lab6DefectFixes.test.tsx` reproducing `DEF-02`, `DEF-03`, `DEF-04` (`3 failed`) |
| **Frontend GREEN Fix Commit (`#90, #91, #92`)** | `fix/lab6-frontend-ux` (PR `#97`) | `391adba6f5187d42a5eb82cc51e758c5b4c8a66f` | — | Fixed form reset, `-฿100.00`, `form-select-hidden` (`3 files / 14 passed`, `vite build 0 errors`) |
| **Corrected Accepted Main Release** | `main` (PR `#97` merge) | **`482ab6942c17cc20b7c77e3f43bca6fb029f1e4b`** | **`s90606c10-00010-6lm`** | Reviewed & merged by `@il0lk3`; `Deploy demo` Run `#46247936437`; **Verified `Accepted` by `No Mercy`** |
| **Back-Merge to Sprint 2 `staging`** | `staging` (PR `#100` merge) | `4eab39a` (branch commit `11de669`) | — | Synced all 6 Lab 6 fixes back into `staging` (`12 server / 64 passed` + `8 client / 25 passed`) |

> **Merge-Commit SHA Explanation:** Because repository governance requires non-fast-forward Pull Request merge commits into protected `main`, the deployed commit SHA `482ab6942c17cc20b7c77e3f43bca6fb029f1e4b` is the GitHub merge commit combining PR `#95` (`d1b2bb4` / `5b3f07e`) and PR `#97` (`391adba`) on top of `lab5-final` (`298cfa7`).
