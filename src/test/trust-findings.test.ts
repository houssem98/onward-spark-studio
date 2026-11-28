import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8").replace(/\r\n/g, "\n");

const SEVERITIES = ["critical", "high", "medium", "low"];

interface Finding {
  id: string;
  severity: string;
  body: string;
}

function findings(): Finding[] {
  const text = read("docs/audit/TRUST_FINDINGS.md");
  return text
    .split(/^### /m)
    .slice(1)
    .map((block) => {
      const [head = "", ...rest] = block.split("\n");
      const [id = "", severity = ""] = head.split(" · ");
      return { id, severity, body: rest.join("\n") };
    });
}

function ledgerTasks(): Set<string> {
  const tasks = new Set<string>();
  for (const f of readdirSync(join(root, "docs/loops"))) {
    const loop = f.match(/^(L\d+)_/)?.[1];
    if (!loop) continue;
    for (const m of read(`docs/loops/${f}`).matchAll(/^- \[[ x]\] (T\d+)\b/gm)) {
      tasks.add(`${loop} ${m[1]}`);
    }
  }
  return tasks;
}

describe("trust findings", () => {
  it("lists findings with unique ids and a known severity", () => {
    const list = findings();
    expect(list.length).toBeGreaterThan(0);
    expect(list.filter((f) => !/^F\d+$/.test(f.id)).map((f) => f.id)).toEqual([]);
    expect(new Set(list.map((f) => f.id)).size).toBe(list.length);
    expect(list.filter((f) => !SEVERITIES.includes(f.severity)).map((f) => f.id)).toEqual([]);
  });

  it("cites code evidence on every finding", () => {
    const bad = findings().filter(
      (f) => !/^- Evidence: .*`[^`]+\.(tsx?|md|json|html)#[^`]+`/m.test(f.body),
    );
    expect(bad.map((f) => f.id)).toEqual([]);
  });

  it("names a fixing task that exists in a ledger", () => {
    const tasks = ledgerTasks();
    const bad = findings().filter((f) => {
      const fix = f.body.match(/^- Fix: (.+)$/m)?.[1];
      const named = [...(fix ?? "").matchAll(/\b(L\d+ T\d+)\b/g)].map((m) => m[1]!);
      return named.length === 0 || named.some((t) => !tasks.has(t));
    });
    expect(bad.map((f) => f.id)).toEqual([]);
  });

  it("states whether each finding is open or fixed", () => {
    const bad = findings().filter((f) => !/^- Status: (open|fixed)\b/m.test(f.body));
    expect(bad.map((f) => f.id)).toEqual([]);
  });

  it("states each finding's demo and production status with a citation, and Status sums them", () => {
    const env = (f: Finding, name: string) =>
      f.body.match(
        new RegExp(
          `^- ${name}: (open|fixed|n/a)\\b.*\`[^\`]+\\.(tsx?|md|json|html|sql|mjs)(#[^\`]+)?\``,
          "m",
        ),
      )?.[1];
    const bad = findings().filter((f) => {
      const demo = env(f, "Demo");
      const production = env(f, "Production");
      const open = demo === "open" || production === "open";
      return !demo || !production || /^- Status: open\b/m.test(f.body) !== open;
    });
    expect(bad.map((f) => f.id)).toEqual([]);
  });

  it("backs each environment's status: one line each, fixed cites a test, n/a cites a line", () => {
    const bad = findings().flatMap((f) =>
      ["Demo", "Production"].flatMap((name) => {
        const lines = f.body.match(new RegExp(`^- ${name}: .*$`, "gm")) ?? [];
        if (lines.length !== 1) return [`${f.id} ${name}: ${lines.length} lines`];
        const line = lines[0]!;
        if (
          /^- \w+: fixed\b/.test(line) &&
          !/`(src\/test\/[^`]+\.test|e2e\/[^`]+\.spec)\.tsx?[#`]/.test(line)
        )
          return [`${f.id} ${name}: fixed cites no test`];
        if (/^- \w+: n\/a\b/.test(line) && !/`[^`]+#[^`]+`/.test(line))
          return [`${f.id} ${name}: n/a cites no line`];
        return [];
      }),
    );
    expect(bad).toEqual([]);
  });
});
