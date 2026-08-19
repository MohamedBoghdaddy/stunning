"use client";

import { MAX_PROMPT_LENGTH } from "@/lib/validation";

interface PromptComposerProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function PromptComposer({
  value,
  onChange,
  disabled,
}: PromptComposerProps) {
  return (
    <div>
      <label htmlFor="prompt" className="sr-only">
        What do you want to build?
      </label>
      <textarea
        id="prompt"
        name="prompt"
        rows={4}
        maxLength={MAX_PROMPT_LENGTH}
        disabled={disabled}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Build me a weekly sales report from my Shopify orders and send it to Slack."
        className="font-body-lg text-body-lg w-full resize-none rounded-lg border border-outline-variant/50 bg-surface-container-low p-4 text-on-surface placeholder-on-surface-variant/50 transition-colors focus:border-primary focus:outline-none disabled:opacity-60"
      />
      <div className="font-caption text-caption mt-1 flex justify-end text-on-surface-variant/70">
        {value.trim().length}/{MAX_PROMPT_LENGTH}
      </div>
    </div>
  );
}
