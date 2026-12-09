// @ts-check
// next.config.js -- Next.js settings.
// Most of this file sets HTTP security headers sent with every page:
//   Content-Security-Policy  which sources scripts, styles, images and
//                            network requests may come from (blocks most
//                            cross-site scripting attacks)
//   Strict-Transport-Security  browsers must always use HTTPS
//   X-Frame-Options DENY     the app can't be embedded in another site
//                            (prevents clickjacking)
//   X-Content-Type-Options   browsers must not guess file types
//   Referrer-Policy, Permissions-Policy  share less, allow fewer features
// withSentryConfig at the bottom adds optional error tracking; it does
// nothing unless Sentry is configured.

const { withSentryConfig } = require("@sentry/nextjs/config");

const isDev = process.env.NODE_ENV !== "production";

// Content-Security-Policy: only load scripts from this site, fonts from
// Google Fonts, and talk to Supabase (+ Sentry when enabled). The AI
// calls happen server-side, so the browser never contacts Anthropic.
const csp = [
  "default-src 'self'",
  // Next.js injects small inline scripts; dev mode also needs eval for fast refresh
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.ingest.sentry.io https://*.ingest.us.sentry.io",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: true }, // linting runs separately (npm run lint, CI)
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

// Sentry error tracking is optional: it only reports when NEXT_PUBLIC_SENTRY_DSN
// is set, and only uploads source maps when SENTRY_AUTH_TOKEN is set.
module.exports = withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
  sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN },
  telemetry: false,
});
