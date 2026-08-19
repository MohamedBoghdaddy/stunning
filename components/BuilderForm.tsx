"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import { PromptComposer } from "./PromptComposer";
import { IntegrationSelector } from "./IntegrationSelector";
import { ResponseArea, type ResponseStatus } from "./ResponseArea";
import type { Trace } from "@/lib/trace";

const CLIENT_TIMEOUT_MS = 50_000;

interface GenerateResponse {
  ok: boolean;
  text?: string;
  trace?: Trace | null;
  error?: string;
  requestId?: string;
}

function SparkleIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <path d="M10 2l1.6 4.9L16.5 8.5l-4.9 1.6L10 15l-1.6-4.9L3.5 8.5l4.9-1.6L10 2z" />
    </svg>
  );
}

export function BuilderForm() {
  const [prompt, setPrompt] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [status, setStatus] = useState<ResponseStatus>("idle");
  const [responseText, setResponseText] = useState("");
  const [trace, setTrace] = useState<Trace | null>(null);
  const [errorText, setErrorText] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const toggleIntegration = useCallback((id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }, []);

  const submit = useCallback(async () => {
    const trimmed = prompt.trim();
    if (!trimmed || status === "loading") return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

    setStatus("loading");
    setErrorText("");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed, integrations: selected }),
        signal: controller.signal,
      });

      const data = (await res.json()) as GenerateResponse;

      if (!res.ok || !data.ok || !data.text) {
        setStatus("error");
        setErrorText(data.error || "The request failed. Please try again.");
        return;
      }

      setResponseText(data.text);
      setTrace(data.trace ?? null);
      setStatus("success");
    } catch (err) {
      const aborted = err instanceof DOMException && err.name === "AbortError";
      setStatus("error");
      setErrorText(
        aborted
          ? "The request took too long and was cancelled. Please try again."
          : "Couldn't reach the server. Check your connection and try again.",
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }, [prompt, selected, status]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submit();
  };

  const canSubmit = prompt.trim().length > 0 && status !== "loading";

  return (
    <div className="flex w-full max-w-4xl flex-col gap-element-gap">
      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-6 rounded-xl border border-outline-variant/50 bg-surface-container p-6 shadow-2xl md:p-8"
      >
        <PromptComposer
          value={prompt}
          onChange={setPrompt}
          disabled={status === "loading"}
        />
        <IntegrationSelector selected={selected} onToggle={toggleIntegration} />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="font-caption text-caption text-on-surface-variant/70">
            {selected.length === 0
              ? "No integrations selected — the model will plan generally."
              : `Planning with ${selected.length} integration${
                  selected.length > 1 ? "s" : ""
                } in context.`}
          </p>
          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-br from-primary to-secondary px-8 py-3 text-sm font-semibold tracking-wide text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {status === "loading" ? (
              <>
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  aria-hidden="true"
                />
                Building…
              </>
            ) : (
              <>
                <SparkleIcon />
                Generate
              </>
            )}
          </button>
        </div>
      </form>
      <ResponseArea
        status={status}
        text={responseText}
        trace={trace}
        error={errorText}
        onRetry={submit}
      />
    </div>
  );
}
