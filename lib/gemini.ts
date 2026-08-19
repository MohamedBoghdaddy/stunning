import { GoogleGenAI } from "@google/genai";

const DEFAULT_MODEL = "gemini-3.6-flash";
const REQUEST_TIMEOUT_MS = 45_000;
const MAX_OUTPUT_TOKENS = 2048;

export interface GenerateParams {
  systemPrompt: string;
  userPrompt: string;
  requestId: string;
}

export type GenerateResult =
  | { ok: true; text: string }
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
        },
      }),
      REQUEST_TIMEOUT_MS,
    );

    const text = response.text;

    if (!text) {
      console.error(`[${requestId}] Gemini returned an empty response.`);
      return {
        ok: false,
        status: 502,
        error: "The AI model returned an empty response.",
      };
    }

    return { ok: true, text };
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
