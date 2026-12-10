import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import type { TestProject } from "vitest/node";

// L16 T0: the test project allows about 30 password sign-ins in 5 minutes, and signing in per test
// spent them (L15 T0, runs 7 and 8). Each role signs in once and its session is kept in a git-ignored
// cache while 20 minutes or more of it remain, so a run usually signs in no one. Tests take the
// session through `src/test/session.ts` and never sign it out: the app's sign-out ends the session
// on the server, scope local included, which would end it for every file.
export const ROLES = ["ANALYST", "INVESTIGATOR", "VALIDATOR", "ADMIN", "REVIEWER"] as const;
export type Role = (typeof ROLES)[number];
export interface Shared {
  email: string;
  access_token: string;
  refresh_token: string;
  expires_at: number;
}

declare module "vitest" {
  export interface ProvidedContext {
    sessions: Partial<Record<Role, Shared>>;
    sessionErrors: Partial<Record<Role, string>>;
  }
}

const CACHE = "node_modules/.cache/bankintelli-test-sessions.json";
const MIN_LEFT_S = 20 * 60;

export default async function setup(project: TestProject) {
  const env = loadEnv("test", process.cwd(), "");
  const url = env["VITE_SUPABASE_URL"] ?? "";
  const key = env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? "";
  const cached: Partial<Record<Role, Shared>> = existsSync(CACHE)
    ? JSON.parse(readFileSync(CACHE, "utf8"))
    : {};
  const sessions: Partial<Record<Role, Shared>> = {};
  const sessionErrors: Partial<Record<Role, string>> = {};
  let signIns = 0;
  for (const who of ROLES) {
    const email = env[`TEST_${who}_EMAIL`];
    const password = env[`TEST_${who}_PASSWORD`];
    if (!url || !key || !email || !password) {
      sessionErrors[who] = `TEST_${who}_EMAIL, its password or the project's URL is not set`;
      continue;
    }
    const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const c = cached[who];
    // A cached session counts only while it is long enough and the server still knows it.
    if (
      c?.email === email &&
      c.expires_at - Date.now() / 1000 >= MIN_LEFT_S &&
      (await db.auth.getUser(c.access_token)).data.user?.email === email
    ) {
      sessions[who] = c;
      continue;
    }
    const { data, error } = await db.auth.signInWithPassword({ email, password });
    signIns++;
    if (error || !data.session) {
      sessionErrors[who] = error?.message ?? "no session";
      continue;
    }
    const { access_token, refresh_token, expires_at = 0 } = data.session;
    sessions[who] = { email, access_token, refresh_token, expires_at };
  }
  mkdirSync("node_modules/.cache", { recursive: true });
  writeFileSync(CACHE, JSON.stringify(sessions));
  console.log(`test sessions: ${signIns} password sign-ins`);
  project.provide("sessions", sessions);
  project.provide("sessionErrors", sessionErrors);
}
