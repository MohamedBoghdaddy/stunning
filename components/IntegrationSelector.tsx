"use client";

import { INTEGRATIONS } from "@/lib/integrations";
import { IntegrationChip } from "./IntegrationChip";

interface IntegrationSelectorProps {
  selected: string[];
  onToggle: (id: string) => void;
}

export function IntegrationSelector({
  selected,
  onToggle,
}: IntegrationSelectorProps) {
  return (
    <fieldset className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <legend className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant">
          Connect tools{" "}
          <span className="font-caption text-caption normal-case tracking-normal text-on-surface-variant/60">
            (contextual only)
          </span>
        </legend>
        <span
          className="font-caption text-caption shrink-0 text-on-surface-variant/70"
          aria-live="polite"
        >
          {selected.length === 0 ? "None selected" : `${selected.length} selected`}
        </span>
      </div>
      <div className="flex flex-wrap gap-3">
        {INTEGRATIONS.map((integration) => (
          <IntegrationChip
            key={integration.id}
            id={integration.id}
            label={integration.label}
            blurb={integration.blurb}
            color={integration.color}
            selected={selected.includes(integration.id)}
            onToggle={onToggle}
          />
        ))}
      </div>
    </fieldset>
  );
}
