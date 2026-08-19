export interface IntegrationDef {
  id: string;
  label: string;
  /** What this contextual capability represents to the model — not a real connection. */
  blurb: string;
  /** Brand-ish accent color used for the selected chip state. */
  color: string;
}

/**
 * Single source of truth for the dummy integrations — the UI renders from
 * this list and the backend allowlists against it.
 */
export const INTEGRATIONS: readonly IntegrationDef[] = [
  {
    id: "stripe",
    label: "Stripe",
    blurb: "payments, checkout, and subscription billing",
    color: "#635bff",
  },
  {
    id: "shopify",
    label: "Shopify",
    blurb: "product catalog, orders, and storefront commerce",
    color: "#95bf47",
  },
  {
    id: "gmail",
    label: "Gmail",
    blurb: "sending and reading transactional or user email",
    color: "#ea4335",
  },
  {
    id: "slack",
    label: "Slack",
    blurb: "posting notifications and messages to a workspace",
    color: "#e01e5a",
  },
  {
    id: "google-sheets",
    label: "Google Sheets",
    blurb: "reading and writing tabular data to a spreadsheet",
    color: "#0f9d58",
  },
] as const;

export const INTEGRATION_IDS: ReadonlySet<string> = new Set(
  INTEGRATIONS.map((integration) => integration.id),
);

export function getIntegrationById(id: string): IntegrationDef | undefined {
  return INTEGRATIONS.find((integration) => integration.id === id);
}
