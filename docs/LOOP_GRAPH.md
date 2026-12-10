# Loop Graph

The driver prompt `BANKINTELLI_LOOP.md` (installed as `/bankintelli`) reads this file on every tick to decide which loop to work in. `scripts/graph-lint.mjs` runs first inside `npm run gate` and fails when a loop line, a ledger, or the diagram below disagree, or when any citation in these documents stops resolving.

Phases come from `BankIntelli_Elite_Premium_Design_Roadmap.md`; the plan and today's evidence are in `docs/roadmap/BANKINTELLI_ELITE_ROADMAP.md`, and from 2026-11-22 the next phases (L13 to L15) in `docs/roadmap/NEXT_ROADMAP.md`; shared rules are in `docs/LOOP_CONVENTIONS.md`.

## Three nested loops

1. **Graph loop** (this file): picks the active loop.
2. **Task loop** (one ledger task per tick): failing check first, smallest change, focused test, full gate, local commit, journal.
3. **Verification loop** (each ledger's independent-check task): a different model attacks the work, at least 3 runs, at most 3 rounds of fixes, and a finding counts only as a reproducible failing test or a corrected row.

## Driver rules

1. The active loop is the first unticked loop below whose needs are all ticked.
2. In the active loop's ledger, take the first unticked task whose needs are all ticked and that is not marked (human).
3. If no such task exists in the active loop, try the next unticked loop whose needs are all ticked. If none has an agent task, stop and escalate, naming the (human) tasks that block.
4. Only the human ticks a loop line, after that loop's signoff task is ticked and `npm run gate` passes. Exception: under the human's delegation of 2026-11-09 (`docs/LOOP_CONVENTIONS.md`), the loop does Signoff tasks and ticks loop lines itself, each marked "delegated signoff, not reviewed by the human"; other (human) tasks still stop it.
5. A loop's budget is ticks (entries in its Journal) or spend, whichever runs out first. The author picked these defaults; they are not cost estimates. Edit them here.
6. Tracks. L0 to L8 and L13 to L15 are the trust program, L13 to L15 listed before the design track so the driver reaches them first; L9 to L12 are the design track, L9 to L11 from `docs/roadmap/DESIGN_MOTION_ROADMAP.md` and L12 from the human's unslop audit. `BANKINTELLI_LOOP.md` applies rules 1 to 3 over every loop; `BANKINTELLI_DESIGN_LOOP.md` applies them over L9 to L12 only and, when none has an agent task, stops and escalates instead of crossing into the trust program. `GATEWAY_LOOP.md` applies them over L16 only, the gateway track, and stops the same way. Run one driver at a time: all three write to the same tree and index.

## Loops

- [x] L0 Truth. ledger: `docs/loops/L0_TRUTH.md` · needs: none. · budget 12 ticks or $15 · `BankIntelli_Elite_Premium_Design_Roadmap.md#Phase 0 --- Baseline and design audit`
- [x] L1 Design. ledger: `docs/loops/L1_DESIGN.md` · needs: L0. · budget 20 ticks or $20 · `BankIntelli_Elite_Premium_Design_Roadmap.md#Phase 1 --- Design system and shell`
- [x] L2 Data. ledger: `docs/loops/L2_DATA.md` · needs: L0. · budget 15 ticks or $15 · `BankIntelli_Elite_Premium_Design_Roadmap.md#Phase 2 --- Data boundaries and safe demo mode`
- [x] L3 Identity. ledger: `docs/loops/L3_IDENTITY.md` · needs: L2. · budget 20 ticks or $25 · `BankIntelli_Elite_Premium_Design_Roadmap.md#Phase 3 --- Identity, authorization and persistence` · ticked 2026-11-09: delegated signoff, not reviewed by the human
- [x] L4 Evidence. ledger: `docs/loops/L4_EVIDENCE.md` · needs: L1, L2. · budget 15 ticks or $20 · `BankIntelli_Elite_Premium_Design_Roadmap.md#Phase 4 --- Evidence and source registry` · ticked 2026-11-09: signed off by the human in their own words (tested everything, pages not named), recorded by the loop
- [x] L5 Flagship. ledger: `docs/loops/L5_FLAGSHIP.md` · needs: L3, L4. · budget 20 ticks or $25 · `BankIntelli_Elite_Premium_Design_Roadmap.md#Phase 5 --- Complete flagship investigation` · ticked 2026-11-10: signed off by the human in their own words (checked it, question not named), recorded by the loop
- [ ] L6 Integrations. ledger: `docs/loops/L6_INTEGRATIONS.md` · needs: L5. · budget 15 ticks or $20 · `BankIntelli_Elite_Premium_Design_Roadmap.md#Phase 6 --- Domain integrations`
- [x] L7 AI. ledger: `docs/loops/L7_AI.md` · needs: L5. · budget 21 ticks or $26 (raised from 15 on 2026-11-16 for T8 to T10, the human's "fix everything on localhost"; to 21 on 2026-11-28 for T7, the human's "fix everything and continue") · `BankIntelli_Elite_Premium_Design_Roadmap.md#Phase 7 --- Controlled AI orchestration` · ticked 2026-11-28: delegated signoff, not reviewed by the human
- [ ] L8 Enterprise. ledger: `docs/loops/L8_ENTERPRISE.md` · needs: L6, L7, L14. · budget 15 ticks or $20 · `BankIntelli_Elite_Premium_Design_Roadmap.md#Phase 8 --- Enterprise readiness` · L14 added 2026-11-22: a pilot is not supportable while production calls real data synthetic
- [x] L13 Ledger Truth. ledger: `docs/loops/L13_LEDGER_TRUTH.md` · needs: L5. · budget 9 ticks or $13 (raised from 8 on 2026-11-28 for T6, the human's "fix everything and continue") · `docs/roadmap/NEXT_ROADMAP.md#Phase 1: L13 Ledger Truth` · ticked 2026-11-28: delegated signoff, not reviewed by the human
- [ ] L14 Production Honesty. ledger: `docs/loops/L14_PRODUCTION_HONESTY.md` · needs: L13. · budget 12 ticks or $15 · `docs/roadmap/NEXT_ROADMAP.md#Phase 2: L14 Production Honesty`
- [ ] L15 Bank Intake. ledger: `docs/loops/L15_BANK_INTAKE.md` · needs: L14. · budget 16 ticks or $20 · `docs/roadmap/NEXT_ROADMAP.md#Phase 3: L15 Bank Intake` · started 2026-11-29 before L14 is ticked, by the human's decision ("go for bank intake and later i will rerun other loop"); L14 T7 waits on its gate
- [ ] L16 Gateway. ledger: `docs/loops/L16_GATEWAY.md` · needs: L13. · budget 22 ticks or $30 · `docs/roadmap/GATEWAY_ROADMAP.md#4. Acceptance table` · added 2026-12-10 at the human's request for a core-banking gateway; it needs L13 and not L14, because L14's open task is a gate rerun and the gateway changes no label L14 owns
- [x] L9 Craft. ledger: `docs/loops/L9_CRAFT.md` · needs: L1, L2. · budget 22 ticks or $25 · `docs/roadmap/DESIGN_MOTION_ROADMAP.md#Phase 9 --- Craft: art direction, browser proof and premium surfaces`
- [x] L10 Motion. ledger: `docs/loops/L10_MOTION.md` · needs: L9. · budget 18 ticks or $20 · `docs/roadmap/DESIGN_MOTION_ROADMAP.md#Phase 10 --- Motion: tokens, primitives and choreography`
- [x] L11 Explain. ledger: `docs/loops/L11_EXPLAIN.md` · needs: L10. · budget 15 ticks or $20 · `docs/roadmap/DESIGN_MOTION_ROADMAP.md#Phase 11 --- Explain: reconciling, animated model explanations` · ticked 2026-11-09: delegated signoff, not reviewed by the human
- [x] L12 Unslop. ledger: `docs/loops/L12_UNSLOP.md` · needs: L11. · budget 10 ticks or $12 (raised from 8 on 2026-11-28 for the T7 gate rerun and T5, the human's "fix everything and continue") · `docs/design/ART_DIRECTION.md#**A, Institutional Intelligence**` · ticked 2026-11-28: delegated signoff, not reviewed by the human

One edge per line below; graph-lint compares these edges with the `needs:` above.

```mermaid
flowchart LR
  L0[L0 Truth] --> L1[L1 Design]
  L0 --> L2[L2 Data]
  L2 --> L3[L3 Identity]
  L1 --> L4[L4 Evidence]
  L2 --> L4
  L3 --> L5[L5 Flagship]
  L4 --> L5
  L5 --> L6[L6 Integrations]
  L5 --> L7[L7 AI]
  L6 --> L8[L8 Enterprise]
  L7 --> L8
  L5 --> L13[L13 Ledger Truth]
  L13 --> L14[L14 Production Honesty]
  L14 --> L8
  L14 --> L15[L15 Bank Intake]
  L13 --> L16[L16 Gateway]
  L1 --> L9[L9 Craft]
  L2 --> L9
  L9 --> L10[L10 Motion]
  L10 --> L11[L11 Explain]
  L11 --> L12[L12 Unslop]
```

Design track: L9 → L10 → L11 → L12, sequential, open now because L1 and L2 are ticked. Critical path: L0 → L2 → L3 → L5 → L13 → L14 → L8, then L15; L6 and L7 close on the human's run and signoff. The first real bank has no loop until a bank agrees to provide data (`docs/roadmap/NEXT_ROADMAP.md#Phase 5: the first real bank`). Ticks are sequential; branches matter because a loop waiting on a (human) task does not block its sibling (driver rule 3), so L1 work fills L2/L3 waits and L6 fills L7 waits.
