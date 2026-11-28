# Lab 6 Part B–C: Independent UAT Execution & Defect Reporting (Partner App: No mercy)

**Course:** CPE334 — Lab 6 (Part B: Independent Execution & Part C: Defect Reporting)  
**UAT Team (Testers):** Pocket48 — Achiraya (`@Achikan`) & Karn (`@il0lk3`)  
**Partner Product Team:** **No mercy** — ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`) & ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`)  
**Linked Issue:** `#50`

---

## 1. Partner Baseline Under Test *(Fill upon receiving No mercy handoff)*

| Item | Value |
|---|---|
| **Partner Team Name** | `No mercy` |
| **Partner Members** | ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`), ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`) |
| **Partner Repository URL** | `[TBD — fill from No mercy handoff]` |
| **Partner Sprint 1 Release Tag / Commit** | `[TBD — fill from No mercy handoff]` |
| **Partner Deployed Revision** | `[TBD — fill from No mercy handoff]` |
| **Partner Application URL** | `[TBD — fill from No mercy handoff]` |
| **Accepted-for-Test Scope** | `[TBD — Sprint 1 scope per No mercy handoff]` |

> **Rule:** Both UAT Team members (`@Achikan` and `@il0lk3`) must participate in executing the partner's cases. Record **actual observed results** (never copy expected results). If a case cannot be executed, record `BLOCKED` and the exact reason.

---

## 2. Independent UAT Execution Log (Part B)

| Case ID | Category | Tester (`@Achikan` / `@il0lk3`) | Date / Time (ICT) | Tested Version / Revision | Synthetic Inputs Used | Actual Observed Result | Status (`PASS` / `FAIL` / `BLOCKED`) | Evidence ID |
|---|---|---|---|---|---|---|---|---|
| `[Case-01]` | Normal domain journey | `[Achiraya / Karn]` | `[YYYY-MM-DD HH:mm]` | `[tag / commit / rev]` | `[inputs]` | `[actual observed behavior]` | `[PENDING]` | `E-B01` |
| `[Case-02]` | Business-rule / boundary | `[Achiraya / Karn]` | `[YYYY-MM-DD HH:mm]` | `[tag / commit / rev]` | `[inputs]` | `[actual observed behavior]` | `[PENDING]` | `E-B02` |
| `[Case-03]` | Forbidden role / ownership | `[Achiraya / Karn]` | `[YYYY-MM-DD HH:mm]` | `[tag / commit / rev]` | `[inputs]` | `[actual observed behavior + state unchanged check]` | `[PENDING]` | `E-B03` |
| `[Case-04]` | State / history / persistence | `[Achiraya / Karn]` | `[YYYY-MM-DD HH:mm]` | `[tag / commit / rev]` | `[inputs]` | `[actual observed behavior]` | `[PENDING]` | `E-B04` |

*(Add rows if `No mercy` supplies more than 4 UAT cases.)*

---

## 3. Selected Execution Evidence (Part B)

- **`E-B01` (Normal Domain Journey):** `[Attach screenshot / observation + role + expected vs actual]`
- **`E-B02` (Business-Rule / Boundary):** `[Attach screenshot / observation]`
- **`E-B03` (Negative / Access Rejection & State Integrity):** `[Attach screenshot / API check proving rejection and that protected data was neither modified nor disclosed]`
- **`E-B04` (State / History / Persistence):** `[Attach screenshot / observation across reload or re-login]`

---

## 4. Outgoing Defect Reports to Partner Team (Part C)

> Record every actual failure below (or state **"No defects found"** if all cases pass). Distinguish defects against Sprint 1 specified behavior from new feature requests.

### Defect Template (`DEF-P-01`)
- **Issue ID:** `[Partner Repo Issue # / Tracking ID]`
- **Product Owner / Team:** `No mercy`
- **Reporter (UAT Team):** `[Achiraya (@Achikan) / Karn (@il0lk3)]`
- **Tested Version:** `[tag / commit / revision]`
- **Linked UAT Case / Requirement:** `[Case ID / Req ID]`
- **Preconditions / Synthetic Data:** `[...]`
- **Reproduction Steps:**
  1. `[...]`
  2. `[...]`
- **Expected Result:** `[...]`
- **Actual Result:** `[...]`
- **Severity & User Impact:** `[Critical / Major / Minor — explain impact on users]`
- **Supporting Evidence:** `[Evidence ID / screenshot / log]`
- **Partner Notification & Outcome:** `[Date notified via agreed handoff + partner response]`
