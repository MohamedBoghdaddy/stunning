# Stunning Candidate Task — Prompt-to-Plan Builder

A small Next.js app: describe what you want to build, optionally select dummy integrations (Stripe, Shopify, Gmail, Slack, Google Sheets), and submit. The backend validates your selections, injects them into a server-side system prompt, calls Google Gemini, and returns the plan.

Integrations are **contextual only** — nothing here connects to a real Stripe/Shopify/Gmail/Slack/Google Sheets account.

## Setup

Requires Node.js 20+.

```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` and set `GEMINI_API_KEY` to your own [Google AI Studio](https://aistudio.google.com/apikey) key.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Without a key set, the app still runs — submitting shows a clean "AI service is not configured" error instead of crashing.

## Environment Variables

| Var | Required | Notes |
|---|---|---|
| `GEMINI_API_KEY` | yes | Server-only. Never sent to the client, only read in `lib/gemini.ts`. |
| `GEMINI_MODEL` | no | Defaults to `gemini-3.6-flash`. Change the model in one place without touching call sites. |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest (unit + API-boundary tests) |

## Verifying integration injection actually affects the model call

`POST /api/dev/system-prompt` with `{ "integrations": ["stripe", "slack"] }` returns the exact system prompt that would be sent to the model — without calling Gemini. This route returns `404` when `NODE_ENV=production`, so it never ships as an exposed endpoint. Example:

```bash
curl -X POST http://localhost:3000/api/dev/system-prompt \
  -H "content-type: application/json" \
  -d '{"integrations":["stripe","slack"]}'
```

The same logic is covered by automated tests in `app/api/generate/route.test.ts`, which mock the Gemini call and assert on the exact `systemPrompt` string passed to it.

## Architecture

```
app/
  page.tsx                       landing page shell
  api/generate/route.ts          validate -> build system prompt -> call Gemini -> sanitized response
  api/dev/system-prompt/route.ts dev-only introspection (404s in production)

components/
  TopNavBar.tsx                  fixed brand header
  BuilderForm.tsx                owns submit state: prompt, selected integrations, request lifecycle
  PromptComposer.tsx             textarea + length counter
  IntegrationSelector.tsx        renders chips, "N selected" summary
  IntegrationChip.tsx            single toggle, aria-pressed, keyboard operable, per-integration color
  ResponseArea.tsx               idle / loading / success / error states, copy-to-clipboard, "Why AI chose this"

lib/
  integrations.ts                allowlist: id, label, blurb (single source of truth)
  validation.ts                  validatePrompt, validateIntegrationIds
  systemPrompt.ts                buildSystemPrompt(validatedIds) — pure, unit-tested
  gemini.ts                      server-only Gemini client: timeout, error normalization, missing-key handling
  trace.ts                       parseModelOutput — validates the model's self-reported decision trace
```

Data flow: UI selection → POST `/api/generate` with `{ prompt, integrations: string[] }` → server validates the prompt and intersects `integrations` against the trusted allowlist (unknown ids reject the whole request with `400`) → `buildSystemPrompt` constructs the system prompt server-side from the validated ids only → Gemini is called once with that system prompt, requesting a structured JSON reply (`{ result, trace }`) via `responseSchema` → `parseModelOutput` validates the shape, falling back to plain text if it's malformed → a small fixed response shape (`{ ok, text, trace | error, requestId }`) goes back to the client, never the raw provider payload.

### AI Decision Trace

Each response can include a `trace`: the model's own short account of what it understood (audience/goal/tone) and 2–4 key decisions with a one-sentence reason each — requested via `responseSchema` in the same Gemini call, not a second request. It's rendered as a collapsed "Why AI chose this" section in [`components/ResponseArea.tsx`](components/ResponseArea.tsx) (native `<details>`, no extra JS or dependency). The schema only allows short structured fields, so there's no path for the model to leak raw chain-of-thought into it; `parseModelOutput` ([`lib/trace.ts`](lib/trace.ts)) additionally drops the trace (keeping the main result) if the shape doesn't validate — malformed trace data degrades gracefully instead of breaking the response.

See [`DECISIONS.md`](DECISIONS.md) for what was prioritized, left out, and the biggest production risk, and [`TECH.md`](TECH.md) for the technology write-up.

## Requirement Traceability

| Candidate requirement | Where it's implemented |
|---|---|
| Landing page UI | [`app/page.tsx`](app/page.tsx) |
| Prompt input | [`components/PromptComposer.tsx`](components/PromptComposer.tsx) |
| Integration selector (Stripe, Shopify, Gmail, Slack, Google Sheets) | [`lib/integrations.ts`](lib/integrations.ts), [`components/IntegrationSelector.tsx`](components/IntegrationSelector.tsx), [`components/IntegrationChip.tsx`](components/IntegrationChip.tsx) |
| Selected/unselected states obvious + accessible | `aria-pressed` + visual state in [`components/IntegrationChip.tsx`](components/IntegrationChip.tsx); verified via `aria-pressed` DOM check in manual browser pass |
| Visible selected integration count/summary | "`N selected`" legend in [`components/IntegrationSelector.tsx`](components/IntegrationSelector.tsx), "Planning with N integrations…" in [`components/BuilderForm.tsx`](components/BuilderForm.tsx) |
| Frontend collects prompt + selected integrations | [`components/BuilderForm.tsx`](components/BuilderForm.tsx) `submit()` |
| Backend validates prompt and integrations | [`lib/validation.ts`](lib/validation.ts), enforced in [`app/api/generate/route.ts`](app/api/generate/route.ts) |
| Selected integrations injected into the system prompt | [`lib/systemPrompt.ts`](lib/systemPrompt.ts) `buildSystemPrompt`, called from [`app/api/generate/route.ts`](app/api/generate/route.ts) |
| Integrations are contextual only, model must not claim real actions | Explicit instruction inside [`lib/systemPrompt.ts`](lib/systemPrompt.ts) |
| Request sent to AI model | [`lib/gemini.ts`](lib/gemini.ts) `generateWithGemini` |
| Model response displayed to user | [`components/ResponseArea.tsx`](components/ResponseArea.tsx) |
| User cannot override the trusted allowlist | `validateIntegrationIds` rejects unknown ids with `400` in [`lib/validation.ts`](lib/validation.ts); tested in [`lib/validation.test.ts`](lib/validation.test.ts) and [`app/api/generate/route.test.ts`](app/api/generate/route.test.ts) (case 4 and 6) |
| Submit/build button, loading state, disabled-when-empty state | [`components/BuilderForm.tsx`](components/BuilderForm.tsx) |
| Graceful error state | [`components/ResponseArea.tsx`](components/ResponseArea.tsx) error branch + retry button |
| Responsive design | Tailwind responsive classes across `components/*`; verified at 375px / 768px / 1280px with no horizontal overflow |
| Keyboard accessible controls | Native `<button>` elements throughout (chips, submit, retry) — no click-only `div` handlers |
| AI keys stay server-side | `GEMINI_API_KEY` read only in [`lib/gemini.ts`](lib/gemini.ts), never referenced in `components/` or sent to the client |
| Dev-only system-prompt verification | [`app/api/dev/system-prompt/route.ts`](app/api/dev/system-prompt/route.ts), 404s when `NODE_ENV=production` |
| Automated tests: 0/1/many integrations, invalid integration, names present in system prompt, allowlist cannot be overridden | [`lib/systemPrompt.test.ts`](lib/systemPrompt.test.ts), [`lib/validation.test.ts`](lib/validation.test.ts), [`app/api/generate/route.test.ts`](app/api/generate/route.test.ts) |
| *(added feature, beyond the original brief)* AI Decision Trace — "Why AI chose this" | [`lib/trace.ts`](lib/trace.ts), [`components/ResponseArea.tsx`](components/ResponseArea.tsx); tested in [`lib/trace.test.ts`](lib/trace.test.ts) |
