import { describe, expect, it } from "vitest";
import { parseModelOutput } from "./trace";

const VALID_JSON = JSON.stringify({
  result: "Here is your plan.",
  trace: {
    interpretation: { audience: "Founders", goal: "Sign-ups", tone: "Direct" },
    decisions: [
      { decision: "Lead with benefits", reason: "Founders care about outcomes." },
      { decision: "Short CTA", reason: "Lowers friction." },
    ],
  },
});

describe("parseModelOutput", () => {
  it("parses a well-formed structured response", () => {
    const { result, trace } = parseModelOutput(VALID_JSON, "build me a landing page");
    expect(result).toBe("Here is your plan.");
    expect(trace).toEqual({
      input: "build me a landing page",
      interpretation: { audience: "Founders", goal: "Sign-ups", tone: "Direct" },
      decisions: [
        { decision: "Lead with benefits", reason: "Founders care about outcomes." },
        { decision: "Short CTA", reason: "Lowers friction." },
      ],
    });
  });

  it("falls back to raw text when the response isn't JSON", () => {
    const { result, trace } = parseModelOutput("just plain prose", "x");
    expect(result).toBe("just plain prose");
    expect(trace).toBeNull();
  });

  it("keeps the result but drops trace when interpretation is missing a field", () => {
    const raw = JSON.stringify({
      result: "plan text",
      trace: { interpretation: { audience: "A", goal: "B" }, decisions: [] },
    });
    const { result, trace } = parseModelOutput(raw, "x");
    expect(result).toBe("plan text");
    expect(trace).toBeNull();
  });

  it("drops trace when fewer than 2 decisions are present", () => {
    const raw = JSON.stringify({
      result: "plan text",
      trace: {
        interpretation: { audience: "A", goal: "B", tone: "C" },
        decisions: [{ decision: "only one", reason: "not enough" }],
      },
    });
    const { trace } = parseModelOutput(raw, "x");
    expect(trace).toBeNull();
  });

  it("caps decisions at 4 even if the model returns more", () => {
    const decisions = Array.from({ length: 6 }, (_, i) => ({
      decision: `decision ${i}`,
      reason: `reason ${i}`,
    }));
    const raw = JSON.stringify({
      result: "plan text",
      trace: { interpretation: { audience: "A", goal: "B", tone: "C" }, decisions },
    });
    const { trace } = parseModelOutput(raw, "x");
    expect(trace?.decisions).toHaveLength(4);
  });

  it("keeps the result but drops trace when the trace key is absent entirely", () => {
    const raw = JSON.stringify({ result: "plan text" });
    const { result, trace } = parseModelOutput(raw, "x");
    expect(result).toBe("plan text");
    expect(trace).toBeNull();
  });
});
