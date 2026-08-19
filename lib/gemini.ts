import { GoogleGenAI, Type } from "@google/genai";
import { parseModelOutput, type Trace } from "./trace";

const DEFAULT_MODEL = "gemini-3.6-flash";
const REQUEST_TIMEOUT_MS = 45_000;
const MAX_OUTPUT_TOKENS = 2048;

/** Asks Gemini for the plan plus a short trace in one structured JSON reply — no extra API call. */
const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    result: { type: Type.STRING },
    trace: {
      type: Type.OBJECT,
      properties: {
        interpretation: {
          type: Type.OBJECT,
          properties: {
            audience: { type: Type.STRING },
            goal: { type: Type.STRING },
            tone: { type: Type.STRING },
          },
          required: ["audience", "goal", "tone"],
        },
        decisions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              decision: { type: Type.STRING },
              reason: { type: Type.STRING },
            },
            required: ["decision", "reason"],
          },
        },
      },
      required: ["interpretation", "decisions"],
    },
  },
  required: ["result", "trace"],
};

export interface GenerateParams {
  systemPrompt: string;
  userPrompt: string;
  requestId: string;
}

export type GenerateResult =
  | { ok: true; text: string; trace: Trace | null }
  | { ok: false; status: number; error: string };

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("TIMEOUT")), ms);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

/**
 * Server-only Gemini wrapper — normalizes every failure into a small,
 * sanitized result instead of a raw SDK error.
 */
export async function generateWithGemini({
  systemPrompt,
  userPrompt,
  requestId,
}: GenerateParams): Promise<GenerateResult> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error(`[${requestId}] GEMINI_API_KEY is not configured.`);
    return {
      ok: false,
      status: 500,
      error: "AI service is not configured.",
    };
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  try {
    const ai = new GoogleGenAI({ apiKey });

    const response = await withTimeout(
      ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          responseMimeType: "application/json",
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
      REQUEST_TIMEOUT_MS,
    );

    const raw = response.text;

    if (!raw) {
      console.error(`[${requestId}] Gemini returned an empty response.`);
      return {
        ok: false,
        status: 502,
        error: "The AI model returned an empty response.",
      };
    }

    const { result, trace } = parseModelOutput(raw, userPrompt);
    return { ok: true, text: result, trace };
  } catch (err) {
    if (err instanceof Error && err.message === "TIMEOUT") {
      console.error(`[${requestId}] Gemini request timed out after ${REQUEST_TIMEOUT_MS}ms.`);
      return {
        ok: false,
        status: 504,
        error: "The AI model took too long to respond. Please try again.",
      };
    }

    console.error(`[${requestId}] Gemini request failed:`, err);
    return {
      ok: false,
      status: 502,
      error: "The AI model is temporarily unavailable. Please try again.",
    };
  }
}
