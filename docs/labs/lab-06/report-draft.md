# CPE334 Lab 6: Independent User Acceptance Testing and Defect Management

**Course:** CPE334 Software Engineering — Semester 1/2026  
**Theme:** Personal Finance (`Pocket48` — Personal Money and Expense Logging System)  
**Linked Issue:** `#54` *(Draft structure — keep open until final PDF export & LEB2 submission)*

---

## 1. Document Metadata & Teams

### Product Team (Pocket48)
| Field | Value |
|---|---|
| **Team Name** | `แพรและแพรว` (`Pocket48`) |
| **Student 1** | Achiraya Inta (`67070505229`, GitHub: `@Achikan`) |
| **Student 2** | Thanakorn Pahunrat (`67070505217`, GitHub: `@il0lk3`) |
| **Repository URL** | `https://github.com/il0lk3/pocKet48` |
| **Sprint 1 Scope** | `F-01`–`F-05` (`FR-01`–`FR-07`, `BR-01`–`BR-05`, `BR-07`, `BR-10`, `NFR-01`–`NFR-03`) per `docs/sprints/sprint-1/contracts.md` v1.2 |
| **Tested Release Tag / Commit** | `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`) |
| **Deployed Cloud Run Revision & URL** | `s90606c10-00008-c2z` — `https://s90606c10-4d7hbszvwq-as.a.run.app` |
| **Final UAT Decision (Our Product)** | `[TBD: Accepted / Accepted with minor limitations / Not Accepted]` |

### Partner UAT Team (No mercy)
| Field | Value |
|---|---|
| **Partner Team Name** | `No mercy` |
| **Partner Member 1** | ปทิตญา แก้ววิเชียร (`67070505220`, GitHub: `@lmaybelgracel`) |
| **Partner Member 2** | ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, GitHub: `@phatthidawadi`) |
| **Partner Repository URL** | `[TBD — fill from No mercy handoff]` |
| **Partner Tested Release / Revision / URL** | `[TBD — fill from No mercy handoff]` |
| **Our Final UAT Decision (Partner App)** | `[TBD: Accepted / Accepted with minor limitations / Not Accepted]` |

---

## 2. Contents Table

| Section | Description | PDF Page Range | Evidence IDs |
|---|---|---|---|
| **Part A** | Sprint 1 UAT Plan (`UAT-01`–`UAT-05`) & Safe Handoff (`#48`, `#49`) | `[p. TBD]` | `E-A01`, `E-A02` |
| **Part B** | Independent UAT Execution on Partner App (`No mercy`, `#50`) | `[p. TBD]` | `E-B01`–`E-B04` |
| **Part C** | Outgoing Defect Reports (`#50`) & Incoming Findings Triage (`#51`) | `[p. TBD]` | `E-C01`–`E-C02` |
| **Part D** | Resolution (RED/GREEN, PR/CI/Redeploy) & Independent Retest (`#52`, `#53`, `[Defect Issue #TBD]`) | `[p. TBD]` | `E-D01`–`E-D05` |
| **Summary** | Version Table, Contribution Table, AI-Use Declaration & Known Limitations | `[p. TBD]` | — |

---

## 3. Part A — UAT Preparation & Safe Handoff (`#48`, `#49`)

- **UAT Plan:** Complete executable cases `UAT-01` through `UAT-05` in `docs/labs/lab-06/uat-plan.md`, covering:
  - `UAT-01`: Normal domain journey (income/expense logging with explicit $I_0/E_0/B_0$ balance calculation)
  - `UAT-02`: Business-rule & boundary validation (`0`, `-50.00`, `12.345`, `10000000.00`, future dates, mismatched category type)
  - `UAT-03`: Forbidden role & ownership isolation (cross-user `404`, User $\rightarrow$ Admin `403`, **Administrator denial of user financial data `403`**, anonymous `401`)
  - `UAT-04`: State, history & persistence (newest-first date order, reload/logout session invalidation, Admin category creation + case-insensitive duplicate rejection + User dropdown visibility)
  - `UAT-05`: Authentication negative check (`AC-01-02` generic `"Invalid email or password"`)
- **Safe Handoff:** `docs/labs/lab-06/handoff.md` (pre-flight `/api/health` + `/api/ready` checks, synthetic account labels without secrets, setup/reset rules, private credential handoff).
- **Evidence `E-A01`–`E-A02`:** `[Embed pre-flight health check output and handoff confirmation screenshot]`

---

## 4. Part B — Independent UAT Execution on Partner App (`#50`)

- Execution table & observations tracked in `docs/labs/lab-06/uat-execution-partner.md`.
- Both `@Achikan` and `@il0lk3` must participate and record actual observed results (`E-B01`–`E-B04`).

---

## 5. Part C — Defect Reporting & Triage (`#50`, `#51`)

### 5.1 Outgoing Defect Reports Sent to `No mercy`
- `[Insert Defect Report(s) from uat-execution-partner.md, or state "No defects found"]`

### 5.2 Incoming Findings & Triage Table (`Pocket48`)
| Finding / Issue ID | Reporter | Linked Case / Req | Classification (`accepted defect` / `duplicate` / `not-defect` / `enhancement`) | Severity | Owner | Fix Status & Disposition |
|---|---|---|---|---|---|---|
| `[TBD / None]` | `No mercy` | `[UAT-xx]` | `[...]` | `[...]` | `[...]` | `[...]` |

*(Note: If 0 legitimate defects are found on `Pocket48`, request an approved **Controlled Defect Exercise** from Instructor/TA on an isolated branch per Lab 6 Section 3.5.)*

---

## 6. Part D — Resolution, RED/GREEN & Independent Retest (`#52`, `#53`, `[Defect Issue #TBD]`)

### 6.1 Correction & Regression Evidence (Our Product / Controlled Exercise)
- **RED Test (`E-D01`):** `[Test file, test name, command, commit SHA, actual failing output]`
- **Fix & GREEN Test (`E-D02`):** `[Code diff summary, command, commit SHA, actual passing/failing/skipped counts]`
- **PR Review, CI & Redeployment (`E-D03`):** `[Fix branch from staging -> PR # -> readable teammate review text -> CI run -> main merge & deployed Cloud Run revision + smoke test]`

### 6.2 Independent Retest & Final Sprint 1 Decisions
- **Partner Retest of `Pocket48` (`E-D04`):** `[Tester names, tested revision, date, actual results, final decision: Accepted / Accepted with minor limitations / Not Accepted]`
- **Our Retest of `No mercy` (`E-D05`):** `[Tester names (@Achikan / @il0lk3), partner fixed revision, date, actual results, final decision]`

---

## 7. Version Table, Contributions, AI-Use & Known Limitations

### 7.1 Version Traceability Table
| Stage | Tag / Branch | Commit SHA | Cloud Run Revision | Notes |
|---|---|---|---|---|
| **Sprint 1 Baseline** | `lab5-final` (`main`) | `298cfa78e0e5aebf730f63c71131702608871695` | `s90606c10-00008-c2z` | Frozen Sprint 1 release under initial UAT |
| **Defective / Exercise Commit** | `[TBD]` | `[TBD]` | `[—]` | `[If applicable]` |
| **RED / GREEN Test Commits** | `[TBD]` | `[TBD]` | `[—]` | `[If applicable]` |
| **Corrected Release** | `[TBD]` | `[TBD]` | `[TBD]` | `[Final accepted release]` |

### 7.2 Team Contribution Table
| Member | Product Team Responsibilities | UAT Team Responsibilities | Review & Docs |
|---|---|---|---|
| **Achiraya Inta (`@Achikan`)** | Authored `#48` (PR `#55`), `#49` (PR `#76`), `#50` template (PR `#80`), `#54` draft (PR `#82`); Triage (`#51`), Partner Retest Coord (`#52`) | Partner UAT Execution (`#50`), Review (`#53`) | PR reviews, Report compilation (`#54`) |
| **Thanakorn Pahunrat (`@il0lk3`)** | Reviewed Lab 6 PRs (`#55`, `#76`, `#80`, `#82`, incl. `CHANGES_REQUESTED -> APPROVED` on PR `#55`); Defect Fix / CI (`[Defect Issue #TBD]`) | Partner UAT Execution (`#50`), Retest Lead (`#53`) | PR reviews, Report compilation (`#54`) |

### 7.3 AI-Use Declaration
- `[Declare AI assistant usage for drafting test cases, review checklists, and formatting; confirm all code, commands, and UAT execution results were verified by team members]`

### 7.4 Known Limitations
- `[Document any accepted minor limitations or explicitly state "None" if all Sprint 1 ACs pass without limitations]`
