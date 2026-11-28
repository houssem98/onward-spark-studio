import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { afterEach, describe, expect, it, vi } from "vitest";

import { exportNotice } from "@/lib/calc";
import { buildReport } from "@/lib/report";
import { readSector } from "@/lib/tn-connector.server";
import { openSectorInvestigation } from "@/lib/tn-investigation";

import { productionRepo as repo } from "@/repo/production";
import { signIn, signOut } from "@/repo/supabase";

// L14 T5b: review of a saved report version in production, against the bankintelli-test project.
// Org A (Alpha) holds the credit analyst, who drafts and submits, and the reviewer; org B (Bravo)'s
// investigator stands for another org. Each test drafts a report of its own, since nothing deletes one.
const env = loadEnv("test", process.cwd(), "");
const run = Date.now().toString(36).toUpperCase();
type Who = "ANALYST" | "REVIEWER" | "INVESTIGATOR" | "VALIDATOR";
const as = (who: Who) => signIn(env[`TEST_${who}_EMAIL`] ?? "", env[`TEST_${who}_PASSWORD`] ?? "");
const raw = async (who: Who) => {
  const db = createClient(
    env["VITE_SUPABASE_URL"] ?? "",
    env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? "",
    {
      auth: { persistSession: false },
    },
  );
  const { error } = await db.auth.signInWithPassword({
    email: env[`TEST_${who}_EMAIL`] ?? "",
    password: env[`TEST_${who}_PASSWORD`] ?? "",
  });
  if (error) throw error;
  return db;
};

// As org A's analyst: a new report drafted from org A's seeded one, and its first saved version.
async function draft(suffix: string) {
  await as("ANALYST");
  const { investigations, reports } = await repo.investigations.read();
  const inv = investigations.find((i) => i.id === "INV-A1")!;
  // Titled apart from the seed: the tenancy test finds org A's one "Alpha" record by search.
  const report = {
    ...reports.find((r) => r.id === "RPT-A1")!,
    id: `RPT-L14-${run}-${suffix}`,
    title: "L14 T5b review",
  };
  await repo.reports.create(report);
  const saved = await repo.reports.save(report.id, {
    report,
    inv,
    finance: { run } as never,
    issues: [],
    actions: [],
    audit: [],
  });
  return { id: report.id, version: saved.version };
}
const reviewOf = async (id: string) =>
  (await repo.reports.read()).reviews.find((r) => r.report === id);

describe("report review in production (L14 T5b)", { timeout: 60_000 }, () => {
  afterEach(() => signOut());

  it("goes to a reviewer of the org, never the submitter, who approves it once and makes the report Approved; another org sees and does nothing", async () => {
    const { id, version } = await draft("A");
    expect((await repo.reports.read()).reviewers).toEqual(["Test Reviewer"]);
    await expect(repo.reports.submit(id, version, "Somebody Typed")).rejects.toThrow(
      /reviewer list/,
    );
    await expect(repo.reports.submit(id, version, "Test Analyst")).rejects.toThrow(/reviewer list/);
    await repo.reports.submit(id, version, "Test Reviewer");
    await repo.reports.comment(id, version, "The period is the third quarter.");
    await expect(repo.reports.decide(id, version, "Approved", "")).rejects.toThrow(
      /submitter cannot approve/,
    );
    await signOut();

    await as("INVESTIGATOR");
    await expect(repo.reports.comment(id, version, "From Bravo")).rejects.toThrow();
    await expect(repo.reports.decide(id, version, "Approved", "From Bravo")).rejects.toThrow();
    const b = await raw("INVESTIGATOR");
    const { data: bravoReviewers } = await b.rpc("org_reviewers");
    const forged = await b
      .from("report_reviews")
      .insert({ report: id, version, reviewer: (bravoReviewers as { id: string }[])[0]!.id });
    expect(forged.error).not.toBeNull();
    expect(await reviewOf(id)).toBeUndefined();
    await signOut();

    await as("REVIEWER");
    await repo.reports.decide(id, version, "Approved", "Checked against the filing.");
    await expect(repo.reports.decide(id, version, "Approved", "Again")).rejects.toThrow(
      /already approved/,
    );
    expect(await reviewOf(id)).toMatchObject({
      version,
      submittedBy: "Test Analyst",
      reviewer: "Test Reviewer",
      comments: [{ by: "Test Analyst", text: "The period is the third quarter." }],
      decision: {
        decision: "Approved",
        by: "Test Reviewer",
        comment: "Checked against the filing.",
      },
    });
    expect((await repo.investigations.read()).reports.find((r) => r.id === id)?.status).toBe(
      "Approved",
    );
    const events = (await repo.audit.read()).filter((e) => e.entity === id).map((e) => e.action);
    expect(events).toEqual(expect.arrayContaining(["Submitted", "Commented", "Approved"]));
  });

  it("refuses approving after a rejection, and keeps every step from being changed or deleted", async () => {
    const { id, version } = await draft("R");
    await repo.reports.submit(id, version, "Test Reviewer");
    await signOut();
    await as("REVIEWER");
    await expect(repo.reports.decide(id, version, "Rejected", " ")).rejects.toThrow(
      /needs a comment/,
    );
    await repo.reports.decide(
      id,
      version,
      "Rejected",
      "The equity figure is from the wrong period.",
    );
    await expect(repo.reports.decide(id, version, "Approved", "On second thought")).rejects.toThrow(
      /already rejected/,
    );
    const r = await raw("REVIEWER");
    await r.from("review_steps").delete().eq("report", id);
    await r.from("review_steps").update({ text: "Fine" }).eq("report", id);
    await r.from("report_reviews").delete().eq("report", id);
    expect((await reviewOf(id))?.decision).toMatchObject({
      decision: "Rejected",
      comment: "The equity figure is from the wrong period.",
    });
  });
});

// L14 T6: the council's findings, against the same project. Org B's investigator drafts a sector
// report from BIAT's recorded filing, whose findings the policy verifies, and its validator reviews.
const rec = (f: string) => readFileSync(`src/test/recorded/tn/${f}`);
const recorded = vi.fn<typeof fetch>(async (u) => {
  const url = String(u);
  if (url.includes("bct.gov.tn")) return new Response(rec("bct-usd-2026-09-30.html"));
  if (url.endsWith(".pdf")) return new Response(rec("biat-q3-2026.pdf"));
  if (url.includes("type_societe=3126")) return new Response(rec("biat-listing.html"));
  return new Response("", { status: 404 });
});

describe("the council's findings on the review (L14 T6)", { timeout: 90_000 }, () => {
  afterEach(() => signOut());

  it("C3, C13: takes a version's sign-off only from its approval and its states only from the policy; the list then reads it as the page does", async () => {
    const banks = await readSector({ fetch: recorded, sleep: async () => {} });
    await as("INVESTIGATOR");
    const id = await openSectorInvestigation(repo, banks, "Test Investigator");
    const { investigations, reports } = await repo.investigations.read();
    const report = reports.find((r) => r.id === id)!;
    const inv = investigations.find((i) => i.id === report.investigation)!;
    const honest = { report, inv, issues: [], actions: [], audit: [] };
    const v1 = await repo.reports.save(id, honest);
    const forged = await (
      await raw("INVESTIGATOR")
    )
      .from("report_versions")
      .insert({
        report: id,
        snapshot: {
          ...honest,
          inv: {
            ...inv,
            // VERIFIED with no facts behind it.
            findings: inv.findings.map(({ facts: _facts, ...f }) => ({ ...f, state: "VERIFIED" })),
          },
          signoff: { by: "Test Validator", at: "2026-11-28 12:00" },
        },
      })
      .select("version")
      .single();
    const v2 = (await repo.reports.read()).versions.find(
      (v) => v.report === id && v.version === forged.data?.version,
    )!;
    expect(v2.snapshot.signoff).toBeUndefined();
    expect(v2.snapshot.inv.findings.map((f) => f.state)).not.toContain("VERIFIED");

    const { reviewers } = await repo.reports.read();
    expect(reviewers).toContain("Test Validator");
    await repo.reports.submit(id, v1.version, "Test Validator");
    await signOut();
    await as("VALIDATOR");
    await repo.reports.decide(id, v1.version, "Approved", "Checked against the filing.");
    const { versions, reviews } = await repo.reports.read();
    const approved = reviews.find((r) => r.report === id)!.decision!;
    const page = buildReport({
      ...versions.find((v) => v.report === id && v.version === v1.version)!.snapshot,
      notice: exportNotice(),
      signoff: { by: approved.by, at: approved.at },
    });
    const listed = (await repo.investigations.read()).reports.find((r) => r.id === id)!;
    expect([listed.status, listed.state]).toEqual(["Approved", page.state]);
    expect(page.state).toBe("VERIFIED");
  });

  it("C10: takes one of two versions submitted at once", async () => {
    const { id, version } = await draft("C");
    await repo.reports.save(
      id,
      (await repo.reports.read()).versions.find((v) => v.report === id)!.snapshot,
    );
    const [one, two] = [await raw("ANALYST"), await raw("ANALYST")];
    const { data } = await one.rpc("org_reviewers");
    const reviewer = (data as { id: string }[])[0]!.id;
    const results = await Promise.all(
      [one, two].map((db, i) =>
        db.from("report_reviews").insert({ report: id, version: version + i, reviewer }),
      ),
    );
    expect(results.filter((r) => r.error === null)).toHaveLength(1);
  });
});
