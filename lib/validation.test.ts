import { describe, expect, it } from "vitest";
import {
  MAX_PROMPT_LENGTH,
  validateIntegrationIds,
  validatePrompt,
} from "./validation";

describe("validatePrompt", () => {
  it("accepts and trims a normal prompt", () => {
    const result = validatePrompt("  Build a landing page  ");
    expect(result).toEqual({ ok: true, value: "Build a landing page" });
  });

  it("rejects an empty string", () => {
    const result = validatePrompt("");
    expect(result.ok).toBe(false);
  });

  it("rejects a whitespace-only prompt", () => {
    const result = validatePrompt("     ");
    expect(result.ok).toBe(false);
  });

  it("rejects a prompt over the max length", () => {
    const result = validatePrompt("a".repeat(MAX_PROMPT_LENGTH + 1));
    expect(result.ok).toBe(false);
  });

  it("rejects a non-string value", () => {
    const result = validatePrompt(123);
    expect(result.ok).toBe(false);
  });
});

describe("validateIntegrationIds", () => {
  it("treats a missing value as no integrations selected", () => {
    const result = validateIntegrationIds(undefined);
    expect(result).toEqual({ ok: true, value: [] });
  });

  it("accepts a single valid integration id", () => {
    const result = validateIntegrationIds(["stripe"]);
    expect(result).toEqual({ ok: true, value: ["stripe"] });
  });

  it("accepts multiple valid integration ids", () => {
    const result = validateIntegrationIds(["stripe", "slack", "gmail"]);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toEqual(
        expect.arrayContaining(["stripe", "slack", "gmail"]),
      );
    }
  });

  it("rejects an unknown integration id", () => {
    const result = validateIntegrationIds(["stripe", "totally-not-real"]);
    expect(result.ok).toBe(false);
  });

  it("rejects a mix of valid and invalid ids rather than silently dropping the bad one", () => {
    const result = validateIntegrationIds(["shopify", "admin-override"]);
    expect(result.ok).toBe(false);
  });

  it("rejects non-string entries, e.g. an attempt to smuggle an object", () => {
    const result = validateIntegrationIds([{ id: "stripe", label: "fake" }]);
    expect(result.ok).toBe(false);
  });

  it("rejects a non-array value", () => {
    const result = validateIntegrationIds("stripe");
    expect(result.ok).toBe(false);
  });

  it("deduplicates repeated valid ids", () => {
    const result = validateIntegrationIds(["stripe", "stripe"]);
    expect(result).toEqual({ ok: true, value: ["stripe"] });
  });
});
