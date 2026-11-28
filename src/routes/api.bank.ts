import { createFileRoute } from "@tanstack/react-router";

import { handleBank } from "@/lib/bank.server";
import { serviceClient } from "@/lib/service.server";
import { supabaseRuns } from "@/lib/source-runs.server";

// The signed-in user's own bank, from its latest filing (L14 T5).
export const Route = createFileRoute("/api/bank")({
  server: {
    handlers: {
      GET: ({ request }) => {
        const client = serviceClient();
        return handleBank(request, client ? { record: supabaseRuns(client).record } : {});
      },
    },
  },
});
