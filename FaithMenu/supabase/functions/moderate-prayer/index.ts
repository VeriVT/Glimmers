import { z } from "npm:zod@3.25.76";

import { corsHeaders, jsonResponse } from "../_shared/cors.ts";
import { createAdminClient } from "../_shared/supabase.ts";
import {
  assertBroadcasterRole,
  verifyTwitchBearerToken
} from "../_shared/twitch.ts";

const schema = z.object({
  channelId: z.string().min(1),
  prayerId: z.string().uuid(),
  action: z.enum(["approve", "reject", "anoint"])
});

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const token = await verifyTwitchBearerToken(request.headers.get("authorization"));
    assertBroadcasterRole(token.role);

    const body = schema.parse(await request.json());

    if (token.channelId !== body.channelId) {
      throw new Error("Channel mismatch.");
    }

    const supabase = createAdminClient();

    const update =
      body.action === "reject"
        ? {
            status: "rejected",
            is_anointed: false,
            moderated_at: new Date().toISOString(),
            moderated_by: token.userId
          }
        : {
            status: "approved",
            is_anointed: body.action === "anoint",
            moderated_at: new Date().toISOString(),
            moderated_by: token.userId
          };

    const { error } = await supabase
      .from("prayers")
      .update(update)
      .eq("id", body.prayerId)
      .eq("channel_id", body.channelId);

    if (error) {
      throw error;
    }

    return jsonResponse({
      ok: true,
      action: body.action
    });
  } catch (error) {
    return jsonResponse(
      {
        error: error instanceof Error ? error.message : "Unexpected error"
      },
      { status: 400 }
    );
  }
});
