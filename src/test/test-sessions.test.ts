import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// L16 T0: only the global setup signs the shared roles in, and nothing signs them out. The two files
// that test sign-in and sign-out themselves sign in sessions of their own.
const OWN_SESSIONS = new Set([
  "test-sessions.ts",
  "test-sessions.test.ts",
  "identity.test.ts",
  "l14-t5-filings.test.ts",
]);
const SPENDS = [
  /\.signInWithPassword\(/,
  /\.auth\.signOut\(/,
  /import\s*\{[^}]*\b(signIn|signOut)\b[^}]*\}\s*from\s*"@\/repo\/supabase"/,
];

describe("test sessions (L16 T0)", () => {
  it("no test file signs a shared role in or out", () => {
    const offenders = readdirSync("src/test")
      .filter((f) => /\.tsx?$/.test(f) && !OWN_SESSIONS.has(f))
      .filter((f) => SPENDS.some((p) => p.test(readFileSync(`src/test/${f}`, "utf8"))));
    expect(offenders).toEqual([]);
  });
});
