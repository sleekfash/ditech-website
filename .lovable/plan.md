# Standalone Ask Orcka — Vercel and Lovable Cloud

## Goal and recommendation
Build Ask Orcka as a standalone, guest-first chat at `https://orcka.ditech.website`, deployed as its own Vercel application and using the existing Lovable Cloud backend. Visitors can chat without creating an account; administrator tools remain restricted to verified admins. Keep the DiTech site's current `/ask` experience active until the standalone app passes production acceptance checks. The hand-off switch stays off until then.

Use the corrected domains `https://ditech.website` and `https://orcka.ditech.website`. Older handoff examples using `ask.ditech.solutions` or `orcka.ai` are superseded and must not be copied into configuration.

## Verified starting point
- The roadmap marks domain centralization and parent hand-off preparation complete; `STANDALONE_ORCKA_ACTIVE` is currently false.
- No standalone Orcka project is available among the projects visible in this workspace.
- The current `ai-chat` function requires a signed-in user before making paid model calls. Its existing IP check is a separate count-then-insert sequence and allows requests when its count query errors, so it is not safe to expose as a guest endpoint unchanged.
- The parent app already uses Lovable AI Gateway through a server-side secret, streams answers, loads published bot settings/knowledge/products, and has admin-only editing and transcript review. Preserve those boundaries.

## Execution plan

### Phase 0 — Baseline and backend preflight
- Record the current parent build and key visitor flows: homepage, `/ask`, admin preview, services, cart/checkout, and contact.
- Capture the current `ai-chat` request/stream contract and deployed behavior before any backend change.
- Inspect the live schema, RLS, transcript settings, and existing quota tables before deciding whether a migration is needed. Check secret names only; never expose or copy secret values.
- Confirm the Vercel project/domain path and available AI credits during release preparation.
- **Gate:** parent flows have a recorded baseline; no work has changed their behavior.

### Phase 1 — Isolated Vercel app shell
- Create a self-contained `orcka-app/` source root with its own Vite/React/TypeScript package, Vercel configuration, environment example, metadata, and build output. It must not import from the parent app's `src` or share its client bundle.
- Deploy it through a separate Vercel project/root. Prefer moving the isolated source into its own repository before production if available; otherwise keep the directory independently buildable and exportable without changing the parent app entry point.
- Match the established Orcka/DiTech look: light-first coastal luxury, Fraunces headings, Inter Tight body, restrained teal/slate/brass, and the supplied Orcka mark. Avoid forbidden legacy copy.
- **Gate:** clean install/build, deep links resolve, no parent source files or deployment settings changed.

### Phase 2 — Guest chat experience
- Port the conversation, message, composer, and loading UI into a distraction-free mobile-first shell with a stable `100dvh` layout.
- Carry `?q=` from the parent hand-off into the composer and send it once; clean the URL afterward. Preserve stop, retry/regenerate, starter prompts, and local conversation behavior.
- Make storage failure safe and use buffered SSE parsing that handles fragmented frames, Unicode, cancellation, and partial responses.
- **Gate:** desktop/mobile interaction checks pass, deep links send exactly once, and no account is required to open the chat.

### Phase 3 — Separate guest AI endpoint and abuse controls
- Keep the existing authenticated `ai-chat` path for parent users and admin draft previews. Add a dedicated guest endpoint for standalone traffic so enabling guests cannot silently open the parent endpoint.
- Reuse trusted server-side bot configuration, published knowledge, and product listings; accept only validated user messages. Never accept browser-supplied catalog, model, prompt, admin, or assistant-turn data.
- Enforce a server-side sliding-window limit of 15 requests per IP per minute, plus a configurable daily per-IP ceiling and a server-wide emergency usage ceiling. Treat 30 requests per IP per UTC day as the initial per-IP proposal, adjustable after monitoring. Keep message/context size and output-token caps.
- Verify the trusted platform source for client IP before implementation; ignore caller-claimed IP headers. Use an atomic server-side quota consume operation and fail closed if quota storage is unavailable. CORS is only a browser boundary, not authentication; use the shared CORS configuration without treating `Origin` as proof of identity.
- Honor the existing transcript setting; if guest transcripts are enabled, keep them admin-only and use unguessable server-scoped session identifiers. Add only schema changes required by the inspected data model.
- **Gate:** guest requests stream successfully within limits; over-limit and limiter-failure cases are denied; unknown origins receive no permissive CORS response; authenticated parent chat and admin preview remain unchanged.

### Phase 4 — Admin studio and configuration
- Provide an admin-only route for the current prompt/persona, model settings, knowledge/FAQ entries, transcript review, and analytics where the existing data supports them.
- Reuse the existing auth and `profiles.is_admin` authorization; do not enable public registration as a side effect. Verify access both in the screen and through backend policies/functions.
- **Gate:** guest cannot read or change drafts, knowledge, or transcripts; an admin can edit, preview, publish, and roll back without affecting the parent admin.

### Phase 5 — Vercel staging and release acceptance
- Configure only the public Lovable Cloud URL and publishable key in the Vercel client environment. Keep service-role and AI Gateway secrets in Lovable Cloud, never in the browser or Vercel bundle.
- Configure the exact standalone origin and auth callback as required; verify custom-domain TLS, SPA rewrites, and production metadata.
- Run build/lint/type checks, browser tests at mobile and desktop sizes, guest streaming, stop/regenerate, `?q=` hand-off, rate-limit exhaustion, admin authorization, CORS, and a production bundle secret scan.
- **Gate:** all standalone checks pass on the production URL; the parent baseline still matches; available AI credits permit a real model response.

### Phase 6 — Parent cutover and watch
- Only after Phase 5 passes, set `STANDALONE_ORCKA_ACTIVE` to true. Verify `/ask`, the homepage question hand-off, query special characters, manual redirect, and core shop/contact paths.
- Keep rollback simple: switch the flag off to restore embedded `/ask`; do not delete the parent chat or its backend path during launch.
- Monitor errors, quota denials, and AI usage for 24 hours before treating the move as complete.

## Technical details
- Existing backend remains Lovable Cloud; use its current AI Gateway connection. The app's Vercel client receives only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Check the actual quota schema and policies before writing a migration. If atomic enforcement is not available, add the smallest dedicated usage table/function needed; do not rely on a client counter or a count-then-insert race.
- Keep exact production/staging origins centralized in the shared CORS helper. The guest endpoint must remain protected even when called outside a browser.
- Do not change the Workflow Advisor's verified-account rule or quota, the parent site's commerce, the existing `/ask` switch, or unrelated security findings during the standalone phases.
- Vercel production deployment and DNS/domain binding depend on access to the user's Vercel project and domain settings; the source can be made Vercel-ready here, but live deployment must be verified there.
