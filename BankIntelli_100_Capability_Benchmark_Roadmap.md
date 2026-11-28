# BankIntelli — 100-Capability Competitor Benchmark & Execution Roadmap

**Repository:** https://github.com/houssem98/onward-spark-studio  
**Scope:** Read-only source inspection of selected high-signal files and repository tree, combined with public vendor information. Not a line-by-line audit, app run, test execution, security test, or competitor hands-on trial. Vendor capability mappings are indicative categories, not feature certifications.

## Executive verdict

BankIntelli is a promising **AI banking intelligence, performance, risk, evidence, and decision-support layer**. It is not currently comparable in production maturity, integrations, proprietary data, validated analytical depth, or enterprise deployment proof to established vendors. Do not position it as a core banking replacement. Win a focused use case by integrating with existing systems and making banking analysis explainable, traceable, configurable, and actionable.

## Competitor key

- **Oracle FS** — Oracle Financial Services; financial services data intelligence, risk, finance, treasury/customer analytics.
- **SAS** — risk analytics, AI/ML, model governance, financial crime analytics.
- **Moody's** — credit/risk data, credit analytics, scenarios and research.
- **Temenos** — core banking and banking platforms.
- **FIS** — banking technology, operational platforms and financial services solutions.
- **Power BI** — general BI, dashboards, data modeling and governed analytics.
- **NICE Actimize** — AML, fraud, transaction monitoring, investigations.
- **Nasdaq Verafin** — financial crime, fraud and AML platform.
- **nCino** — banking workflows, lending and financial institution software.
- **Backbase** — digital banking experience and engagement platform.

## Legend

- BankIntelli status: **Mocked** = fixture/demo data; **Partial** = code or UX foundation but not proven end-to-end production; **Missing/Not proven** = not established by the selected source inspection.
- Priorities: **P0** = trust/data foundations or critical pilot blocker; **P1** = core product capability needed after P0; **P2** = expansion.
- Competitor column names representative strong reference vendor(s), not exhaustive vendor feature claims.

## Master benchmark — 100 capabilities


### 1. Executive & financial intelligence (1–10)
| # | Capability | BankIntelli status | Reference vendors | Priority |
|---:|---|---|---|---|
| 1 | Executive cockpit | Mocked | Oracle FS, Power BI | P0 |
| 2 | Consolidated P&L analytics | Fixture | Oracle FS, SAS | P0 |
| 3 | Balance sheet intelligence | Limited | Oracle FS, SAS | P0 |
| 4 | Income driver decomposition | Missing/weak | Oracle FS | P0 |
| 5 | Revenue attribution | Fixture | Oracle FS, Power BI | P0 |
| 6 | Cost attribution | Weak | Oracle FS, SAS | P1 |
| 7 | Profitability by branch | Not proven | Oracle FS, Power BI | P1 |
| 8 | Profitability by customer | Missing | Oracle FS, Moody's | P1 |
| 9 | Profitability by product | Missing/weak | Oracle FS, Moody's | P1 |
| 10 | Executive decision briefing | Partial concept | Oracle FS, SAS, Power BI | P1 |

### 2. Performance & benchmarking (11–20)
| # | Capability | BankIntelli status | Reference vendors | Priority |
|---:|---|---|---|---|
| 11 | KPI framework | Static/fixture | Oracle FS, Power BI | P0 |
| 12 | KPI definition registry | Missing Studio | Oracle FS, Power BI | P0 |
| 13 | KPI calculation lineage | Partial | Oracle FS, SAS | P0 |
| 14 | Period-over-period analysis | Limited | Power BI, Oracle FS | P0 |
| 15 | Budget vs actual | Not proven | Oracle FS, Power BI | P1 |
| 16 | Forecast vs actual | Missing | SAS, Oracle FS | P1 |
| 17 | Peer benchmarking | Synthetic | Oracle FS, Moody's | P0 |
| 18 | Branch ranking | Limited | Power BI, SAS | P1 |
| 19 | Department ranking | Limited | Power BI, Oracle FS | P1 |
| 20 | KPI anomaly detection | Not production-proven | SAS, Oracle FS | P1 |

### 3. Credit & lending intelligence (21–30)
| # | Capability | BankIntelli status | Reference vendors | Priority |
|---:|---|---|---|---|
| 21 | Credit portfolio overview | Mocked | Moody's, SAS | P0 |
| 22 | Loan-level drilldown | Not proven | SAS, Moody's | P0 |
| 23 | Delinquency monitoring | Weak | SAS, Moody's | P0 |
| 24 | NPL analytics | Synthetic/limited | SAS, Moody's | P0 |
| 25 | Vintage analysis | Missing | SAS, Moody's | P1 |
| 26 | Credit migration analysis | Missing | SAS, Moody's | P1 |
| 27 | Early-warning signals | Missing/weak | SAS, Moody's | P0 |
| 28 | Concentration risk | Partial concept | Moody's, SAS | P1 |
| 29 | ECL / IFRS 9 methodology & calculation | Not proven | Moody's, SAS | P0 |
| 30 | Credit stress testing | Missing | Moody's, SAS | P1 |

### 4. Financial crime, fraud & AML (31–40)
| # | Capability | BankIntelli status | Reference vendors | Priority |
|---:|---|---|---|---|
| 31 | Alert monitoring | Mocked | NICE Actimize, Verafin | P0 |
| 32 | Transaction monitoring engine | No validated engine | NICE Actimize, Verafin | P0 |
| 33 | AML rules engine | Not proven | NICE Actimize, SAS | P0 |
| 34 | Fraud detection models | Not proven | Verafin, NICE Actimize | P0 |
| 35 | Customer risk scoring | Weak | NICE Actimize, SAS | P1 |
| 36 | Entity resolution | Missing/weak | NICE Actimize, Verafin | P1 |
| 37 | Case management | Partial demo | NICE Actimize, Verafin | P0 |
| 38 | Evidence management | Partial | NICE Actimize, Verafin | P0 |
| 39 | False-positive analytics | Missing | NICE Actimize, Verafin, SAS | P1 |
| 40 | SAR/STR workflow support | Not proven | NICE Actimize, Verafin | P1 |

### 5. Data intelligence & governance (41–50)
| # | Capability | BankIntelli status | Reference vendors | Priority |
|---:|---|---|---|---|
| 41 | Data catalog | Mocked | Oracle FS, SAS | P0 |
| 42 | Data dictionary | Incomplete | Oracle FS, SAS | P0 |
| 43 | Business glossary | Missing | Oracle FS, SAS | P1 |
| 44 | Automated lineage | Illustrative | Oracle FS, SAS | P0 |
| 45 | Data quality rules | Mocked | Oracle FS, SAS | P0 |
| 46 | Quality monitoring | Partial/demo | Oracle FS, SAS | P0 |
| 47 | Data ownership & stewardship | Missing | Oracle FS, SAS | P1 |
| 48 | Data access approval controls | Trust gap documented | Oracle FS, SAS | P0 |
| 49 | Dataset certification | Demo/hard-coded elements | Oracle FS, SAS | P0 |
| 50 | Data reconciliation | Not sufficiently implemented | Oracle FS, SAS | P0 |

### 6. AI & model intelligence (51–60)
| # | Capability | BankIntelli status | Reference vendors | Priority |
|---:|---|---|---|---|
| 51 | Model inventory | Fixture | SAS, Oracle FS | P0 |
| 52 | Model versioning | Partial | SAS | P0 |
| 53 | Model validation workflow | Partial/demo | SAS | P0 |
| 54 | Model risk classification | Weak | SAS | P1 |
| 55 | Drift monitoring | Mocked | SAS | P0 |
| 56 | Performance monitoring | Mocked | SAS | P0 |
| 57 | Explainability | Partial foundation | SAS, Moody's | P1 |
| 58 | Bias/fairness monitoring | Missing | SAS | P1 |
| 59 | Model approval/rejection controls | Trust gap documented | SAS | P0 |
| 60 | Model rollback | Not proven | SAS | P1 |

### 7. Investigations & actions (61–70)
| # | Capability | BankIntelli status | Reference vendors | Priority |
|---:|---|---|---|---|
| 61 | Investigation creation | Demo/partial | NICE Actimize, Verafin, SAS | P0 |
| 62 | Finding generation | Demo | NICE Actimize, SAS | P0 |
| 63 | Evidence attached to finding | Partial | NICE Actimize, Verafin | P0 |
| 64 | Finding owner assignment | Partial | NICE Actimize, Verafin, nCino | P1 |
| 65 | Action tracking | Partial | NICE Actimize, nCino, SAS | P0 |
| 66 | Deadlines / SLA | Missing/weak | NICE Actimize, nCino | P1 |
| 67 | Escalation workflow | Missing | NICE Actimize, nCino | P1 |
| 68 | Independent reviewer | Partial | NICE Actimize, SAS | P0 |
| 69 | Closure validation | Weak | NICE Actimize, SAS | P1 |
| 70 | Outcome measurement | Missing | Oracle FS, SAS | P1 |

### 8. Reporting & regulatory intelligence (71–80)
| # | Capability | BankIntelli status | Reference vendors | Priority |
|---:|---|---|---|---|
| 71 | Report generation | Partial | Oracle FS, SAS, Power BI | P0 |
| 72 | Report templates | Limited | Oracle FS, Power BI | P1 |
| 73 | Frozen report snapshots | Demo foundation | Oracle FS, SAS | P0 |
| 74 | Report reviewer workflow | Partial/demo | Oracle FS, SAS | P0 |
| 75 | Approval/sign-off | Partial; production unproven | Oracle FS, SAS | P0 |
| 76 | Regulatory reporting | Not proven | Oracle FS, FIS, specialist RegTech | P1 |
| 77 | Regulatory change monitoring | Missing | Specialist RegTech | P1 |
| 78 | Export governance | Trust gap documented | Oracle FS, SAS, Power BI | P0 |
| 79 | Scheduled reports | Missing/weak | Oracle FS, Power BI | P1 |
| 80 | Audit-ready report history | Partial | Oracle FS, SAS | P0 |

### 9. Customization & integrations (81–90)
| # | Capability | BankIntelli status | Reference vendors | Priority |
|---:|---|---|---|---|
| 81 | Multi-bank tenant architecture | Foundation, unverified | Oracle FS, Temenos, FIS | P0 |
| 82 | Organization configuration | Missing/limited | Oracle FS, SAS | P1 |
| 83 | Role configuration | Partial | Oracle FS, SAS | P0 |
| 84 | Dashboard builder | Missing | Power BI, Oracle FS | P1 |
| 85 | Metric builder | Missing | Power BI, Oracle FS | P1 |
| 86 | Workflow builder | Missing | nCino, NICE Actimize, Oracle FS | P1 |
| 87 | Connector framework | Limited | Oracle FS, Temenos, FIS | P0 |
| 88 | Core banking integration | Not proven | Temenos, FIS | P0 |
| 89 | Warehouse integration | Not proven | Oracle FS, SAS, Power BI | P0 |
| 90 | APIs / webhooks | Not proven enterprise-complete | Temenos, FIS, Backbase | P1 |

### 10. Enterprise security & operational readiness (91–100)
| # | Capability | BankIntelli status | Reference vendors | Priority |
|---:|---|---|---|---|
| 91 | RBAC | Foundation; gaps documented | Oracle FS, SAS, NICE Actimize | P0 |
| 92 | Tenant isolation | Unverified | Enterprise deployment standard | P0 |
| 93 | Maker-checker / separation of duties | Gaps documented | Enterprise deployment standard | P0 |
| 94 | Immutable audit trail | Not established | Enterprise deployment standard | P0 |
| 95 | SSO / enterprise identity | Not proven | Enterprise deployment standard | P0 |
| 96 | Encryption & key management | Not verified | Enterprise deployment standard | P0 |
| 97 | Data residency controls | Not proven | Enterprise deployment standard | P0 |
| 98 | Disaster recovery | Not proven | Enterprise deployment standard | P0 |
| 99 | Security testing & remediation | Incomplete proof | Enterprise deployment standard | P0 |
| 100 | Monitoring, SLA, incident response | Not enterprise-proven | Enterprise deployment standard | P0 |

## Competitor-by-competitor positioning

| Competitor | Product strength (reference category) | BankIntelli currently | Strategic approach |
|---|---|---|---|
| Oracle Financial Services | Purpose-built finance, customer, treasury, risk analytics; packaged models/use cases | UX concept, mock data, limited source connector | Compete with lightweight, modular implementation, regional coverage, AI-to-action workflow—not breadth |
| SAS | Advanced analytics, risk/ML, model lifecycle and financial crime analytics | Model and analytics UI foundations; not validated | Evidence-backed banking insights and easier business-user experience |
| Moody's Analytics | Credit/risk data, methodologies, scenario and analytical products | Synthetic portfolio and early credit features | Combine bank internal data with local/regional data; don't claim proprietary Moody's-like coverage |
| Temenos | Core banking platforms and banking operational capabilities | Not a core processor | Integrate above/alongside core; analyze operations, not replace ledger |
| FIS | Broad financial institution technology and operational platforms | Analytics-first prototype | Connect to systems; focus on cross-system intelligence |
| Microsoft Power BI | BI, visual analytics, data modeling, broad ecosystem | Banking dashboard concept | Win through banking semantics, automatic investigation, evidence, approvals and action—not charts alone |
| NICE Actimize | AML/fraud monitoring and investigations | Demo alerts/cases | Avoid claiming detection efficacy until live data, model/rule validation, and controls exist |
| Nasdaq Verafin | Financial crime analytics and investigation suite | Demo workflow | Build integration and case-management value before attempting production detection |
| nCino | Lending and bank workflow software | Investigation/management workflow concept | Focus on intelligence-driven workflows rather than duplicating lending workflow suites |
| Backbase | Digital banking engagement/channel platform | Internal bank intelligence | Not a direct channel rival; potential integrations and shared workflow/AI overlap |

## Exact repository findings captured from prior/current source review

These are code/document findings, not newly reproduced runtime defects. The selected review did not run a build, unit tests, browser tests, Supabase live checks, or a penetration test.

| Finding | Repository evidence | Action required |
|---|---|---|
| Main domains use synthetic fixtures | `src/data/finance.ts`, `src/data/datasets.ts`, `src/repo/demo.ts`; capability matrix marks overview/performance/credit/crime/data/models/investigations as mocked | Replace fixture-backed data with verified ingestion for one use case first; keep synthetic mode visibly separated |
| Production repo incomplete | `src/repo/production.ts` contains `notConfigured` methods for multiple finance, credit, crime, dataset, model and review functions | Map every repo method to backend table/RPC; remove placeholder returns; integration tests per method |
| No full-bank data integration demonstrated | `/api/tn-banks` public filing connector is not a core banking integration | Build connector framework; prototype with safe, permissioned bank test data; validate mapping and reconciliations |
| Evidence/lineage remains incomplete | `src/routes/data.tsx`, `src/lib/copilot.ts`; lineage described as illustrative | Generate lineage from ingestion/query metadata; block unsupported Verified status |
| Model governance controls incomplete | `src/routes/models.$id.tsx`, `src/repo/demo.ts`; documented F2/F6/F8 | Real actor identity; role-based independent validation; state preconditions; append-only audit events |
| Data-access approvals have trust gaps | `src/routes/data.tsx`; documented F9 | Server-enforced authorization and separation of requester/approver; negative tests |
| Investigation wizard copies sample findings | `docs/audit/TRUST_FINDINGS.md` F4 remains open | Generate findings from the specific query and data; never inherit irrelevant template findings; tests |
| Case-note role/identity trust issue | `src/routes/crime.$id.tsx`; documented F10 | Role must derive server-side from authenticated identity; audit actor and event |
| In-memory/demo state | `src/repo/demo.ts`; documented F7 | Persistent backend with tenant scoping and transactional state transitions |
| Audit coverage gaps | `src/repo/demo.ts`, audit page and documented F8/F15/F35 | Central audit service; instrument all mutations, approvals, exports, model version changes; prove completeness |
| Reports partially implemented | `src/routes/reports.$id.tsx`, `src/lib/report.ts`, `src/lib/review.ts`; production reviews/versions not established | Persist immutable snapshots, reviewer identity, approval/rejection, comments, version history, permissioned exports |
| Calculations/data-quality defects are documented history | Capability/trust docs contain past calculation issues; some are marked fixed, some council reopened and later fixed | Re-run tests and probe zero-data/empty/invalid cases; do not treat old finding list as current runtime proof |
| Visual quality not same as functionality | `docs/audit/VISUAL_BASELINE.md` | UX pass after trust/data vertical slice; instrument accessibility, responsive layouts, error/loading/empty states |
| Integration/source health limited | `src/routes/sources.tsx`, `/api/sources`; `src/routes/tn-banks.tsx` | Add connector status, scheduling, retries, secrets, schema drift, reconciliation, freshness SLA and alerting |
| Enterprise security not demonstrated | Supabase migrations/auth foundations exist but do not establish security maturity | Threat model, server-side permission tests, tenant boundary tests, SSO, encryption, key lifecycle, residency, backup/restore and independent security review |

## What to build first: gated roadmap

### Gate 0 — Trust and safety foundation (P0)
- Resolve all remaining high-severity trust findings; re-audit open items rather than assuming documented fixes persist.
- Actor identity must come from server-verified authentication, never client-provided names/roles.
- Enforce separation of duties for approvals, model promotion, investigations, dataset access, and report sign-off.
- Ensure tenant scope is enforced server-side and at database level; test cross-tenant access denial.
- Make audit trail append-only and complete for mutations, approvals, model version switches, and exports.
- Remove hard-coded certification, validations, and unsupported evidence states.
- Add negative tests for unauthorized actions and forged identities.
**Exit criteria:** no open high/critical trust findings; every mutation has authorization, identity, audit, and persistence tests; independent reviewer validates.

### Gate 1 — One real-data vertical slice (P0)
Choose one pilot use case: **Finance KPI variance investigation**.
- Import a bank-approved, anonymized/synthetic-to-real test dataset using one connector.
- Data source → mapping → validation → reconciliation → metric calculation → KPI anomaly/variance → explanation → citations/evidence → investigation → reviewer → report.
- Store source references, data timestamps, transformations, metric definitions and calculation traces.
- Add freshness, missingness, reconciliation failures and unavailable-value states.
- Add retry/idempotency and ingestion observability.
**Exit criteria:** figures reconcile to agreed source; every generated claim is source-linked; no false verified labels; deterministic calculation tests; end-to-end test and user acceptance sign-off.

### Gate 2 — Banking intelligence engine (P1)
- Financial variance waterfall and driver decomposition.
- Branch/department/product/segment drilldowns.
- Peer comparison using clearly licensed and normalized datasets.
- Trend and anomaly detection with baselines, confidence and false-alert evaluation.
- Forecast and scenario analysis with assumptions visible.
- Copilot tool calling restricted to authorized data and validated calculations.
**Exit criteria:** benchmarked against analyst-created test cases, measurable accuracy and abstention behavior, complete provenance.

### Gate 3 — BankIntelli Studio customization (P1)
Build bank-admin configuration, not merely editable UI settings:
1. Organization Studio — entity, subsidiary, department, branch hierarchy, fiscal calendar, currency.
2. Access Studio — roles, scopes, duties, policies, approval matrix.
3. Metric Studio — definitions, formulas, dimensions, units, owner, effective dates, versioning.
4. Dashboard Studio — drag/drop layouts, saved views, role templates.
5. Data Studio — connectors, mapping, validation, ownership, quality rules, lineage.
6. Risk Studio — thresholds, alert policies, scenarios, risk appetite settings.
7. Workflow Studio — stages, assignments, SLA, escalations, approvals.
8. AI Studio — model/provider choice, prompts, allowed tools, evidence thresholds, evaluation suites, rollout controls.
9. Report Studio — templates, sections, schedules, reviewer/signoff, frozen snapshots.
10. Governance Studio — policies, retention, audit/export restrictions.
**Non-negotiable:** config versions, audit, approvals, rollback, tenant isolation, effective dates, and impact previews. Configuration must not silently rewrite historic reports.

### Gate 4 — Operational workflows (P1)
- Action Center: owner, due date, severity, SLA, escalation, evidence, status, completion review.
- Investigation lifecycle with independent review and closure criteria.
- Report review, comments, approval/rejection, and immutable versions.
- Notifications, assignment, reminders, and escalation logs.
- Track outcome/ROI of actions.

### Gate 5 — Expand modules only after the pilot (P2)
- Credit early-warning and portfolio migration.
- Financial crime data ingestion/case-management (do not claim detection until model/rules evaluated).
- Treasury/ALM/liquidity analytics.
- Customer/product profitability.
- Regulatory intelligence and reporting.
- Forecasting/scenario lab.
- Internal audit and model risk management expansion.

### Gate 6 — Enterprise pilot and deployment readiness (P0 before confidential data)
- SSO and identity-provider integration.
- Tenant isolation testing and access reviews.
- Encryption in transit/at rest; key and secret management.
- Data residency and retention policies.
- Logging, monitoring, alerting, incident response.
- Backup, restore and disaster-recovery rehearsal.
- Independent penetration/security review and remediation.
- Deployment runbook, SLA, support, change management, rollback.
- Pilot ROI, quality metrics, documented limitations.

## Suggested execution order (Claude Code loops)

| Loop | Goal | Primary output | Gate |
|---|---|---|
| L0 | Repository baseline & evidence inventory | Findings ledger with file/line, repro, risk | No invented assumptions |
| L1 | Close remaining trust findings | Code + tests + audit evidence | All P0 trust issues fixed |
| L2 | Production repository completion | Method map, migrations/RPC, integration tests | No `notConfigured` for pilot paths |
| L3 | Connector framework | Connector contract, secrets, mapping, retries, monitoring | Source data successfully ingested |
| L4 | Finance KPI vertical slice | End-to-end calculation + evidence + investigation + report | Reconciles with source |
| L5 | AI grounded explanation | Tool access, citations, evaluation dataset, abstention | Accuracy/provenance thresholds pass |
| L6 | Studio v1 | Metric/dashboard/access/workflow configuration with versioning | Config isolation and rollback tests |
| L7 | Action Center & approvals | SLA, owner, reviewer, audit, notifications | End-to-end workflow test |
| L8 | Pilot hardening | Security, operations, UX, performance, recovery | Pilot readiness checklist signed |

## Claude Code master prompt (paste into Claude Code)

```text
You are the lead engineer and independent quality auditor for BankIntelli, a banking intelligence web application in this repository. Your task is to execute the roadmap incrementally and prove changes; do not merely produce plans or cosmetic UI.

NON-NEGOTIABLE:
- Do not invent implementation status, tests, integrations, security guarantees, bank data, or vendor facts.
- Inspect the actual current code before editing. The docs may be stale.
- Keep demo/synthetic data unmistakably separated from production data.
- Never mark evidence VERIFIED unless the evidence policy and underlying source support it.
- Enforce identity, roles, tenant boundaries, approval duties and audit server-side, not via client state.
- Do not approve the requester’s own access request or allow unsafe model promotion.
- Avoid breaking existing routes or workflows; write tests for each behavioral change.
- No large rewrite, dependency addition, or broad styling-only task without a justification.
- Never silently fake a connector, persistence, validation, lineage, or AI capability.

EXECUTION LOOP:
1. Read README, capability matrix, trust findings, visual baseline, roadmap, package scripts, repo types/demo/production/queries, migrations, and all affected routes.
2. Reconcile the documented findings with actual code. Label each finding CONFIRMED, FIXED, NOT REPRODUCED, STALE, or NEEDS RUNTIME PROOF, with file/line and evidence.
3. Select the highest-priority, smallest coherent vertical slice. State scope and acceptance criteria in a markdown task file before implementation.
4. Implement the slice fully, including backend/database authorization and tenant scoping where relevant, UX states, error handling, telemetry/audit, and migration if required.
5. Add tests: unit, integration, authorization-negative tests, tenant-boundary tests, and route/UI tests as applicable. Do not weaken existing tests to pass.
6. Run the relevant tests, typecheck, lint, and build commands that actually exist in package.json. Record exact command and result. If unable to run, say NOT RUN and why.
7. If browser UI changes, use Playwright if configured; test desktop and mobile viewport, loading/error/empty/success states, keyboard/accessibility basics, and console/network errors. Record results; do not claim screenshots/tests that weren't produced.
8. Update the capability matrix, trust findings, roadmap, and changelog with evidence. Keep unresolved items explicit.
9. Review your own diff for security, data integrity, false claims, regressions, tenant leakage, race conditions, missing audit events, and inaccessible controls.
10. Commit only if requested. Never push/deploy or alter production data without explicit authorization.

ROADMAP GATES:
Gate 0: close high-severity trust issues (identity, maker-checker, access approvals, audit completeness, tenant isolation, false evidence states).
Gate 1: build one real-data finance KPI vertical slice from ingestion/mapping/validation/reconciliation through calculations, evidence citations, investigation, independent review and frozen report.
Gate 2: add financial driver decomposition, peer/branch/department comparisons, anomaly detection and scenario analysis with evaluation.
Gate 3: BankIntelli Studio v1 for org/access/metrics/dashboards/data/workflows/AI/reports/governance. Config must be versioned, tenant-isolated, approved, auditable, previewable and rollbackable.
Gate 4: action center, SLA, assignment, escalation, review, closure and outcome tracking.
Gate 5: expand credit, AML/fraud, treasury/ALM, customer profitability, regulatory and forecasting only after the first slice is proven.
Gate 6: enterprise pilot hardening: SSO, secrets, encryption, residency, monitoring, backup/restore, incident response, security review, remediation, runbooks and measured pilot ROI.

START NOW:
Perform Gate 0 read-only verification against the current branch. Produce a file-by-file prioritized defect ledger, verify the remaining trust findings, and identify exact acceptance tests. Then implement ONLY the first highest-priority trust fix that can be safely completed as a coherent slice. Do not move to subsequent gates until the current gate's tests and evidence are complete. At the end report: files changed, behavior changed, migration notes, tests run (exact command/output summary), tests not run, known risks, findings ledger status, and next smallest task.
```

## Proposed first pilot use case

**Finance KPI variance investigation:** The platform ingests an agreed dataset, reconciles it, detects a significant change in a KPI, decomposes the drivers, compares against a peer/period, explains with evidence, creates an investigation and action, then produces a reviewed immutable report. This is a much stronger bank demo than a broad set of fixture dashboards.

## Source links (public references)

- Oracle FS Data Intelligence (analytics-ready financial services models, packaged analytics, AI assistant, customer/treasury use cases): https://www.oracle.com/europe/financial-services/banking/data-intelligence/
- Oracle Treasury Analytics datasheet: https://www.oracle.com/it/a/ocom/docs/industries/financial-services/fs-treasury-analytics-ds.pdf
- Oracle Customer Analytics datasheet: https://www.oracle.com/it/a/ocom/docs/industries/financial-services/fsdi-customer-analytics-ds.pdf
- Banking BI vendor overview (secondary buyer guide): https://www.finantrix.com/buyer-guides/financial-bi-dashboarding-bank-executives
- Core banking category overview (secondary guide): https://crassula.io/solutions/core-banking/guides/banking-software/
- Financial crime vendor comparison (secondary article): https://complead.ai/blog/best-aml-software-for-banks
- 2025 risk technology category reference: https://www.oracle.com/a/ocom/docs/gated/fs-chartis-risktech100-2025-report.pdf
- BankIntelli repository: https://github.com/houssem98/onward-spark-studio
- Capability matrix: https://github.com/houssem98/onward-spark-studio/blob/main/docs/audit/CAPABILITY_MATRIX.md
- Trust findings: https://github.com/houssem98/onward-spark-studio/blob/main/docs/audit/TRUST_FINDINGS.md
- Visual baseline: https://github.com/houssem98/onward-spark-studio/blob/main/docs/audit/VISUAL_BASELINE.md
- Production adapter: https://github.com/houssem98/onward-spark-studio/blob/main/src/repo/production.ts

## Caveat
The benchmark is a strategic planning instrument, not a validated procurement scorecard. BankIntelli statuses reflect source/document review context and have not been retested by running the current repository in this session. Competitor capabilities require individual product documentation, demos, licensing, region, and deployment verification before claims are made in sales material.

## 11. Six flagship products to prioritize

Do not build all 100 capabilities in parallel. Deliver complete connected vertical slices:
1. Executive Intelligence: validated KPIs, drilldowns, variance/driver analysis, benchmark context, evidence-backed briefing, frozen report.
2. Data Trust Engine: source health, schema validation, quality, reconciliation, lineage, certification and replay.
3. Credit Intelligence: exposure, delinquency/NPL, concentration, vintage, migration, early warning; implement IFRS 9 only with defined and validated methodology.
4. Risk & Investigation: alert ingestion, evidence, case lifecycle, reviewer, assignment, action tracking and outcome.
5. AI & Model Governance: model inventory, immutable versions, validation, approvals, monitoring, explainability, incidents and rollback.
6. BankIntelli Studio: organization, users/roles, dashboards, metrics, data, risk policies, workflows, AI, reports and governance configuration with versioning and approvals.

## 12. Module acceptance requirements

### Executive Intelligence
- Every KPI has formula, unit, period, source, last-refresh, completeness and calculation trace.
- Drilldown reproduces the displayed total from underlying rows.
- Variance decomposition reconciles to the total difference; unsupported causes are labeled hypotheses.
- Benchmarks include provider, as-of date, definition and comparability limitations.
- AI explanations link to verified calculation/evidence IDs; unanswered questions remain explicitly unresolved.
- Report snapshots are immutable and auditable.

### Data Trust Engine
- Connectors report last success, failure, freshness, schema version and checkpoint.
- Data validation supports null, duplicate, domain, range, referential and business-rule checks.
- Reconciliation differences are visible and cannot be silently waived.
- Lineage links source → transformation → semantic metric → report/answer.
- Unknown or stale data cannot silently become zero or a positive status.
- Certification is a real policy-controlled state transition with actor, rationale and evidence.
- Reprocessing is idempotent and can replay a failed batch safely.

### Credit Intelligence
- Clearly defined loan/portfolio fields and aggregation logic.
- Reconciled outstanding balance and arrears totals.
- DPD buckets and migration analysis based on dated snapshots.
- Concentration calculations by defined dimensions.
- Early-warning signals disclose thresholds, inputs and limitations.
- Stress scenarios expose assumptions and calculations.
- IFRS 9 calculations are blocked from production use until methodology, validation and governance are approved.

### Risk & Investigation
- Alert source identity and ingestion provenance are retained.
- Cases never inherit unrelated case findings by accidental shared state.
- Evidence attachments are access-controlled, versioned, and attributable.
- Actor identity and roles derive from authenticated server-side identity, not UI state.
- Maker-checker and independent-review policies are server-enforced.
- Closure requires authorized disposition and recorded rationale.
- Export permissions and export audit records are mandatory.

### AI & Model Governance
- Model inventory fields, owner, purpose, risk tier, status and versions persist.
- Production approval cannot be self-approved or bypassed.
- Monitoring values are derived from actual evaluations, not fixtures presented as live.
- Missing evaluation data renders as unavailable/unknown, not green.
- Rollback and model incident records are auditable.

### BankIntelli Studio
- Tenant configuration is isolated, validated, versioned and persisted.
- Draft → validation → approval → publish → rollback lifecycle is enforced server-side.
- Configuration changes never silently rewrite historical reports or decisions.
- Configuration changes produce an auditable diff.
- A bank admin can test a draft configuration in a preview before publishing.

## 13. Recommended 90-day execution sequence

Planning estimate, not a delivery guarantee. Re-scope based on the team's actual capacity and dependencies.

### Days 1–15: Trust and persistence hardening
- Reproduce and close documented high-severity trust findings.
- Enforce actor identity, tenant scoping, permissions and maker-checker on server-side actions.
- Eliminate hard-coded VERIFIED/certified/validation outcomes.
- Fix investigation cross-contamination and state drift.
- Audit all exports and sensitive actions.
- Add regression tests for every repaired finding.

Exit gate: no known critical/high trust defect remains open without an explicit documented risk acceptance; authorization tests cover denied as well as allowed cases.

### Days 16–30: Data vertical slice
- Select one narrow finance use case and a synthetic or properly authorized dataset.
- Implement CSV upload, schema mapping, validation, deduplication, ingestion job status and error handling.
- Normalize into a versioned semantic model.
- Implement reconciliation checks and source lineage.
- Create KPI definitions and calculations.
- Add tenant-aware persistence and access controls.

Exit gate: reload persistence, source-to-KPI traceability, reconciliation and permission tests all pass; no metric is displayed as verified without evidence.

### Days 31–45: Executive Intelligence MVP
- Ship 8–12 genuinely calculated executive metrics.
- Add period comparison and reconciled driver decomposition.
- Add drilldown from KPI to contributing records.
- Show freshness, source, definitions, units and missing-data states.
- Generate AI explanations using only authorized evidence and calculations.
- Freeze and audit exported report snapshots.

Exit gate: a user can ask one supported performance question and reproduce the answer from source records and calculations.

### Days 46–60: Workflow and investigation vertical slice
- Convert a supported KPI exception into a case.
- Add assignment, notes, evidence, review, approval, action and closure states.
- Enforce authorization and separation of duties server-side.
- Audit all transitions and exports.
- Prevent case/alert state divergence.

Exit gate: one end-to-end workflow works across reloads, and policy-denied transitions are proven by automated tests.

### Days 61–75: Bank configuration foundation
- Implement tenant organization settings and RBAC configuration.
- Implement configurable KPI definitions and dashboard layout for one module.
- Add config version, validation, preview, approval, publication and rollback.
- Add audit diff and test bank-to-bank configuration isolation.

Exit gate: tenant A's configuration cannot affect tenant B; published configuration changes are traceable and rollback works.

### Days 76–90: Pilot readiness and measured proof
- Build a bank pilot environment using synthetic or properly authorized data.
- Conduct role/tenant security tests, performance checks, accessibility and UI regression.
- Evaluate AI answers against a documented gold set, including unanswerable questions.
- Record calculation accuracy, citation coverage, unsupported-claim rate, permission failures and latency.
- Prepare deployment, backup/restore, incident, monitoring and pilot documentation.
- Present results and limitations honestly to a prospective bank.

Exit gate: a narrowly scoped pilot is ready only when its acceptance tests, security review, data handling and operational procedures pass. This does not imply broad production certification.

## 14. Suggested measurable product evaluation metrics

| Metric | Definition | Initial target for a scoped pilot |
|---|---|---|
| Calculation reconciliation | KPI value agrees with source-derived recomputation | 100% for included KPI calculations |
| Evidence coverage | Claims requiring evidence have traceable sources | 100% of factual numeric claims in pilot answers |
| Unsupported-claim rate | Material claims unsupported by allowed evidence | 0 tolerated in approved critical workflows; measure on test set |
| Citation correctness | Citation points to evidence that supports the claim | 100% for pilot acceptance set |
| Freshness disclosure | Stale data is clearly identified | 100% of stale-source scenarios |
| Authorization enforcement | Forbidden action denied server-side | 100% of defined negative permission tests |
| Tenant isolation | Cross-tenant reads/writes denied | 100% of isolation tests |
| Workflow audit coverage | Required transitions have actor, time, decision and audit record | 100% for in-scope actions |
| AI answerability | Answer vs abstain decisions match expected policy | Establish baseline; set domain-specific target before pilot |
| Repeatability | Same inputs and version yield reproducible deterministic calculations | 100% for calculations; document AI variability |
| Latency | Response time measured by stage and workload | Set target after representative load testing |
| Recovery | Backup restore and connector replay succeed | Demonstrated in pilot rehearsal |

Targets are proposed acceptance criteria, not current achieved scores.

## 15. Recommended pilot use case and demo script

### Pilot: Executive performance variance investigation
Use a synthetic or authorized dataset with realistic branches, departments, product lines and periods.

1. Executive opens dashboard and sees one KPI flagged with its period and source freshness.
2. User opens the KPI definition and calculation trace.
3. User compares the current period to the previous period and budget, where budget data exists.
4. User drills into contributing branches/products and verifies the contributions reconcile to the overall change.
5. User asks the AI to explain the change; it returns only evidence-supported facts and explicitly states gaps.
6. User converts a verified finding into an investigation.
7. Case owner is assigned; a reviewer independently reviews the finding.
8. An action is recorded, approved when policy requires, and tracked to closure.
9. User generates a frozen report with sources, calculations, timestamps and version.
10. Auditor reviews the complete event trail and reproduces the calculation.

This single scenario is more persuasive than a wide feature tour because it demonstrates data ingestion, calculations, AI grounding, authorization, workflow and audit in one path.

## 16. Claude Code execution guardrails

- Read the existing repo and roadmap before modifying anything; don't overwrite work blindly.
- Create an inventory of relevant routes, components, repository adapters, migrations, tests and docs.
- Treat existing audit findings as hypotheses until reproduced.
- Do not fabricate integrations, data, tests, security controls, metrics or vendor capabilities.
- Keep demo data clearly labeled; never let demo state appear as production evidence.
- Prefer server-side authorization and validated state transitions over UI-only gating.
- Add failing regression tests first for reproduced defects, then fix and retest.
- Build small vertical slices; do not mass-generate placeholder pages to satisfy capability counts.
- Run lint, typecheck, unit/integration tests, and Playwright only where configured; report exact commands and results.
- If an external service, secret, schema, bank data or runtime is unavailable, document the blocker and leave the feature explicitly incomplete.
- Update capability matrix and trust findings only with evidence.

## 17. Recommended positioning statement

**BankIntelli is a configurable banking intelligence platform that turns bank data into explainable performance, credit and risk insights—and converts verified findings into governed decisions and actions.**

Start with executive performance intelligence and evidence-backed investigations. Expand into credit, financial crime, model governance and Studio after the first vertical slice is demonstrably reliable.

## 18. Limitations of this benchmark

- This is a source-level review of selected repository files and the project’s documented audit findings, not a fresh complete local execution or line-by-line audit.
- Vendor comparisons are high-level market positioning. Product editions, modules, deployments and current feature availability differ; confirm against current official vendor documentation and sales/technical materials before using the matrix in external pitches.
- Capability labels and maturity assessments are judgmental; they are not independent scores, certification, or a live competitive test.
- Priorities and timeline are recommendations, not guaranteed estimates.
