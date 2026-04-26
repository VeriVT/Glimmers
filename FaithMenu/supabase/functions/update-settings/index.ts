import { z } from "npm:zod@3.25.76";

import { corsHeaders, jsonResponse } from "../_shared/cors.ts";
import { createAdminClient } from "../_shared/supabase.ts";
import {
  assertBroadcasterRole,
  verifyTwitchBearerToken
} from "../_shared/twitch.ts";

const schema = z.object({
  channelId: z.string().min(1),
  threshold: z.number().int().positive(),
  autoApproveCategories: z
    .array(
      z.enum(["blessing", "confession", "request", "gratitude", "omen"])
    )
    .max(5),
  duplicateWindowSeconds: z.number().int().min(0).max(86_400),
  blockedTerms: z.array(z.string().min(1).max(60)).max(50)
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

    const normalizedCategories = [...new Set(body.autoApproveCategories)];
    const normalizedBlockedTerms = [
      ...new Set(
        body.blockedTerms
          .map((value) => value.trim().toLowerCase())
          .filter(Boolean)
      )
    ];

    const { error: settingsError } = await supabase.from("channel_settings").upsert({
      channel_id: body.channelId,
      threshold: body.threshold,
      auto_approve_categories: normalizedCategories,
      duplicate_window_seconds: body.duplicateWindowSeconds,
      blocked_terms: normalizedBlockedTerms
    });

    if (settingsError) {
      throw settingsError;
    }

    const { data: existingMeter } = await supabase
      .from("faith_meter")
      .select("total_points")
      .eq("channel_id", body.channelId)
      .maybeSingle();

    const { error: meterError } = await supabase.from("faith_meter").upsert({
      channel_id: body.channelId,
      threshold: body.threshold,
      total_points: existingMeter?.total_points ?? 0
    });

    if (meterError) {
      throw meterError;
    }

    return jsonResponse({
      ok: true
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
