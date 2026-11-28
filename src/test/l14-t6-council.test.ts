import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { pdfItems } from "@/lib/tn-connector.server";
import { parseFiled } from "@/lib/tn-filings";
import { migrated } from "./db";

// L14 T6, the council's findings that reproduce without the test project.
const DIR = "src/test/recorded/tn/";

describe("the council's findings on L14 (T6)", () => {
  it("reads every filed row of every recorded statement, Amen's wrapped labels included", async () => {
    const missing = await Promise.all(
      readdirSync(DIR)
        .filter((f) => f.endsWith(".pdf"))
        .map(async (f) => {
          const { rows } = parseFiled(await pdfItems(new Uint8Array(readFileSync(DIR + f))));
          const tnd = Object.fromEntries(rows.map((r) => [r.name, r.tnd ?? NaN]));
          // The rows a wrapped label is matched to reconcile: net banking income is the banking
          // income less the banking charges, to the filing's rounding (BTE's is a thousand dinars off).
          const nbi =
            tnd["Produits d'exploitation bancaire"]! - tnd["Charges d'exploitation bancaire"]!;
          return [
            f,
            rows.filter((r) => r.tnd === null).map((r) => r.name),
            Math.abs(nbi / tnd["Produit net bancaire"]! - 1) < 1e-4,
          ] as const;
        }),
    );
    expect(missing.filter(([, names]) => names.length)).toEqual([]);
    expect(missing.filter(([, , reconciles]) => !reconciles).map(([f]) => f)).toEqual([]);
  }, 120_000);
});

// The review's rules, as the database's triggers hold them: an empty database from every migration,
// org A's analyst and reviewer, each acting by the claims a request carries.
const ALPHA = "00000000-0000-4000-8000-00000000000a";
const ANALYST = "a1111111-1111-4111-8111-111111111111";
const REVIEWER = "a2222222-2222-4222-8222-222222222222";
async function reviewDb() {
  const db = await migrated();
  await db.exec(`
    insert into auth.users (id) values ('${ANALYST}'), ('${REVIEWER}');
    insert into public.profiles (id, name, role, org_id) values
      ('${ANALYST}', 'Analyst', 'credit_analyst', '${ALPHA}'),
      ('${REVIEWER}', 'Reviewer', 'reviewer', '${ALPHA}');
  `);
  const as = (who: string) =>
    db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: who })]);
  const draft = async (id: string, creator: string, saver = creator) => {
    await as(creator);
    await db.exec(
      `insert into public.reports (id, org_id, title) values ('${id}', '${ALPHA}', 'x')`,
    );
    await as(saver);
    await db.exec(
      `insert into public.report_versions (report, org_id, snapshot) values ('${id}', '${ALPHA}', '{"signoff": {"by": "Reviewer"}}')`,
    );
  };
  const submit = (id: string) =>
    db.exec(
      `insert into public.report_reviews (org_id, report, version, reviewer) values ('${ALPHA}', '${id}', 1, '${REVIEWER}')`,
    );
  const decide = (id: string, kind: string) =>
    db.exec(
      `insert into public.review_steps (org_id, report, version, kind, text) values ('${ALPHA}', '${id}', 1, '${kind}', 'why')`,
    );
  return { db, as, draft, submit, decide };
}

describe("the review in the database (L14 T6)", () => {
  it("C1: refuses a reviewer who created the report or saved the version", async () => {
    const { db, as, draft, submit } = await reviewDb();
    await draft("BY-REVIEWER", REVIEWER);
    await draft("SAVED-BY-REVIEWER", ANALYST, REVIEWER);
    await as(ANALYST);
    await expect(submit("BY-REVIEWER")).rejects.toThrow(/saved this version or created/);
    await expect(submit("SAVED-BY-REVIEWER")).rejects.toThrow(/saved this version or created/);
    await db.close();
  }, 60_000);

  it("C2: gives a report one approval path, so a rejected review cannot be approved through approvals", async () => {
    const { db, as, draft, submit, decide } = await reviewDb();
    await draft("REVIEWED", ANALYST);
    await as(ANALYST);
    await submit("REVIEWED");
    await as(REVIEWER);
    await decide("REVIEWED", "Rejected");
    await as(ANALYST);
    await expect(
      db.exec(
        `insert into public.submissions (kind, subject, org_id) values ('report', 'REVIEWED', '${ALPHA}')`,
      ),
    ).rejects.toThrow(/reviewed by version/);
    await as(REVIEWER);
    await expect(
      db.exec(
        `insert into public.approvals (kind, subject, org_id, decision) values ('report', 'REVIEWED', '${ALPHA}', 'Approved')`,
      ),
    ).rejects.toThrow(/reviewed by version/);
    const { rows } = await db.query("select status from public.reports where id = 'REVIEWED'");
    expect(rows).toEqual([{ status: "Draft" }]);
    await draft("QUEUED", ANALYST);
    await db.exec(
      `insert into public.submissions (kind, subject, org_id) values ('report', 'QUEUED', '${ALPHA}')`,
    );
    await expect(submit("QUEUED")).rejects.toThrow(/approvals queue/);
    await db.close();
  }, 60_000);

  it("C3, C11, C19: keeps no stored sign-off, rechecks the reviewer's role, and keeps every step as written", async () => {
    const { db, as, draft, submit, decide } = await reviewDb();
    await draft("R", ANALYST);
    const { rows } = await db.query(
      "select snapshot from public.report_versions where report = 'R'",
    );
    expect(rows).toEqual([{ snapshot: {} }]);
    await submit("R");
    await db.exec(`update public.profiles set role = 'credit_analyst' where id = '${REVIEWER}'`);
    await as(REVIEWER);
    await expect(decide("R", "Approved")).rejects.toThrow(/no longer may approve/);
    await expect(db.exec("delete from public.report_reviews")).rejects.toThrow(/immutable/);
    await db.exec(`update public.profiles set role = 'reviewer' where id = '${REVIEWER}'`);
    await decide("R", "Rejected");
    await expect(db.exec("update public.review_steps set text = 'Fine'")).rejects.toThrow(
      /immutable/,
    );
    await expect(db.exec("delete from public.review_steps")).rejects.toThrow(/immutable/);
    await db.close();
  }, 60_000);
});
