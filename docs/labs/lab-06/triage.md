# Lab 6 Part C: Received Findings & Defect Triage Register (Pocket48)

**Course:** CPE334 — Lab 6 (Part C: Defect Triage & Disposition)  
**Product Team:** Team `แพรและแพรว` (`Pocket48`) — Achiraya Inta (`67070505229`, `@Achikan`), Thanakorn Pahunrat (`67070505217`, `@il0lk3`)  
**Partner UAT Team:** `No mercy` — ปทิตญา แก้ววิเชียร (`67070505220`, `@lmaybelgracel`), ภัทร์ธิดาวดี อุ่นคำ (`67070505225`, `@phatthidawadi`)  
**Assessed Sprint 1 Baseline:** Tag `lab5-final` (`298cfa78e0e5aebf730f63c71131702608871695`), Cloud Run Revision `s90606c10-00008-c2z`, URL `https://s90606c10-4d7hbszvwq-as.a.run.app`  
**Contract Reference:** `docs/sprints/sprint-1/contracts.md` (`v1.2`)  
**Linked Issue:** `#51` *(Keep `#51` open until partner UAT findings are received and triaged)*

---

## 1. Triage Classification & Disposition Policy (Lab 6 Section 3.3)

- **`accepted defect`:** Confirmed violation of an agreed Sprint 1 requirement / Acceptance Criterion (`F-01`–`F-05` in `docs/sprints/sprint-1/contracts.md`).
  - **`Critical` / `Major`:** **Release-blocking.** Must be reproduced via an automated `RED` test, fixed (`GREEN`) + full regression, reviewed via PR into `staging`, released to `main` & redeployed on Cloud Run, and independently re-tested by `No mercy` before Sprint 1 can be accepted.
  - **`Minor`:** Must either be fixed through the same process **or** explicitly accepted by `No mercy` as a documented known limitation.
- **`duplicate`:** Already reported under an earlier Finding/Issue ID; link directly to the original Issue ID.
- **`not-defect`:** Observed behavior matches the agreed Sprint 1 contract (reproduce and clarify with the partner reporter before dismissing).
- **`enhancement`:** Requested behavior falls outside agreed Sprint 1 scope (e.g., Sprint 2/3 feature `F-07`–`F-15`). Never relabel a failing Sprint 1 requirement as an enhancement.

---

## 2. Received Findings Triage Table (`Pocket48`)

> **Status:** `PENDING — Awaiting initial UAT execution results from No mercy.`  
> *(If 0 legitimate findings are reported after full execution of `UAT-01`–`UAT-05`, record `"None"` below and follow Section 3 for the Instructor/TA-approved Controlled Defect Exercise.)*

| Finding ID | Partner Issue / Source | Reporter (`No mercy`) & Date (ICT) | Linked UAT Case / Sprint 1 Req | Summary of Observed Issue | Classification (`accepted defect` / `duplicate` / `not-defect` / `enhancement`) | Rationale Tied to Sprint 1 Contract & Evidence | Severity (`Critical` / `Major` / `Minor` / `N/A`) | Owner | Fix Status & Disposition |
|---|---|---|---|---|---|---|---|---|---|
| `[FND-01 / None]` | `[Pending]` | `[Pending]` | `[UAT-xx / AC-xx-xx]` | `[Pending partner UAT results]` | `[Pending]` | `[Tie strictly to Sprint 1 contract v1.2]` | `[Pending]` | `[Pending]` | `[Pending]` |

---

## 3. Resolution & Traceability Register (Accepted Defects or Controlled Exercise)

> Create one individual GitHub Issue (`labels: lab6, bug`) and branch (`fix/<issue>-<slug>` from `staging`) for each accepted release-blocking defect.  
> **Zero-Defect Rule (Lab 6 Section 3.5):** If `Pocket48` has **0 legitimate defects**, do **not** fabricate a finding, relabel an enhancement, or break the healthy `lab5-final` release. Instead, request an approved **Controlled Defect Exercise** from the Instructor/TA on an isolated branch, and execute the complete `RED -> GREEN -> PR review -> CI -> independent retest` chain separately from the accepted Sprint 1 release.

| Finding / Exercise ID | GitHub Issue # | Branch & PR # | RED Test Commit & Output (`E-D01`) | GREEN Fix Commit & Suite Counts (`E-D02`) | Deployed Revision & Smoke Check (`E-D03`) | Partner Retest Outcome (`E-D04`) |
|---|---|---|---|---|---|---|
| `[TBD]` | `[#TBD]` | `[fix/<n>-<slug> / PR #TBD]` | `[commit SHA + failing test output]` | `[commit SHA + pass/fail/skip counts]` | `[main commit + Cloud Run rev]` | `[Pending]` |

---

## 4. Documented Known Minor Limitations (If Any)

- `[Pending — explicitly record any Minor defect accepted by No mercy with conditions, or state "None" once Sprint 1 acceptance is finalized.]`
