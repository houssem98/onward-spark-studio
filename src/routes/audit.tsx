import { createFileRoute } from "@tanstack/react-router";
import { Stagger } from "@/components/motion";
import { useMemo, useState } from "react";
import { DataTable, FilterSelect, type Column } from "@/components/DataTable";
import { PageHeader } from "@/components/kit";
import type { AuditEvent } from "@/repo/types";
import { repo } from "@/repo/queries";
import { useStore } from "@/store/app-store";

export const Route = createFileRoute("/audit")({
  head: () => ({
    meta: [
      { title: "Audit Trail â€” BankIntelli" },
      {
        name: "description",
        content: "Readable audit timeline of all decisions, assignments and status changes.",
      },
      { property: "og:title", content: "Audit Trail â€” BankIntelli" },
      {
        property: "og:description",
        content: "Readable audit timeline of all decisions, assignments and status changes.",
      },
    ],
  }),
  component: AuditPage,
});

function AuditPage() {
  const audit = useStore((s) => s.audit);
  const [mod, setMod] = useState("All");
  // Every module a row holds, and in production the two the database also writes (L14 T6).
  const modules = [
    ...new Set([
      "Models",
      "Data",
      "Financial Crime",
      "Investigations",
      ...(repo.environment === "demo" ? [] : ["Reports", "Export"]),
      ...audit.map((a) => a.module),
    ]),
  ];
  const rows = useMemo(() => audit.filter((a) => mod === "All" || a.module === mod), [audit, mod]);
  const cols: Column<AuditEvent>[] = [
    { key: "at", header: "Timestamp", cell: (a) => <span className="num text-xs">{a.at}</span> },
    { key: "actor", header: "Actor" },
    { key: "module", header: "Module" },
    {
      key: "entity",
      header: "Entity",
      cell: (a) => <span className="num text-xs">{a.entity}</span>,
    },
    {
      key: "action",
      header: "Action",
      cell: (a) => <span className="font-medium">{a.action}</span>,
    },
    { key: "detail", header: "Detail", cell: (a) => <span className="text-xs">{a.detail}</span> },
  ];
  return (
    <Stagger className="space-y-section">
      <PageHeader
        title="Audit Trail & Activity"
        description={
          repo.environment === "demo"
            ? "Sample events and simulated decisions from this session, newest first. Model version switches and exports are not recorded. Session-only; not persisted."
            : "Events recorded for your organisation, newest first, read from the database; no client changes or deletes one."
        }
      />
      <DataTable
        rows={rows}
        columns={cols}
        rowKey={(a) => a.id}
        exportName="audit-trail"
        pageSize={20}
        toolbar={<FilterSelect label="Module" value={mod} options={modules} onChange={setMod} />}
      />
    </Stagger>
  );
}
