# Sprint 3 — Checkpoint Verification & Remaining Status (Deliverable 2)

**Project:** Pocket48 — Personal Money and Expense Logging System  
**Sprint:** Sprint 3 (`F-13` Monthly Budgets, `F-14` CSV Export, `F-15` Responsive Layout `375 px`)  
**Contracts Reference:** [`docs/sprints/sprint-3/contracts.md`](./contracts.md) (`v0.1`)

---

## 1. Deliverable 2 Checkpoint Status (`TEST-55` to `TEST-66`)

| Planned Test ID | Feature / AC | Status at Deliverable 2 | Actual Test File / Notes |
|---|---|---|---|
| **TEST-55**–**TEST-59** | `F-13` Monthly Budgets (`AC-13-01`..`AC-13-05`) | **Planned (Target: 13 Dec)** | Contract & Prisma `Budget` schema defined in `sprint-3/contracts.md`; implementation tracked in `#68`. |
| **TEST-60** | `F-14` / `AC-14-01` | **PASS** | `server/src/tests/transactions_export.test.ts` (own CSV export & Admin `403`, PR `#99` / `#67`) |
| **TEST-61** | `F-14` / `AC-14-02` | **PASS** | `server/src/tests/transactions_export.test.ts` (header, exact 2-decimal formatting, empty month header-only) |
| **TEST-62** | `F-14` / `AC-14-03` | **PASS** | `server/src/tests/transactions_export.test.ts` (`formatTransactionsCsv` formula-injection & RFC-4180 unit test) |
| **TEST-63** | `F-14` / `AC-14-04` | **PASS** | `server/src/tests/transactions_export.test.ts` (`401` & CSV headers) + `client/src/__tests__/TransactionsExport.test.tsx` (UI Export CSV button) |
| **TEST-64**–**TEST-66** | `F-15` Responsive `375 px` (`AC-15-01`..`AC-15-03`) | **Planned (Target: 13 Dec)** | Viewport Playwright checks tracked in `#69`. |
