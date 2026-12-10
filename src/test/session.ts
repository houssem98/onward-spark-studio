import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { loadEnv } from "vite";
import { expect, inject } from "vitest";

import type { Role } from "./test-sessions";

export type { Role };

const env = loadEnv("test", process.cwd(), "");

/** Puts `who`'s shared session on `client`. Never sign it out: that would end it for every file. */
export async function putSession<C extends SupabaseClient>(client: C, who: Role): Promise<C> {
  const s = inject("sessions")[who];
  if (!s)
    throw new Error(`No test session for ${who}: ${inject("sessionErrors")[who] ?? "unknown"}`);
  // Shared sessions are never refreshed: a refresh rotates the token under every other holder.
  await client.auth.stopAutoRefresh();
  // setSession asks the server for the session's user, so this is the one round trip a sign-in was.
  const { data, error } = await client.auth.setSession(s);
  if (error) throw error;
  // A dead session would make every refusal below pass for the wrong reason.
  expect(data.user?.email).toBe(s.email);
  return client;
}

/** A client of its own, holding `who`'s shared session. */
export const clientAs = (who: Role) =>
  putSession(
    createClient(env["VITE_SUPABASE_URL"] ?? "", env["VITE_SUPABASE_PUBLISHABLE_KEY"] ?? "", {
      auth: { persistSession: false, autoRefreshToken: false },
    }),
    who,
  );
