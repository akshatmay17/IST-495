# Security

## Reporting a vulnerability

Please don't open a public issue for security problems. Report them privately
through GitHub's **Security → Report a vulnerability** on this repository, or
message the author (@akshatmay17). You'll get a reply within a few days.

## What protects the app

| Layer | Protection |
|---|---|
| **Authentication** | Every AI route and account route requires a valid Supabase session (`Authorization: Bearer <token>`), checked server-side in `lib/server/auth.ts`. |
| **Abuse and cost control** | Per-user rate limits on every AI route; password reset limited per email and per IP. Limits use Upstash Redis when configured (shared across servers) and fall back to memory. |
| **Input validation** | Request bodies are validated with zod (types, ranges, sizes) before any work is done. |
| **Prompt-injection defense** | The credit route recalculates the score server-side and builds the prompt only from validated numbers. Resume text is passed to Claude as a document and treated as data. Certifications must come from an allow-list of issuers. |
| **Data isolation** | Supabase row-level security: each user can read and write only their own rows (`supabase/schema.sql`). Account deletion uses the caller's verified user id, never one from the request. |
| **Browser hardening** | Content-Security-Policy (no third-party scripts, `frame-ancestors 'none'`), HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`. |
| **Supply chain** | `npm audit` in CI (fails on high severity), Dependabot weekly updates, CodeQL code scanning. |

## How secrets are handled

- API keys live only in `.env.local` (git-ignored) or the host's environment
  settings. `.env.example` lists every variable without values.
- The Claude API key, Supabase service-role key and Upstash token are used
  **only** in server code (`app/api/`, `lib/server/`) and never reach the browser.
- The Supabase URL and anon key in the browser are public by design; row-level
  security is what protects the data.
- Uploaded resumes are sent to the Claude API for analysis and are not stored.

If you ever commit a key by mistake, revoke it immediately in the provider's
dashboard. Removing it from git history is not enough.

## Recommended settings for the deployment owner

- Set a monthly **spend limit** in the Anthropic Console (Settings → Limits).
- Turn on **secret scanning** and **push protection** in the GitHub repository
  settings (Settings → Code security).
- Add the Upstash Redis integration in production so rate limits are shared.
