import { INTEGRATION_IDS } from "./integrations";

export const MAX_PROMPT_LENGTH = 4000;

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export function validatePrompt(input: unknown): ValidationResult<string> {
  if (typeof input !== "string") {
    return { ok: false, error: "Prompt must be a string." };
  }

  const trimmed = input.trim();

  if (trimmed.length === 0) {
    return { ok: false, error: "Prompt cannot be empty." };
  }

  if (trimmed.length > MAX_PROMPT_LENGTH) {
    return {
      ok: false,
      error: `Prompt must be ${MAX_PROMPT_LENGTH} characters or fewer.`,
    };
  }

  return { ok: true, value: trimmed };
}

/**
 * Rejects the request if any submitted id isn't in the allowlist —
 * never silently drops an invalid one.
 */
export function validateIntegrationIds(
  input: unknown,
): ValidationResult<string[]> {
  if (input === undefined || input === null) {
    return { ok: true, value: [] };
  }

  if (!Array.isArray(input)) {
    return { ok: false, error: "Integrations must be an array." };
  }

  if (input.length > INTEGRATION_IDS.size) {
    return { ok: false, error: "Too many integrations selected." };
  }

  const ids: string[] = [];
  for (const item of input) {
    if (typeof item !== "string") {
      return { ok: false, error: "Each integration must be a string id." };
    }
    if (!INTEGRATION_IDS.has(item)) {
      return { ok: false, error: `Unknown integration: "${item}".` };
    }
    ids.push(item);
  }

  return { ok: true, value: Array.from(new Set(ids)) };
}
