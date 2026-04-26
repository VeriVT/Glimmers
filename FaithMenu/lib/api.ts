import { getPublicSupabaseEnv } from "@/lib/env";

export function createFunctionUrl(name: string) {
  const { supabaseUrl } = getPublicSupabaseEnv();

  return `${supabaseUrl}/functions/v1/${name}`;
}

export function getJsonHeaders(token?: string | null) {
  return {
    "content-type": "application/json",
    ...(token ? { authorization: `Bearer ${token}` } : {})
  };
}
