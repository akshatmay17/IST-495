// instrumentation-client.ts -- runs once in the browser when the app loads.

// Browser-side error tracking. Off unless NEXT_PUBLIC_SENTRY_DSN is set;
// the SDK is loaded on demand so it adds nothing to the bundle otherwise.
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;
if (dsn) {
  import("@sentry/nextjs").then((Sentry) =>
    Sentry.init({ dsn, enabled: process.env.NODE_ENV === "production", tracesSampleRate: 0.1 }),
  );
}
