import { jwtVerify } from "npm:jose@6.1.0";

export interface VerifiedTwitchToken {
  channelId: string;
  userId: string | null;
  role: string;
}

export async function verifyTwitchBearerToken(
  authorizationHeader: string | null
): Promise<VerifiedTwitchToken> {
  if (!authorizationHeader?.startsWith("Bearer ")) {
    throw new Error("Missing Twitch bearer token.");
  }

  const sharedSecret = Deno.env.get("TWITCH_EXTENSION_SECRET");

  if (!sharedSecret) {
    throw new Error("Missing TWITCH_EXTENSION_SECRET.");
  }

  const token = authorizationHeader.replace("Bearer ", "").trim();
  const secret = Uint8Array.from(atob(sharedSecret), (character) =>
    character.charCodeAt(0)
  );

  const { payload } = await jwtVerify(token, secret);

  return {
    channelId: String(payload.channel_id ?? ""),
    userId: payload.user_id ? String(payload.user_id) : null,
    role: String(payload.role ?? "viewer")
  };
}

export function assertBroadcasterRole(role: string) {
  if (role !== "broadcaster") {
    throw new Error("Only broadcaster-signed requests may perform this action.");
  }
}
