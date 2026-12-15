## Architecture decisions
- Keep the Workflow Advisor in its own Edge Function and homepage module, separate from Ask Orcka; require verified accounts and enforce its daily account quota and IP throttle server-side.
- Ask Orcka loads published product listings from server-side storage and never accepts caller-supplied catalog data, because browser input is untrusted model context.
- Keep the parent-site and standalone-app domains centralized in site configuration so metadata and handoff links cannot drift.
- Every Edge Function takes its allowed browser origins from supabase/functions/_shared/cors.ts, because one exact-match list keeps parent and standalone domains in sync.
- Edge Function IP limits read only cf-connecting-ip through supabase/functions/_shared/client-ip.ts, because callers can spoof x-real-ip and x-forwarded-for.
- Published product prices are locked by a database trigger after first publication, because admin-screen controls alone cannot protect checkout totals.
- The /ask hand-off to the standalone Orcka app stays behind STANDALONE_ORCKA_ACTIVE in src/config/bot.ts, so /ask keeps working until the standalone app is live.
