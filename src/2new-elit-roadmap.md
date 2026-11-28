
Check github repo for our product and give world class integration bank setup
BankIntelli: world-class bank integration and onboarding architecture
I checked the current main branch of houssem98/onward-spark-studio, including its repository adapters, data contracts, application state, routes, build configuration and demo datasets.

My assessment: the frontend has a useful foundation for a bank onboarding experience, but the production integration layer is not implemented yet. The right next step is not simply adding a “Connect Bank” button. It is building a secure, auditable integration platform that takes a new bank from initial setup through validated live data.

1. What your repository actually has today
Area

Verified status

Evidence

Frontend

React 19, TanStack Start, TanStack Query

package.json

Domain interface

Finance, credit, crime, datasets, models, investigations and audit

src/repo/types.ts

Demo adapter

Synthetic data and in-memory state

src/repo/demo.ts

Production adapter

Every method throws Production data source not configured

src/repo/production.ts

Data-source selection

Demo fixtures used when source is unset or demo; otherwise production adapter

src/repo/queries.ts

Authentication

No bank SSO or production identity integration verified in inspected files

src/routes/__root.tsx, src/server.ts

Integration setup

No integration/onboarding route in the generated route tree

src/routeTree.gen.ts

Data lineage

Explicitly described as illustrative

src/routes/data.tsx

Production database

No production database adapter verified

package.json, repository files inspected

Two important details:

Your production build has a useful fixture-exclusion check in scripts/bundle-scan.mjs. Keep it.

Your Repository interface is a good starting abstraction, but it currently represents application-domain reads and writes—not the lifecycle of external bank connections.

Useful source files:

Production adapter

Repository contracts

Data-source selection

Demo adapter

Data governance screen

I inspected source code, not a running deployment; I have not run your test suite or verified a live bank connection.

2. The architecture I recommend
Build BankIntelli around two separate layers:

CONTROL PLANE — BankIntelli administration

Bank onboarding · Tenant management · User access · Connector configuration · Policies · Monitoring · Billing

BANK DATA PLANE — isolated processing for each bank

Connectors

APIs, SFTP, CDC, warehouse, events

Security

Encryption, identity, tenant isolation

Data platform

Raw, staging, normalized, curated

Processing

Validation, reconciliation, scheduling

BankIntelli intelligence layer

Finance · Credit · Fraud/AML · Data Governance · Model Governance · Investigations

Bank users

Executives · Risk officers · Finance managers · Credit managers · Data stewards · Compliance teams

The key architectural decision: don't make every bank's integration a custom implementation. Create reusable connectors and tenant-specific configuration. Microsoft's multitenant architecture guidance also recommends composable tenant connectors, normalized data formats, loose coupling and avoiding direct exposure of primary data stores. 

GitHub

Three deployment options
Deployment

How it works

Recommendation

Managed SaaS

Bank connects to BankIntelli through approved APIs or secure file exchange

Good for initial pilots

Bank-network connector

A small integration agent runs inside the bank's network and sends approved data outbound

My preferred option for banks with internal systems

Bank-hosted

Bank runs the BankIntelli data plane in its own cloud or infrastructure

Enterprise deployment option

For sensitive banking information, the connector should use outbound authenticated connections, not require opening unrestricted inbound access to the bank network.

3. Build a real Bank Setup Center
I would make this a first-class product section, not an ordinary settings page.

BankIntelli

Setup workspace
Bank onboarding
Configure a bank's environment, connect its systems and validate data before activating intelligence modules.

New institution

Setup incomplete
ABC Bank
Illustrative onboarding workspace — not a live connection.

Institution profile

Legal entity, country, reporting currency, accounting basis, fiscal year, regulatory jurisdiction and timezone.

Identity and access

Bank SSO, administrators, departments, roles and approval policies.

Connect bank systems

Core banking, general ledger, loan management, payments, CRM, KYC and data warehouse.

Map data

Map bank-specific fields into BankIntelli's canonical data model.

Validate data

Schema validation, data quality, reconciliation, freshness and completeness.

Activate modules

Enable Finance, Credit, Financial Crime, Data Governance and Model Governance individually.

Go live

Bank approval, integration sign-off, scheduled synchronization and production monitoring.

Example source connection cards

Core Banking

Not connected
Accounts, customers, loans, balances

General Ledger

Not connected
Journal entries, trial balance, P&L

Payments

Not connected
Transactions, channels, counterparties

This is the target experience to build, not a description of existing functionality in your repository.
4. How a bank should connect its systems
Don't force every bank to use the same integration method. Support multiple connection types through a common connector interface.

Connection type

Example

Best application

REST API

Bank's internal API

Accounts, loans, customers

SFTP

Encrypted CSV, XML or Parquet files

Daily financial and regulatory extracts

Database CDC

Approved read-only replica/change stream

High-volume transaction updates

Event streaming

Kafka or compatible event broker

Near-real-time payment and transaction data

Data warehouse

Approved SQL or warehouse access

Historical analytics and reporting

For the first version, prioritize secure SFTP and REST integrations. Add CDC and event streaming once the ingestion and validation infrastructure is reliable.

Never ask the bank to put database credentials or API secrets into frontend forms. Store connection secrets in a server-side secrets manager and keep the browser limited to connection metadata and status.

5. The canonical banking data model
This is one of the most important parts of the entire product.

Different banks use different field names and data structures. BankIntelli needs a standardized internal model.

For example:

Bank's field

BankIntelli standard field

CUST_NO

customer_id

LOAN_REF

loan_id

OUT_BAL

outstanding_balance

CCY_CODE

currency

DPD_DAYS

days_past_due

BRANCH_CD

branch_id

POSTING_DT

posting_date

Each bank gets its own mapping configuration. The finance and credit modules should not need to know whether the source bank calls a loan reference LOAN_REF or CONTRACT_NO.

Data pipeline
Bank Source Systems
Secure Connector Runtime
Encrypted Raw Landing
Schema Validation
Schema valid?
Quarantine + Error Report
Field Mapping
Canonical Banking Model
Data Quality Checks
Financial Reconciliation
Approved?
Exception Queue
Curated Bank Data
BankIntelli Modules
Reports + Evidence + Audit
No
Yes
No
Yes
Every imported record or dataset should retain:

Bank tenant identifier.

Source system and source record identifier.

Source reporting period and extraction timestamp.

Schema and mapping version.

Ingestion batch identifier.

Data-quality and reconciliation status.

Data lineage and transformation history.

This makes AI outputs traceable to the actual underlying data.

6. What each BankIntelli module needs from the bank
Module

Required source datasets

What BankIntelli delivers

Finance Intelligence

General ledger, trial balance, P&L, balance sheet, budget

Profitability, cost-to-income, revenue trends

Peer Benchmarking

Bank disclosures, regulatory reports, licensed peer data

Comparable bank performance

Credit Intelligence

Loan master, repayments, delinquency, collateral, defaults

NPL, portfolio risk, concentration, credit performance

Financial Crime

Transactions, KYC, payment channels, alerts and case records

Fraud/AML monitoring and investigations

Data Governance

Dataset metadata, owners, lineage, quality results

Catalog, quality, lineage and access governance

Model Governance

Model registry, versions, validation results, monitoring metrics

Model lifecycle, drift, findings and approvals

Do not enable every module automatically. Let each bank select which data domains it authorizes BankIntelli to process.

7. The production backend you need to build
Your existing Repository interface is useful, but it needs a separate integration domain.

I would introduce this structure:

src/
  routes/
    setup/
      index.tsx
      institution.tsx
      identity.tsx
      connections.tsx
      mappings.tsx
      validation.tsx
      activation.tsx
    integrations/
      index.tsx
      $connectionId.tsx

services/
  tenant/
  identity/
  integration/
    connection-service/
    connector-runtime/
    ingestion/
    schema-registry/
    mapping/
    validation/
    reconciliation/
    sync-scheduler/
  data-platform/
  finance/
  credit/
  financial-crime/
  governance/
  audit/

connectors/
  rest/
  sftp/
  database-cdc/
  kafka/
  warehouse/

database/
  migrations/
  schemas/
  policies/

tests/
  integration/
  connector-contracts/
  data-quality/
  reconciliation/
  tenant-isolation/
  security/
These are proposed directories, not existing repository paths.

Essential integration database entities
I would start with these:

Entity

Purpose

tenants

One record per bank

tenant_users

Bank employees and roles

bank_entities

Legal entities and subsidiaries

data_sources

Bank system definitions

connections

Connection configuration and status

connector_credentials

Secret references, not plaintext credentials

sync_jobs

Scheduled and manual synchronization

ingestion_runs

Each individual ingestion execution

schema_versions

Source schema history

field_mappings

Bank-to-canonical mapping

data_quality_results

Validation results

reconciliation_runs

Financial reconciliation

data_lineage

Source-to-output traceability

integration_events

Operational event history

audit_events

Security and administrative audit trail

Use a database migration system and version these schemas. Tenant identity must be assigned and enforced server-side, never trusted from a client-supplied tenant_id.

8. What makes this enterprise-grade rather than just functional
These are requirements I would not compromise on:

Security

SAML/OIDC SSO, MFA and role-based access.

Tenant isolation enforced on every data access path.

Encryption in transit and at rest.

Bank-specific secrets and key management.

Data classification, masking and retention controls.

Immutable audit history for sensitive actions.

No sensitive customer data in application logs.

Reliability

Idempotent ingestion so retries do not duplicate records.

Checkpoints and incremental synchronization.

Retry policies, dead-letter queues and controlled replay.

Schema drift detection.

Partial-failure reporting.

Monitoring of connector health and synchronization lag.

Banking data correctness

Debit and credit reconciliation.

Currency and decimal precision rules.

Accounting-period validation.

Consistent timezone handling.

Duplicate transaction detection.

Missing-record and stale-data detection.

Explicit handling of reversals and corrections.

Operational monitoring

Your Integration Health Center should show:

Metric

Example

Last successful synchronization

Timestamp

Records received

Actual count

Records rejected

Actual count

Schema changes

Detected changes

Data freshness

Actual lag

Reconciliation difference

Actual calculated variance

Connection latency

Measured duration

Last error

Real error message

Data owner

Responsible bank team

A green status must mean the checks actually passed—not just that the connection returned HTTP 200.

9. Implementation roadmap for your repository
I would execute this in the following order.

Phase 1 — Foundation

Introduce the tenant domain, production backend boundary, database migrations and authentication. Preserve the existing demo adapter separately.

Deliverable: a real bank tenant can be created and accessed securely.

Phase 2 — Integration Center

Build the onboarding wizard, connection management, secrets references, connector registry and connection health page.

Deliverable: an administrator can configure a source and test its connectivity.

Phase 3 — Ingestion engine

Implement REST and SFTP connectors, ingestion runs, raw storage, schema validation and retry handling.

Deliverable: real authorized bank data enters a controlled pipeline.

Phase 4 — Canonical banking model

Implement field mapping, normalization, schema versioning, data lineage and reconciliation.

Deliverable: data from different source systems can feed the same BankIntelli module.

Phase 5 — First live intelligence modules

Connect Finance Intelligence, Credit Intelligence and Data Governance to curated production data.

Deliverable: reports calculate from real bank records with source evidence.

Phase 6 — Advanced integrations

Add payments, financial crime, model governance, event streaming and more complex bank-hosted deployment options.

Deliverable: a broader bank-wide intelligence platform.

Phase 7 — Production acceptance

Perform security, tenant-isolation, reconciliation, disaster-recovery, performance and audit testing.

Deliverable: a bank-approved pilot deployment.

10. How I would prove the first bank integration works
I would not call the product production-ready merely because the dashboard displays numbers.

For the first bank pilot, require these acceptance tests:

Test

Required result

Bank onboarding

Tenant and administrator created successfully

Connection

Authorized source connection established

Data ingestion

Records imported with source identifiers

Mapping

All required fields mapped or explicitly rejected

Finance reconciliation

Imported totals reconcile to approved source reports

Credit metrics

Calculations match independently verified source calculations

Data quality

Missing, invalid and stale records are visible

Tenant isolation

Cross-bank access attempts are denied

Audit

Administrative and data-access events are traceable

Production mode

No synthetic demo data can silently enter production

My recommended first pilot: one bank, one legal entity, one general ledger connection, one loan-management connection and one approved reporting extract. Prove the full ingestion-to-reconciliation-to-reporting lifecycle before adding more connectors.

Final verdict
Your current code has a reasonable starting point: domain contracts, a demo/production separation, React Query integration and a fixture-exclusion build check.

But it is missing the actual bank onboarding, integration runtime, identity infrastructure, canonical data pipeline and production persistence that would make the product deployable in a real bank.

The most valuable next development milestone is:

BankIntelli Integration Platform v1 — Tenant Provisioning + Bank Setup Wizard + Connector Runtime + Canonical Data Mapping + Data Validation + Reconciliation.

Do that before spending more time adding dashboard features. It is the foundation that will allow you to sell the same product to multiple banks without rebuilding the integration for every customer.


Context window full
Start a new chat with an automatic summary of this conversation, or upgrade to continue here with more context available in every chat.



0 weeks