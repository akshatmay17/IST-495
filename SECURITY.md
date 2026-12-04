# Security

## Reporting a vulnerability

Please don't open a public issue for security problems. Message the author
privately through GitHub (@akshatmay17) with steps to reproduce, and you'll
get a reply within a few days.

## How secrets are handled

- API keys live only in `.env.local`, which is git-ignored. `.env.example`
  lists every variable without values.
- The Claude API key and the Supabase service-role key are used **only** in
  server routes under `app/api/` and never reach the browser.
- The Supabase URL and anon key in the client are public by design. Access to
  data is enforced by row-level security (see `supabase/schema.sql`): each user
  can read and write only their own rows.
- Account deletion verifies the caller's own session token before using the
  admin key.
- Uploaded resumes are sent to the Claude API for analysis and are not stored.

If you ever commit a key by mistake, revoke it immediately in the provider's
dashboard. Removing it from git history is not enough.
