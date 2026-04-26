import { z } from "npm:zod@3.25.76";

import { corsHeaders, jsonResponse } from "../_shared/cors.ts";
import { createAdminClient } from "../_shared/supabase.ts";

const categoryValues = [
  "blessing",
  "confession",
  "request",
  "gratitude",
  "omen"
] as const;

const canonicalRedeemSchema = z.object({
  eventId: z.string().min(1),
  channelId: z.string().min(1),
  displayName: z.string().min(1).max(60),
  userId: z.string().min(1).max(80).optional(),
  redemptionType: z.enum(["prayer", "faith"]),
  category: z.enum(categoryValues).optional(),
  message: z.string().max(220).optional(),
  amount: z.number().int().nonnegative().default(0)
});

const PER_USER_PRAYER_LIMIT = 3;

type CanonicalRedeemPayload = z.infer<typeof canonicalRedeemSchema>;

function toRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

function getPathValue(source: Record<string, unknown>, path: string): unknown {
  return path.split(".").reduce<unknown>((current, segment) => {
    const currentRecord = toRecord(current);

    if (!currentRecord) {
      return undefined;
    }

    return currentRecord[segment];
  }, source);
}

function pickString(source: Record<string, unknown>, paths: string[]) {
  for (const path of paths) {
    const value = getPathValue(source, path);

    if (typeof value === "string") {
      const trimmed = value.trim();

      if (trimmed) {
        return trimmed;
      }
    }
  }

  return undefined;
}

function pickNumber(source: Record<string, unknown>, paths: string[]) {
  for (const path of paths) {
    const value = getPathValue(source, path);

    if (typeof value === "number" && Number.isFinite(value)) {
      return Math.max(0, Math.trunc(value));
    }

    if (typeof value === "string") {
      const parsed = Number(value.trim());

      if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
        return Math.max(0, Math.trunc(parsed));
      }
    }
  }

  return undefined;
}

function normalizeRedemptionType(input: string | undefined, message?: string) {
  const normalized = (input ?? "").trim().toLowerCase();

  if (normalized === "faith") {
    return "faith";
  }

  if (
    normalized === "prayer" ||
    normalized === "pray" ||
    normalized === "prayer_request"
  ) {
    return "prayer";
  }

  if (normalized.includes("faith") || normalized.includes("point")) {
    return "faith";
  }

  if (message?.trim()) {
    return "prayer";
  }

  return "faith";
}

function normalizeCategory(input: string | undefined) {
  const normalized = (input ?? "").trim().toLowerCase();

  if (categoryValues.includes(normalized as (typeof categoryValues)[number])) {
    return normalized as (typeof categoryValues)[number];
  }

  return undefined;
}

function mapIncomingPayload(rawPayload: unknown): CanonicalRedeemPayload {
  const source = toRecord(rawPayload);

  if (!source) {
    throw new Error("Invalid payload: expected a JSON object.");
  }

  const eventId =
    pickString(source, [
      "eventId",
      "event_id",
      "id",
      "event.id",
      "redemption.id",
      "request.id",
      "requestId",
      "payload.eventId",
      "payload.id",
      "data.eventId"
    ]) ?? "";
  const channelId =
    pickString(source, [
      "channelId",
      "channel_id",
      "broadcasterId",
      "broadcaster_id",
      "channel.id",
      "twitch.channelId",
      "stream.channelId",
      "payload.channelId",
      "payload.channel_id",
      "data.channelId"
    ]) ?? "";
  const displayName =
    pickString(source, [
      "displayName",
      "display_name",
      "user.displayName",
      "user.name",
      "viewer.displayName",
      "viewer.name",
      "username",
      "userName",
      "payload.displayName",
      "payload.username",
      "data.displayName"
    ]) ?? "Anonymous Viewer";
  const userId = pickString(source, [
    "userId",
    "user_id",
    "user.id",
    "viewer.id",
    "twitchUserId",
    "actor.id",
    "payload.userId",
    "payload.user_id",
    "data.userId"
  ]);
  const message = pickString(source, [
    "message",
    "text",
    "input",
    "redemption.message",
    "redemption.input",
    "prayer.message",
    "payload.message",
    "payload.text",
    "data.message"
  ]);
  const redemptionType = normalizeRedemptionType(
    pickString(source, [
      "redemptionType",
      "redemption_type",
      "type",
      "eventType",
      "action",
      "payload.redemptionType",
      "payload.type",
      "data.redemptionType"
    ]),
    message
  );
  const category = normalizeCategory(
    pickString(source, [
      "category",
      "prayerCategory",
      "metadata.category",
      "payload.category",
      "data.category"
    ])
  );
  const amount = pickNumber(source, [
    "amount",
    "points",
    "cost",
    "value",
    "delta",
    "redemption.cost",
    "reward.cost",
    "payload.amount",
    "payload.points",
    "data.amount"
  ]);

  return canonicalRedeemSchema.parse({
    eventId,
    channelId,
    displayName,
    userId,
    redemptionType,
    category,
    message,
    amount: amount ?? 0
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const suppliedSecret = request.headers.get("x-mixitup-secret");
    const expectedSecret = Deno.env.get("MIXITUP_SHARED_SECRET");

    if (!expectedSecret || suppliedSecret !== expectedSecret) {
      return jsonResponse(
        {
          ok: false,
          error: {
            code: "unauthorized",
            message: "Invalid MixItUp shared secret."
          }
        },
        { status: 401 }
      );
    }

    const rawPayload = await request.json();
    const body = mapIncomingPayload(rawPayload);
    const supabase = createAdminClient();

    const { data: existingEvent } = await supabase
      .from("redeem_events")
      .select("id")
      .eq("id", body.eventId)
      .maybeSingle();

    if (existingEvent) {
      return jsonResponse({
        ok: true,
        eventId: body.eventId,
        deduplicated: true,
        message: "Event already processed."
      });
    }

    const { data: settings } = await supabase
      .from("channel_settings")
      .select("*")
      .eq("channel_id", body.channelId)
      .maybeSingle();

    const normalizedMessage = (body.message ?? "")
      .replace(/\s+/g, " ")
      .replace(/[<>]/g, "")
      .trim()
      .slice(0, 220);

    const blockedTerms = (settings?.blocked_terms ?? [])
      .map((term: string) => term.trim().toLowerCase())
      .filter(Boolean);
    const containsBlockedTerm = blockedTerms.some((term: string) =>
      normalizedMessage.toLowerCase().includes(term)
    );
    const duplicateWindowSeconds = settings?.duplicate_window_seconds ?? 300;
    const since = new Date(Date.now() - duplicateWindowSeconds * 1000).toISOString();

    let duplicateDetected = false;
    let perUserRateLimited = false;

    if (body.redemptionType === "prayer" && normalizedMessage) {
      const { data: recentPrayers } = await supabase
        .from("prayers")
        .select("message, twitch_user_id")
        .eq("channel_id", body.channelId)
        .gte("created_at", since)
        .limit(100);

      const normalizedMessageLower = normalizedMessage.toLowerCase();
      duplicateDetected = (recentPrayers ?? []).some(
        (row) =>
          typeof row.message === "string" &&
          row.message.toLowerCase() === normalizedMessageLower
      );

      if (body.userId) {
        const recentByUserCount = (recentPrayers ?? []).filter(
          (row) => row.twitch_user_id === body.userId
        ).length;

        perUserRateLimited = recentByUserCount >= PER_USER_PRAYER_LIMIT;
      }
    }

    const autoApproveCategories = new Set(
      (settings?.auto_approve_categories ?? ["gratitude", "blessing"]).map(
        (value: string) => value.toLowerCase()
      )
    );

    let prayerStatus = "pending";
    const holdReasons: string[] = [];

    if (containsBlockedTerm) {
      holdReasons.push("blocked-terms");
    }

    if (duplicateDetected) {
      holdReasons.push("duplicate-message");
    }

    if (perUserRateLimited) {
      holdReasons.push("per-user-rate-limit");
    }

    if (
      body.redemptionType === "prayer" &&
      body.category &&
      autoApproveCategories.has(body.category) &&
      holdReasons.length === 0
    ) {
      prayerStatus = "approved";
    }

    if (body.redemptionType === "prayer") {
      const { error } = await supabase.from("prayers").insert({
        channel_id: body.channelId,
        twitch_user_id: body.userId ?? null,
        display_name: body.displayName,
        category: body.category ?? "blessing",
        message: normalizedMessage || "a silent offering",
        status: prayerStatus,
        source: "mixitup"
      });

      if (error) {
        throw error;
      }
    }

    const { data: currentMeter } = await supabase
      .from("faith_meter")
      .select("*")
      .eq("channel_id", body.channelId)
      .maybeSingle();

    const previousTotal = currentMeter?.total_points ?? 0;

    const { data: updatedMeter, error: meterError } = await supabase.rpc(
      "increment_faith_meter",
      {
        p_channel_id: body.channelId,
        p_delta: body.amount ?? 0
      }
    );

    if (meterError) {
      throw meterError;
    }

    const updatedMeterRow = Array.isArray(updatedMeter) ? updatedMeter[0] : updatedMeter;
    const totalPoints = Number(updatedMeterRow?.total_points ?? previousTotal);
    const threshold = Number(updatedMeterRow?.threshold ?? 500);
    const crossedMilestone =
      body.amount > 0 &&
      threshold > 0 &&
      Math.floor(previousTotal / threshold) < Math.floor(totalPoints / threshold);

    const { error: eventInsertError } = await supabase.from("faith_events").insert({
      channel_id: body.channelId,
      delta: body.amount ?? 0,
      event_type: crossedMilestone ? "milestone" : body.redemptionType,
      actor_name: body.displayName,
      source: "mixitup"
    });

    if (eventInsertError) {
      throw eventInsertError;
    }

    const { error: redeemEventError } = await supabase.from("redeem_events").insert({
      id: body.eventId,
      channel_id: body.channelId,
      redemption_type: body.redemptionType,
      payload: {
        canonical: body,
        raw: rawPayload
      }
    });

    if (redeemEventError) {
      throw redeemEventError;
    }

    return jsonResponse({
      ok: true,
      eventId: body.eventId,
      redemptionType: body.redemptionType,
      prayer:
        body.redemptionType === "prayer"
          ? {
              status: prayerStatus,
              holdReasons
            }
          : null,
      faithMeter: {
        crossedMilestone,
        totalPoints,
        threshold
      }
    });
  } catch (error) {
    return jsonResponse(
      {
        ok: false,
        error: {
          code: "bad-request",
          message: error instanceof Error ? error.message : "Unexpected error"
        }
      },
      { status: 400 }
    );
  }
});
