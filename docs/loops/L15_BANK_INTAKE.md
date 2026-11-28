# L15 Bank Intake

Phase 3 of `docs/roadmap/NEXT_ROADMAP.md`. Needs L14. Budget in `docs/LOOP_GRAPH.md`; rules in `docs/LOOP_CONVENTIONS.md`.

Target: a bank's own file reaches the overview in production through an import that validates, maps, reconciles, keeps lineage and can be replayed, proven on synthetic files. No real bank file enters before L8 is ticked.

Deciding rule, fixed before T2 starts: T0 to T9 are ticked, T8b included, `npm run gate` exits 0, and the human's signoff line (T10) is in the Journal.

## Current state (read 2026-11-22; T0 re-verifies)

- Nothing takes a bank's file: no route, server function or table imports one, and production refuses the bank's own finance and credit (`src/repo/production.ts#credit: { read: notConfigured },`).
- `package.json` holds no CSV or spreadsheet parser; a spreadsheet format would be a new dependency (I7).
- Real customer data is an escalation (`docs/LOOP_CONVENTIONS.md#licensed peer data, real customer data`). Every file this loop handles is synthetic.
- Tenancy is tested org against org on the test project (`src/test/tenancy.test.ts#Runs against the bankintelli-test project`); new tables join that test.

## Tasks

- [ ] T0 Re-verify. needs: none. Re-read this Current state after L14; run graph-lint. Evidence: graph-lint exits 0.
- [ ] T1 (human) First file. needs: T0. Which file first: a trial balance (feeds the overview and performance) or a loan tape (feeds credit); its columns, from a real bank's export layout if the human has one, otherwise a spec the loop drafts for approval; CSV only, which needs no dependency, or a spreadsheet parser the human approves. Synthetic files only until L8 is ticked. Evidence: the decision lines in the Journal.
- [ ] T2 Spec and synthetic file. needs: T1. `docs/intake/SPEC.md` (new) states each column's type, unit, sign convention and period, and the file's control totals. A script writes a synthetic file to that spec with known control totals, every row marked synthetic. Evidence: a test reads the generated file and matches the spec's totals.
- [ ] T3 Storage. needs: T2. A migration the human applies: imports (file hash, organisation, uploader, mapping version, status), import rows and mappings, each readable only within the caller's organisation, imports append only. Evidence: the tenancy test grown to the new tables, org B refused; the human's applied line.
- [ ] T4 Validate and quarantine. needs: T3. A server-side import checks headers, types, dates, currency codes and periods; each rejected row keeps its row number and reason; a file with any rejected row stores no row and shows the reasons. Evidence: tests: a malformed file stores 0 rows and lists each reason; a valid file stores every row.
- [ ] T5 Map. needs: T4. A per-organisation mapping from the bank's columns to canonical fields, versioned; a new mapping version changes no past import and no saved report. Evidence: tests.
- [ ] T6 Reconcile. needs: T5. Totals from the stored rows against the file's control totals (for a trial balance, debits equal credits and each stated total holds); any difference blocks the import from every read and shows the amount. No waiver in this loop. Evidence: tests: a file off by 0.01 is blocked and shows 0.01.
- [ ] T7 Replay and lineage. needs: T6. The same file twice stores nothing new; a corrected file supersedes the old one and keeps it; each figure computed from an import names the import, its row range and the mapping version, and a saved report's snapshot keeps them. Evidence: tests.
- [ ] T8 Production reads the import. needs: T7. The production read of T1's domain returns the latest reconciled import for the organisation's period with the policy's state; a period with no reconciled import reads unavailable; filing figures and imported figures are never summed together. Evidence: tests in production mode against the test project.
- [ ] T8b Import on Source Health. needs: T8. Added 2026-11-28 (`docs/roadmap/NEXT_ROADMAP.md#Third read, 2026-11-28`): each import writes a source run (`src/lib/source-runs.server.ts#export interface SourceRun {`) that is ok only when the import reconciled, and whose detail gives rows received, rows rejected, the reconciliation difference and the first rejection reason; the Source Health page shows it, and a period whose latest import did not reconcile never reads fresh. Evidence: tests: a reconciled import reads fresh with its counts; a file off by 0.01 reads failed with 0.01 and its counts; a malformed file reads failed with its first reason.
- [ ] T9 Independent check. needs: T8, T8b. Council per `docs/LOOP_CONVENTIONS.md#Council protocol` with the numbers, persistence, tenancy, audit, exports and synthetic attacks, plus intake attacks: formula cells carried into a re-export, duplicate rows, mixed currencies, overlapping periods, a thousandfold unit error, a row's values in a server log or an error message. Evidence: findings quoted in the Journal; `npm run gate` exits 0.
- [ ] T10 (human) Signoff. needs: T9. The human imports a synthetic file in production mode, sees the overview reconcile to its control totals, imports it again and sees nothing new, and a user of another organisation sees none of it. Evidence: the signoff line in the Journal.

## Journal
