# Lab 6 Part B–C: Independent UAT Execution & Defect Reporting (Partner App: Pollipop / No Mercy)

**Course:** CPE334 — Lab 6 (Part B: Independent Execution & Part C: Defect Reporting)  
**UAT Team (Testers):** Pocket48 (`แพรและแพรว`) — Achiraya Inta (`67070505229`, `@Achikan`) & Thanakorn Pahunrat (`67070505217`, `@il0lk3`)  
**Partner Product Team:** **No Mercy (`TH-024`)** — ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`) & ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`)  
**Linked Issue:** `#50`

---

## 1. Partner Baseline Under Test

| Item | Value |
|---|---|
| **Partner Team Name** | `No Mercy` (`TH-024`) |
| **Partner Members** | ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`), ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`) |
| **Partner Application** | `Pollipop` — University Review, Feedback, and Survey System |
| **Partner Repository URL** | `https://github.com/phatthidawadi/pollipop` |
| **Partner Sprint 1 Release Tag / Commit** | `main` @ `049a2203620ef935fe1325a3ee471f57fa0235ec` |
| **Partner Deployed Revision** | `sda0ec11f-00007-ngv` (`100%` traffic) |
| **Partner Application URL** | `https://sda0ec11f-4d7hbszvwq-as.a.run.app` |
| **Accepted-for-Test Scope** | Sprint 1 `S-01`, `F-01`–`F-04` (`AC-01`–`AC-38` per `docs/labs/lab-06/uat-plan.md` in `pollipop`) |
| **Pre-Flight Check** | `GET /api/health` → `200 OK` (`"status":"ok"`); `GET /api/ready` → `200 OK` (`"db":"connected"`) |

---

## 2. Independent UAT Execution Log (Part B)

| Case ID | Category | Tester | Date / Time (ICT) | Tested Version / Revision | Synthetic Inputs Used | Actual Observed Result | Status | Evidence ID |
|---|---|---|---|---|---|---|---|---|
| **UAT-01** | Normal domain journey | Achiraya (`@Achikan`) | 2026-11-29 10:17–10:20 | `049a220` / `sda0ec11f-00007-ngv` | `[UAT-01] Campus Study Space Feedback` (`IDENTIFIED`, Q1 `SINGLE_CHOICE` `Daily`/`Weekly`/`Rarely`, Q2 `RATING` req, Q3 `RATING` opt); `student1` answered `Daily`, `5`, Q3 skipped | Created (`201`, ID `cmx19sxlq0003s601108sli5w`) -> Published (`200`) -> `student1` submitted (`201`, response `cmx19u3gp000js601c8j3b89u`) -> `/responses/...` showed `Daily`, `5 / 5 คะแนน` -> Owner summary showed `1 คน`, `Daily 1 (100.00%)`, `Q2 5.00 / 5.00`, `Q3 0 คน` | **PASS** | `E-B01` |
| **UAT-02** | Business-rule / boundary | Achiraya (`@Achikan`) | 2026-11-29 10:20–10:23 & 14:27–14:28 | `049a220` / `sda0ec11f-00007-ngv` | Empty title `""`, blank option `"   "`, duplicate `student1` submit, `student2` missing req Q2, `owner1` Close, `student2` submit after Close | Empty title/blank option rejected `400 VALIDATION_ERROR`; `student1` duplicate rejected `409 ALREADY_SUBMITTED`; `student2` missing Q2 rejected `400 VALIDATION_ERROR` (count stayed `1 คน`); Close (`200`) -> `CLOSED`; `student2` post-close rejected `409 SURVEY_NOT_OPEN` (`"แบบสอบถามนี้ปิดรับคำตอบแล้ว"`) | **PASS** | `E-B02` |
| **UAT-03** | Forbidden role / ownership | Karn (`@il0lk3`) | 2026-11-29 14:08–14:18 | `049a220` / `sda0ec11f-00007-ngv` | `[UAT-03] Confidential Draft` (`cmx1i08dc0007s601wxmsxb7u`, `DRAFT`); cross-role & cross-owner route/API requests | `owner1` `GET /api/responses/:id` -> `403`; `owner2` summary/draft/publish on `owner1` -> `403` & `0` surveys shown; `student1` summary -> `403` & draft -> `404`; `student2` `student1`'s response -> `403`; anonymous `/api/auth/me` -> `401`; protected state unchanged | **PASS** | `E-B03` |
| **UAT-04** | State, history & persistence | Karn (`@il0lk3`) | 2026-11-29 14:03–14:08 | `049a220` / `sda0ec11f-00007-ngv` | Hard refresh on `/responses/cmx19u3gp000js601c8j3b89u` and `/owner/surveys/cmx19sxlq0003s601108sli5w/summary`; Logout + browser Back | Hard refresh persisted `Daily` (`5/5`) and Owner summary (`1 คน`, `5.00/5.00`, `Q3 0 คน`) (`200 OK`, `Cache-Control: no-store`); Logout + Back immediately returned `401` and redirected to empty `/login` | **PASS** | `E-B04` |
| **UAT-05** | Negative authentication | Achiraya (`@Achikan`) | 2026-11-29 10:17 | `049a220` / `sda0ec11f-00007-ngv` | `owner1` + wrong pw, `unknown.uat@pollipop.local` + any pw, `"not-an-email"` | Wrong pw -> `401 INVALID_CREDENTIALS`; unknown email -> `401 INVALID_CREDENTIALS` (slightly different wording, logged as `DEF-P-03`); malformed email -> `400 VALIDATION_ERROR`; zero `Set-Cookie` headers issued; `/api/auth/me` -> `401` | **PASS** | `E-B05` |
| **UAT-06** | Anonymous survey privacy | Karn (`@il0lk3`) | 2026-11-29 02:18–02:25 | `049a220` / `sda0ec11f-00007-ngv` | `[UAT-06] Anonymous Cafeteria Feedback` (`cmx0sq5zo0003s601f4as6k19`, `ANONYMOUS`); `student2` rating `4` | `student2` submitted -> `201` (`cmx0ss1rs0009s6012ujr30a4`, `respondentId: null`); no inspect link on `/surveys`; repeat submit -> `409 ALREADY_SUBMITTED`; direct `/api/responses/:id` -> `403`; Owner summary showed `1 คน / 4.00` with zero PII | **PASS** | `E-B06` |

---

## 3. Selected Execution Evidence (Part B)

- **`E-B01` (`UAT-01` Normal Domain Journey):** Survey `cmx19sxlq0003s601108sli5w` created (`201`), published (`200`), answered by `student1` (`201`, `cmx19u3gp000js601c8j3b89u`), and verified on Owner summary (`1 คน`, `Daily 100.00%`, `5.00 / 5.00`, optional Q3 `0 คน`).
- **`E-B02` (`UAT-02` Validation, Duplicate & Closed Survey):** Verified `400 VALIDATION_ERROR` on empty title/blank option/missing required Q2, `409 ALREADY_SUBMITTED` on `student1` repeat submit, `POST .../close` (`200`), and `409 SURVEY_NOT_OPEN` on `student2` post-close submit.
- **`E-B03` (`UAT-03` Access Rejection & State Integrity):** Verified `401`/`403`/`404` across `owner1`, `owner2`, `student1`, `student2`, and anonymous requests; draft `[UAT-03] Confidential Draft` and `student1` responses remained untouched.
- **`E-B04` (`UAT-04` Persistence & Back-Button Guard):** Verified Cloud SQL persistence across hard refresh and `401` redirect to `/login` on browser Back after logout (`Cache-Control: no-store`).
- **`E-B05` (`UAT-05` Negative Login):** Verified `401` / `400` rejections with zero `pollipop_sid` cookie issued; observed minor `401` message inconsistency (`DEF-P-03`).
- **`E-B06` (`UAT-06` Anonymous Privacy):** Verified `respondentId: null`, duplicate-vote `409` block, `403` on response detail, and PII-free Owner summary (`4.00`).

---

## 4. Outgoing Defect Reports to Partner Team (Part C)

All 3 findings below are reproducible **Minor** defects reported directly on `phatthidawadi/pollipop` (no Critical or Major release-blocking defects were found):

### `DEF-P-01` — Survey cards display blank `•  คำถาม` without question count
- **Issue ID:** [`phatthidawadi/pollipop#50`](https://github.com/phatthidawadi/pollipop/issues/50)
- **Product Owner / Team:** `No Mercy` (`TH-024`)
- **Reporter (UAT Team):** Thanakorn Pahunrat (`@il0lk3`)
- **Tested Version:** `main @ 049a220` (`sda0ec11f-00007-ngv`)
- **Linked UAT Case / Requirement:** `UAT-01` / `UAT-03` (`F-02`)
- **Reproduction Steps:** Sign in as `owner1` or `student1`, open `/owner/surveys` or `/surveys`, and inspect survey cards + `GET /api/surveys`.
- **Expected Result:** Cards show actual question count (e.g., `• 3 คำถาม`).
- **Actual Result:** Cards render `•  คำถาม` (missing number) because `GET /api/surveys` omits `questionCount`.
- **Severity & User Impact:** **Minor (UI/API)** — Users cannot tell survey length before opening; does not block survey creation or submission.

### `DEF-P-02` — `/surveys/:id` still renders interactive form on already-answered or `CLOSED` surveys
- **Issue ID:** [`phatthidawadi/pollipop#51`](https://github.com/phatthidawadi/pollipop/issues/51)
- **Product Owner / Team:** `No Mercy` (`TH-024`)
- **Reporter (UAT Team):** Thanakorn Pahunrat (`@il0lk3`) & Achiraya Inta (`@Achikan`)
- **Tested Version:** `main @ 049a220` (`sda0ec11f-00007-ngv`)
- **Linked UAT Case / Requirement:** `UAT-02` Steps 4 & 7 (`F-03`, `AC-21`, `AC-24`)
- **Reproduction Steps:** Navigate directly to `/surveys/cmx19sxlq0003s601108sli5w` as `student1` (already answered) or `student2` (after `CLOSED`), fill choices, and click `ส่งคำตอบแบบสอบถาม`.
- **Expected Result:** Detail page disables/hides the submission form when already answered or closed (or shows status banner before submission).
- **Actual Result:** Interactive form and submit button remain clickable until server rejects with `409 Conflict` (`ALREADY_SUBMITTED` / `SURVEY_NOT_OPEN`).
- **Severity & User Impact:** **Minor (UX)** — Backend enforces `409` safely with zero duplicate writes, but users only learn after filling and submitting the form.

### `DEF-P-03` — Login `401` error wording differs between wrong password and unknown email
- **Issue ID:** [`phatthidawadi/pollipop#52`](https://github.com/phatthidawadi/pollipop/issues/52)
- **Product Owner / Team:** `No Mercy` (`TH-024`)
- **Reporter (UAT Team):** Achiraya Inta (`@Achikan`)
- **Tested Version:** `main @ 049a220` (`sda0ec11f-00007-ngv`)
- **Linked UAT Case / Requirement:** `UAT-05` (`F-01` / `AC-02`, `AC-03`)
- **Reproduction Steps:** On `/login`, submit `owner1@pollipop.local` with wrong password, then submit `unknown.uat@pollipop.local` with any password.
- **Expected Result:** Both `401` responses return identical generic wording.
- **Actual Result:** Wrong password returns `"อีเมลหรือรหัสผ่านไม่ถูกต้อง"` while unknown email returns `"อีเมลหรือรหัสผ่านไม่ถูกต้อง หรือบัญชีถูกระงับการใช้งาน"`.
- **Severity & User Impact:** **Minor (Security/UX Consistency)** — Subtle wording difference reveals whether an email exists; can be unified or documented as a known minor limitation.
