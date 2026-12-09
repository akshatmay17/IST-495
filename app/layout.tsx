// app/layout.tsx -- the HTML wrapper around every page (Next.js App Router).
// It sets the page title and search/social-sharing metadata, mobile
// "add to home screen" settings, the web font, and wraps the app in an
// ErrorBoundary so a crash in one screen shows a friendly message instead of
// a blank page.

import { ErrorBoundary } from "@/components/ErrorBoundary";

// <title>, description and Open Graph tags (used for link previews).
export const metadata = {
  title: "WiseCard — Save More on Every Card Spend",
  description: "WiseCard helps you save money on every credit card purchase. Get AI-powered advice on which card to use, track rewards, and minimize interest automatically.",
  keywords: "credit card optimizer, rewards maximizer, credit score, points, cashback, financial advisor",
  authors: [{ name: "WiseCard" }],
  metadataBase: new URL("https://ist-495.vercel.app"),
  openGraph: {
    title: "WiseCard",
    description: "AI-powered credit card optimization",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "WiseCard",
    description: "AI-powered credit card optimization",
  },
};

// Browser toolbar color for light and dark mode, and mobile zoom settings.
export const viewport = {
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F5F5F7" }, { media: "(prefers-color-scheme: dark)", color: "#000000" }],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

// `children` is the page being shown (app/page.tsx or app/not-found.tsx).
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"/>
        <meta name="application-name" content="WiseCard"/>
        <meta name="apple-mobile-web-app-capable" content="yes"/>
        <meta name="apple-mobile-web-app-status-bar-style" content="default"/>
        <meta name="apple-mobile-web-app-title" content="WiseCard"/>
        <meta name="mobile-web-app-capable" content="yes"/>
        <meta name="format-detection" content="telephone=no"/>
        {/* Lets phones install WiseCard like an app (public/manifest.json). */}
        <link rel="manifest" href="/manifest.json"/>
        <link rel="apple-touch-icon" href="/apple-touch-icon.png"/>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
        {/* Apple devices use SF Pro (system font); Inter is the close match elsewhere */}
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
      </head>
      <body style={{margin:0,padding:0,WebkitFontSmoothing:"antialiased"}}>
        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}
