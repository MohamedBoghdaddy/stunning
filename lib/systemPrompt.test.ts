import { describe, expect, it } from "vitest";
import { buildSystemPrompt } from "./systemPrompt";
import { INTEGRATIONS } from "./integrations";

describe("buildSystemPrompt", () => {
  it("states no integrations are available when none are selected", () => {
    const prompt = buildSystemPrompt([]);
    expect(prompt).toContain("No third-party integrations are available");
    for (const integration of INTEGRATIONS) {
      expect(prompt).not.toContain(integration.label);
    }
  });

  it("includes exactly one integration when one is selected", () => {
    const prompt = buildSystemPrompt(["stripe"]);
    expect(prompt).toContain("Stripe");
    expect(prompt).toContain("payments, checkout, and subscription billing");
    for (const integration of INTEGRATIONS) {
      if (integration.id !== "stripe") {
        expect(prompt).not.toContain(integration.label);
      }
    }
  });

  it("includes every selected integration when multiple are selected", () => {
    const prompt = buildSystemPrompt(["stripe", "slack", "google-sheets"]);
    expect(prompt).toContain("Stripe");
    expect(prompt).toContain("Slack");
    expect(prompt).toContain("Google Sheets");
    expect(prompt).not.toContain("Shopify");
    expect(prompt).not.toContain("Gmail");
  });

  it("always states integrations are not actually connected when any are selected", () => {
    const prompt = buildSystemPrompt(["gmail"]);
    expect(prompt).toMatch(/not actually connected/i);
    expect(prompt).toMatch(/never claim/i);
  });

  it("ignores ids that are not in the integration catalog", () => {
    const prompt = buildSystemPrompt(["not-a-real-integration"]);
    expect(prompt).toContain("No third-party integrations are available");
  });
});
