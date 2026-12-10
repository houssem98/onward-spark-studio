import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { describe, expect, it, vi } from "vitest";

import { handleBank } from "@/lib/bank.server";
import { pdfItems, readLatestFiled } from "@/lib/tn-connector.server";
import { FILED_ROWS, parseFiled } from "@/lib/tn-filings";
import type { SourceRun } from "@/lib/source-runs.server";

import { clientAs } from "./session";

// L14 T5: each org's bank from its filings. Recorded on 2026-11-10: BIAT's listing and statement and
// the BCT's rate; every other bank's listing answers 404 here. STB's statement is read from disk.
const rec = (f: string) => readFileSync(`src/test/recorded/tn/${f}`);
const recorded = vi.fn<typeof fetch>(async (u) => {
  const url = String(u);
  if (url.includes("bct.gov.tn")) return new Response(rec("bct-usd-2026-09-30.html"));
  if (url.endsWith(".pdf")) return new Response(rec("biat-q3-2026.pdf"));
  if (url.includes("type_societe=3126")) return new Response(rec("biat-listing.html"));
  return new Response("", { status: 404 });
});
const opts = {
  fetch: recorded,
  sleep: async () => {},
  now: () => new Date("2026-11-10T09:00:00Z"),
};
const items = async (f: string) => pdfItems(new Uint8Array(rec(f)));
const env = loadEnv("test", process.cwd(), "");
const token = async (who: "ANALYST" | "INVESTIGATOR") => {
  const db = createClient(
    env["VITE_SUPABASE_URL"] ?? "",
    env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? "",
    {
      auth: { persistSession: false },
    },
  );
  const { data, error } = await db.auth.signInWithPassword({
    email: env[`TEST_${who}_EMAIL`] ?? "",
    password: env[`TEST_${who}_PASSWORD`] ?? "",
  });
  if (error) throw error;
  return { db, bearer: `Bearer ${data.session.access_token}` };
};
// The shared session, for every test that does not sign out (L16 T0); `token` is for C9, which does.
const shared = async (who: "ANALYST" | "INVESTIGATOR") => {
  const db = await clientAs(who);
  return { db, bearer: `Bearer ${(await db.auth.getSession()).data.session?.access_token}` };
};

describe("each org's bank from its filings (L14 T5)", { timeout: 60_000 }, () => {
  it("reads every row every bank files from BIAT's and STB's statements, in dinars at the period end", async () => {
    const biat = parseFiled(await items("biat-q3-2026.pdf"));
    const stb = parseFiled(await items("stb-q3-2026.pdf"));
    expect([biat.periodEnd, stb.periodEnd]).toEqual(["2026-09-30", "2026-09-30"]);
    expect(biat.rows.map((r) => r.name)).toEqual(FILED_ROWS.map(([name]) => name));
    expect([...biat.rows, ...stb.rows].filter((r) => r.tnd === null)).toEqual([]);
    const tnd = (name: string) => biat.rows.find((r) => r.name === name)!.tnd;
    expect(tnd("Produit net bancaire")).toBeCloseTo(1_236_054_972.0, 0);
    expect(tnd("Encours des crédits")).toBeCloseTo(13_324_356_427.0, 0);
    expect(tnd("Capitaux propres")).toBeCloseTo(2_123_642_172.5, 0);
  });

  it("gives each row its filing, period, unit, rate and the policy's state", async () => {
    const r = await readLatestFiled("3126", opts);
    if (r.state !== "ok") throw new Error(r.detail);
    expect(r).toMatchObject({
      bank: "BIAT",
      periodEnd: "2026-09-30",
      source: expect.stringMatching(/\.pdf$/),
    });
    const row = (name: string) => {
      const x = r.rows.find((y) => y.name === name)!;
      if (x.value === null) throw new Error(x.reason);
      return x;
    };
    expect(row("Produit net bancaire")).toMatchObject({
      unit: "USD M",
      period: "Year to 2026-09-30",
      fx: { tndPerUsd: 2.97745, date: "2026-09-30" },
      state: "VERIFIED",
      metric: "net_banking_income",
    });
    expect(row("Produit net bancaire").value!.toFixed(1)).toBe("415.1");
    expect(row("Capitaux propres")).toMatchObject({ period: "At 2026-09-30", state: "VERIFIED" });
    // A row the registry does not define gets the state the policy gives it, with its reason.
    expect(row("Commissions en produits").state).toBe("PARTIALLY_VERIFIED");
    expect(row("Commissions en produits").reasons.join(" ")).toMatch(/no metric/i);
  });

  it("knows each org's bank from the database, and refuses a caller with no session", async () => {
    const a = await shared("ANALYST");
    const b = await shared("INVESTIGATOR");
    expect((await a.db.rpc("my_bank")).data).toBe("3126");
    expect((await b.db.rpc("my_bank")).data).toBe("3136");
    expect((await handleBank(new Request("http://x/api/bank"), opts)).status).toBe(401);
    const biat = await (
      await handleBank(
        new Request("http://x/api/bank", { headers: { authorization: a.bearer } }),
        opts,
      )
    ).json();
    expect(biat.bank).toMatchObject({ company: "3126", bank: "BIAT", state: "ok" });
    // STB's listing is not recorded, so org B's read fails here, by STB's id: the mapping held.
    const stb = await (
      await handleBank(
        new Request("http://x/api/bank", { headers: { authorization: b.bearer } }),
        opts,
      )
    ).json();
    expect(stb.bank).toMatchObject({ company: "3136", bank: "STB", state: "http_error" });
  });
});

describe("the council's findings on the bank route (L14 T6)", { timeout: 60_000 }, () => {
  it("C9: refuses an ended session's token as signed out", async () => {
    const a = await token("ANALYST");
    await a.db.auth.signOut({ scope: "local" });
    const res = await handleBank(
      new Request("http://x/api/bank", { headers: { authorization: a.bearer } }),
      opts,
    );
    expect([res.status, await res.json()]).toEqual([401, { error: "Not signed in" }]);
  });

  it("C16: records each source the overview reads, as Source Health counts them", async () => {
    const record = vi.fn(async (_run: SourceRun) => {});
    await readLatestFiled("3126", { ...opts, record });
    expect(record.mock.calls.map(([run]) => [run.source, run.ok])).toEqual([
      ["tn-filings", true],
      ["bct-usd", true],
    ]);
  });
});
