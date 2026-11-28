# Loop Conventions

Read every tick together with the active ledger. The global rules in `~/.claude/LOOP_SPEC.md` and `~/.claude/LOOP_STANDARD.md` win on conflict. `AGENTS.md` wins over both on git history.

## Invariants

- I1 No fake completion. Tick a task only when its Evidence command exited 0 this tick and the output is quoted in the Journal. Code that looks right is not evidence.
- I2 The maker does not grade itself. Independent-check tasks run as a council of models other than the maker (Agent tool `model` override), as the Council protocol below sets out, and a finding counts only as a reproducible failing test or a corrected row.
- I3 No test, no claim. Any status, evidence state, score or success message the product shows is computed by code a test covers, or it is labeled synthetic/demo on screen and in exports, or it is removed. `BankIntelli_Elite_Premium_Design_Roadmap.md#A model cannot set a claim to Verified simply by generating confident`.
- I4 A gate may grow and never shrinks in the change that claims it green. `node scripts/gate-guard.mjs` runs inside the gate. Removing or weakening an assertion is an escalation that names the assertion and why it no longer grades anything real.
- I5 Cite what you claim. Every statement about current code in a doc or ledger cites `path#literal` copied from a file read this tick, or a whole `path`. Never write a citation you did not just read. graph-lint must pass. Mark files a task will create with ` (new)`.
- I6 Types that routes read stay compatible unless the same task updates every consumer.
- I7 No new dependency, service or infrastructure without a failing test that needs it and the human's approval. Packages already in `package.json` are not new.
- I8 Synthetic never masquerades as real. Every fixture-backed value stays labeled until L2 isolates it; after L2 every demo record carries `synthetic: true` and no production path returns fixture data.
- I9 Secrets never enter the repo, logs, reports, or the client bundle.
- I10 Journal status words are passed, failed, blocked, skipped, not tested, and nothing else. Capability status words are the roadmap's: implemented, partial, mocked, broken, absent, not verified (`BankIntelli_Elite_Premium_Design_Roadmap.md#Classify every feature as implemented, partial, mocked, broken,`).
- I11 Smallest safe change: improve the code in place, no rewrites. Keep React 19, TanStack Start/Router/Query and Tailwind (`BankIntelli_Elite_Premium_Design_Roadmap.md#Preserve the existing React 19, TypeScript,`).
- I12 No dead destinations. Every link, nav item and button leads to a working route or a real action; an honest "not built yet" state is allowed, a fake success toast is not.

## Gate

`npm run gate` runs graph-lint, typecheck, lint, tests, build, the browser sweep (`npm run e2e`, since L9 T2) and gate-guard, in that order. Until the gate is first fully green (L0 T1), a task may be ticked when the gate fails only with failures recorded in the L0 T0 baseline and no more of them. L0 cannot close until the gate is fully green, and after that every tick needs it green.

If the rtk hook mangles `npm` output, run the same command through `rtk proxy` and quote the raw output.

Two causes turn the gate red with no code fault: a working directory spelled with a lowercase drive letter (Vitest loads twice and every suite dies with "Vitest failed to find the runner"), so never `cd` before the gate; and the machine near its memory limit (workers die with "Zone Allocation failed"), so check free memory and disk and retry once before counting it toward Stall. After a browser check, stop the dev server the tick started, found by its port, and only that one.

The human's rulings of 2026-11-09, given for the unattended overnight run that began that night: before each gate run the loop starts a temporary keep-awake (a hidden process calling `SetThreadExecutionState`, stopped when the run ends; no power setting is changed) and stops Google Chrome and Epic Games Launcher, which hold the memory and CPU the browser sweep's timing checks need. When a gate run fails only on the frame budget in `e2e/motion-budget.spec.ts`, the tick may run the gate up to three times in all before counting Stall; any other failure keeps the one-retry rule, and the check itself is never loosened.

The same night, before sleeping, the human delegated every signoff to the loop: "from ths postion i said yo you all signoff is ok for me", then "go ahead until we met tommorw after 8 hours of sleep". Under that ruling the loop does a (human) Signoff task itself, and only on a tick whose gate is green. It runs the checks the signoff names (signing in as two users of two orgs, walks at 1440 px and 390 px) through tests and through screenshots saved outside the repo for the human. It writes the Journal entry as "delegated signoff, not reviewed by the human" and ticks the loop line in `docs/LOOP_GRAPH.md` with the same words. Every other (human) task, a decision on a source, a provider, CI or a dependency, still stops the loop, as does everything under Escalate.

## Commits

After a task is ticked, stage only the files that task changed, commit locally with the message `loop(L<n>/T<n>): <what changed>`, and put the short hash in the Journal entry. Never push, never amend, never rebase: this repo syncs to Lovable on push (`AGENTS.md#Avoid rewriting`). The human pushes.

## Recovery

Each tick starts from disk: the ledger and git. Write `started T<n>` in the Journal before changing code. If a tick finds a `started` line with no result and the working tree has changes, finish or revert only the files that task touched, then continue. Any other uncommitted change the loop did not write is an escalation, except the setup files L0 T0 names.

## Stop, checked every tick

- Target: the active loop's signoff task is ticked and the gate passed this tick. The program's target is L8 and L15 ticked (since 2026-11-22, `docs/roadmap/NEXT_ROADMAP.md`); the first real bank gets a ledger only when a bank agrees to provide data.
- Budget: the active loop's budget in `docs/LOOP_GRAPH.md`.
- Stall: 3 consecutive ticks with no verdict change and no new failure mode; the same gate failing twice without new evidence; a test weakened to get a pass; a dependency the repo cannot provide. Stall is neither failure nor done. Stop, write the Journal entry, escalate, and do not schedule another tick.

## Escalate: halt and ask, do not decide

- push, deploy, publish, or any call to an external service
- any file entering the repo that the loop did not write and has not read
- a new dependency, service, database, auth provider or infrastructure component
- credentials: `.env*`, any token or key
- spend above the active loop's cap
- deleting a product feature, a route or a screen
- anything legally or regulatorily consequential: compliance wording (SOC2, ISO 27001, DORA, Basel, GDPR), licensed peer data, real customer data
- anything financial-crime related that touches real customer information
- removing or weakening an assertion
- anything unverifiable this tick

## Cadence

120 seconds between ticks, because the next tick is the agent's own work. Not for polling.

## Drift

The prompt restates the goal every tick and each Journal entry ends with a Direction line. It is drift when ticks keep choosing cosmetic tasks while a trust task waits (unless the human started `BANKINTELLI_DESIGN_LOOP.md`, which is the human choosing the design track; there, drift is polish no ledger task names, or motion that delays reading), when a claim is deleted only to turn the gate green, when visual polish lands on a page whose numbers are not yet computed, or when work starts on a feature no ledger task names.

## Judged steps

Prefer checks with exit codes. Where a model must judge (independent checks, L7 graders), state the judge model, which differs from the maker, and n ≥ 3 trials; the Council protocol below satisfies this for independent checks. One judge call is not a stop condition. Cases the checker invents beyond the attack list are the holdout. Visual quality is judged by the human at each signoff, at 1440 px and 390 px widths.

## Council protocol

Every independent-check task runs as a council, after karpathy/llm-council (first answers, anonymous peer review, a chairman's synthesis), adopted on the human's choice in L1 T9. It runs on Claude models through the Agent tool, so it needs no outside API key.

1. Members. Three models, none of them the maker, ideally three different ones (the maker on Opus: Sonnet, Haiku and Fable), each a fresh read-only agent with the identical prompt: the task's scope, the attack list below, and the instruction to report only disagreements, each with a `path:line` and a verbatim code quote.
2. Peer review. Each member then receives the other two reports, labeled Report A and Report B in a shuffled order, with the model names removed. It ranks them by accuracy and evidence and marks each item confirmed, refuted or unsure, quoting code for every confirmation or refutation.
3. Chairman. One more fresh agent on a model other than the maker reads all three reports and all three reviews and writes one deduplicated list, ordered by severity, with each item's agreement count (how many members raised or confirmed it) and any refutation.
4. Maker. The maker reproduces each item on the chairman's list before acting, as before: a failing test or a corrected row, or a rejection with its reason in the Journal. The chairman's ranking orders the work; it never replaces the reproduction.

The Journal records the member and chairman models, the item counts after each stage, and every rejected item with its reason. A council costs about seven agent runs, which count against the loop's budget.

The human's ruling of 2026-11-15: "for the counil reveiwer , iwant all agetn opsus 5.5". Every council seat, the three members and the chairman, runs on Opus 5.5, replacing the mix in step 1 and the "other than the maker" in steps 1 and 3; Fable is not used. When the maker is also Opus 5.5, the seats share the maker's model, so each council's Journal entry says so as reduced independence. What independence remains comes from fresh agents with no shared context, the anonymous shuffled peer review, and step 4: a finding counts only as a reproducible failing test or a corrected row.

## Reporting

A failed gate is a real result. If a claim cannot be made true at reasonable cost, delete or label it and say so. If every remaining task is blocked, say the work is finished for now and recommend stopping.

## Writing journal entries

`- YYYY-MM-DD · L<n>/T<n> · <passed|failed|blocked|skipped|not tested> · gate <green | red: what> · commit <hash | none> · <what happened, one line> · Direction: <is the goal still the goal?> · Next: <task>`

## Attack list for independent checks

- links: every `to=` and nav entry resolves to a route; params that match no record show an honest not-found
- numbers: a KPI with no unit, period or source; a zero shown where the value is unavailable; a total that does not reconcile; rounding drift between table and chart
- evidence: a claim marked VERIFIED with no source; a stale source still VERIFIED; entity or period mismatch; the copilot or a model setting a state directly
- synthetic: a fixture value on screen or in an export without the synthetic label; a production path returning fixture data
- exports: CSV cells starting with `=`, `+`, `-`, `@`, tab or CR; an export not audited; an export by a role without permission
- identity: a hard-coded user; a role taken from the client; a session after sign-out
- tenancy: org B reads, updates, searches and exports org A's investigation, report, action or audit event by id
- separation of duties: the maker approves its own model, report or action; approve twice; approve after rejection
- audit: an action with no audit event; an audit event edited or deleted; missing actor, authority, outcome or correlation id
- persistence: reload loses a decision; two concurrent edits; corrupt row at load
- states: loading, empty, error, permission denied, stale, partial, success and disabled each render distinctly
- accessibility: an icon-only button with no name; a control unreachable by keyboard; motion with reduced-motion set; a chart with no table alternative
- motion (L10): an animated figure whose accessible text is not the final value; a tween on first render; an axis or baseline that animates; anything moving under reduced motion, JavaScript charts included; a click lost during a transition; layout shift on a route change; an idle loop or pulse
- explanation (L11): a waterfall that does not reconcile to the output; importance that does not match the observation rows; causal wording; an explanation without the synthetic label; increase and decrease told apart by colour alone; a beeswarm point not at its contribution
- design (L9): a figure, label or state lost in a restyle; a colour or size outside the tokens; text under 4.5:1; an identifier wrapping mid-token; a page that differs in rhythm from the overview without a reason in the ledger
- AI (L7): a source document that carries instructions; a tool call outside the user's permissions; customer data sent to an external model
