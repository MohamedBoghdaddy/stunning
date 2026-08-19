import { NextRequest, NextResponse } from "next/server";
import { buildSystemPrompt } from "@/lib/systemPrompt";
import { validateIntegrationIds, validatePrompt } from "@/lib/validation";
import { generateWithGemini } from "@/lib/gemini";

export const runtime = "nodejs";

interface GeneratePayload {
  prompt?: unknown;
  integrations?: unknown;
}

export async function POST(request: NextRequest) {
  const requestId = crypto.randomUUID();

  let body: GeneratePayload;
  try {
    body = (await request.json()) as GeneratePayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Request body must be valid JSON.", requestId },
      { status: 400 },
    );
  }

  const promptResult = validatePrompt(body.prompt);
  if (!promptResult.ok) {
    return NextResponse.json(
      { ok: false, error: promptResult.error, requestId },
      { status: 400 },
    );
  }

  const integrationsResult = validateIntegrationIds(body.integrations);
  if (!integrationsResult.ok) {
    return NextResponse.json(
      { ok: false, error: integrationsResult.error, requestId },
      { status: 400 },
    );
  }

  const systemPrompt = buildSystemPrompt(integrationsResult.value);

  const result = await generateWithGemini({
    systemPrompt,
    userPrompt: promptResult.value,
    requestId,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error, requestId },
      { status: result.status },
    );
  }

  return NextResponse.json({
    ok: true,
    text: result.text,
    trace: result.trace,
    requestId,
  });
}
