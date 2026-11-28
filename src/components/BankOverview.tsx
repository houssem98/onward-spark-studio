import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { Stagger } from "@/components/motion";
import { EvidenceBadge, Kpi, KpiBand, Notice, PageHeader, Panel } from "@/components/kit";
import { fmtM, UNAVAILABLE } from "@/lib/calc";
import type { DefinitionId } from "@/lib/definitions";
import { filingsQuery } from "@/repo/queries";

// The demo's overview KPIs the quarterly filing does not carry, each with why (L14 T5).
const NOT_FILED: [DefinitionId, string][] = [
  [
    "operating_income",
    "The filing reports net banking income, shown beside, not operating income.",
  ],
  ["cost_to_income", "The filing carries no cost-to-income ratio."],
  ["npl_ratio", "The quarterly filing carries no non-performing loans."],
  ["outstanding_balance", "The filing reports net loans, shown beside, not the gross balance."],
  ["dq_dimension_mean", "No data-quality source is connected in production."],
];
const FILED: DefinitionId[] = [
  "net_banking_income",
  "net_loans",
  "customer_deposits",
  "bank_equity",
];
const TITLE = "Executive Overview";

/** Production's overview: the org's own listed bank from its latest filing (L14 T5). */
export function BankOverview() {
  const { bank, ...rest } = useSuspenseQuery(filingsQuery).data;
  if (!bank || bank.state !== "ok")
    return (
      <Stagger className="space-y-section">
        <PageHeader title={TITLE} tag={false} />
        <Notice>
          {bank
            ? `${bank.bank}'s latest filing could not be read: ${bank.detail}`
            : "reason" in rest && rest.reason}{" "}
          The <Link to="/tn-banks">Tunisian Banks</Link> page reads every listed bank's filing.
        </Notice>
      </Stagger>
    );
  const fx = bank.rows.flatMap((r) => (r.value === null ? [] : [r.fx]))[0];
  return (
    <Stagger className="space-y-section">
      <PageHeader
        title={TITLE}
        tag={false}
        description={`${bank.bank}, from its quarterly filing to ${bank.periodEnd}, in USD M at the BCT's rate${fx ? ` of ${fx.tndPerUsd} dinars on ${fx.date}` : ""}.`}
        actions={
          <a href={bank.source} target="_blank" rel="noreferrer" className="text-sm underline">
            {bank.bank} quarterly filing
          </a>
        }
      />
      <KpiBand label="Filed KPIs" className="sm:grid-cols-2 xl:grid-cols-3">
        {FILED.map((def) => {
          const r = bank.rows.find((x) => x.metric === def);
          return r && r.value !== null ? (
            <Kpi
              key={def}
              basis
              def={def}
              value={fmtM(r.value)}
              sub={r.period}
              status={<EvidenceBadge state={r.state} />}
            />
          ) : (
            <Kpi key={def} basis def={def} value={UNAVAILABLE} sub={r?.reason ?? "Not filed."} />
          );
        })}
        {NOT_FILED.map(([def, why]) => (
          <Kpi key={def} basis def={def} value={UNAVAILABLE} sub={why} />
        ))}
      </KpiBand>
      <Panel
        title="Every row every listed bank files"
        subtitle={`${bank.bank} to ${bank.periodEnd}`}
      >
        <table
          aria-label={`${bank.bank}: rows filed to ${bank.periodEnd}`}
          className="w-full text-sm"
        >
          <thead>
            <tr className="text-left text-muted-foreground">
              <th className="py-1 font-medium">Row, as filed</th>
              <th className="py-1 text-right font-medium">USD M</th>
              <th className="py-1 font-medium">Period</th>
              <th className="py-1 font-medium">Evidence</th>
            </tr>
          </thead>
          <tbody>
            {bank.rows.map((r) => (
              <tr key={r.name} className="border-t">
                <td className="py-1">{r.name}</td>
                <td className="py-1 text-right num">
                  {r.value === null ? `${UNAVAILABLE}: ${r.reason}` : fmtM(r.value).slice(1, -1)}
                </td>
                <td className="py-1">{r.period}</td>
                <td className="py-1">{r.value !== null && <EvidenceBadge state={r.state} />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </Stagger>
  );
}
