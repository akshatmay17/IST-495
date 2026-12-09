// instrumentation.ts -- Next.js runs register() once when the server starts.
// Used only to switch on Sentry error tracking for the server when a DSN is set.

import * as Sentry from "@sentry/nextjs";

// Server-side error tracking (route handlers). No-op unless a DSN is set.
export async function register() {
  const dsn = process.env.SENTRY_DSN || process.env.NEXT_PUBLIC_SENTRY_DSN;
  if (!dsn) return;
  Sentry.init({
    dsn,
    enabled: process.env.NODE_ENV === "production",
    tracesSampleRate: 0.1,
  });
}

export const onRequestError = Sentry.captureRequestError;
