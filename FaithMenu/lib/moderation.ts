export const prayerCategories = [
  "blessing",
  "confession",
  "request",
  "gratitude",
  "omen"
] as const;

export const categoryLabelMap: Record<string, string> = {
  blessing: "Blessing",
  confession: "Confession",
  request: "Request",
  gratitude: "Gratitude",
  omen: "Omen"
};

export function sanitizeMessage(input: string) {
  return input
    .replace(/\s+/g, " ")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, 220);
}

export function normalizeCategory(input: string | null | undefined) {
  const normalized = (input ?? "").trim().toLowerCase();

  if (normalized in categoryLabelMap) {
    return normalized;
  }

  return "blessing";
}
