import { z } from "npm:zod@3.25.76";

import { corsHeaders, jsonResponse } from "../_shared/cors.ts";
import { createAdminClient } from "../_shared/supabase.ts";
import {
  assertBroadcasterRole,
  verifyTwitchBearerToken
} from "../_shared/twitch.ts";

const schema = z.object({
  channelId: z.string().min(1)
});

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const token = await verifyTwitchBearerToken(request.headers.get("authorization"));
    assertBroadcasterRole(token.role);

    const { channelId } = schema.parse(await request.json());

    if (token.channelId !== channelId) {
      throw new Error("Channel mismatch.");
    }

    const supabase = createAdminClient();

    const [{ data: prayers, error: prayersError }, { data: settings, error: settingsError }] =
      await Promise.all([
        supabase
          .from("prayers")
          .select("*")
          .eq("channel_id", channelId)
          .eq("status", "pending")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("channel_settings")
          .select("*")
          .eq("channel_id", channelId)
          .maybeSingle()
      ]);

    if (prayersError) {
      throw prayersError;
    }

    if (settingsError) {
      throw settingsError;
    }

    return jsonResponse({
      pendingPrayers: (prayers ?? []).map((row) => ({
        id: row.id,
        channelId: row.channel_id,
        displayName: row.display_name,
        category: row.category,
        message: row.message,
        status: row.status,
        isAnointed: row.is_anointed,
        createdAt: row.created_at
      })),
      settings: settings
        ? {
            channelId: settings.channel_id,
            threshold: settings.threshold,
            autoApproveCategories: settings.auto_approve_categories,
            duplicateWindowSeconds: settings.duplicate_window_seconds,
            blockedTerms: settings.blocked_terms
          }
        : {
            channelId,
            threshold: 500,
            autoApproveCategories: ["gratitude", "blessing"],
            duplicateWindowSeconds: 300,
            blockedTerms: []
          }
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
