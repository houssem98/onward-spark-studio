import { readFileSync } from "node:fs";
import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { exportNotice } from "@/lib/calc";
import { buildReport, reportHtml, reportMarkdown } from "@/lib/report";
import { readSector } from "@/lib/tn-connector.server";
import { sectorInvestigation } from "@/lib/tn-investigation";
import { Route as root } from "@/routes/__root";
import { open, setUp } from "./a11y";

// L14 T1: production mode, served by the demo's records with every domain production refuses
// refused, so the pages render as they do there. The words must appear only where the value is.
vi.hoisted(() => vi.stubEnv("VITE_DATA_SOURCE", "production"));
vi.mock("@/repo/production", async () => {
  const { demoRepo } = await import("@/repo/demo");
  const read = async (): Promise<never> => {
    throw new Error("Production data source not configured");
  };
  return {
    productionRepo: {
      ...demoRepo,
      environment: "production",
      finance: { read },
      credit: { read },
      crime: { ...demoRepo.crime, read },
      datasets: { ...demoRepo.datasets, read },
      models: { ...demoRepo.models, read },
    },
  };
});

setUp();

const WORDS = /synthetic|fictional|\bdemo\b/i;
// Recorded on 2026-11-10: BIAT's listing and statement and the BCT's rate.
const rec = (f: string) => readFileSync(`src/test/recorded/tn/${f}`);
const recorded = vi.fn<typeof fetch>(async (u) => {
  const url = String(u);
  if (url.includes("bct.gov.tn")) return new Response(rec("bct-usd-2026-09-30.html"));
  if (url.endsWith(".pdf")) return new Response(rec("biat-q3-2026.pdf"));
  if (url.includes("type_societe=3126")) return new Response(rec("biat-listing.html"));
  return new Response("", { status: 404 });
});
const banks = () =>
  readSector({
    fetch: recorded,
    sleep: async () => {},
    now: () => new Date("2026-11-10T09:00:00Z"),
  });

describe("production labels follow the data (L14 T1)", () => {
  it("says synthetic, fictional or demo nowhere on the shell, the Tunisian Banks page or Source Health", async () => {
    const body = JSON.stringify({ banks: await banks() });
    const spy = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async (u) =>
        String(u).includes("/api/sources")
          ? new Response(JSON.stringify({ untracked: "Source health is not tracked." }))
          : new Response(body),
      );
    await open("/tn-banks");
    fireEvent.click(await screen.findByRole("button", { name: "Read the latest filings" }));
    expect(await screen.findByText("BIAT")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /BIAT.*filing/i })).toHaveAttribute(
      "href",
      expect.stringMatching(/\.pdf$/),
    );
    expect(screen.getAllByText(/2\.97745/).length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toMatch(WORDS);
    await open("/sources");
    expect(await screen.findAllByText("Source Health")).not.toHaveLength(0);
    expect(document.body.textContent).not.toMatch(WORDS);
    spy.mockRestore();
  }, 30_000);

  it("says none of them in the page title or description", () => {
    expect(JSON.stringify(root.options.head?.({} as never))).not.toMatch(WORDS);
  });

  it("says none of them in a saved sector report", async () => {
    const { inv, report } = sectorInvestigation(await banks(), {
      suffix: "L14",
      owner: "Test Investigator",
      today: "2026-11-10",
    });
    const doc = buildReport({
      report,
      inv,
      issues: [],
      actions: [],
      audit: [],
      notice: exportNotice(),
    });
    expect(reportMarkdown(doc) + reportHtml(doc)).not.toMatch(WORDS);
  });
});

describe("the production audit trail (L14 T6)", () => {
  it("calls its events recorded, not sample, and filters by every module they hold", async () => {
    await open("/audit");
    expect(await screen.findByRole("heading", { name: "Audit Trail & Activity" })).toBeVisible();
    expect(document.body.textContent).not.toMatch(/sample|simulated|not persisted|session-only/i);
    const modules = new Set(
      screen
        .getAllByRole("row")
        .flatMap((r) => (r.children[2]?.textContent ? [r.children[2].textContent] : [])),
    );
    modules.delete("Module");
    const options = screen.getAllByRole("option").map((o) => o.textContent);
    for (const m of [...modules, "Reports", "Export"]) expect(options).toContain(m);
  });
});
