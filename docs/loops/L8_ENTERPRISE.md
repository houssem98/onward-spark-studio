# L8 Enterprise

Phase 8 of `BankIntelli_Elite_Premium_Design_Roadmap.md`, "Enterprise readiness". Needs L6, L7 and, since 2026-11-22, L14 (`docs/roadmap/NEXT_ROADMAP.md#Phase 4: L8 Enterprise`). Budget in `docs/LOOP_GRAPH.md`; rules in `docs/LOOP_CONVENTIONS.md`.

Target: `BankIntelli_Elite_Premium_Design_Roadmap.md#the pilot is safe, supportable and auditable`

Deciding rule, fixed before T1 starts: T0 to T7, T11 and T12 are ticked, `npm run gate` exits 0, CI is green on the pushed branch, and the human's pilot signoff line (T8) is in the Journal.

## Current state (read 2026-10-28; T0 re-verifies)

- No CI workflow exists in the repository; the only gate is local `npm run gate` (`package.json#"gate":`).
- Refreshed by L13 T4 (2026-11-28): since L9 T2 the gate runs a Playwright browser sweep (`package.json#"e2e": "playwright test"`); since L6 T3 a Source Health page shows each connector's last success, or says it is not tracked until the `source_runs` migration and the service key are in place, as it does today (`src/lib/source-runs.server.ts#Source health is not tracked`); since L13 T2 every finding states its demo and production status (`src/test/trust-findings.test.ts#states each finding's demo and production status with a citation, and Status sums them`), backed since the L13 T5 council by a test or the refusing code (`src/test/trust-findings.test.ts#backs each environment's status: one line each, fixed cites a test, n/a cites a line`); eight highs read open: F2, F4, F6, F9, F10, F27, F28 and F29, every one in the demo only.

## Tasks

- [ ] T0 Re-verify. needs: none. Run graph-lint and refresh citations L6 and L7 changed. Evidence: graph-lint exits 0.
- [ ] T1 (human) CI. needs: T0. Approve a workflow that runs `npm run gate` on every push; the loop writes the file, the human pushes. Evidence: the human's line with the green CI run.
- [ ] T2 (human) Browser E2E. needs: T0. Corrected by L13 T4: the gate's Playwright sweep is the runner and is already a dependency, so nothing new is approved; confirm it is L8's E2E runner, or name what it lacks. Evidence: the decision line.
- [ ] T3 E2E golden path. needs: T2. Sign in, ask the flagship question, review and approve as a second user, export; at 1440 px and 390 px. Evidence: the E2E command exits 0.
- [ ] T4 Observability. needs: T0. Structured server logs with correlation ids from request to audit event; connector health and errors visible to admins, building on the Source Health page rather than beside it. Evidence: tests: one request's correlation id appears in its log lines and its audit event.
- [ ] T5 Budgets. needs: T3. Bundle-size and accessibility budgets that fail the gate when exceeded. Evidence: the budget script quoted failing on a deliberate overage, then passing.
- [ ] T6 Security review. needs: T4. A different model, in at least 3 independent runs, reviews the whole app against the attack list; every critical and high finding is fixed with a test. Evidence: `docs/audit/TRUST_FINDINGS.md` shows zero critical or high finding open in either environment, enforced by a test grown from L13 T2's that fails while any critical or high finding's Demo or Production line reads open.
- [ ] T7 Runbooks. needs: T6. Deployment guide, data-source limitations, incident response and the backup drill record in `docs/ops/` (new). Evidence: graph-lint exits 0; the human's incident drill line.
- [ ] T8 (human) Pilot signoff. needs: T1, T5, T7, T10, T12. Evidence: the signoff line in the Journal.
- [ ] T9 (human) Server-side evidence policy. needs: T0. From L4 T6c (C9): production cannot reach VERIFIED, because the policy runs in the client and the database refuses every new VERIFIED (`docs/loops/L4_EVIDENCE.md#so production cannot reach VERIFIED`). Approve where the policy runs on the server, a database function or a service (I7), so that only it can write VERIFIED. Evidence: the decision line in the Journal.
- [ ] T10 Server-side evidence policy. needs: T9. Build what T9 approves; the trigger lets the server-side policy, and nothing else, write VERIFIED. Evidence: tests against the test project: the policy path reaches VERIFIED through the production adapter; a client write of VERIFIED is still refused; `npm run gate` exits 0.
- [ ] T11 (human) Identity, keys and residency. needs: T0. Added 2026-11-22 from the benchmark's Gate 6 (`docs/roadmap/NEXT_ROADMAP.md#Gaps found after the first draft`): no task covered them. Decide three things. (1) Enterprise sign-in: SSO through a named identity provider, or email and password only for the pilot. (2) Keys: where each server secret lives (the Supabase service key, the model provider key), who may read it, and how often it rotates. (3) Residency: which region holds the database, and what may leave it, model calls included. (4) Retention, added 2026-11-28 (`docs/roadmap/NEXT_ROADMAP.md#Third read, 2026-11-28`): how long an imported bank file and its rows are kept, and who may delete them. Each item may be declined, which makes it a stated limitation. Evidence: the decision lines in the Journal.
- [ ] T12 Identity, keys and residency built. needs: T11. Build what T11 approves, and write each declined item into the T7 runbook as a limitation the pilot bank is told. Evidence: a test for each approved control (an SSO sign-in against the provider's test tenant or a recorded assertion; a rotated key accepted and the old one refused; the project's region read and compared with the decision; an import past its retention period gone from every read); graph-lint exits 0 for the runbook's limitation lines.

## Journal
