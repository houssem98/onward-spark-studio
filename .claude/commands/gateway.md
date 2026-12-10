---
description: run one iteration of GATEWAY_LOOP.md
---
<!-- generated from GATEWAY_LOOP.md · regenerate: node ~/.claude/scripts/loop-prompt.mjs gateway --install -->
Goal: BankIntelli reads core-banking data through one source-independent, read-only gateway contract, proven against Apache Fineract and a second payload format on synthetic data: every amount exact to the minor unit, every record traced to its sync, every failure a named state, every organisation isolated. No test, no claim. Synthetic data is always labeled. No bank's core is connected.

One iteration of the gateway track. Read docs/LOOP_GRAPH.md (driver rules, rule 6), then docs/LOOP_CONVENTIONS.md, then docs/loops/L16_GATEWAY.md.

1. Health: `git status`, the `npm run gate` verdict, L16's ticks and spend against its budget, and Docker stopped (`docker info` fails) unless the task is T3 or T11.
2. Pick L16's task by the graph's driver rules. Stop check per Conventions: Target, Budget, Stall. If one holds, or only (human) tasks remain, write the Journal entry, say which, and do not schedule another tick.
3. Write `started T<n>` in the Journal. Write the task's failing check first, then the smallest change that passes it. One task per tick.
4. Run the task's Evidence command; stop any Fineract instance and Docker before `npm run gate`. Tick the task only on exit 0, with the output quoted in the Journal. Commit locally per Conventions; never push.
5. On T12, run the council per Conventions and fix only what reproduces as a failing test; reject the rest with its reason.
6. Finish the Journal entry: status, gate, commit, what happened, a Direction line, the next task.
7. Escalate per Conventions instead of deciding anything on that list. Next tick in 120 seconds.
