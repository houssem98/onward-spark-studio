import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { pdfItems } from "@/lib/tn-connector.server";
import { FILED_ROWS, parseIndicators, statementRows } from "@/lib/tn-filings";

// L14 T4: the eleven statements recorded on 2026-11-10 to 2026-11-15, one per listed bank.
const DIR = "src/test/recorded/tn/";
const statements = readdirSync(DIR).filter((f) => f.endsWith(".pdf"));

describe("the rows the filings carry (L14 T4)", () => {
  it("lists the rows every bank files, each found once in every statement, per bank and period", async () => {
    const read = await Promise.all(
      statements.map(async (f) => {
        const items = await pdfItems(new Uint8Array(readFileSync(DIR + f)));
        // A label can wrap onto the next row's line (Amen), so rows are matched on the joined text.
        const text = statementRows(items).join("");
        const found = Object.fromEntries(
          FILED_ROWS.map(([name, re]) => [name, text.match(new RegExp(re, "g"))?.length ?? 0]),
        );
        return [f.replace("-q3-2026.pdf", ""), parseIndicators(items).periodEnd, found] as const;
      }),
    );
    expect(read.map(([bank, period]) => `${bank} ${period}`)).toEqual(
      ["amen", "atb", "attijari", "bh", "biat", "bna", "bte", "stb", "ubci", "uib", "wifack"].map(
        (b) => `${b} 2026-09-30`,
      ),
    );
    const once = Object.fromEntries(FILED_ROWS.map(([name]) => [name, 1]));
    expect(Object.fromEntries(read.map(([bank, , found]) => [bank, found]))).toEqual(
      Object.fromEntries(read.map(([bank]) => [bank, once])),
    );
    expect(FILED_ROWS.map(([name]) => name)).toEqual([
      "Produits d'exploitation bancaire",
      "Commissions en produits",
      "Charges d'exploitation bancaire",
      "Commissions encourues",
      "Produit net bancaire",
      "Charges opératoires",
      "Frais de personnel",
      "Charges générales d'exploitation",
      "Structure du portefeuille",
      "Encours des crédits",
      "Encours des dépôts",
      "Dépôts à vue",
      "Capitaux propres",
    ]);
  }, 120_000);
});
