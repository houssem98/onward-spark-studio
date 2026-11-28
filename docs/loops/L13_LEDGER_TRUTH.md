# L13 Ledger Truth

Phase 1 of `docs/roadmap/NEXT_ROADMAP.md`. Needs L5. Budget in `docs/LOOP_GRAPH.md`; rules in `docs/LOOP_CONVENTIONS.md`.

Target: every status in `docs/audit/TRUST_FINDINGS.md` and every count in `docs/audit/CAPABILITY_MATRIX.md` is true of the code at the commit that writes it, per environment, and a test fails when one drifts. L8 T6 closes on these files.

Deciding rule, fixed before T1 starts: T0 to T5 are ticked, `npm run gate` exits 0, and the human's signoff line (T6) is in the Journal.

## Current state (read 2026-11-22; T0 re-verifies)

- The matrix's count line (`docs/audit/CAPABILITY_MATRIX.md#33 rows: 13 routes, 15 controls, 5 exports.`) disagrees with its tables, which hold 38 rows: 16 routes, 16 controls, 6 exports; 1 implemented, 24 partial, 13 mocked, 0 absent (counted 2026-11-22 from the table rows). `src/test/capability-matrix.test.ts` checks rows and status words, not the count line.
- 25 of 48 findings read open: high F2, F4, F6, F9, F10, F26, F27, F28, F29; medium F7, F8, F15, F18, F30, F31, F32, F35, F38, F40, F48; low F20, F21, F42, F43, F47. The test accepts open or fixed and nothing else (`src/test/trust-findings.test.ts#- Status: (open`).
- A status names no environment. F6 cites the demo's constant user (`src/repo/demo.ts#const USER = { name: "Sarah Mitchell", role: "Chief Risk Officer" };`) while production reads the role from the server (`src/test/identity.test.ts#takes the role from the server and ignores one the client sends`). F15 reads open while every export asks the server first (`src/repo/export.ts#export async function exportFile(`). F7, F8 and F35 name L3 tasks that changed production. Production has no crime or dataset reads, so F10 and F9 may not apply there at all; F2 may, because production does take a model decision, refused by the database unless someone else submitted the model (`src/repo/production.ts#Refused unless someone else submitted the model and it has no decision yet.`). None of this is verified per finding.
- L8's tasks were written 2026-10-28: T2 asks for an E2E runner the gate already runs (`package.json#"e2e": "playwright test"`, `docs/loops/L8_ENTERPRISE.md#Approve an E2E runner (a new dependency)`), and T6 names the findings file as one to create.

## Tasks

- [ ] T0 Re-verify. needs: none. Re-read this Current state against the code and run graph-lint. Evidence: graph-lint exits 0.
- [ ] T1 Counts computed. needs: T0. The capability-matrix test counts rows per kind and per status from the tables and fails when the Counts line differs; the line is corrected in the same task. Evidence: the test quoted failing on today's line, then passing.
- [ ] T2 Status per environment. needs: T0. Every finding carries a `- Demo:` and a `- Production:` line, each open, fixed or n/a (the path does not exist in that environment), each with a citation; `- Status:` stays as their summary, open while either is open. The trust-findings test requires both lines on every finding and fails when Status disagrees with them. Evidence: the test quoted failing first, then passing.
- [ ] T3 Probe the open highs. needs: T2. For each of F2, F4, F6, F9, F10, F26, F27, F28 and F29, in each environment where it is not n/a: a probe (a test, or a command with its output quoted) showing the defect still happens, or the commit that ended it. A finding moves to fixed only with a passing test that would fail if the defect came back. Evidence: each probe and its output in the Journal; the trust-findings test passes.
- [ ] T4 L8 current. needs: T0. Correct L8's task text, never its ticks: T2 says the browser sweep in `npm run gate` is the runner and stays (human) for the human to confirm; T6's evidence becomes zero open high in both environments, enforced by the T2 test; citations L6, L7 and L13 changed are refreshed. Evidence: graph-lint exits 0; the ledger diff quoted in the Journal.
- [ ] T5 Independent check. needs: T1, T2, T3, T4. Council per `docs/LOOP_CONVENTIONS.md#Council protocol`. Attacks: a status a probe contradicts; a count that does not match its table; a citation that resolves but no longer means what its line says; a finding marked n/a whose path does exist. Evidence: findings quoted in the Journal; `npm run gate` exits 0.
- [ ] T6 (human) Signoff. needs: T5. Evidence: the signoff line in the Journal.

## Journal

- 2026-11-28 · L13/T0 · started T0 · tick 1 of 8 · tree clean at 24d85e1; L6 T4 and L7 T7 wait on the human and L8 needs L14, so L13 is the active loop; Chrome and Epic stopped, keep-awake held, 5.2 GB free RAM, 7.5 GB free on C:
- 2026-11-28 · L13/T0 · blocked · gate red: `graph-lint: clean` (773 citations), lint `0 errors, 12 warnings`, then `Test Files  8 failed | 100 passed (108)`, `Tests  20 failed | 570 passed | 36 skipped (626)` in 3.3 min, every failure `AuthRetryableFetchError: fetch failed` (one `Test timed out in 5000ms` in identity) · commit see `git log --grep "stop at L13 T0"` · T0's reading holds: the Current state above is true at 24d85e1 (38 matrix rows: 16 routes, 16 controls, 6 exports; 1 implemented, 24 partial, 13 mocked; 48 findings, 25 open: 9 high, 11 medium, 5 low; every cited literal found), but T0 is not ticked on a red gate. Cause: the test project `bankintelli-test` reads `"status":"INACTIVE"` (paused) from the Supabase API, and its host does not resolve (`Non-existent domain` from the router and from 1.1.1.1); the last green gate was 2026-11-16. Restoring it is a change to an external service, so it is the human's (Escalate). Stop: Stall, a dependency the repo cannot provide; no tick is scheduled · Direction: the goal stands; nothing else can be ticked while every gate needs the test project · Next: the human restores `bankintelli-test`, then T0 again
