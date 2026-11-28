import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { Stagger } from "@/components/motion";
import { EvidenceBadge, Kpi, KpiBand, Notice, PageHeader, Panel } from "@/components/kit";
import { fmtM, UNAVAILABLE } from "@/lib/calc";
import { isVerified } from "@/lib/evidence-policy";
import { DEFINITIONS, type DefinitionId } from "@/lib/definitions";
import { filingsQuery } from "@/repo/queries";

// The demo's overview KPIs the quarterly filing does not carry, each with why (L14 T5).
const NOT_FILED: [DefinitionId, string][] = [
  [
    "operating_income",
    "The filing reports net banking income, shown beside, not operating income.",
  ],
  ["cost_to_income", "Not one of the rows every listed bank files, so not read from the filing."],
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

// A KPI with no figure: its name and why, never the demo definition's period or source (L14 T6).
function Unavailable({ def, why }: { def: DefinitionId; why: string }) {
  return (
    <div
      data-definition={def}
      className="row-span-4 grid grid-cols-1 grid-rows-subgrid bg-card p-4"
    >
      <span className="eyebrow">{DEFINITIONS[def].label}</span>
      <div className="mt-2 num text-2xl font-semibold tracking-tight">{UNAVAILABLE}</div>
      <p className="mt-1.5 text-xs text-muted-foreground">{why}</p>
    </div>
  );
}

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
            <Unavailable key={def} def={def} why={r?.reason ?? "Not filed."} />
          );
        })}
        {NOT_FILED.map(([def, why]) => (
          <Unavailable key={def} def={def} why={why} />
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
                <td className="py-1">
                  {r.value !== null && (
                    <>
                      <EvidenceBadge state={r.state} />
                      {!isVerified(r.state) && (
                        <span className="ml-2 text-xs text-muted-foreground">
                          {r.reasons.join(" ")}
                        </span>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </Stagger>
  );
}
