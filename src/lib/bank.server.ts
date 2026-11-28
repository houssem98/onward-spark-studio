import { readLatestFiled } from "@/lib/tn-connector.server";
import { supabaseAs } from "@/repo/supabase";

// The caller's own bank (L14 T5): the database names it by the caller's org (`my_bank`, the human's
// T3 ruling of 2026-11-28), and its latest filing is read here, since only the server may reach the
// exchange's site.
export async function handleBank(
  request: Request,
  opts: Parameters<typeof readLatestFiled>[1] = {},
) {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) return Response.json({ error: "Not signed in" }, { status: 401 });
  const { data, error } = await supabaseAs(token).rpc("my_bank");
  if (error)
    return Response.json(
      { error: error.message },
      { status: error.message === "Not signed in" ? 401 : 403 },
    );
  if (!data)
    return Response.json({
      bank: null,
      reason: "Your organisation names no listed bank, so production holds no bank data.",
    });
  return Response.json({ bank: await readLatestFiled(data as string, opts) });
}
