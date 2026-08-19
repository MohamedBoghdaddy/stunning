"use client";

interface IntegrationChipProps {
  id: string;
  label: string;
  blurb: string;
  color: string;
  selected: boolean;
  onToggle: (id: string) => void;
}

export function IntegrationChip({
  id,
  label,
  blurb,
  color,
  selected,
  onToggle,
}: IntegrationChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      title={blurb}
      onClick={() => onToggle(id)}
      style={
        selected
          ? {
              borderColor: color,
              backgroundColor: `${color}1a`,
              color,
              boxShadow: `0 0 12px 0 ${color}33`,
            }
          : undefined
      }
      className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
        selected
          ? ""
          : "border-outline-variant bg-surface-container text-on-surface-variant hover:border-outline hover:text-on-surface"
      }`}
    >
      {selected && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: color }}
          className="h-2 w-2 shrink-0 animate-pulse rounded-full"
        />
      )}
      {label}
      <span className="sr-only"> — {blurb}</span>
    </button>
  );
}
