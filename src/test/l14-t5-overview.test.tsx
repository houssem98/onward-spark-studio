import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { open, setUp } from "./a11y";

// L14 T5: the overview in production mode, org A's bank (BIAT) read from its recorded filing; every
// domain production refuses refused, as there.
vi.hoisted(() => vi.stubEnv("VITE_DATA_SOURCE", "production"));
vi.mock("@/repo/production", async () => {
  const { readFileSync } = await import("node:fs");
  const { demoRepo } = await import("@/repo/demo");
  const { readLatestFiled } = await import("@/lib/tn-connector.server");
  const rec = (f: string) => readFileSync(`src/test/recorded/tn/${f}`);
  const fetch = async (u: string | URL | Request) => {
    const url = String(u);
    if (url.includes("bct.gov.tn")) return new Response(rec("bct-usd-2026-09-30.html"));
    if (url.endsWith(".pdf")) return new Response(rec("biat-q3-2026.pdf"));
    return new Response(rec("biat-listing.html"));
  };
  // Read before any test: parsing the statement inside the router's render under act never settles.
  const bank = await readLatestFiled("3126", {
    fetch,
    sleep: async () => {},
    now: () => new Date("2026-11-10T09:00:00Z"),
  });
  const read = async (): Promise<never> => {
    throw new Error("Production data source not configured");
  };
  return {
    productionRepo: {
      ...demoRepo,
      environment: "production",
      finance: {
        read,
        filings: async () => ({ bank }),
      },
      credit: { read },
      crime: { ...demoRepo.crime, read },
      datasets: { ...demoRepo.datasets, read },
      models: { ...demoRepo.models, read },
    },
  };
});

setUp();

describe("the production overview (L14 T5)", () => {
  it("shows the org's bank from its filing, and every KPI the filing does not carry as unavailable", async () => {
    await open("/");
    expect(
      await screen.findByRole("heading", { level: 1, name: "Executive Overview" }),
    ).toBeVisible();
    const band = screen.getByRole("region", { name: /Filed KPIs/ });
    const tile = (label: string) =>
      within(band).getByText(label, { selector: ".eyebrow" }).closest("[data-definition]")!;
    expect(tile("Net banking income")).toHaveTextContent(/\$415\.1M/);
    // Its unit, period and source in the tile itself, not only on hover (F42).
    expect(tile("Net banking income")).toHaveTextContent(
      /Year to 2026-09-30.*USD M · Year to the latest quarter filed · Bourse de Tunis/,
    );
    for (const label of ["Net loans", "Customer deposits", "Equity"])
      expect(tile(label)).not.toHaveTextContent(/Unavailable/);
    expect(tile("NPL ratio")).toHaveTextContent(/Unavailable.*no non-performing loans/);
    expect(tile("Cost-to-income")).toHaveTextContent(/Unavailable/);
    expect(tile("Operating income")).toHaveTextContent(/Unavailable.*net banking income/);
    expect(tile("Outstanding balance")).toHaveTextContent(/Unavailable.*net loans/);
    expect(tile("Mean dimension score")).toHaveTextContent(/Unavailable.*data-quality/);
    expect(screen.getByRole("link", { name: /BIAT quarterly filing/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/\.pdf$/),
    );
    const table = screen.getByRole("table", { name: /BIAT.*filed/ });
    expect(within(table).getAllByRole("row")).toHaveLength(14);
    expect(document.body.textContent).not.toMatch(
      /\$1,094M|Northstar|synthetic|fictional|\bdemo\b/i,
    );
  }, 30_000);
});
