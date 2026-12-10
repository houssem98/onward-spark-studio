import { describe, expect, it } from "vitest";

import { productionRepo } from "@/repo/production";
import { supabase } from "@/repo/supabase";

import { clientAs, putSession } from "./session";

// L6 T4a: production stores report versions. Runs against the bankintelli-test project, seeded by
// `supabase/seed.sql`, as org B's investigator saving versions of org B's report RPT-B1; nothing here
// deletes, because no client may.
const run = Date.now().toString(36);
const client = (who: "ANALYST" | "INVESTIGATOR") => clientAs(who);

async function snapshotOfB1() {
  await putSession(supabase(), "INVESTIGATOR");
  const { investigations, reports } = await productionRepo.investigations.read();
  const report = reports.find((r) => r.id === "RPT-B1")!;
  const inv = investigations.find((i) => i.id === "INV-B1")!;
  return { report, inv, finance: { run } as never, issues: [], actions: [], audit: [] };
}

// Each test signs in and makes several round trips to the project, more than 5 s under load.
describe("report versions in production (L6 T4a)", { timeout: 20_000 }, () => {
  it("stores each version, numbered and named by the server, and reads it back", async () => {
    const snapshot = await snapshotOfB1();
    const first = await productionRepo.reports.save("RPT-B1", snapshot);
    const second = await productionRepo.reports.save("RPT-B1", snapshot);
    expect(second.version).toBe(first.version + 1);
    expect(first.savedBy).toBeTruthy();
    const { versions } = await productionRepo.reports.read();
    const mine = versions.filter((v) => v.report === "RPT-B1").map((v) => v.version);
    expect(mine).toEqual(expect.arrayContaining([first.version, second.version]));
    const { data } = await (
      await client("INVESTIGATOR")
    )
      .from("report_versions")
      .select("snapshot")
      .eq("report", "RPT-B1")
      .eq("version", second.version)
      .single();
    expect((data?.snapshot as { finance: { run: string } }).finance.run).toBe(run);
  });

  it("refuses a snapshot of another report", async () => {
    const snapshot = await snapshotOfB1();
    await expect(productionRepo.reports.save("RPT-A1", snapshot)).rejects.toThrow(/RPT-B1/);
  });

  it("keeps a version from being changed, deleted, or read by another org", async () => {
    const saved = await productionRepo.reports.save("RPT-B1", await snapshotOfB1());
    const b = await client("INVESTIGATOR");
    const at = () =>
      b
        .from("report_versions")
        .select("snapshot")
        .eq("report", "RPT-B1")
        .eq("version", saved.version);
    const before = (await at()).data;
    await b
      .from("report_versions")
      .update({ snapshot: {} })
      .eq("report", "RPT-B1")
      .eq("version", saved.version);
    await b.from("report_versions").delete().eq("report", "RPT-B1").eq("version", saved.version);
    expect((await at()).data).toEqual(before);
    expect(before).toHaveLength(1);
    const a = await client("ANALYST");
    expect((await a.from("report_versions").select("version").eq("report", "RPT-B1")).data).toEqual(
      [],
    );
  });
});
