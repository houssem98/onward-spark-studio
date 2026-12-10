import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ReactElement } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ChartFrame } from "@/components/charts";
import { DataTable } from "@/components/DataTable";
import { EvidenceBadge, Kpi } from "@/components/kit";
import { DATA_STATES, StateBoundary, type DataState } from "@/components/states";
import { TooltipProvider } from "@/components/ui/tooltip";

afterEach(cleanup);

const show = (ui: ReactElement) => render(<TooltipProvider>{ui}</TooltipProvider>);

const subjects: Record<string, { content: RegExp; ui: (s: DataState) => ReactElement }> = {
  Kpi: {
    content: /42\.0%/,
    ui: (s) => <Kpi def="approval_rate" value="42.0%" state={s} />,
  },
  DataTable: {
    content: /Row A/,
    ui: (s) => (
      <DataTable
        rows={[{ id: "a", name: "Row A" }]}
        columns={[{ key: "name", header: "Name" }]}
        rowKey={(r) => r.id}
        state={s}
      />
    ),
  },
  EvidenceBadge: {
    content: /Unverified/,
    ui: (s) => <EvidenceBadge state="UNVERIFIED" dataState={s} />,
  },
  ChartFrame: {
    content: /chart body/,
    ui: (s) => (
      <ChartFrame
        title="Credit revenue"
        unit="USD M"
        period="FY2025"
        source="Finance reporting (synthetic)"
        rows={[{ quarter: "Q1", value: 30 }]}
        state={s}
      >
        <p>chart body</p>
      </ChartFrame>
    ),
  },
};

const MARKERS =
  /Loading|for this selection|could not be loaded|do not have access|Stale data|Partial result/;

describe.each(Object.entries(subjects))("%s states", (_name, { content, ui }) => {
  it.each(DATA_STATES)("renders %s distinctly", (s) => {
    const { container } = show(ui(s));
    const text = container.textContent ?? "";
    switch (s) {
      case "loading":
        expect(screen.getByRole("status")).toHaveTextContent(/Loading/);
        expect(text).not.toMatch(content);
        break;
      case "empty":
        expect(text).toMatch(/for this selection/);
        expect(text).not.toMatch(content);
        break;
      case "error":
        expect(screen.getByRole("alert")).toHaveTextContent(/could not be loaded/);
        expect(text).not.toMatch(content);
        break;
      case "denied":
        expect(text).toMatch(/do not have access/);
        expect(text).not.toMatch(content);
        break;
      case "stale":
        expect(text).toMatch(content);
        expect(text).toMatch(/Stale data/);
        break;
      case "partial":
        expect(text).toMatch(content);
        expect(text).toMatch(/Partial result/);
        break;
      case "disabled":
        expect(text).toMatch(content);
        expect(container.querySelector('[aria-disabled="true"]')).not.toBeNull();
        break;
      case "success":
        expect(text).toMatch(content);
        expect(text).not.toMatch(MARKERS);
        expect(container.querySelector('[aria-disabled="true"]')).toBeNull();
        break;
    }
  });

  it("gives every state a different rendering", () => {
    const seen = DATA_STATES.map((s) => {
      const { container, unmount } = show(ui(s));
      const signature = `${container.textContent}|${container.querySelector('[aria-disabled="true"]') ? "disabled" : ""}`;
      unmount();
      return signature;
    });
    expect(new Set(seen).size).toBe(DATA_STATES.length);
  });
});

// Rule 7: no continuous loops; shimmer only on loading skeletons.
const LOOPING = /\banimate-(pulse|spin|ping|bounce)\b|\binfinite\b/;

describe("No continuous loops", () => {
  it("the loading line holds still: no pulse, no spin", () => {
    const { container } = render(
      <StateBoundary state="loading" label="Credit revenue">
        x
      </StateBoundary>,
    );
    const looping = [...container.querySelectorAll("*")]
      .map((el) => el.getAttribute("class") ?? "")
      .filter((c) => LOOPING.test(c));
    expect(looping).toEqual([]);
  });

  // One named exception, the human's ruling of 2026-12-10 ("i wwnat the desgin rest teh same as its
  // right now"): the dark overview card's gold border orbits, as 8bea384 drew it. It is pinned to
  // this exact line, so any other loop, or any change to this one, still fails; reduced motion stops
  // it through the global rule in src/styles.css.
  it("nothing in src loops, except the loading skeleton's shimmer and the dark card's orbit", () => {
    const files = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
        e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)],
      );
    const found = files("src")
      .filter((f) => /\.(tsx?|css)$/.test(f))
      .filter((f) => !f.startsWith(join("src", "test")))
      .filter((f) => f !== join("src", "components", "ui", "skeleton.tsx"))
      .flatMap((f) =>
        readFileSync(f, "utf8")
          .split("\n")
          .filter((line) => LOOPING.test(line))
          .map((line) => `${f}: ${line.trim()}`),
      );
    expect(found).toEqual([
      `${join("src", "styles.css")}: animation: orbit var(--duration-orbit) var(--ease-orbit) infinite;`,
    ]);
  });
});

describe("ChartFrame", () => {
  it("states unit, period and source and offers the data as a table", () => {
    show(subjects["ChartFrame"]!.ui("success"));
    expect(
      screen.getByText(/USD M · FY2025 · Source: Finance reporting \(synthetic\)/),
    ).toBeInTheDocument();
    const table = screen.getByRole("table", { hidden: true });
    expect(table.querySelectorAll("tbody tr")).toHaveLength(1);
    expect(table).toHaveTextContent("Q1");
  });

  it("offers no row action, export or row count while a table is disabled, denied, failed or loading", () => {
    for (const s of ["disabled", "denied", "error", "loading"] as const) {
      const opened: string[] = [];
      const { container, unmount } = show(
        <DataTable
          rows={[{ id: "a", name: "Row A" }]}
          columns={[{ key: "name", header: "Name" }]}
          rowKey={(r) => r.id}
          exportName="data-catalog"
          onRowClick={(r) => opened.push(r.id)}
          state={s}
        />,
      );
      for (const tr of container.querySelectorAll("tbody tr")) {
        fireEvent.click(tr);
        fireEvent.keyDown(tr, { key: "Enter" });
      }
      expect(opened, s).toEqual([]);
      expect(screen.queryByRole("button", { name: /CSV/ }), s).toBeNull();
      expect(container.textContent, s).not.toMatch(/\d+ rows/);
      if (s === "disabled") expect(container.querySelector("[inert]"), s).not.toBeNull();
      unmount();
    }
  });

  it("does not compile without a unit", () => {
    const missingUnit = (
      // @ts-expect-error unit is required: no chart without a unit
      <ChartFrame title="t" period="p" source="s" rows={[]}>
        x
      </ChartFrame>
    );
    expect(missingUnit).toBeTruthy();
  });
});
