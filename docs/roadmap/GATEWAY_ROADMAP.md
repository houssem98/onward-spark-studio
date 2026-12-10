# BankIntelli Gateway Roadmap

Written 2026-12-10, after reading the two ChatGPT answers the human pasted into `roadmap-real-integration-gateway` (a 27-section product roadmap, then a guide to testing a gateway on open-source banking data), the loop graph, the open ledgers and the connector code, and corrected the same day by a council (section 8). Each statement about current code cites a literal graph-lint re-checks on every gate. It extends `docs/roadmap/NEXT_ROADMAP.md`; the loop is `docs/loops/L16_GATEWAY.md`.

## 1. Verdict

1. **The human asked for the gateway on 2026-12-10, so it gets a loop now.** `docs/roadmap/NEXT_ROADMAP.md#A control/data-plane split, a connector agent inside the bank, CDC, Kafka and warehouse connectors.` put core-banking connectors off until a pilot bank names its systems. That still holds for those pieces. What changes is the test target: Apache Fineract is a real core banking system with a public REST API, so a gateway can be proven against it before any bank exists. A bank's own core still needs that bank's documentation, sandbox and approval.
2. **The contract is the product, not the adapter.** One canonical contract with a test suite any source must pass, written before the first adapter (L16 T2). Fineract and then a second payload format (T10) go through it, and the app never knows which source answered.
3. **The gate is the first blocker, not the gateway.** Runs 7 and 8 failed only on `Request rate limit reached` from the test project (`docs/loops/L15_BANK_INTAKE.md#Request rate limit reached`). Every loop stalls on it, so it is L16 T0.
4. **This machine cannot run Fineract and the gate together.** Docker turns the gate red through memory. Recordings drive the gate; the live instance runs only in T3 and T11, and Docker is stopped before every gate.

## 2. The two ChatGPT answers, checked

### The product roadmap (first answer)

| Claim | Verdict |
|---|---|
| Build the enterprise foundation first: tenancy, RBAC, audit | Mostly already built and tested (`src/test/tenancy.test.ts#Runs against the bankintelli-test project`). Its "40% on foundation" split describes a repo without these tests |
| BankIntelli Studio with twelve studios | Rejected again, as in `docs/roadmap/NEXT_ROADMAP.md#"BankIntelli Studio" with ten studios`: configuration for many banks before one bank uses the product |
| Start with a few reliable integration patterns, not 30 core connectors | Adopted: one contract, one core, one second format |
| End on one real-data workflow without synthetic data | Right goal. The listed banks' public filings already work (`src/lib/tn-connector.server.ts#export async function readSector`); a bank's own data waits for a bank and for L8 |

### The gateway guide (second answer)

| Claim | Checked on 2026-12-10 | Used |
|---|---|---|
| Apache Fineract: open-source core banking, REST API, multi-tenant | True: HTTP Basic on every call, the `Fineract-Platform-TenantId` header, `offset`/`limit` paging, an `Idempotency-Key` header on writes | Primary target (T3, T4, T11) |
| "Build a Fineract adapter implementing your existing canonical contracts" | Wrong: no canonical contract exists. The credit contract carries model outputs no core holds (`src/data/credit.ts#ecl: number; // expected credit loss (model output)`) | T2 writes the contract first |
| The Mifos public demo resets; install locally for repeatable tests | True. The public demo is also shared with strangers and cannot be seeded, so it is not used | Local instance only, outside the gate (T3, T11) |
| Open Finance OS data sandbox, fictional customers | True: synthetic personas (38 by its README), UAE Bank Data Sharing payloads; code MIT, data CC0, the OpenAPI spec under its upstream licence; static fixtures with no server paging. "12 endpoints" not verified | Second format (T10); paging is tested on Fineract only |
| BIAN as the architecture reference | Useful for names only | No dependency on it |
| Synthetic Bank Dataset (PolyForm Noncommercial) | Its own warning is right: not for a commercial product | Rejected; T3 seeds its own data |
| DummyDatabase for load tests | No load target exists yet | Rejected until a measured need |
| The ten gateway acceptance tests | Right, and each becomes a test | Section 4 |
| Verify tenancy and audit before a real bank | Tenancy is already tested; it grows to the gateway tables | T7, T8 |
| None of this proves compatibility with a named bank's core | True | Section 7 |

## 3. Design rules the ChatGPT answer missed

- **Read only, with a read-only user.** The adapter sends GET and nothing else, as a Fineract user that can only read. Only T3's seeding writes, once per write, with an `Idempotency-Key`. The gateway cannot move money.
- **Bounded, complete pages.** Fineract 1.16.1 returns at most 200 records when `limit` is left out and every record when it is 0 or less. Every list call sends a `limit` from 1 to 100 and pages until the reported total, and the received count is checked against that total.
- **Reconcile against a different book.** The loans' outstanding principal is checked against the general ledger's running balance, a figure from a different read. Summing the same pages twice can never disagree, so it proves nothing.
- **Exact money.** Amounts are read from the response's source text, never through a float, and become integer minor units at the currency's ISO 4217 decimals. More decimals than that is a validation issue, not a rounding. Reconciliation is exact to the minor unit.
- **Dates.** Fineract sends dates as arrays (year, month, day); the adapter makes them ISO dates with no timezone shift.
- **Least data.** No name, address or national id crosses the gateway. Parties are references.
- **Secrets, URLs and tenants stay on the server.** Credentials and the base URL come from server variables, never from a user, so there is no server-side request forgery. The tenant comes from the organisation's server-side mapping. TLS checks are never turned off: the local instance uses plain HTTP on 127.0.0.1 or a trusted certificate (T1).
- **Health per organisation.** Source runs have no organisation and are served to any caller (`src/routes/api.sources.ts#const client = serviceClient();`), so a sync's counts live in the org-scoped sync table and source runs get only an org-free pass or fail.
- **Failure is a state, never an empty list.** Each failure has its own state, building on `src/lib/connector.ts#state: "timeout" | "http_error" | "network_error" | "malformed" | "unpublished";`, and an unsupported read says "unsupported".
- **Provenance on every record:** source, source id, tenant, fetch time, sync id and mapping version, carried into a saved report's snapshot.

## 4. Acceptance table

| Test (the guide's rows, then this roadmap's) | Expected | Task |
|---|---|---|
| Customer lookup | the party by id with its provenance, and no name | T2, T4 |
| Account lookup | the account with its currency at ISO decimals | T4 |
| Transaction retrieval | every page in order, no overlap, the received count matching `totalFilteredRecords` | T4, T5 |
| Loan retrieval | the loan with its repayment lines | T4 |
| Duplicate sync | 0 new record rows | T6 |
| Missing fields | the record kept out with its id and reason; the rest pass | T5 |
| Core unavailable | retried, then a failure state; the next sync recovers | T5 |
| Cross-tenant request | org B reads only its own state | T7 |
| Expired credentials | "auth_failed", not retried, no credential in the detail | T5 |
| Reconciliation | a general ledger off by 0.01 fails the sync and shows 0.01 | T6 |
| Source independence | the same suite passes on Fineract and on Open Finance OS | T10 |
| Read only | the adapter fails a test if it sends anything but GET | T4 |
| Bounded pages | the adapter fails a test if a list call's `limit` is missing, 0, negative or above 100 | T4 |
| Exact amounts | `1.005` and a 17-digit amount survive exactly | T4 |
| Unavailable is not zero | no reconciled sync reads unavailable, never 0 | T9 |
| Live core | the suite passes on a live local instance, outside the gate | T11 |

## 5. The graph

The loop graph is `docs/LOOP_GRAPH.md` (L13 → L16). L16's task graph is the mermaid diagram in `docs/loops/L16_GATEWAY.md`. Since 2026-12-10 graph-lint checks both: an edge that disagrees with a `needs:` line, or an arrow graph-lint cannot read, fails the gate, and its own self-check runs in the gate. Deleting the ledger's diagram turns its check off, which shows in the diff. No graph is copied here.

## 6. One prompt

`/loop /gateway`

It is installed from `GATEWAY_LOOP.md` and works in L16 only. `/loop /bankintelli` also reaches L16 through the graph. Before starting:

- Commit or remove every untracked file (`docs/LOOP_CONVENTIONS.md#Any other uncommitted change the loop did not write is an escalation`).
- Close Chrome and the Epic Games Launcher, and keep Docker stopped.
- Keep at least 1.5 GB free on C:.
- Start from a shell whose working directory begins with an uppercase `C:`.

The loop does T0 and T2 alone, then stops for the human at T1, T6h and T13.

## 7. What BankIntelli may claim

**After L16 is signed off:** BankIntelli reads an open-source core banking system (Apache Fineract) through one source-independent gateway. On synthetic data it is read only, reconciled to the core's general ledger, isolated per organisation and traced to each sync.

**Still may not claim:** integration with any named bank's core (BIAT, Temenos, Finacle or any other), real-time or change-data-capture integration, or anything in `docs/roadmap/NEXT_ROADMAP.md#core-banking, warehouse or real-time integration` beyond the sentence above.

## 8. Council, 2026-12-10

Three fresh read-only Opus 5.5 reviewers, the maker's model too, so independence is reduced (`docs/LOOP_CONVENTIONS.md#The human's ruling of 2026-11-15`). The anonymous peer review and the chairman were skipped for this planning review: the three reports overlapped on almost every item, so the maker deduplicated them and reproduced each one. 36 items, 24 after deduplication. Adopted (agreement count in brackets):

- The `limit` claim was wrong: it truncates at 200 when left out, and 0 is unbounded. Confirmed in Fineract 1.16.1's source [3].
- No reconciliation figure was named, and summing the same pages is circular. The figure is now the general ledger [3].
- T0's guard missed the app's `signIn` and `signOut` wrappers [3]. Focused runs still spent sign-ins, now cached for an hour [3]. Shared sessions must not auto-refresh [2]. A dead session could pass refusal tests, so each file asserts `getUser()` [1]. Skipped tests are counted [1].
- No task created the tenant mapping [3]. External downloads and image pulls were not escalated [3]. TLS on the local instance was undecided [3]. The public demo cannot be seeded [2].
- Per-organisation counts would leak through source runs [2]. The latest sync could own no rows; it now has a membership table [2].
- The suite's filename escaped vitest and gate-guard [2]. The live check could not run a TypeScript suite from `.mjs` [1]. The import ban would have broken the tests [1].
- The Open Finance OS licences were wrong [2]. The claim that L15 T3 extends the store was false [2]. Run 6 failed on the paused project, not the rate limit [1].
- T6's migration had no (human) task, now T6h [1]. The seed and read credentials are now separate [1]. The credential scan now covers base64 [1]. Amounts are read from source text [1]. Currency decimals come from ISO 4217 [1]. T3 now records a fixed request list [1]. T13 is outside the signoff delegation [1]. The acceptance count is fixed [1].
- graph-lint failed lint (5 prettier errors) and printed a stale count. Its ledger check could silently read nothing, and its self-check was outside the gate [3].

Rejected: none. Not fixed: deleting a ledger's diagram still turns its check off (section 5). `/api/sources` answering any caller is older than L16, and holds only public sources' runs today. L8's security review owns it.
