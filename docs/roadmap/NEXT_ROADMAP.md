# BankIntelli Next Roadmap

Written 2026-11-22, rechecked 2026-11-28 (section 2, Third read), after reading the two documents the human pasted from ChatGPT (a 100-capability competitor benchmark and a bank-integration guide), the loop graph, every open ledger task, the trust findings, the capability matrix and the production adapter. Every statement about current code cites a literal that graph-lint re-checks on every gate, so this page fails the gate the day it stops being true. It extends `docs/roadmap/BANKINTELLI_ELITE_ROADMAP.md`. The graph is `docs/LOOP_GRAPH.md` and the rules are `docs/LOOP_CONVENTIONS.md`.

## 1. Verdict

1. **The bottleneck is the human, not the code.** The driver has had no agent task since 2026-11-16. Three items wait on the human: L6 T4 (the human's run in production), L7 T7 (the human's signoff) and the budget for L12.
2. **The only real data is public.** That data is the listed Tunisian banks' quarterly filings and the BCT rate (`src/lib/tn-connector.server.ts#export async function readSector`). Every page about the bank itself is fixtures. The production adapter refuses 19 methods, including the bank's finance and credit reads and, until L14 T5b, every review decision (`src/repo/production.ts#The bank's own accounts are not connected; its filings are read since L14 T5.`, `src/repo/production.ts#credit: { read: notConfigured },`; since then `src/repo/production.ts#is not on your organisation's reviewer list.`).
3. **The trust ledgers have drifted from the code.**
   - 25 of 48 findings are marked open, 9 of them high.
   - A finding's status does not say which environment it describes. F15 is still open although every export has gone through a server check since L3 T5 (`src/repo/export.ts#export async function exportFile(`).
   - The matrix's count line said 33 rows for a table of 38. Since L13 T1 a test computes it (`src/test/capability-matrix.test.ts#states in its Counts line the counts its tables hold`).
   - L8 T6 closes on these files, so they must be true first.
4. **Production misstates real data.** The shell tells every user, in every environment, that all data is synthetic and belongs to a fictional bank (`src/components/AppShell.tsx#Proof of concept. All data is synthetic`, `src/components/AppShell.tsx#Northstar Bank (fictional) · FY2025`). A reload shows the sign-in prompt (`src/routes/__root.tsx#Sign in to continue`).
5. **Order of work:**
   - make the ledgers true (L13)
   - make production honest (L14)
   - accept a bank's own file, proven on synthetic files (L15)
   - finish the security and pilot gate (L8)
   - then work with one real bank
   No new platform, no new service and no 100-item backlog.

## 2. The two ChatGPT documents, checked against the code

### Right, and adopted

| Claim | Evidence |
|---|---|
| The bank's own data is mocked; production finance and credit refuse | `src/repo/production.ts#credit: { read: notConfigured },` |
| No onboarding or setup route exists | no route file under the routes folder names setup, onboarding or import |
| Lineage is illustrative | `src/lib/copilot.ts#Lineage is illustrative, not harvested from live systems` |
| The investigation wizard copies sample findings (F4) | `src/routes/performance.tsx#still copies the credit-vs-peer sample findings` |
| Unknown is never zero; one complete slice beats a hundred screens; never fake IFRS 9 | already rules I3 and I8 and the attack list in `docs/LOOP_CONVENTIONS.md#Attack list for independent checks` |
| A file upload is the cheapest first route to a bank's own data | adopted as L15 |

### Wrong

| Claim | What the code says |
|---|---|
| "Every method throws Production data source not configured" | Identity, investigations, report versions, audit and exports already run in production (`src/repo/production.ts#from("report_versions")`) |
| "No production database adapter", "no production identity" | Supabase with migrations; production reads the role from the server (`src/test/identity.test.ts#takes the role from the server and ignores one the client sends`) |
| Capability 92, "tenant isolation: unverified" | org A against org B, tested on the test project (`src/test/tenancy.test.ts#Runs against the bankintelli-test project`). The whole-app review is still L8 T6, so "not independently reviewed" is fair |
| Its loop list, L0 to L8 | It reuses the names of this repo's existing loops for different work. Pasting its master prompt would corrupt the graph. Its "commit only if requested" also contradicts the loop's per-tick local commit (`docs/LOOP_CONVENTIONS.md#commit locally with the message`) |

### Made up or unverifiable, and not used

- **Vendor feature statuses** (Oracle, SAS, Moody's, Temenos and others). The benchmark calls them "indicative categories, not feature certifications". Nothing here depends on one.
- **The multitenant-guidance citation.** It names Microsoft and links to "GitHub", which cannot be checked.
- **The 90-day plan in day ranges.** No measured velocity backs it. Loops are budgeted in ticks.
- **"Weekly monitoring is set up".** That is a ChatGPT scheduled task; nothing in this repo runs it.
- **The 100 status labels.** They were judged from a few files, and number 92 contradicts a test.

### True idea, wrong time: rejected until a failing test needs it (I7)

- **Great Expectations, dbt, Airbyte, OpenTelemetry, Superset.** Five new services for one public source and no bank files. Vitest checks do the same job at this size.
- **A control/data-plane split, a connector agent inside the bank, CDC, Kafka and warehouse connectors.** No bank has named its systems yet. Build them for the pilot bank's real systems.
- **"BankIntelli Studio" with ten studios.** That is configuration for many banks before one bank uses the product.
- **FDIC, World Bank, ECB and Findex.** These are off-market for a Tunisian product; the human chose Tunisian listed banks in L6 T1. A second public source is L6 T5's decision.

### Gaps found after the first draft

The human asked on 2026-11-22 whether every recommendation in the two documents had become a task. Two right ones had not:

| Gap | Task |
|---|---|
| Production saved report versions but refused every review step until L14 T5b (`src/repo/production.ts#is not on your organisation's reviewer list.`), so no report can be signed off in production and the pilot's "a second user approves" step cannot happen there | L14 T5b |
| Benchmark Gate 6: SSO, key management and data residency had no task | L8 T11 (the human decides), L8 T12 (built, or written into the runbook as a limitation) |

### Third read, 2026-11-28

The human pasted the bank-integration guide again (src/2new-elit-roadmap.md). 387 of its 388 distinct lines are in the copy read on 2026-11-22; the new line is page residue. No commit has landed since 2026-11-16, so section 3 still stands. Each recommendation was checked against the ledgers once more:

| Recommendation | Where it lives |
|---|---|
| Tenant, identity, migrations | exist (`src/test/tenancy.test.ts#Runs against the bankintelli-test project`) |
| Map, validate, quarantine, reconcile, go live | L15 T4 to T7 and T10; L8 T8 |
| Secrets on the server only | L8 T11, T12 |
| Lineage per record: batch, mapping version, period, status | L15 T3, T7 |
| Idempotent ingestion; corrections supersede | L15 T7 |
| Debits equal credits; currency, unit, period, duplicates | L15 T4, T6, T9 |
| Health center: received, rejected, difference, last error; green only when the checks passed | **gap**, now L15 T8b, on the existing source runs (`src/lib/source-runs.server.ts#export interface SourceRun {`) |
| No customer data in logs | **gap**, now an L15 T9 attack |
| Retention of imported data | **gap**, now L8 T11 item 4 |
| Per-bank module activation; institution profile | rejected: since L6 T4b production names each domain with no source as not connected, the pilot is one bank and one entity, and L14 T3 names the bank |
| Timezone handling | rejected: a trial balance carries a period, not timestamps |
| REST and SFTP first | a file upload first (L15); REST or SFTP when the pilot bank names its systems |

## 3. Truth today (read 2026-11-22)

| Area | State | Evidence |
|---|---|---|
| Loops | L0–L5 and L9–L11 are ticked. L6 waits on the human's production run (T4) and L7 on the human's signoff (T7). L12 T7's work is committed but unticked, with its 8 ticks spent. L8 has not started | `docs/LOOP_GRAPH.md` |
| Real data | 11 listed Tunisian banks' latest quarter and the BCT rate, read only when asked | `src/lib/tn-connector.server.ts#export async function readSector` |
| AI | A server-side DeepSeek adapter. Its draft is withheld when a figure does not match what the tools returned | `src/lib/model.ts#export function vetDraft(` |
| Production adapter | 19 methods refuse: finance, credit, crime, datasets, models (all but decide) and reviews | `src/repo/production.ts#The bank's own accounts are not connected; its filings are read since L14 T5.`; reviews since L14 T5b, `src/repo/production.ts#is not on your organisation's reviewer list.` |
| Trust findings | 48 findings, 25 open: high F2, F4, F6, F9, F10, F26, F27, F28 and F29; 11 medium; 5 low. Status says nothing about environment | `src/test/trust-findings.test.ts#- Status: (open` |
| Capability matrix | The table has 38 rows (16 routes, 16 controls, 6 exports; 1 implemented, 24 partial, 13 mocked). The count line said 33 until L13 T1, which computes it in a test | `src/test/capability-matrix.test.ts#states in its Counts line the counts its tables hold` |
| L8 ledger | Written 2026-10-28. T2 asked the human to approve an E2E runner that the gate already runs, and T6 named an existing file as new; both corrected in L13 T4 | `package.json#"e2e": "playwright test"`, `docs/loops/L8_ENTERPRISE.md#the gate's Playwright sweep is the runner` |
| CI | None. The only gate is the local `npm run gate` | `package.json#"gate":` |
| Production labels | The footer and header say synthetic and fictional, with no environment check | `src/components/AppShell.tsx#Proof of concept. All data is synthetic` |
| Session | Lives in the browser only, so a reload's server render shows sign-in | `docs/audit/CAPABILITY_MATRIX.md#the session lives in the browser only, so a server render sees none` |

## 4. The plan

### Phase 0: the human's queue (no code, unblocks everything)

1. **L6 T4.** In PowerShell from the repo: `$env:VITE_DATA_SOURCE="production"; npx vite dev --port 3300`. Sign in, open Tunisian Banks → Read → Open as an investigation → Save version, and give the report id.
2. **L7 T7.** Sign off in your own words, or name what fails.
3. **L12.** Raise its budget by 1 tick so T7, already committed, can be ticked, or close L12 as it stands.
4. **Credentials.** Put `SUPABASE_SERVICE_ROLE_KEY` in the git-ignored `.env`, so spend and source health are tracked.
5. **DeepSeek key.** Rotate the key that was pasted in conversation.
6. **`/api/ask`.** Decide who may call it.

### Phase 1: L13 Ledger Truth (`docs/loops/L13_LEDGER_TRUTH.md`)

- **Why first:** the agent can run it now, and L8 T6 closes on these files.
- **Exit:** every count in the matrix is computed and tested. Every finding states its demo and production status, each one probed.
- **Not in scope:** fixing the findings. It only makes their status true.

### Phase 2: L14 Production Honesty (`docs/loops/L14_PRODUCTION_HONESTY.md`)

- **Exit:**
  - In production, a public filing is labeled as one, a synthetic value as synthetic, and a missing value as unavailable.
  - A reload keeps the session.
  - The overview shows only figures the bank's own filings carry, if the human names a bank.
  - A saved version can be submitted, reviewed and approved in production by a second user of the same organisation, and never by the submitter (T5b).
- **Not in scope:** new KPIs, or any figure a filing does not contain.

### Phase 3: L15 Bank Intake (`docs/loops/L15_BANK_INTAKE.md`)

- **Exit:** a bank's own file is imported, validated, mapped, reconciled, replayable and traced, the overview reads it in production, and Source Health shows each import's counts and result. All of this is proven on synthetic files.
- **Not in scope:** any real bank file before L8 is ticked (`docs/LOOP_CONVENTIONS.md#licensed peer data, real customer data`), and any connector beyond the one file the human picks.

### Phase 4: L8 Enterprise (existing; now also needs L14)

- **Exit:** CI, a browser golden path, budgets, a whole-app security review with zero open highs in both environments, runbooks and the pilot signoff. Since 2026-11-22 the exit also needs SSO, key management and data residency, each built or stated as a limitation (T11, T12).

### Phase 5: the first real bank (deliberately not in the graph)

- **No ledger until a bank agrees to provide data.** A ledger for a bank that does not exist is a plan nothing can check.
- **When one does,** its ledger is written from that bank's real systems and acceptance tests:
  - one legal entity and one file type
  - reconciliation to the bank's own report
  - the bank's signoff

## 5. The graph

The graph lives in one place only: the mermaid diagram in `docs/LOOP_GRAPH.md`, where graph-lint fails the gate if an edge drifts from a `needs:` line. It is not copied here, because a copy nothing checks becomes a lie.

## 6. One prompt

`/loop /bankintelli`

It is installed from `BANKINTELLI_LOOP.md`. Each tick reads `docs/LOOP_GRAPH.md`, so L13 to L15 run with no new prompt. It stops on Target, Budget or Stall, and at every task marked (human).

Before starting:
- Commit or remove every untracked file. The Recovery rule halts the loop on a file it did not write (`docs/LOOP_CONVENTIONS.md#Any other uncommitted change the loop did not write is an escalation`).
- Close Chrome and the Epic Games Launcher.
- Keep at least 1.5 GB free on C:.
- Start from a shell whose working directory begins with an uppercase `C:`.

## 7. What BankIntelli may claim until the first bank

**May claim:** BankIntelli reads Tunisian listed banks' public filings. On synthetic data, it shows how a bank's own figures would be investigated, reviewed and signed off, with every number traced to its source.

**May not claim:**
- financial-crime detection
- IFRS 9 or expected-credit-loss calculation
- core-banking, warehouse or real-time integration
- SSO
- any certification or compliance standard
- any comparison with a named vendor
