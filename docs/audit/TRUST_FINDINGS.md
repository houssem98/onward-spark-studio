# Trust Findings

Written in L0 T5 (2026-10-28) from the T4 read of src and the T0 baseline; extended by the L0 T6 browser run and corrected by the L0 T7 independent check (three runs on a different model; each item below that came from it was reproduced by the maker before it was written). `src/test/trust-findings.test.ts` fails when a finding has no code citation, an unknown severity, no open/fixed status, or names a fixing task that no ledger has; since L13 T2 also when a finding lacks a `- Demo:` or a `- Production:` line, each open, fixed or n/a (the path does not exist in that environment, or the defect cannot occur there; since the L13 T5 council a fixed line must cite a test and an n/a line the code that makes it so) with a citation, or when its Status disagrees with them, which reads open while either is open. graph-lint checks every citation. L8 T6 later requires zero open critical or high.

## Severity

- critical: a wrong or unauthorized result can reach a decision as if verified, or real data can leak.
- high: breaks a non-negotiable rule of the roadmap (evidence, attribution, separation of duties, no dead destinations).
- medium: misleading or unsafe, but labeled, limited to synthetic data, or one step from harm.
- low: hygiene.

No finding is critical today only because no bank's own data is read: production reads its records from Supabase and the Tunisian Banks page reads public filings, but every customer-level record is synthetic (corrected by the L13 T5 council). F2, F3, F6 and F13 become critical the day real data or real users arrive.

## Findings

### F1 · high · Evidence states are assigned by hand
- Evidence: the copilot wrote VERIFIED as a literal and so did the fixtures, for instance on the case evidence `src/data/crime.ts#label: "Cash deposit pattern (14 txns)",`; 11 literal assignments in src (L0 T5 said 12, counting a type annotation). The copilot also marked VERIFIED an answer whose missing-data note says the lineage is illustrative. This is what `BankIntelli_Elite_Premium_Design_Roadmap.md#A model cannot set a claim to Verified simply by generating confident` forbids. Since L4 T3 no state is written by hand: the fixtures and the copilot state facts, and the policy sets every state (`src/lib/evidence-policy.ts#export function assignEvidenceState(a: Assessment): Decision {`), held by `src/test/evidence-states.test.ts#writes no evidence state as a literal outside the schema and the policy`; the lineage answer now reads partially verified, its source being illustrative. Since L4 T4 the repository refuses a VERIFIED its facts do not earn (`src/lib/evidence-policy.ts#export function refuseUnearnedVerified(inv: Investigation, today: string): void {`), and the database refuses any VERIFIED written by hand (`supabase/migrations/20261109010000_verified_only_by_policy.sql#only the evidence policy sets VERIFIED`).
- Fix: L4 T2, L4 T3, L4 T4
- Demo: fixed · the policy sets every state (`src/lib/evidence-policy.ts#export function assignEvidenceState(a: Assessment): Decision {`), held by `src/test/evidence-states.test.ts#writes no evidence state as a literal outside the schema and the policy`
- Production: fixed · production sets states by the same policy on every read (`src/repo/production.ts#const invs = investigations.map((i) => withPolicyStates(i, today()));`) and runs the shared refusal of an unearned VERIFIED on every write, held by `src/test/evidence-transitions.test.ts#refuses a finding written as VERIFIED that its facts do not verify`; the database refuses a hand-written VERIFIED (`supabase/migrations/20261109010000_verified_only_by_policy.sql#only the evidence policy sets VERIFIED`)
- Status: fixed in L4 T3

### F2 · high · Anyone approves any model straight to Production
- Evidence: `src/repo/demo.ts#[model]: decision === "Approved" ? "Production" : "Development",`. Retitled in L0 T7: there is no maker or owner concept at all, so the defect is that no validator role or second person exists, not that the maker self-approves.
- Fix: L3 T6
- Demo: open · an approval still promotes the model straight to Production (`src/repo/demo.ts#[model]: decision === "Approved" ? "Production" : "Development",`); probed in L13 T3: MDL-001 approved by the one demo user reads `"lifecycle":"Production"`
- Production: fixed · the database refuses a model's approval by its submitter and accepts another approver's (`src/test/duties.test.ts#is never approved by its submitter, an admin included, but is by another approver`), green in the L13 T3 gate; probed in L13 T3
- Status: open

### F3 · high · Any user can set an investigation to Approved
- Evidence: the status select offered every status, Approved included (`src/routes/investigations.$id.tsx#actions.setInvestigationStatus(id, e.target.value as InvStatus)`). Since L3 T8c it offers every status but Approved (`src/routes/investigations.$id.tsx#disabled={s === "Approved"}`), held by `src/test/approved-status.test.tsx#the investigation status control offers every status but Approved`, and the database refuses a client's Approved on an investigation or a report (`supabase/migrations/20261108130000_approved_only_via_approval.sql#only a recorded approval makes work Approved`), held by `src/test/duties.test.ts#is never written by a client into an investigation or a report`. Approved now comes only from a recorded approval, which needs a second person (L3 T6). Since L5 T7 the demo adapter also refuses Approved from a direct call (`src/repo/demo.ts#Approved is set only by an approval.`), held by `src/test/l5-t7-council.test.tsx#C4: an approval sets the report's status and its header; Approved is set no other way`.
- Fix: L3 T6, L3 T8c, L5 T5
- Demo: fixed · since L13 T5 the demo adapter refuses Approved on create as it does on a status change (`src/repo/demo.ts#Approved is set only by an approval.`), held by `src/test/l13-t5-council.test.ts#C5: the demo refuses an investigation or a report created as Approved`; until then a create could store it (L13 T5 council)
- Production: fixed · the database refuses a client's Approved on insert or update (`supabase/migrations/20261108130000_approved_only_via_approval.sql#only a recorded approval makes work Approved`), held by `src/test/duties.test.ts#is never written by a client into an investigation or a report`
- Status: fixed in L3 T8c

### F4 · high · New investigations inherit another investigation's findings
- Evidence: the wizard copies INV-2025-014's findings and their evidence states into every new investigation, whatever department is chosen. Corrected in L0 T7: with 4 seeded investigations the first new id was INV-2026-014 (maker probe: `INVESTIGATIONS.length` 4 → `INV-2026-014`), so the old rename replaced "014" with "014" and the copied findings kept INV-2025-014's ids; actions matched by finding id then appeared on both, and the copy kept the flagship's report link. Fixed in L5 T7: the copies get ids of their own (`src/routes/performance.tsx#F-${id.slice(4)}-${i + 1}`) and no report link (`src/routes/performance.tsx#const { report: _flagshipReport, ...base } = template;`), held by `src/test/l5-t7-council.test.tsx#C1: a wizard investigation gets finding ids of its own and none of the flagship's actions` and `src/test/l5-t7-council.test.tsx#C3: a wizard investigation does not link to the flagship's report`. The button promised a draft report and drafted none; L1 T6 renamed it, and since L5 T6 it says "Created" only once the write is stored (`src/routes/performance.tsx#{creating.status === "running" ? "Creating…" : "Create investigation"}`). Still open after L5 T7: the wizard still copies the peer findings whatever the question or benchmark, and says so for a question that is not the peer one (`src/routes/performance.tsx#still copies the credit-vs-peer sample findings`); L5 T1 resolved the question's scope in the copilot, not in this wizard.
- Fix: L4 T3, L5 T1
- Demo: open · the wizard still copies the peer findings (`src/routes/performance.tsx#still copies the credit-vs-peer sample findings`)
- Production: n/a · the page's loader reads finance (`src/routes/performance.tsx#await queryClient.ensureQueryData(financeQuery);`), which production refuses (`src/repo/production.ts#The bank's own accounts are not connected; its filings are read since L14 T5.`), so the page shows not connected and the wizard never renders; L13 T3's probe counted rows the test project's own tests insert, not a run of the wizard (corrected by the L13 T5 council)
- Status: open

### F5 · high · Five links lead to a page that does not exist
- Evidence: `src/routes/index.tsx#to="/reports/$id"`, `src/lib/copilot.ts#to: "/reports/RPT-FY25-PERF"`; served by an honest placeholder from L0 T3 until L5 T3 built the report (`src/lib/report.ts#export function buildReport(`) and guarded by `src/test/link-integrity.test.tsx#resolves every in-app link to a route`. All three L0 T7 runs asked to reopen this because the report itself is still not built; not reopened, because the finding was dead links, the human chose the honest placeholder in L0 T2, and the missing report is recorded as absent in `docs/audit/CAPABILITY_MATRIX.md` and owned by L5 T3.
- Fix: L0 T3
- Demo: fixed · the fix is in code both builds carry (`src/test/link-integrity.test.tsx#resolves every in-app link to a route`)
- Production: fixed · the same code (`src/test/link-integrity.test.tsx#resolves every in-app link to a route`)
- Status: fixed in L0 T3

### F6 · high · Identity is a constant, so every audit event names the same person
- Evidence: `src/repo/demo.ts#const USER = { name: "Sarah Mitchell", role: "Chief Risk Officer" };`, `src/repo/demo.ts#actor: USER.name`
- Fix: L3 T2
- Demo: open · one constant user (`src/repo/demo.ts#const USER = { name: "Sarah Mitchell", role: "Chief Risk Officer" };`) names every event (`src/repo/demo.ts#actor: USER.name`); probed in L13 T3: the session and the newest audit actor both read `"Sarah Mitchell"`
- Production: fixed · the role is read from the server (`src/test/identity.test.ts#takes the role from the server and ignores one the client sends`) and the server sets each event's actor (`src/repo/production.ts#the server sets each event's`), green in the L13 T3 gate; probed in L13 T3
- Status: open

### F7 · medium · Nothing persists past a reload
- Evidence: in-memory state in the demo repository (`src/repo/demo.ts#let state: State = {`), labeled on the audit page (`src/routes/audit.tsx#Session-only; not persisted.`).
- Fix: L3 T4
- Demo: open · state lives in memory (`src/repo/demo.ts#let state: State = {`)
- Production: fixed · stored on the server (`src/test/persistence.test.ts#an approval outlives its client and names the approver the server knows`)
- Status: open

### F8 · medium · Some state changes write no audit event
- Evidence: switching the model version shown: `src/repo/demo.ts#set((s) => ({ modelVersion: { ...s.modelVersion, [model]: version } }))`
- Fix: L3 T5
- Demo: open · switching the version writes no event (`src/repo/demo.ts#set((s) => ({ modelVersion: { ...s.modelVersion, [model]: version } }))`)
- Production: n/a · production refuses version selection (`src/repo/production.ts#selectVersion: notConfigured,`)
- Status: open

### F9 · high · The requester can approve their own data access
- Evidence: `src/routes/data.tsx#actions.decideAccess(r.id, "Approved")`. Raised from medium in L0 T7: separation of duties is high on this document's own scale, as F2 and F3 are.
- Fix: L3 T6
- Demo: open · the page approves access itself (`src/routes/data.tsx#actions.decideAccess(r.id, "Approved")`); probed in L13 T3: a request is approved by its own requester (`"requester":"Sarah Mitchell","status":"Approved","decider":"Sarah Mitchell"`)
- Production: n/a · production refuses every access decision (`src/repo/production.ts#decideAccess: notConfigured,`)
- Status: open

### F10 · high · A case note's role comes from page state, not identity
- Evidence: `src/routes/crime.$id.tsx#actions.addCaseNote(id, note, role)`; the investigator can post a Reviewer note on their own case. Raised from medium in L0 T7: attribution is high on this document's own scale.
- Fix: L3 T2
- Demo: open · the note's role comes from the page (`src/routes/crime.$id.tsx#actions.addCaseNote(id, note, role)`); probed in L13 T3: a note sent as Reviewer by the Chief Risk Officer is stored as `"author":"Sarah Mitchell","role":"Reviewer"`
- Production: n/a · production refuses case notes (`src/repo/production.ts#addCaseNote: notConfigured,`)
- Status: open

### F11 · medium · A zero denominator shows 0 instead of unavailable
- Evidence: `pct` returned 0 for a zero denominator, so an empty credit selection showed an NPL ratio of 0.00% (L0 T7; L1 T10 put that page behind an empty state). L2 T1 made `pct`, `growth` and `costToIncome` return null (`src/lib/calc.ts#export const pct = (num: number, den: number) => (den === 0 ? null : (num / den) * 100);`), the callers the type checker flagged format null as `src/lib/calc.ts#export const UNAVAILABLE = "Unavailable";`, and a KPI leaves an unavailable delta uncoloured; checked by `src/test/calc.test.ts#zero denominators are unavailable, never 0 or NaN` and `src/test/unavailable.test.tsx#shows as Unavailable in a KPI, with an uncoloured delta`. Reopened by the L2 T8 council: two callers divide inline and so bypass it, and the maker reproduced both. With no measurable dimension the data-quality tile reads `Mean dimension scoreNaNsimulated` on the overview and on the data page, and the average loan size with zero loans reads `$16820000.0k`. Neither triggers on today's fixtures. L2 T11 routes both means through `src/lib/calc.ts#export const mean = (xs: number[]) => (xs.length ? sum(xs) / xs.length : null);` and gives the loan size an explicit zero check (`src/routes/credit.tsx#value={loans ? `), checked against emptied fixtures by `src/test/figures-reconcile.test.tsx#shows the average loan size as Unavailable when no slice has a loan`.
- Fix: L2 T11
- Demo: fixed · `src/test/calc.test.ts#returns null from pct, growth and costToIncome`
- Production: fixed · the same code, held by the same test (`src/test/calc.test.ts#returns null from pct, growth and costToIncome`)
- Status: fixed in L2 T11

### F12 · low · Classification metrics divide by zero
- Evidence: precision, recall, F1 and accuracy divided by raw denominators, giving NaN on a zero cell. Lowered from medium in L0 T7: no fixture has a zero confusion cell (maker probe: `CONF0 none`). L2 T1 returns null only where a denominator is zero and computes F1 over the counts, so a model with no true positives scores 0 rather than 0/0 (`src/lib/calc.ts#f1: ratio(2 * tp, 2 * tp + fp + fn),`); the model page prints null as Unavailable.
- Fix: L2 T1
- Demo: fixed · `src/test/calc.test.ts#returns null from a classification metric only when its denominator is zero`
- Production: n/a · the model page's loader reads models, which production refuses (`src/routes/models.$id.tsx#const { models } = await queryClient.ensureQueryData(modelsQuery);`)
- Status: fixed in L2 T1

### F13 · medium · CSV export does not neutralize formulas
- Evidence: the escaper quoted commas, quotes and newlines only (`src/lib/calc.ts#const esc = (v: unknown) => {`), so a cell starting with `=`, `+`, `-` or `@` ran as a formula in a spreadsheet. Since L2 T7 a text cell starting with `=`, `+`, `-`, `@`, tab or carriage return gets a leading apostrophe and a number stays a number (`src/lib/calc.ts#Text that starts like a formula stays text in a spreadsheet`), checked for each character by `src/test/exports.test.tsx#keeps CSV cells a spreadsheet would run as formulas as text`.
- Fix: L2 T7
- Demo: fixed · `src/test/exports.test.tsx#keeps CSV cells a spreadsheet would run as formulas as text`
- Production: fixed · the same code, held by the same test (`src/test/exports.test.tsx#keeps CSV cells a spreadsheet would run as formulas as text`)
- Status: fixed in L2 T7

### F14 · medium · Two CSV exports carry no synthetic label
- Evidence: the table export's toast said synthetic and the file did not (the toast now lives at `src/repo/export.ts#export const exportedRecords = (n: number, environment: string) =>`); the inventory CSV had no label (`src/routes/models.index.tsx#"model-inventory.csv",`). Since L2 T7 every downloaded file opens with the environment and synthetic line (`src/lib/calc.ts#Every downloaded file states its environment on its first line.`), checked by `src/test/exports.test.tsx#puts the environment and synthetic line first in CSV and Markdown files`, and no other code builds a download (`src/test/exports.test.tsx#builds every download through downloadFile`).
- Fix: L2 T7
- Demo: fixed · `src/test/exports.test.tsx#puts the environment and synthetic line first in CSV and Markdown files`
- Production: fixed · the same code, held by the same test (`src/test/exports.test.tsx#puts the environment and synthetic line first in CSV and Markdown files`)
- Status: fixed in L2 T7

### F15 · medium · Exports are neither audited nor permission-checked
- Evidence: `src/lib/calc.ts#export function downloadFile(`
- Fix: L3 T5
- Demo: open · each export is audited (`src/repo/demo.ts#module: "Export", entity: file, action: "Exported", detail`) but always allowed, with no permission check
- Production: fixed · the server records and permits each export (`src/test/audit.test.ts#an export without permission is refused and still audited`)
- Status: open

### F16 · high · The product claims verification it does not perform
- Evidence: the shell's tagline read "Verified intelligence" and the page description "Verified intelligence for better banking decisions."; raised from medium in L0 T7, because the product asserted specific controls that do not exist, beside hand-set states: the evidence badge's tooltip said the checks passed and were reconciled to controls; the investigation page said no claim is marked Verified without passing source, period, unit and reconciliation checks; the overview said reports are labeled Verified only after a verification workflow and a reviewer's sign-off; the copilot panel and the investigation page said arithmetic is computed deterministically; the case summary was called sanitized with no sanitizer; the wizard promised a draft report; the credit page and the page title claimed AI. L1 T6 retired all of these. The tagline now reads `src/components/AppShell.tsx#Banking intelligence · demo`, every evidence-state explanation says where the state comes from, since L4 T3 in these words: `src/components/kit.tsx#In this demo the policy sets the state from facts written into the synthetic sample data; nothing real has been checked.`, and `src/test/honest-copy.test.ts#retires every claim the product cannot back` fails if any of the eleven phrases returns. Until L4 T3 the states themselves were hand-set (F1).
- Fix: L1 T6
- Demo: fixed · the fix is in code both builds carry (`src/test/honest-copy.test.ts#retires every claim the product cannot back`)
- Production: fixed · the same code (`src/test/honest-copy.test.ts#retires every claim the product cannot back`)
- Status: fixed in L1 T6

### F17 · low · The sidebar's synthetic-data notice disappears when the sidebar collapses
- Evidence: `src/components/AppShell.tsx#{!collapsed && (` then `src/components/AppShell.tsx#Proof of concept. All data is synthetic and belongs to the fictional Northstar Bank.`. Lowered from medium in L0 T6: every page header also carries a tag (`src/components/kit.tsx#export function SyntheticTag({`), seen on every page in `docs/audit/VISUAL_BASELINE.md`. L1 T2 added an environment banner above every page that does not collapse with the sidebar and is not hidden in print (`src/components/AppShell.tsx#aria-label="Environment"`), checked by `src/test/app-shell.test.tsx#shows the synthetic-data banner on every real route and the 404`.
- Fix: L1 T2
- Demo: fixed · `src/test/app-shell.test.tsx#shows the synthetic-data banner on every real route and the 404`
- Production: fixed · the same code, held by the same test (`src/test/app-shell.test.tsx#shows the synthetic-data banner on every real route and the 404`)
- Status: fixed in L1 T2

### F18 · medium · Two high-severity dependency advisories are unreviewed
- Evidence: the T0 install reported them (`docs/loops/L0_TRUTH.md#2 high severity vulnerabilities`); which packages is not verified.
- Fix: L8 T6
- Demo: open · not reviewed (`docs/loops/L0_TRUTH.md#2 high severity vulnerabilities`)
- Production: open · the same dependencies (`package.json`)
- Status: open

### F19 · low · The reporting-period selector does nothing
- Evidence: it had no change handler. L1 T2 replaced it and the one-option organization selector with plain text (`src/components/AppShell.tsx#Northstar Bank (fictional) · FY2025`), checked by `src/test/app-shell.test.tsx#has no form controls that change nothing in the header`.
- Fix: L1 T2
- Demo: fixed · the fix is in code both builds carry (`src/test/app-shell.test.tsx#has no form controls that change nothing in the header`)
- Production: fixed · the same code (`src/test/app-shell.test.tsx#has no form controls that change nothing in the header`)
- Status: fixed in L1 T2

### F20 · low · Fonts load from a third party on every page
- Evidence: `src/routes/__root.tsx#https://fonts.googleapis.com`
- Fix: L8 T6
- Demo: open · `src/routes/__root.tsx#https://fonts.googleapis.com`
- Production: open · the same root route (`src/routes/__root.tsx#https://fonts.googleapis.com`)
- Status: open

### F21 · low · Error reports go to the Lovable editor hook when it is present
- Evidence: route and error message are forwarded (`src/lib/lovable-error-reporting.ts#window.__lovableEvents?.captureException?.(`); a no-op outside the editor, but error text could carry data once data is real.
- Fix: L8 T6
- Demo: open · `src/lib/lovable-error-reporting.ts#window.__lovableEvents?.captureException?.(`
- Production: open · the same module (`src/lib/lovable-error-reporting.ts#window.__lovableEvents?.captureException?.(`)
- Status: open

### F22 · low · Drift index read past the end on mismatched bins
- Evidence: now refused: `src/lib/calc.ts#psi: bin counts differ`
- Fix: L0 T1
- Demo: fixed · `src/test/calc.test.ts#throws when the bin counts differ`
- Production: fixed · the same code, held by the same test (`src/test/calc.test.ts#throws when the bin counts differ`)
- Status: fixed in commit 2c3d9ef

### F23 · high · The model detail and case workspace pages never render
- Evidence: selectors return a new array on every call (`src/routes/models.$id.tsx#s.modelDecisions.filter((d) => d.model === id)`, `src/routes/crime.$id.tsx#s.audit.filter((a) => a.entity === id)`) and the store passed the selector's result to React as the snapshot, so React looped until "Maximum update depth exceeded". Found by running the pages in L0 T6 (`docs/audit/VISUAL_BASELINE.md#Two detail pages never render`); present since commit 331ac73. Model approval, drift disposition, case notes and case status live on these two pages, so none of those controls could be used. Fixed in L0 T10 by making the stable state the snapshot; since L2 T4 the hook reads a query instead (`src/store/app-store.ts#return selector(useSuspenseQuery(storeQuery).data);`), still guarded by `src/test/store-selector.test.tsx#renders a selector that builds a new array without looping`.
- Fix: L0 T10
- Demo: fixed · the fix is in code both builds carry (`src/test/store-selector.test.tsx#renders a selector that builds a new array without looping`)
- Production: n/a · the only selectors that build a new array are on the model and case pages, whose loaders production refuses (`src/routes/models.$id.tsx#const { models } = await queryClient.ensureQueryData(modelsQuery);`, `src/routes/crime.$id.tsx#const { cases } = await queryClient.ensureQueryData(crimeQuery);`)
- Status: fixed in L0 T10

### F24 · medium · Every page scrolls sideways at phone width
- Evidence: 53 to 380 px of horizontal overflow at 390 px on every page (L0 T6 said 356, before the case page rendered); the sidebar keeps its width (`docs/audit/VISUAL_BASELINE.md#Phone width is not supported`). L1 T2 hid the sidebar below the md breakpoint behind a menu drawer (`src/components/AppShell.tsx#aria-label="Open navigation"`), let panels shrink in grids (`src/components/kit.tsx#min-w-0 card-surface`) and put the five bare tables in scroll containers; a Playwright pass then measured `worst overflow at 390px: 0px` across all 13 page loads.
- Fix: L1 T2
- Demo: fixed · `e2e/routes.spec.ts#document.documentElement.scrollWidth - window.innerWidth`
- Production: fixed · the same code, held by the same test (`e2e/routes.spec.ts#document.documentElement.scrollWidth - window.innerWidth`)
- Status: fixed in L1 T2

### F25 · medium · Server and client render different content
- Evidence: hydration mismatches on the credit page and, at 390 px, the investigations page (`docs/audit/VISUAL_BASELINE.md#Hydration mismatches.`); the client re-renders the tree, so what the server sent is not what is shown. Cause confirmed in L2 T6: numbers formatted with `toLocaleString()` and no locale render as `12,450` on the server (en-US) and `12 450` in a French-locale browser; at the previous commit, French-locale Chrome on /credit logged `Hydration failed because the server rendered text didn't match the client`. Those five numbers now use `src/lib/calc.ts#export const fmtNum = (v: number) => v.toLocaleString("en-US");`, and afterwards French-locale Chrome at 390 and 1440 px on /credit, /crime, /crime/CASE-0917, /data and /investigations, and English-locale Chrome at 390 px on /investigations and /credit, logged no hydration error.
- Fix: L2 T6 (L1 T2 was named too but did not fix it; recorded by the L1 T7 council)
- Demo: fixed · `src/test/calc.test.ts#formats money, percentages, fixed values, counts and signed values`
- Production: fixed · the same code, held by the same test (`src/test/calc.test.ts#formats money, percentages, fixed values, counts and signed values`)
- Status: fixed in L2 T6

### F26 · high · A VERIFIED drift claim contradicts the app's own calculation
- Evidence: the fixture claims `src/data/investigations.ts#debt_service_coverage PSI exceeds 0.10 vs approved reference period.` and marks it VERIFIED, but the app's own `psi` over the same bins gives 0.0900, and every feature stays under 0.10 (maker probe: `debt_service_coverage=0.0900 sector_code=0.0471 years_in_business=0.0013 revenue_band=0.0010 utilization_rate=0.0731`), so the drift tab shows every band "Stable" beside a High alert seeded as "PSI threshold exceeded". The finance fixture cited a test file that did not exist (`src/data/finance.ts#see calc.test.ts`); L2 T1 added it, and it checks that every demo bridge reconciles (`src/test/calc.test.ts#reconciles every demo bridge`).
- Fix: L4 T2, L4 T3
- Demo: fixed · the claim stands but no longer reads VERIFIED: the policy reads it `CONFLICTING_EVIDENCE` (probed in L13 T3), held by `src/test/evidence-states.test.ts#lets the facts decide: illustrative peers, a contradicted drift claim, stale KYC`, since commit 2113530 (L4 T3)
- Production: n/a · production serves no fixture (`scripts/bundle-scan.mjs#reached the production build`), and no migration seeds it
- Status: fixed in L4 T3 (commit 2113530), found by the L13 T3 probe

### F27 · high · The model data tab hard-codes dataset certification
- Evidence: `src/routes/models.$id.tsx#d.includes("DS-004 Curated") || d.includes("Curated")` decides "Pending" or "Certified" from the dataset's name, ignoring the catalog and the store, so a dataset the catalog marks Pending shows Certified and a revoked one never changes.
- Fix: L2 T4, L4 T3
- Demo: open · `src/routes/models.$id.tsx#d.includes("DS-004 Curated") || d.includes("Curated")` reads Pending for a name with Curated and Certified for any other; probed in L13 T3: the catalog holds DS-002 Loan portfolio and DS-008 AML cases as Pending, and models train on both, so the tab shows them Certified. Found by the L13 T5 council: MDL-002 lists a dataset under the certified DS-004's id with the name the catalog gives DS-010 (`src/data/models.ts#"DS-004 Curated credit dataset"`), so the tab shows it Pending
- Production: n/a · production reads no model (`src/routes/models.$id.tsx#const { models } = await queryClient.ensureQueryData(modelsQuery);`)
- Status: open

### F28 · high · The wizard's validation step shows fixed passes
- Evidence: `src/routes/performance.tsx#["Access permissions", true],` and its siblings are literals; the step promised that other departments would show NOT_AVAILABLE, yet any department receives the Credit findings (F4). L1 T6 made the copy honest (the checklist now says `src/routes/performance.tsx#These results are fixed in this demo, not computed from the sources.`, and the department note says the Credit findings are copied); the fixed passes themselves remain until L4 T3.
- Fix: L4 T3, L5 T1
- Demo: open · `src/routes/performance.tsx#["Access permissions", true],`
- Production: n/a · the page's loader reads finance (`src/routes/performance.tsx#await queryClient.ensureQueryData(financeQuery);`), which production refuses (`src/repo/production.ts#The bank's own accounts are not connected; its filings are read since L14 T5.`), so the page shows not connected and the wizard never renders; L13 T3's probe counted rows the test project's own tests insert, not a run of the wizard (corrected by the L13 T5 council)
- Status: open

### F29 · high · A VERIFIED case evidence item contradicts its own case
- Evidence: `src/data/crime.ts#label: "Cash deposit pattern (14 txns)",` was VERIFIED, but the case lists 6 transactions, 5 of them sub-threshold deposits (maker probe: `CASETX 6 5`).
- Fix: L4 T2
- Demo: open · probed in L13 T3: `EV-1` still claims 14 transactions (`src/data/crime.ts#label: "Cash deposit pattern (14 txns)",`) on CASE-0917, which lists 6; it reads `PARTIALLY_VERIFIED` only because the claim names no registry metric (`src/lib/evidence-policy.ts#The claim names no metric from the definitions registry.`), so the contradiction with the case is not flagged, and naming a metric would make it VERIFIED again (corrected by the L13 T5 council)
- Production: n/a · production reads no case (`src/routes/crime.$id.tsx#const { cases } = await queryClient.ensureQueryData(crimeQuery);`)
- Status: open

### F30 · medium · Approval and disposition gates are advisory
- Evidence: a comment is the only gate on model approval (`src/routes/models.$id.tsx#disabled={!comment.trim()}`), so a model with an open High finding and an open drift alert can be approved, the same model approved twice, and Reject demotes a Production model; every drift disposition closes the alert and none requests anything (L1 T6 renamed "Request independent validation" to "Needs independent validation", so the label no longer promises a request; the behavior is unchanged) (`src/routes/models.$id.tsx#disposition: d,`); certification is allowed where the page warns it should be withheld.
- Fix: L3 T6, L5 T5
- Demo: open · a comment is the only gate (`src/routes/models.$id.tsx#disabled={!comment.trim()}`)
- Production: n/a · production reads no model, so no approval page, finding or drift alert exists there (`src/routes/models.$id.tsx#const { models } = await queryClient.ensureQueryData(modelsQuery);`); the one model write it has, a decision, the database refuses a second time (`src/repo/production.ts#Refused unless someone else submitted the model and it has no decision yet.`)
- Status: open

### F31 · medium · Case and alert states drift apart
- Evidence: closing an alert leaves its case open (`src/routes/crime.index.tsx#actions.updateAlert(a.id, { status: "Closed" });`); the "Open cases" panel lists closed cases too (`src/routes/crime.index.tsx#<Panel title="Open cases">`); case status moves have no rule beyond "not the current status".
- Fix: L3 T6
- Demo: open · `src/routes/crime.index.tsx#actions.updateAlert(a.id, { status: "Closed" });`
- Production: n/a · production reads no alert or case (`src/routes/crime.index.tsx#await queryClient.ensureQueryData(crimeQuery);`)
- Status: open

### F32 · medium · Figures that do not reconcile
- Evidence: the data-quality KPI shows 96.1 for week 02 while its own trend has `src/data/datasets.ts#{ week: "W02", score: 93.9 },`; the only Critical quality issue is inside its own tolerance (`src/data/datasets.ts#± 0.05%` against `src/data/datasets.ts#0.025% of control`); the peer benchmark was described as the mean of high-comparability peers while including Cascade, rated Medium (maker probe: `Cascade Federal:Medium`), until L5 T2 rewrote the note to `src/data/finance.ts#mean credit revenue of the three peers that report it` and pinned its figures in `src/test/golden-credit-peer.test.tsx#expect(finance.peerBenchmarkNote).not.toMatch(/high-comparability peers/i);`; the copilot's bridge text was a literal beside the claim that arithmetic is computed, until L4 T6b took it from the bridges (`src/lib/copilot.ts#.filter((x) => x.kind === "measured")`); "critical notifications", the overview's model alerts and the inventory's open alerts are three different counts; the investigations register's "Open issues" column shows a typed-in number, not a count (`src/data/investigations.ts#outstanding: 3,`). Since L2 T6 the two data-quality figures carry different names (F41), the overview's and the inventory's open model-alert counts share one definition (`src/lib/definitions.ts#formula: "Count of drift alerts whose status is not Closed",`), and the peer benchmark's definition says one of its three peers has medium comparability; the rest stays with L4 T2.
- Fix: L2 T6, L2 T11, L4 T2
- Demo: open · `src/data/investigations.ts#outstanding: 3,`
- Production: open · production reads the same typed column (`src/repo/production.ts#report, outstanding, findings`)
- Status: open
- Added by the L2 T8 council and reproduced by the maker: the overview's quarterly table rounds income, expenses and profit separately , so six of eight quarters did not foot, each by 0.1 USD M (Q1-25 showed 262.6 − 178.3 = 84.3 beside a profit of 84.2); L2 T11 computes profit from the rounded figures (`src/data/finance.ts#row["profit"] = (Math.round(total * 10) - Math.round(exp * 10)) / 10;`), checked by `src/test/figures-reconcile.test.tsx#foots the quarterly table at the decimal it shows`. The credit division's 120 appears as department operating income (`src/data/finance.ts#revenue: number; // FY2025 operating income, USD M`) and as the credit page's interest and fee revenue, equal by construction (`src/data/credit.ts#const TOTAL_REVENUE = 120;`, slices summing to 120.00000000000006); L2 T11 shows a control on the credit page that sums every slice and compares it with the division (`src/routes/credit.tsx#Control: interest and fee revenue across all slices`), and both definitions now say how they relate; checked with the division changed to 125 by `src/test/figures-reconcile.test.tsx#reconciles credit portfolio revenue to the credit division`. The council's claim that the copilot compares the two on mismatched bases is unproven and not carried.

### F33 · medium · Detail pages cannot be reached by keyboard
- Evidence: table rows open details on click only (`src/components/DataTable.tsx#onClick={rowAction ? () => rowAction(r) : undefined}`), and src outside the UI kit had no `tabIndex` or `onKeyDown` at all; lineage nodes were click-only too. L1 T5 made clickable rows and lineage nodes focusable and operable with Enter or Space, checked on every page and tab by `src/test/accessibility.test.tsx#names every button, labels every field and makes every clickable row focusable, on every page and tab`; in Chrome, Enter on a focused model row opens the model, and on an issue row opens its drawer.
- Fix: L1 T5
- Demo: fixed · the fix is in code both builds carry (`src/test/accessibility.test.tsx#names every button, labels every field and makes every clickable row focusable, on every page and tab`)
- Production: fixed · the same code (`src/test/accessibility.test.tsx#names every button, labels every field and makes every clickable row focusable, on every page and tab`)
- Status: fixed in L1 T5

### F34 · medium · Form fields without labels
- Evidence: the case note (`src/routes/crime.$id.tsx#<Textarea`) and the model decision comment, the drift assessment, a data-page textarea and the copilot question have placeholders and no label; the L0 T6 measurement saw only the first tab of each page, so it missed most of them. L1 T5 labeled all nine (`src/routes/crime.$id.tsx#aria-label="Case note"`, the decision rationale, the access purpose, the corrective action and its due date, the wizard question, the copilot question); the same test checks every page and tab, and a Chrome pass found no unlabeled field in the row drawers.
- Fix: L1 T5
- Demo: fixed · `src/test/accessibility.test.tsx#names every button, labels every field and makes every clickable row focusable, on every page and tab`
- Production: fixed · the same code, held by the same test (`src/test/accessibility.test.tsx#names every button, labels every field and makes every clickable row focusable, on every page and tab`)
- Status: fixed in L1 T5

### F35 · medium · The audit trail claims more than it records
- Evidence: the page said every simulated change was recorded; L1 T11 narrowed it to `src/routes/audit.tsx#Model version switches and exports are not recorded`, which is true, but version changes (F8) and exports (F15) are still not recorded, seeded events look like session events, and an event has no authority, outcome or correlation id (`src/repo/types.ts#export interface AuditEvent {`).
- Fix: L3 T5
- Demo: open · an event has no authority, outcome or correlation id (`src/repo/types.ts#export interface AuditEvent {`), and the page says exports are not recorded although the demo records each (`src/routes/audit.tsx#Model version switches and exports are not recorded`)
- Production: open · the server stores and records exports (`src/test/audit.test.ts#each export writes one event carrying actor, authority, outcome and correlation id`), yet the same page tells production users the trail is not persisted (`src/routes/audit.tsx#Session-only; not persisted.`)
- Status: open

### F36 · medium · The model card can describe a version that is not in production
- Evidence: the card printed the picker's version, which may be a candidate, beside the model's lifecycle, as if that version were the one in use. Since L2 T7 it names the version it describes with that version's status, and the model's lifecycle with its active version (`src/routes/models.$id.tsx#- Version described: ${v.version} (${v.status})`); its metrics section was already the described version's. Checked by `src/test/exports.test.tsx#says which version a model card describes and that version's status`.
- Fix: L2 T7
- Demo: fixed · `src/test/exports.test.tsx#says which version a model card describes and that version's status`
- Production: n/a · production reads no model (`src/routes/models.$id.tsx#const { models } = await queryClient.ensureQueryData(modelsQuery);`)
- Status: fixed in L2 T7

### F38 · medium · Missing drift data is shown as an all-clear
- Evidence: every model without drift data shows `src/routes/models.$id.tsx#No feature-level drift beyond thresholds for this model in the current period.`, including a model with an open drift alert; the roadmap requires unavailable to look unavailable.
- Fix: L4 T2
- Demo: open · `src/routes/models.$id.tsx#No feature-level drift beyond thresholds for this model in the current period.`
- Production: n/a · production reads no model (`src/routes/models.$id.tsx#const { models } = await queryClient.ensureQueryData(modelsQuery);`)
- Status: open

### F39 · low · Charts still animate when the user asks for reduced motion
- Evidence: the reduced-motion rule in `src/styles.css#@media (prefers-reduced-motion: reduce)` stops CSS transitions, but recharts animates its series in JavaScript and the series set no animation option (for example `src/routes/credit.tsx#dataKey="balance"`), so bars and lines still animate; found in L1 T5 and left open by L1 T9, which framed the charts without touching their series. Since L10 T3 the chart frame hands every series inside it its motion settings, off under reduced motion (`src/components/charts.tsx#      ? { isAnimationActive: false }`), and `src/test/chart-motion.test.tsx` checks every series on every route and tab.
- Fix: L10 T3 (taken from L8 T5)
- Demo: fixed · the fix is in code both builds carry (`src/test/chart-motion.test.tsx`)
- Production: fixed · the same code (`src/test/chart-motion.test.tsx`)
- Status: fixed in L10 T3

### F37 · low · Small truth gaps
- Evidence: a frozen date drives "overdue" while audit times use the real clock; since L2 T6 that date is one named constant the definitions state (`src/lib/definitions.ts#export const DEMO_DATE = "2026-01-14";`), so the overdue count says what it is measured against. The copilot's margin pattern also matched "minimum"; L2 T6 made it match whole words (`src/lib/copilot.ts#\bmargin\b|\bnim\b`). The table CSV wrote amounts without their currency while alerts mix EUR and USD; since L2 T7 the alerts export writes each amount with its currency (`src/test/exports.test.tsx#exports alert amounts with their currency`).
- Fix: L2 T6, L2 T7
- Demo: fixed · the fix is in code both builds carry (`src/test/exports.test.tsx#exports alert amounts with their currency`)
- Production: fixed · the same code (`src/test/exports.test.tsx#exports alert amounts with their currency`)
- Status: fixed in L2 T7

### F40 · medium · The crime trend is not derived from the queue it cites
- Evidence: the trend chart named the alert queue as its source; since L1 T11 it says `src/routes/crime.index.tsx#not derived from the alert queue below`, which is true but leaves the gap: the queue is `src/data/crime.ts#export const ALERTS: CrimeAlert[] = Array.from({ length: 36 }` alerts dated 1 to 14 Jan 2026, while the plotted series starts at `src/data/crime.ts#{ week: "W49", fraud: 412, aml: 96 },`; found by the L1 T7 council.
- Fix: L2 T4
- Demo: open · `src/routes/crime.index.tsx#not derived from the alert queue below`
- Production: n/a · production reads no alert (`src/routes/crime.index.tsx#await queryClient.ensureQueryData(crimeQuery);`)
- Status: open

### F41 · low · Two data-quality scores for the same week disagree
- Evidence: the KPI averaged the dimension scores to 96.1 for Week 02 under the name "Avg quality score", while the trend chart on the same page ends at `src/data/datasets.ts#{ week: "W02", score: 93.9 },`; two definitions shared one name. Found by the L1 T7 council. L2 T6 gave the KPI its own definition and name (`src/lib/definitions.ts#label: "Mean dimension score",`), which says it is not the dataset average the trend plots; the overview's data-quality tile uses the same definition, and `src/test/definitions.test.tsx#names each metric once` fails when two definitions share a label.
- Fix: L2 T6
- Demo: fixed · the fix is in code both builds carry (`src/test/definitions.test.tsx#names each metric once`)
- Production: fixed · the same code (`src/test/definitions.test.tsx#names each metric once`)
- Status: fixed in L2 T6

### F42 · low · A KPI shows its period and source only on hover
- Evidence: the KPI's tooltip held its period and named no source. Since L2 T6 the tooltip shows unit, period and source from the definitions registry (`src/components/kit.tsx#Period: {d.period} · Source: {d.source}`), but still only on hover; charts show theirs in a caption since L1 T9. Found by the L1 T7 council.
- Fix: L4 T5
- Demo: open · `src/components/kit.tsx#Period: {d.period} · Source: {d.source}`
- Production: fixed · since L14 T5 production's only KPI tiles are the overview's, each stating unit, period and source in the tile (`src/components/BankOverview.tsx#basis`), held by `src/test/l14-t5-overview.test.tsx#shows the org's bank from its filing, and every KPI the filing does not carry as unavailable`
- Status: open

### F43 · low · Labels that call the data synthetic or demo are static text
- Evidence: the environment switch reaches the banner, the KPI tooltip and the first line of each download, but other labels are fixed strings: the page tag (`src/components/kit.tsx#export function SyntheticTag({`), the export toast until L4 T6b made it follow the environment (`src/repo/export.ts#environment === "demo" ? "synthetic " : ""`), the Markdown export bodies (`src/routes/crime.$id.tsx#Fictional synthetic data. Customer identifiers are fictional.`), the document title (`src/routes/__root.tsx#Banking Intelligence (demo)`) and the "(demo data)" source caption on every chart. With a production adapter that returned data, these would still call it synthetic. Not latent: production reads investigations, reports and audit events, and the Tunisian Banks page shows real filings under these labels (corrected by the L13 T5 council). Found by the L2 T8 council (C11); the source captions belong with the source registry.
- Fix: L4 T5
- Demo: open · the sidebar footer says all data is synthetic on every page (`src/components/AppShell.tsx#Proof of concept. All data is synthetic`), the Tunisian Banks page included, which shows real filings in the demo too (`src/routes/tn-banks.tsx#Real public filings · testing and education`) (corrected by the L13 T5 council)
- Production: fixed · since L14 T1 the footer, the header's bank line and the page tag show in the demo alone (`src/components/AppShell.tsx#{!collapsed && repo.environment === "demo" && (`), held by `src/test/l14-t1-labels.test.tsx#says synthetic, fictional or demo nowhere on the shell, the Tunisian Banks page or Source Health`
- Status: open

### F44 · high · The credit report downloads zeros when the selection matches no slice
- Evidence: with Segment Corporate and Channel Digital the page shows its empty state (`src/routes/credit.tsx#const empty = rows.length ? "success" : "empty";`), but the Generate report button sits outside that state and stays enabled, and the file it writes holds `0.0` for balance, originations, revenue, ECL and net write-offs under `src/routes/credit.tsx#"Credit performance report generated"`. The maker reproduced it in L2 T8: button not disabled, five measure rows at `0.0`, empty-state text on the page. Found by the L2 T8 council (C1). L2 T10 disables the button when no slice matches (`src/routes/credit.tsx#onClick={report} disabled={!rows.length}`), checked by `src/test/exports.test.tsx#does not offer the credit report when the selection matches no slice`, which also requires the button enabled on the full selection.
- Fix: L2 T10
- Demo: fixed · the fix is in code both builds carry (`src/test/exports.test.tsx#does not offer the credit report when the selection matches no slice`)
- Production: n/a · production reads no credit slice (`src/routes/credit.tsx#queryClient.ensureQueryData(creditQuery),`)
- Status: fixed in L2 T10

### F45 · medium · The data-source switch fails open, and a production build still carries the fixtures
- Evidence: any value other than exactly `production` selected the demo adapter; the maker stubbed `Production`, `prod`, `production ` with a trailing space and an empty value, and all four gave the demo environment. Both adapters loaded statically, so a build with `VITE_DATA_SOURCE=production` still held fixture text: in L2 T8 `Harborline` in 6 output files, `Retail PD Scorecard` in 2, `CASE-0917` in 4. The ledger claims a production build serves nothing (`docs/loops/L2_DATA.md#so a production build serves nothing rather than demo data`); that held for reads, not for the bundle. Found by the L2 T8 council (C4); the reviewers could not say what a production bundle held, and the maker built one. L2 T10 made the switch fail closed (`src/repo/queries.ts#!import.meta.env.VITE_DATA_SOURCE || import.meta.env.VITE_DATA_SOURCE === "demo"`) and imports the demo adapter on that branch alone (`src/repo/queries.ts#? (await import("./demo")).demoRepo`), checked over eight values by `src/test/environment.test.tsx#fails closed: only an unset, empty or demo source serves the demo adapter`. The gate now builds for production and fails if any fixture module's marker is in the output (`scripts/bundle-scan.mjs#reached the production build`), and fails if the demo build lacks one, so the scan cannot pass blind. Names typed into UI code are outside its markers; see F47.
- Fix: L2 T10
- Demo: fixed · the fix is in code both builds carry (`src/test/environment.test.tsx#fails closed: only an unset, empty or demo source serves the demo adapter`)
- Production: fixed · the same code (`src/test/environment.test.tsx#fails closed: only an unset, empty or demo source serves the demo adapter`)
- Status: fixed in L2 T10

### F46 · medium · Figures labeled as something other than what they count
- Evidence: the overview tile showed open alerts over the model count while the registry defines a count of alerts, in alerts (`src/lib/definitions.ts#formula: "Count of drift alerts whose status is not Closed",`), and its caption counted an open High alert as critical although the register has a separate Critical level. Six model metrics carried a placeholder unit, "as recorded": alert rate, escalation rate, MAPE, bias, MAE and RMSE. The copilot printed a missed target as "$412M vs $430M (-18M)" while its other answers use the shared formatter; the waterfall tooltip printed "$-1.5M" for a step the reconciliation panel prints with a proper minus; the watchlist balance column had no unit. The maker reproduced the tile, the six units, the copilot strings and the headers in L2 T8, and read the tooltip code. Found by the L2 T8 council (C2, C3, C9, C10, C13). L2 T12 fixed each: the tile shows the count alone with a caption from the same register and rule, on the model inventory since L9 T6 moved it off the overview (`src/routes/models.index.tsx#rated High, not closed`); the six units are `%` for the rates, MAPE and bias, whose definition now says it is a percentage, and the LGD fraction for MAE and RMSE; the copilot and the tooltip use the shared formatter (`src/lib/calc.ts#export const stepTooltip = `); the balance header and the write-off caption carry USD M. Checked by `src/test/figures-labels.test.tsx#gives every registry metric a real unit` and the four tests beside it.
- Fix: L2 T12
- Demo: fixed · the fix is in code both builds carry (`src/test/figures-labels.test.tsx#gives every registry metric a real unit`)
- Production: fixed · the same code (`src/test/figures-labels.test.tsx#gives every registry metric a real unit`)
- Status: fixed in L2 T12

### F47 · low · Fixture names and ids are typed into page and copilot code
- Evidence: besides the demo adapter, UI code names fixture records directly: the peer table's columns, a caveat line, the credit page's link to one investigation, the command palette's example ids, and the copilot's scripted answers (`src/lib/copilot.ts#{ label: "Linked report", value: "RPT-FY25-PERF" }`; since L5 T7 its peer caveats come from the cohort's data, `src/lib/copilot.ts#has ${p.comparability.toLowerCase()} comparability`, not a typed line; until L5 T1 also its peer list, which now comes from the resolved cohort: `src/lib/copilot.ts#peers: ${scope.cohort.map(peerName).join(", ")}`). A production build therefore still names fictional peers and records, though since L2 T10 no fixture module reaches it; the bundle scan's markers are text only fixture modules hold, so it does not see these. Latent while every production read rejects, except the palette hint, which needs no data. Found by the maker in L2 T10 while choosing those markers. L2 T11 derived the pages' share from the repository (`src/routes/performance.tsx#...historyPeers.map((p) => ({ key: p.id, header: shortName(p) })),`, `src/store/app-store.ts#export const revenueGapInvestigation = (s: State) =>`) or removed it, and `src/test/fixture-literals.test.ts#no page or component types a fixture name or id` now fails on any fixture id, peer name or model name typed in src/routes or src/components. Still open: the copilot (L4 T3), the model page, which the test lists as not yet migrated (`src/test/fixture-literals.test.ts#const NOT_YET_MIGRATED = ["src/routes/models.$id.tsx"];`), and the dataset ids written into the definitions' sources (`src/lib/definitions.ts#export const FINANCE_DATASET = "DS-009";`), which belong with the source registry (L4).
- Fix: L2 T11, L4 T3
- Demo: n/a · in the demo the typed names are the demo's own records (`src/lib/copilot.ts#{ label: "Linked report", value: "RPT-FY25-PERF" }`)
- Production: open · the production build still names them (`src/test/fixture-literals.test.ts#const NOT_YET_MIGRATED = ["src/routes/models.$id.tsx"];`)
- Status: open

### F48 · medium · Review, evidence and page faults the L5 T7 council found and left open
- Evidence: the L5 T7 council's chairman listed 32 items (K1 to K32); L5 T7 fixed or rejected the rest, and these stay open, each confirmed by at least two members. K6: a reviewer is any non-blank name (`src/lib/review.ts#if (!s.reviewer.trim()) return "Name a reviewer.";`), not one of the listed reviewers, and nothing withdraws or reassigns a review. The demo has one identity and the page offers only others (`src/routes/reports.$id.tsx#const choices = reviewers.filter((r) => r !== user.name);`), so a version submitted in the demo waits for someone who cannot act, and blocks the next version.
  - K12: the policy reads certification from the fixture (`src/lib/evidence.ts#certified: d.certification === "Certified",`), so certifying a dataset on the Data page does not reach the findings that rest on it.
  - K14: section 3 of a credit report shows bank-wide KPIs with no source line (`src/lib/report.ts#${DEFINITIONS.operating_income.label} ${report.period}: ${fmtM(income)}`); L5 T7 gave the calculation section its unit only.
  - K20: the review buttons have no in-flight guard (`src/routes/reports.$id.tsx#const run = async (step: () => Promise<void>, done: string) => {`), so a double click on Comment may add and audit it twice.
  - K22: freshness passes when any backing source is fresh, while certification needs every one certified (`src/lib/evidence-policy.ts#else if (!backing.some((s) => isFresh(s, a.today)))`). Latent: no claim has two authoritative sources. Which reading is right is a policy choice for the human.
  - K23: the performance page picks its tab once (`src/routes/performance.tsx#<Tabs defaultValue={linked && "scope" in linked ? "bridge" : "scorecard"}>`), so following the copilot's Revenue bridge link while already on that page leaves the scorecard open.
  - K25: a scope value the router parses as a number is dropped (`src/routes/performance.tsx#typeof s[k] === "string" ? [[k, s[k]]] : []`); only a hand-typed link carries one.
  - K27: the report's gap reasons are computed at the demo date (`src/lib/report.ts#assignEvidenceState(findingAssessment(f)).reasons.join(" ")`) while production states use today. Latent until production holds findings.
  - K29: `verifiedLabel` counts no open items (`src/lib/evidence-policy.ts#export const verifiedLabel = (findings: EvidenceState[], signoff: unknown) =>`); only tests call it, and the report's own label is graded through `buildReport`.
- Fix: L8 T3 for K6, which needs a second user; L6 T3 for K12 and K22, where source certification and freshness reach the policy, K22 after the human's ruling; L8 T10 for K27; K14, K20, K23, K25 and K29 have no task of their own, and L8 T6's whole-app review attacks them again
- Demo: open · K6 (`src/lib/review.ts#if (!s.reviewer.trim()) return "Name a reviewer.";`) and the rest
- Production: open · K6 fixed in L14 T5b: a reviewer is picked from the list the database holds, never typed (`src/repo/production.ts#is not on your organisation's reviewer list.`), held by `src/test/l14-t5b-review.test.ts#goes to a reviewer of the org, never the submitter, who approves it once and makes the report Approved; another org sees and does nothing`; K20 stands, the buttons unchanged; K22, K27 and K29 are in code production runs (`src/lib/evidence-policy.ts#else if (!backing.some((s) => isFresh(s, a.today)))`); K23 and K25 live on the performance page, which production does not load (corrected by the L13 T5 council)
- Status: open

### F49 · medium · A High drift alert asserts a PSI breach the app's own PSI contradicts
- Evidence: the seeded alert on MDL-002 is High and Open, and its audit event says `src/repo/demo.ts#detail: "PSI threshold exceeded on MDL-002",`, while the app bands a PSI under 0.10 as Stable (`src/lib/calc.ts#v < 0.1 ? "Stable"`) and the feature's PSI is 0.0900 (F26). Split from F26 by the L13 T5 council: F26's VERIFIED claim ended in L4 T3, its alert did not.
- Fix: L8 T6
- Demo: open · `src/repo/demo.ts#detail: "PSI threshold exceeded on MDL-002",`
- Production: n/a · production reads no drift alert (`src/routes/models.$id.tsx#const { models } = await queryClient.ensureQueryData(modelsQuery);`)
- Status: open

### F50 · medium · Printing a report in production records no audit event, and the failure is hidden
- Evidence: the print button logs through `src/routes/reports.$id.tsx#void repo.audit.log("Reports", file, "Printed",`; production inserts the event (`src/repo/production.ts#ok(await db().from("audit_events").insert({ module, entity, action, detail }));`), which the database refuses to signed-in users (`supabase/migrations/20261108120000_council_fixes.sql#revoke insert on public.audit_events from authenticated;`), and `void` drops the error. Printing also skips the permission check every download goes through (`src/repo/export.ts#export async function exportFile(`). Found by the L13 T5 council.
- Fix: L8 T6
- Demo: open · the demo records the print but checks no permission (`src/routes/reports.$id.tsx#void repo.audit.log("Reports", file, "Printed",`)
- Production: open · the event is refused and the refusal dropped (`supabase/migrations/20261108120000_council_fixes.sql#revoke insert on public.audit_events from authenticated;`)
- Status: open

### F51 · medium · In production the Copilot answers no question, the model's answer included
- Evidence: every question first fetches finance, models, datasets and crime (`src/components/AppShell.tsx#queryClient.fetchQuery(financeQuery),`) before the routing answers and before the model's reply is awaited, and production refuses all four (`src/repo/production.ts#The bank's own accounts are not connected; its filings are read since L14 T5.`), so the question fails and the reply the model was asked for is dropped. Found in L14 T1, while listing the Copilot's labels.
- Fix: L8 T6
- Demo: n/a · the demo serves all four domains (`src/repo/demo.ts#export const demoRepo`)
- Production: open · `src/components/AppShell.tsx#queryClient.fetchQuery(financeQuery),`
- Status: open
