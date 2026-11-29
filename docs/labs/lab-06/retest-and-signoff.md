# Lab 6 Part D: Independent Retest & Final Sprint 1 Acceptance Decisions

**Course:** CPE334 — Lab 6 (Part D: Resolution, Independent Retest & Acceptance Sign-Off)  
**Product Team (Pocket48):** Team `แพรและแพรว` — Achiraya Inta (`67070505229`, `@Achikan`), Thanakorn Pahunrat (`67070505217`, `@il0lk3`)  
**Partner Team:** `No mercy` — ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`), ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`)  
**Linked Issues:** `#52` (Partner retest & sign-off on `Pocket48`), `#53` (Our retest & sign-off on `No mercy`)  
*(Keep `#52` and `#53` open until independent retest evidence and formal decisions are recorded.)*

---

## 0. Agreed Session Schedule & Handoff Coordination Proof (`L6-2`)

| Session Milestone | Agreed Date / Time (ICT) | Participants | Evidence ID / Notes |
|---|---|---|---|
| **Handoff & Private Credentials Exchange** | `[YYYY-MM-DD HH:mm]` | Both teams (`Pocket48` & `No mercy`) | `E-A02` (message screenshot — zero passwords visible) |
| **Initial Independent UAT Session** | `[YYYY-MM-DD HH:mm]` | Both teams | `No mercy` tests `Pocket48`; `Pocket48` tests `No mercy` |
| **Defect Triage & Fix Window** | `[YYYY-MM-DD HH:mm]` | Product Teams | Product team notifies partner before any redeploy |
| **Independent Retest & Sign-Off** | `[YYYY-MM-DD HH:mm]` | UAT Teams | Final Sprint 1 decision recorded below |

---

## 1. Partner Independent Retest & Sign-Off on `Pocket48` (`#52` / `E-D04`)

> **Rule (Lab 6 Section 3.4):** Only the independent UAT Team (`No mercy`) may confirm Sprint 1 acceptance for `Pocket48`. Never claim `Accepted` while any `Critical` or `Major` defect remains unresolved or required cases are `BLOCKED`.

### 1.1 Corrected Release Provided to `No mercy`
| Field | Value |
|---|---|
| **Baseline Tested Initially** | `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`, rev `s90606c10-00008-c2z`) |
| **Corrected Release Tag / Commit** | `[TBD — or lab5-final if 0 natural defects + separate controlled exercise branch]` |
| **Corrected Cloud Run Revision** | `[TBD]` |
| **Application URL** | `https://s90606c10-4d7hbszvwq-as.a.run.app` |
| **Pre-Deploy Notification Sent** | `[YYYY-MM-DD HH:mm ICT — retain proof]` |

### 1.2 Retest Execution Results (Recorded by `No mercy`)
| Defect / Case ID | Tester (`No mercy`) | Date / Time (ICT) | Retested Commit / Revision | Actual Observed Result | Retest Status (`PASS` / `FAIL` / `BLOCKED`) | Evidence ID |
|---|---|---|---|---|---|---|
| `[TBD]` | `[ปทิตญา / ภัทร์ธิดาวดี]` | `[YYYY-MM-DD HH:mm]` | `[commit / rev]` | `[Actual observed result]` | `[PENDING]` | `E-D04a` |

### 1.3 Final Independent Sprint 1 Decision for `Pocket48` (`No mercy`)
- **Decision:** `[PENDING — Accepted / Accepted with explicitly documented minor limitations / Not Accepted]`
- **Tested Release & Revision:** `[TBD]`
- **UAT Team Sign-Off Names:** `[ปทิตญา แก้ววิเชียร (67070505220), ภัทร์ธิดาวดี อุ่นคำ (67070505225)]`
- **Date (ICT):** `[YYYY-MM-DD]`
- **Reasons / Accepted Minor Limitations / Conditions:** `[TBD]`

---

## 2. Our Independent Retest & Final Decision on `No mercy` (`#53` / `E-D05`)

> **Rule (Lab 6 Section 3.4):** Both `Pocket48` members (`Achiraya Inta` & `Thanakorn Pahunrat`) verify `No mercy`'s corrected release against every previously failed/blocked case and affected Sprint 1 UAT case before recording our formal decision.

### 2.1 Partner Corrected Release Under Retest
| Field | Value |
|---|---|
| **Partner Team** | `No mercy` |
| **Initial Tested Release / Revision** | `[TBD — from No mercy handoff]` |
| **Corrected Release Tag / Commit** | `[TBD — from No mercy fix notification]` |
| **Corrected Deployed Revision / URL** | `[TBD]` |

### 2.2 Retest Execution Results (Executed by `Pocket48`)
| Defect / Case ID | Tester (`Achiraya` / `Thanakorn`) | Date / Time (ICT) | Retested Version / Revision | Actual Observed Result | Retest Status (`PASS` / `FAIL` / `BLOCKED`) | Evidence ID |
|---|---|---|---|---|---|---|
| `[TBD]` | `[Achiraya Inta / Thanakorn Pahunrat]` | `[YYYY-MM-DD HH:mm]` | `[commit / rev]` | `[Actual observed result]` | `[PENDING]` | `E-D05a` |

### 2.3 Final Independent Sprint 1 Decision for `No mercy` (`Pocket48`)
- **Decision:** `[PENDING — Accepted / Accepted with explicitly documented minor limitations / Not Accepted]`
- **Tested Release & Revision:** `[TBD]`
- **UAT Team Sign-Off Names:** `Achiraya Inta (67070505229, @Achikan)`, `Thanakorn Pahunrat (67070505217, @il0lk3)`
- **Date (ICT):** `[YYYY-MM-DD]`
- **Reasons / Accepted Minor Limitations / Conditions:** `[TBD]`

---

## 3. Version Traceability Summary (`Pocket48` — Lab 6 Section 4.2)

| Stage | Branch / Tag | Commit SHA | Cloud Run Revision | Purpose / Notes |
|---|---|---|---|---|
| **Sprint 1 Assessed Baseline** | `main` / `lab5-final` | `298cfa78e0e5aebf730f63c71131702608871695` | `s90606c10-00008-c2z` | Frozen Sprint 1 release handed off to `No mercy` |
| **Defective / Controlled Exercise Commit** | `[TBD]` | `[TBD]` | `[—]` | `[Pending triage #51]` |
| **RED Regression Test Commit** | `[TBD]` | `[TBD]` | `[—]` | `[Pending fix]` |
| **GREEN Fix Commit** | `[TBD]` | `[TBD]` | `[—]` | `[Pending fix]` |
| **Corrected Main Release & Deployment** | `[TBD]` | `[TBD]` | `[TBD]` | `[Final release verified in independent retest]` |
