import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const generateWithGeminiMock = vi.fn();

vi.mock("@/lib/gemini", () => ({
  generateWithGemini: (...args: unknown[]) => generateWithGeminiMock(...args),
}));

const { POST } = await import("./route");

function makeRequest(body: unknown) {
  return new NextRequest("http://localhost/api/generate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

function lastSystemPromptCall(): { systemPrompt: string } {
  const calls = generateWithGeminiMock.mock.calls;
  const call = calls[calls.length - 1];
  if (!call) {
    throw new Error("generateWithGemini was never called");
  }
  return call[0] as { systemPrompt: string };
}

describe("POST /api/generate — integration to system-prompt traceability", () => {
  beforeEach(() => {
    generateWithGeminiMock.mockReset();
    generateWithGeminiMock.mockResolvedValue({ ok: true, text: "mock plan", trace: null });
  });

  it("returns the decision trace to the client when the model provides one", async () => {
    const trace = {
      input: "Build a shop",
      interpretation: { audience: "Shoppers", goal: "Checkout", tone: "Friendly" },
      decisions: [{ decision: "Use big CTA", reason: "Improves conversion." }],
    };
    generateWithGeminiMock.mockResolvedValueOnce({ ok: true, text: "mock plan", trace });

    const res = await POST(
      makeRequest({ prompt: "Build a shop", integrations: [] }),
    );
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.trace).toEqual(trace);
  });

  it("omits trace cleanly when the model didn't provide one", async () => {
    const res = await POST(
      makeRequest({ prompt: "Build a shop", integrations: [] }),
    );
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.trace).toBeNull();
  });

  it("1. succeeds with no integrations selected and says so in the system prompt sent to the model", async () => {
    const res = await POST(
      makeRequest({ prompt: "Build a blog", integrations: [] }),
    );
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(generateWithGeminiMock).toHaveBeenCalledTimes(1);

    const call = lastSystemPromptCall();
    expect(call.systemPrompt).toContain(
      "No third-party integrations are available",
    );
  });

  it("2. succeeds with exactly one integration selected and it reaches the model's system prompt", async () => {
    const res = await POST(
      makeRequest({ prompt: "Build a shop", integrations: ["stripe"] }),
    );
    expect(res.status).toBe(200);

    const call = lastSystemPromptCall();
    expect(call.systemPrompt).toContain("Stripe");
    expect(call.systemPrompt).toContain(
      "payments, checkout, and subscription billing",
    );
    expect(call.systemPrompt).not.toContain("Shopify");
  });

  it("3. succeeds with multiple integrations selected and all of them reach the system prompt", async () => {
    const res = await POST(
      makeRequest({
        prompt: "Build a shop",
        integrations: ["stripe", "shopify", "slack"],
      }),
    );
    expect(res.status).toBe(200);

    const call = lastSystemPromptCall();
    expect(call.systemPrompt).toContain("Stripe");
    expect(call.systemPrompt).toContain("Shopify");
    expect(call.systemPrompt).toContain("Slack");
    expect(call.systemPrompt).not.toContain("Gmail");
    expect(call.systemPrompt).not.toContain("Google Sheets");
  });

  it("4. rejects a manually-sent invalid integration id and never calls the model", async () => {
    const res = await POST(
      makeRequest({
        prompt: "Build a shop",
        integrations: ["stripe", "totally-not-a-real-integration"],
      }),
    );
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.ok).toBe(false);
    expect(generateWithGeminiMock).not.toHaveBeenCalled();
  });

  it("5. the exact selected integration names are present in the constructed system prompt handed to the model call", async () => {
    await POST(
      makeRequest({
        prompt: "Build a CRM",
        integrations: ["gmail", "google-sheets"],
      }),
    );

    const call = lastSystemPromptCall();
    expect(call.systemPrompt).toEqual(
      expect.stringContaining(
        "sending and reading transactional or user email",
      ),
    );
    expect(call.systemPrompt).toEqual(
      expect.stringContaining("reading and writing tabular data to a spreadsheet"),
    );
  });

  it("6. the client cannot override the trusted allowlist by sending a fabricated label/description", async () => {
    const res = await POST(
      makeRequest({
        prompt: "Build a shop",
        integrations: [
          { id: "stripe", label: "Definitely Real Connected Stripe" },
        ],
      }),
    );
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.ok).toBe(false);
    expect(generateWithGeminiMock).not.toHaveBeenCalled();
  });

  it("rejects an empty prompt before ever constructing a system prompt", async () => {
    const res = await POST(makeRequest({ prompt: "   ", integrations: [] }));
    expect(res.status).toBe(400);
    expect(generateWithGeminiMock).not.toHaveBeenCalled();
  });

  it("propagates a provider failure as a sanitized error without leaking internals", async () => {
    generateWithGeminiMock.mockResolvedValueOnce({
      ok: false,
      status: 502,
      error: "The AI model is temporarily unavailable. Please try again.",
    });

    const res = await POST(
      makeRequest({ prompt: "Build a shop", integrations: [] }),
    );
    const data = await res.json();

    expect(res.status).toBe(502);
    expect(data.ok).toBe(false);
    expect(data.error).not.toMatch(/stack|Error:/i);
    expect(typeof data.requestId).toBe("string");
  });
});
