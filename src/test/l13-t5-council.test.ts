import { describe, expect, it } from "vitest";

import { demoRepo as repo } from "@/repo/demo";

describe("L13 T5 council", () => {
  it("C5: the demo refuses an investigation or a report created as Approved", async () => {
    const { investigations, reports } = await repo.investigations.read();
    await expect(
      repo.investigations.create({ ...investigations[0]!, id: "INV-L13-C5", status: "Approved" }),
    ).rejects.toThrow(/approval/);
    await expect(
      repo.reports.create({ ...reports[0]!, id: "RPT-L13-C5", status: "Approved" }),
    ).rejects.toThrow(/approval/);
  });
});
