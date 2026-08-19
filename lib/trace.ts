export interface Trace {
  input: string;
  interpretation: { audience: string; goal: string; tone: string };
  decisions: { decision: string; reason: string }[];
}

export interface ParsedModelOutput {
  result: string;
  trace: Trace | null;
}

/** Parses the model's structured JSON reply, falling back to raw text if the shape doesn't match. */
export function parseModelOutput(raw: string, input: string): ParsedModelOutput {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { result: raw, trace: null };
  }

  if (!isRecord(data) || typeof data.result !== "string") {
    return { result: raw, trace: null };
  }

  return { result: data.result, trace: parseTrace(data.trace, input) };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/** Validates the model's self-reported interpretation/decisions, rejecting anything malformed. */
function parseTrace(value: unknown, input: string): Trace | null {
  if (!isRecord(value) || !isRecord(value.interpretation)) return null;

  const { audience, goal, tone } = value.interpretation;
  if (typeof audience !== "string" || typeof goal !== "string" || typeof tone !== "string") {
    return null;
  }

  if (!Array.isArray(value.decisions)) return null;
  const decisions = value.decisions
    .filter(isRecord)
    .filter(
      (d): d is { decision: string; reason: string } =>
        typeof d.decision === "string" && typeof d.reason === "string",
    )
    .slice(0, 4);

  if (decisions.length < 2) return null;

  return { input, interpretation: { audience, goal, tone }, decisions };
}
