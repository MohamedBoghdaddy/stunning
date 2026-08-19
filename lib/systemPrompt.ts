import { getIntegrationById } from "./integrations";

/**
 * Builds the system prompt from already-validated integration ids only —
 * never accepts raw client input directly.
 */
export function buildSystemPrompt(selectedIntegrationIds: string[]): string {
  const lines: string[] = [
    "You are an assistant helping a user plan and build a software application from a short description.",
    "Respond with a concrete, actionable plan: suggested architecture, key screens or endpoints, and next steps.",
    "Also report your interpretation: the audience, goal, and tone you inferred, each in a few words.",
    "Also report 2 to 4 key decisions behind your plan, each as a short label plus a one-sentence reason.",
    "These summaries must stay short and user-facing — never include step-by-step reasoning or internal chain-of-thought.",
  ];

  const integrations = selectedIntegrationIds
    .map(getIntegrationById)
    .filter((integration): integration is NonNullable<typeof integration> =>
      Boolean(integration),
    );

  if (integrations.length === 0) {
    lines.push(
      "No third-party integrations are available for this request. Do not assume the user has connected any external tool.",
    );
  } else {
    lines.push(
      "The following integrations are available as CONTEXTUAL CAPABILITIES for this request:",
      ...integrations.map(
        (integration) => `- ${integration.label}: ${integration.blurb}`,
      ),
      "These integrations are NOT actually connected — no real account, credential, or API call exists behind them.",
      "Incorporate them naturally into your plan where relevant (e.g. propose how the app would use them), but never claim you performed a real action through them (do not say you sent an email, created a charge, posted a message, or wrote a row — only describe how the app would do so once connected).",
    );
  }

  return lines.join("\n");
}
