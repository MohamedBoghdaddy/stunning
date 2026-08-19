import { NextRequest, NextResponse } from "next/server";
import { buildSystemPrompt } from "@/lib/systemPrompt";
import { validateIntegrationIds } from "@/lib/validation";

export const runtime = "nodejs";

/**
 * Dev-only introspection route — confirms integrations reach the system
 * prompt. 404s outside development.
 */
export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  let body: { integrations?: unknown };
  try {
    body = (await request.json()) as { integrations?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const integrationsResult = validateIntegrationIds(body.integrations);
  if (!integrationsResult.ok) {
    return NextResponse.json(
      { ok: false, error: integrationsResult.error },
      { status: 400 },
    );
  }

  const systemPrompt = buildSystemPrompt(integrationsResult.value);

  return NextResponse.json({
    ok: true,
    integrations: integrationsResult.value,
    systemPrompt,
  });
}
