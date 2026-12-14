# AIVERSE — AI-First African Learning & Creator Marketplace

## Monorepo Layout
- `apps/web` — Next.js App Router storefront, 5 audience verticals, locked course player & tri-role dashboards
- `apps/api` — Python FastAPI core (anti-skip FSM, Backblaze B2 HMAC token signer, Paystack ledger, auto PDF certs)
- `supabase/migrations` — PostgreSQL 16 schema & Row-Level Security (RLS) policies
- `workers/media-edge` — Cloudflare Worker verifying HMAC playback tokens over Backblaze B2 ($0 egress)
- `docs` — Architecture & engineering specifications
