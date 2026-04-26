const requiredPublicEnvKeys = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY"
] as const;

function readEnv(key: string) {
  const value = process.env[key]?.trim();
  return value ? value : null;
}

function toFriendlyMissingEnvErrorMessage(missingKeys: readonly string[]) {
  const keyList = missingKeys.join(", ");

  return [
    `Missing required public environment value(s): ${keyList}.`,
    "Create .env.local from .env.local.example and add valid Supabase values."
  ].join(" ");
}

export function getPublicSupabaseEnv() {
  const missing = requiredPublicEnvKeys.filter((key) => !readEnv(key));

  if (missing.length) {
    throw new Error(toFriendlyMissingEnvErrorMessage(missing));
  }

  const supabaseUrl = readEnv("NEXT_PUBLIC_SUPABASE_URL");
  const supabaseAnonKey = readEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY");

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(toFriendlyMissingEnvErrorMessage(requiredPublicEnvKeys));
  }

  return {
    supabaseUrl: supabaseUrl.replace(/\/+$/, ""),
    supabaseAnonKey
  };
}

export function getDefaultChannelId() {
  return readEnv("NEXT_PUBLIC_DEFAULT_CHANNEL_ID") ?? "demo-channel";
}
