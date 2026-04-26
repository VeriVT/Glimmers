import { describe, expect, it } from "vitest";

import { normalizeCategory, sanitizeMessage } from "@/lib/moderation";

describe("sanitizeMessage", () => {
  it("collapses whitespace and strips angle brackets", () => {
    expect(sanitizeMessage("  bless   <this>   mess  ")).toBe("bless this mess");
  });
});

describe("normalizeCategory", () => {
  it("falls back to blessing for unknown categories", () => {
    expect(normalizeCategory("chaos")).toBe("blessing");
  });
});
