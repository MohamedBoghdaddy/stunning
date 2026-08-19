# Production Pass — 60-Minute Improvement Decisions

## What I improved

### 1. Made integration handling trustworthy rather than cosmetic

The core requirement is that selected integrations actually affect the AI request, not just the UI. `lib/integrations.ts` is the single allowlist; `lib/validation.ts`'s `validateIntegrationIds` intersects whatever the client sends against it and rejects the *entire* request with `400` if any id isn't recognized — it doesn't silently drop unknown values. `lib/systemPrompt.ts`'s `buildSystemPrompt` only ever sees ids that passed validation, so the injected text (integration name + capability blurb) always comes from the server's own catalog, never from client-supplied labels. This is exercised directly in [`app/api/generate/route.test.ts`](app/api/generate/route.test.ts): the mock on `generateWithGemini` captures the exact `systemPrompt` string handed to the model call, and tests assert selected names appear and unselected ones don't, for zero/one/many integrations plus two attack cases (unknown id, fabricated label object).

### 2. Kept the model credential and prompt construction server-side

`GEMINI_API_KEY` is read in exactly one place, [`lib/gemini.ts`](lib/gemini.ts), and never referenced from `components/`. The frontend sends only `{ prompt, integrations: string[] }`. The API route returns a small fixed shape — `{ ok, text, requestId }` or `{ ok, error, requestId }` — never the raw Gemini SDK response or a stack trace, so provider details can't leak to the client.

### 3. Added real failure handling, not just a happy path

`lib/gemini.ts` wraps the Gemini call in a 45-second timeout (tuned after live testing showed a full plan response can legitimately take ~20s) and normalizes every outcome — missing key (`500`), timeout (`504`), provider error or empty response (`502`) — into a sanitized message, logging the real error server-side with a `requestId` for correlation. `components/BuilderForm.tsx` mirrors this client-side with its own `AbortController` timeout, blocks a second submit while one is in flight (the button disables and `submit()` also short-circuits on `status === "loading"`), and always resolves the loading state — there's no code path that leaves the button spinning forever.

### 4. Added a way to verify integration injection without exposing it in production

`POST /api/dev/system-prompt` ([route](app/api/dev/system-prompt/route.ts)) runs the same validation + prompt-construction path and returns the constructed system prompt without calling Gemini — useful for a demo or a curl check. It returns `404` when `NODE_ENV=production`, so it never becomes a shipped endpoint that exposes prompt scaffolding.

### 5. Built accessibility and responsiveness in from the start, not bolted on

Every control is a native `<button>` — the integration chips use `aria-pressed` for selected state and are keyboard-operable with no extra handling required ([`components/IntegrationChip.tsx`](components/IntegrationChip.tsx)). The selector always shows a live "`N selected`" count. I verified in-browser at 375px, 768px, and 1280px widths that the layout has zero horizontal overflow and the chip grid reflows (2 → 3 → 5 columns).

### 6. Backed the traceability claim with tests, not just prose

26 Vitest tests across `lib/systemPrompt.test.ts`, `lib/validation.test.ts`, and `app/api/generate/route.test.ts` cover the exact scenarios the brief implies matter: no integrations, one, many, an invalid id sent manually, integration names present in the system prompt handed to the model, and a fabricated-label attempt to bypass the allowlist. All pass, alongside a clean `lint`, `typecheck`, and `build`.

## What I intentionally left out

**Real OAuth/API connections.** The brief explicitly says integrations are dummy/contextual. Wiring real Stripe/Shopify/Gmail/Slack/Sheets auth would consume the whole budget on something the task asks *not* to build.

**Persistence/history and authentication.** The interaction is stateless by design — no accounts, no saved runs. Adding either would mean schema design and identity decisions that don't serve the required flow, and both matter more once there's a real user base to protect than for demonstrating this pattern.

**Streaming.** Would improve perceived latency but adds meaningful frontend/backend complexity (partial-response state, reconnect handling) for a task that's really about the validation → system-prompt → model path being correct. Easier to verify end-to-end without it.

**Multi-provider routing.** Only one provider is needed today. `lib/gemini.ts` is isolated enough that swapping or adding a provider later wouldn't touch the route handler or the frontend.

**Distributed rate limiting.** See below — this is the one I'd actually build next, not skip indefinitely.

## Biggest production risk

**An unauthenticated `/api/generate` endpoint can be called directly, bypassing the UI, and run up Gemini usage.**

*Failure mode:* anyone who finds the endpoint can script requests against it with no login and no per-caller limit.
*Impact:* uncontrolled API cost first; at volume, provider throttling that degrades the experience for legitimate users.
*Likelihood:* high if this were deployed publicly as-is — a POST endpoint with no auth is trivial to discover and automate against.
*What I'd do next:* add a per-IP or per-session request budget at the edge (even an in-memory token bucket beats nothing for a low-traffic deploy), put a hard cap on `maxOutputTokens` (already set to 2048, could go lower), and add basic spend/usage alerting before considering this safe for unrestricted public traffic.

## If I had another day

1. Add rate limiting (per-IP token bucket) and basic usage logging per request.
2. Stream the Gemini response for better perceived latency.
3. Ask for structured output (e.g. a small JSON plan schema) so the UI can render sections instead of a text blob.
4. Snapshot-test a small eval set: fixed prompt + varying integration sets, assert the response references the right capabilities.
5. Prototype one real integration (read-only Google Sheets) behind an explicit approval step, to see what changes once "contextual" becomes "real."
