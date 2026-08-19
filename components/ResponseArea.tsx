"use client";

import { useState } from "react";
import type { Trace } from "@/lib/trace";

export type ResponseStatus = "idle" | "loading" | "success" | "error";

interface ResponseAreaProps {
  status: ResponseStatus;
  text?: string;
  trace?: Trace | null;
  error?: string;
  onRetry?: () => void;
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-4 w-4" aria-hidden="true">
      <rect x="6" y="6" width="10" height="12" rx="1.5" />
      <path d="M4 14V5.5A1.5 1.5 0 0 1 5.5 4H12" />
    </svg>
  );
}

function ResponseIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M10 2l1.6 4.9L16.5 8.5l-4.9 1.6L10 15l-1.6-4.9L3.5 8.5l4.9-1.6L10 2z" />
    </svg>
  );
}

function InsightIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-4 w-4" aria-hidden="true">
      <circle cx="10" cy="8" r="5" />
      <path d="M8 17h4M9 14v3M11 14v3" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      className="ml-auto h-4 w-4 shrink-0 transition-transform group-open:rotate-180"
      aria-hidden="true"
    >
      <path d="M5 7.5l5 5 5-5" />
    </svg>
  );
}

/** Collapsible "Why AI chose this" section — interpretation + key decisions only, no raw model reasoning. */
function DecisionTrace({ trace }: { trace: Trace }) {
  return (
    <details className="group mt-6 border-t border-outline-variant/30 pt-4">
      <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-on-surface marker:hidden">
        <InsightIcon />
        Why AI chose this
        <ChevronIcon />
      </summary>
      <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <h4 className="font-label-md text-label-md uppercase tracking-wider text-primary">
            What AI understood
          </h4>
          <ul className="space-y-1.5 text-sm text-on-surface">
            <li>
              <span className="text-on-surface-variant">Audience:</span>{" "}
              {trace.interpretation.audience}
            </li>
            <li>
              <span className="text-on-surface-variant">Goal:</span>{" "}
              {trace.interpretation.goal}
            </li>
            <li>
              <span className="text-on-surface-variant">Tone:</span>{" "}
              {trace.interpretation.tone}
            </li>
          </ul>
        </div>
        <div className="space-y-3">
          <h4 className="font-label-md text-label-md uppercase tracking-wider text-secondary">
            Key decisions
          </h4>
          {trace.decisions.map((item) => (
            <div key={item.decision}>
              <p className="text-sm font-medium text-on-surface">{item.decision}</p>
              <p className="font-caption text-caption text-on-surface-variant">
                {item.reason}
              </p>
            </div>
          ))}
        </div>
      </div>
    </details>
  );
}

/** Copies text to the clipboard and shows a brief "Copied" confirmation. */
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard permission can be denied by the browser — nothing to recover.
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="flex items-center gap-2 rounded-md p-2 text-sm text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <CopyIcon />
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

export function ResponseArea({ status, text, trace, error, onRetry }: ResponseAreaProps) {
  if (status === "idle") {
    return (
      <div className="rounded-xl border border-dashed border-outline-variant/50 bg-surface-container/40 px-6 py-10 text-center text-sm text-on-surface-variant/70">
        Your plan will appear here once you submit a prompt.
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div
        className="flex items-center gap-3 rounded-xl border border-outline-variant/50 bg-surface-container px-6 py-10 text-sm text-on-surface-variant"
        role="status"
        aria-live="polite"
      >
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-outline-variant border-t-primary"
          aria-hidden="true"
        />
        Thinking through your request…
      </div>
    );
  }

  if (status === "error") {
    return (
      <div
        className="rounded-xl border border-red-900/60 bg-red-950/30 px-6 py-6 text-sm text-red-200"
        role="alert"
      >
        <p className="font-medium">Something went wrong</p>
        <p className="mt-1 text-red-300/90">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 rounded-lg border border-red-800 px-3 py-1.5 text-xs font-medium text-red-100 hover:bg-red-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            Try again
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className="animate-slide-up rounded-xl border border-outline-variant/50 border-l-4 border-l-secondary bg-surface-container p-6 shadow-xl"
      aria-live="polite"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded bg-secondary/20 text-secondary">
            <ResponseIcon />
          </span>
          <span className="font-headline-md text-[18px] text-on-surface">Response</span>
        </div>
        {text && <CopyButton text={text} />}
      </div>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-on-surface-variant">
        {text}
      </p>
      {trace && <DecisionTrace trace={trace} />}
    </div>
  );
}
