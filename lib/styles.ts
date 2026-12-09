// lib/styles.ts -- the app's design system, written as CSS inside JavaScript
// strings. app/page.tsx inserts BASE_CSS into the page once.
//
// How theming works: every color, font, radius and spacing value is a CSS
// variable (e.g. --bg, --text, --accent). LIGHT_CSS and DARK_CSS give those
// variables their values; BASE_CSS applies the light set to :root and the
// dark set when <html> has the "dark" class. Components only ever use
// var(--name), so switching themes is a single class change.

/* ============================================================
   DESIGN SYSTEM -- v5 "Apple"
   Quiet, material, precise. Neutral grays, one blue accent used only
   for actions and selection, white tiles on a soft gray ground, Apple's
   system type (SF Pro on Apple devices, Inter elsewhere), calm motion.
   ============================================================ */

// Values that are the same in both themes: fonts, motion curves, corner
// radii and the spacing scale.
const SHARED = `
  --sans:      -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Helvetica Neue", "Segoe UI", Arial, sans-serif;
  --display:   -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", "Helvetica Neue", "Segoe UI", Arial, sans-serif;
  --serif:     var(--display);
  --ease:      cubic-bezier(.25,.1,.25,1);
  --ease-out:  cubic-bezier(.22,1,.36,1);
  --radius:    14px;
  --radius-sm: 10px;   /* inputs, small buttons, badges */
  --radius-md: 16px;   /* cards, panels, list groups */
  --radius-lg: 22px;   /* hero tiles */
  --radius-full: 980px; /* pills, avatars */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px;
  --elev-0: none;
`;

// Dark theme colors (true black background, like iOS dark mode).
export const DARK_CSS = `
  ${SHARED}
  --bg:        #000000;
  --bg2:       #0B0B0C;
  --surface:   #1C1C1E;
  --surface2:  #2C2C2E;
  --sidebar:   rgba(28,28,30,.78);
  --border:    rgba(255,255,255,.09);
  --border2:   rgba(255,255,255,.15);
  --border-soft: rgba(255,255,255,.05);
  --text:      #F5F5F7;
  --text2:     #A1A1A6;
  --text3:     #6E6E73;
  --accent:    #2997FF;
  --accent2:   #0A84FF;
  --accentbg:  rgba(41,151,255,.14);
  --green:     #30D158;
  --greenbg:   rgba(48,209,88,.14);
  --red:       #FF453A;
  --redbg:     rgba(255,69,58,.14);
  --amber:     #FF9F0A;
  --amberbg:   rgba(255,159,10,.14);
  --shadow:    0 2px 10px rgba(0,0,0,.4);
  --shadow-lg: 0 18px 50px rgba(0,0,0,.55);
  --elev-1: none;
  --elev-2: 0 8px 28px rgba(0,0,0,.45);
  --elev-3: 0 24px 60px rgba(0,0,0,.6);
`;

// Light theme colors (soft gray background with white tiles).
export const LIGHT_CSS = `
  ${SHARED}
  --bg:        #F5F5F7;
  --bg2:       #EBEBF0;
  --surface:   #FFFFFF;
  --surface2:  #F5F5F7;
  --sidebar:   rgba(246,246,248,.82);
  --border:    rgba(0,0,0,.08);
  --border2:   rgba(0,0,0,.13);
  --border-soft: rgba(0,0,0,.05);
  --text:      #1D1D1F;
  --text2:     #6E6E73;
  --text3:     #86868B;
  --accent:    #0071E3;
  --accent2:   #0077ED;
  --accentbg:  rgba(0,113,227,.08);
  --green:     #248A3D;
  --greenbg:   rgba(52,199,89,.12);
  --red:       #D70015;
  --redbg:     rgba(255,59,48,.09);
  --amber:     #C93400;
  --amberbg:   rgba(255,149,0,.12);
  --shadow:    0 1px 2px rgba(0,0,0,.04), 0 4px 14px rgba(0,0,0,.05);
  --shadow-lg: 0 14px 44px rgba(0,0,0,.10);
  --elev-1: 0 1px 2px rgba(0,0,0,.04);
  --elev-2: 0 6px 24px rgba(0,0,0,.07);
  --elev-3: 0 20px 56px rgba(0,0,0,.12);
`;

// Global rules and reusable classes (.btn-gold, .field, .card-surface,
// .toggle-track, responsive layout breakpoints, animations).
export const BASE_CSS = `
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root { ${LIGHT_CSS} color-scheme: light; }
:root.dark { ${DARK_CSS} color-scheme: dark; }

html, body {
  background: var(--bg);
  color: var(--text);
  font-family: var(--sans);
  font-size: 15px;
  line-height: 1.47;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
  overflow-x: hidden;
  position: relative;
}
h1, h2, h3 { font-family: var(--display); letter-spacing: -0.022em; text-wrap: balance; }
::selection { background: var(--accentbg); }
button, input, select, textarea { font-family: var(--sans); cursor: pointer; letter-spacing: inherit; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 6px; }
::-webkit-scrollbar { display: none; }

@keyframes fadeUp  { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
@keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
@keyframes popIn   { from { opacity:0; transform:scale(.98); } to { opacity:1; transform:scale(1); } }
@keyframes cardMarquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
.card-marquee { animation: cardMarquee 40s linear infinite; }
@keyframes glow    { 0%,100% { opacity:1; } 50% { opacity:1; } }
@keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:.45} }

.au { animation: fadeUp .45s var(--ease-out) both; }
.ai { animation: fadeIn .35s var(--ease) both; }
.ap { animation: popIn  .35s var(--ease-out) both; }
.d1{animation-delay:.03s} .d2{animation-delay:.06s} .d3{animation-delay:.09s}
.d4{animation-delay:.12s} .d5{animation-delay:.15s} .d6{animation-delay:.18s}
.press { transition: transform .18s var(--ease), opacity .18s var(--ease); }
.press:active { opacity:.8; transform:scale(.985); }

/* Form elements -- iOS-style fields */
.field {
  width:100%; min-height:44px; padding:11px 14px;
  border-radius:12px;
  background:var(--surface);
  border:1px solid var(--border2);
  color:var(--text); font-size:15px; outline:none;
  transition:border-color .2s var(--ease), box-shadow .2s var(--ease);
  font-family:var(--sans);
}
.field:focus { border-color:var(--accent); box-shadow:0 0 0 4px var(--accentbg); }
.field::placeholder { color:var(--text3); }
select.field { appearance:none; }

/* Badges */
.pill { display:inline-flex; align-items:center; padding:3px 9px; border-radius:var(--radius-full); font-size:11px; font-weight:600; letter-spacing:0; }
.pill-gold, .pill-blue, .pill-accent { background:var(--accentbg); color:var(--accent); }
.pill-emerald, .pill-green { background:var(--greenbg); color:var(--green); }
.pill-rose, .pill-red      { background:var(--redbg);   color:var(--red); }
.pill-amber                { background:var(--amberbg); color:var(--amber); }
.pill-gray                 { background:var(--surface2); color:var(--text2); }

/* Surfaces -- white tiles on the gray ground; depth from value, not outlines */
.card-s, .card-surface { background:var(--surface); border:none; border-radius:var(--radius-md); box-shadow:var(--elev-1); position:relative; transition:box-shadow .3s var(--ease); }
.card-s2, .card-surface-2 { background:var(--surface2); border:none; border-radius:var(--radius-md); }

/* Utilities */
.divider { height:1px; background:var(--border); width:100%; }
.no-scrollbar { scrollbar-width:none; -ms-overflow-style:none; }
.no-scrollbar::-webkit-scrollbar { display:none; }
.screen  { min-height:100vh; padding-bottom:88px; }
.px      { padding-left:20px; padding-right:20px; }
.serif   { font-family:var(--display); font-weight:700; letter-spacing:-0.025em; }
.nav-safe{ padding-bottom:max(12px,env(safe-area-inset-bottom)); }
.track   { background:var(--border); border-radius:99px; overflow:hidden; }
.fill    { height:100%; border-radius:99px; transition:width .6s var(--ease-out); }
.gold-text { color:var(--accent); font-weight:600; }
.hover-lift { transition:box-shadow .3s var(--ease); }
.hover-lift:hover { box-shadow:var(--elev-2); }

/* Buttons -- Apple pill buttons */
.btn-gold {
  background:var(--accent); color:#fff; border:none; font-weight:500;
  border-radius:var(--radius-full); padding:12px 22px; font-size:15px;
  font-family:var(--sans); cursor:pointer; letter-spacing:-0.01em;
  transition:background .2s var(--ease), transform .18s var(--ease), opacity .2s var(--ease);
}
.btn-gold:hover { background:var(--accent2); }
.btn-gold:active { transform:scale(.98); }
.btn-gold:disabled { background:var(--border2); color:var(--text3); cursor:not-allowed; }

.btn-ghost {
  background:transparent; color:var(--accent); border:1px solid var(--accent);
  font-weight:500; border-radius:var(--radius-full); padding:10px 20px; font-size:15px;
  font-family:var(--sans); cursor:pointer;
  transition:background .2s var(--ease), color .2s var(--ease);
}
.btn-ghost:hover { background:var(--accentbg); }
.btn-ghost:active { transform:scale(.98); }

/* iOS switch */
.toggle-track {
  width:46px; height:28px; border-radius:14px; border:none; padding:0;
  background:var(--bg2); cursor:pointer;
  position:relative; transition:background .25s var(--ease); flex-shrink:0;
}
:root.dark .toggle-track { background:#39393D; }
.toggle-track.on { background:#34C759; }
.toggle-knob {
  position:absolute; top:2px; left:2px;
  width:24px; height:24px; border-radius:50%; background:#fff;
  transition:left .25s var(--ease-out); box-shadow:0 2px 6px rgba(0,0,0,.18), 0 0 1px rgba(0,0,0,.1);
}
.toggle-track.on .toggle-knob { left:20px; }

/* ============================================================
   RESPONSIVE BREAKPOINTS
   Phone:        < 768px   -- bottom nav, no sidebar, full width
   iPad/Tablet:  768-1023px -- sidebar hidden, wider content, bottom nav
   iPad Pro:     1024-1199px -- narrow sidebar (240px), wider content
   Laptop:       1200-1439px -- full sidebar (280px), content max 900px
   Desktop/iMac: 1440px+   -- full sidebar (300px), content max 1100px
   ============================================================ */

/* -- Phone (max 767px) -- */
@media (max-width: 767px) {
  .desktop-sidebar { display: none !important; }
  .desktop-main { margin-left: 0 !important; }
  .desktop-content { padding: 64px 16px 100px; max-width: 100%; }
  /* Force single column on mobile for comparison grids */
  .mobile-stack { grid-template-columns: 1fr !important; }
}

/* -- iPad / Tablet portrait (768px - 1023px) -- */
@media (min-width: 768px) and (max-width: 1023px) {
  .desktop-sidebar { display: none !important; }
  .desktop-main { margin-left: 0 !important; }
  .mobile-nav { display: flex !important; }
  .desktop-content { max-width: 680px; margin: 0 auto; padding: 48px 28px 100px; }
}

/* -- iPad Pro / Large Tablet landscape (1024px - 1199px) -- */
@media (min-width: 1024px) and (max-width: 1199px) {
  .desktop-sidebar { position: fixed; left: 0; top: 0; height: 100vh; overflow-y: auto; z-index: 100; display: flex !important; flex-direction: column; background: var(--sidebar) !important; backdrop-filter:saturate(1.8) blur(24px); -webkit-backdrop-filter:saturate(1.8) blur(24px); border-right: 1px solid var(--border) !important; }
  .desktop-main { margin-left: 72px; transition: margin-left .3s cubic-bezier(.4,0,.2,1); }
  .mobile-nav { display: none !important; }
  .desktop-content { max-width: 720px; margin: 0 auto; padding: 36px 28px 80px; }
}

/* -- Laptop (1200px - 1439px) -- */
@media (min-width: 1200px) and (max-width: 1439px) {
  .desktop-sidebar { position: fixed; left: 0; top: 0; height: 100vh; overflow-y: auto; z-index: 100; display: flex !important; flex-direction: column; background: var(--sidebar) !important; backdrop-filter:saturate(1.8) blur(24px); -webkit-backdrop-filter:saturate(1.8) blur(24px); border-right: 1px solid var(--border) !important; }
  .desktop-main { margin-left: 72px; transition: margin-left .3s cubic-bezier(.4,0,.2,1); }
  .mobile-nav { display: none !important; }
  .desktop-content { max-width: 900px; margin: 0 auto; padding: 40px 32px 80px; }
}

/* -- Desktop / iMac / Large Monitor (1440px+) -- */
@media (min-width: 1440px) {
  .desktop-sidebar { position: fixed; left: 0; top: 0; height: 100vh; overflow-y: auto; z-index: 100; display: flex !important; flex-direction: column; background: var(--sidebar) !important; backdrop-filter:saturate(1.8) blur(24px); -webkit-backdrop-filter:saturate(1.8) blur(24px); border-right: 1px solid var(--border) !important; }
  .desktop-main { margin-left: 72px; transition: margin-left .3s cubic-bezier(.4,0,.2,1); }
  .mobile-nav { display: none !important; }
  .desktop-content { max-width: 1100px; margin: 0 auto; padding: 48px 40px 80px; }
}

/* -- Shared desktop (1024px+) -- */
@media (min-width: 1024px) {
  .desktop-grid { display: grid; min-height: 100vh; }
}
@keyframes toastIn {
  from { opacity:0; transform:translateX(20px); }
  to   { opacity:1; transform:translateX(0); }
}
@keyframes pulse {
  0%,100% { opacity:1; }
  50%      { opacity:.45; }
}
@keyframes fadeIn {
  from { opacity:0; transform:translateY(6px); }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 3D Card tilt on hover — luxury card feel */
.card-3d {
  perspective: 800px;
  transform-style: preserve-3d;
}
.card-3d-inner {
  transition: transform .4s cubic-bezier(.03,.98,.52,.99), box-shadow .4s ease;
  transform-style: preserve-3d;
  will-change: transform;
}


/* Smooth number counter animation */
@keyframes countUp {
  from { opacity: 0; transform: translateY(4px); filter: blur(3px); }
  to { opacity: 1; transform: translateY(0); filter: blur(0); }
}
.animate-number {
  animation: countUp .5s var(--ease-out) both;
}

/* Score entrance — dramatic reveal */
@keyframes scoreReveal {
  from { opacity: 0; transform: scale(0.98); filter: blur(4px); }
  to { opacity: 1; transform: scale(1); }
}
.score-entrance {
  animation: scoreReveal .6s var(--ease-out) both;
}

/* Marker slide */
@keyframes markerSlide {
  from { opacity: 0; transform: translateX(-50%) scale(0); }
  to { opacity: 1; transform: translateX(-50%) scale(1); }
}
.marker-animate {
  animation: markerSlide .5s var(--ease-out) .2s both;
}

/* Stagger children */
.stagger > * { opacity: 0; animation: fadeUp .35s cubic-bezier(.4,0,.2,1) both; }
.stagger > *:nth-child(1) { animation-delay: .05s; }
.stagger > *:nth-child(2) { animation-delay: .1s; }
.stagger > *:nth-child(3) { animation-delay: .15s; }
.stagger > *:nth-child(4) { animation-delay: .2s; }
.stagger > *:nth-child(5) { animation-delay: .25s; }
.stagger > *:nth-child(6) { animation-delay: .3s; }

/* Spring hover for buttons */
.spring-hover { transition: transform .18s var(--ease), opacity .2s var(--ease); }
.spring-hover:active { transform: scale(.98); }
@keyframes screenFade {
  from { opacity:0; transform:translateY(6px); }
  to   { opacity:1; transform:translateY(0); }
}
.screen-enter { animation: screenFade .4s var(--ease-out) both; }

/* Skeleton shimmer for loading states */
@keyframes shimmer {
  0%   { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.skeleton-shimmer {
  background: linear-gradient(90deg, var(--border) 25%, var(--surface2) 50%, var(--border) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
  border-radius: 6px;
}

/* Landing page motion */
@keyframes meshDrift {
  0%   { transform: translate(0,0) scale(1); }
  33%  { transform: translate(3%,-4%) scale(1.08); }
  66%  { transform: translate(-3%,3%) scale(0.96); }
  100% { transform: translate(0,0) scale(1); }
}
@keyframes heroFadeUp {
  from { opacity:0; transform:translateY(22px); }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes floatCard {
  0%,100% { transform: translateY(0) rotate(-4deg); }
  50%     { transform: translateY(-14px) rotate(-2deg); }
}
@keyframes floatCard2 {
  0%,100% { transform: translateY(0) rotate(5deg); }
  50%     { transform: translateY(-10px) rotate(7deg); }
}
@keyframes wordCycleIn {
  from { opacity:0; transform:translateY(100%); }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes wordCycleOut {
  from { opacity:1; transform:translateY(0); }
  to   { opacity:0; transform:translateY(-100%); }
}
@keyframes revealUp {
  from { opacity:0; transform:translateY(30px); }
  to   { opacity:1; transform:translateY(0); }
}
@keyframes softPulse {
  0%,100% { box-shadow: 0 0 0 0 rgba(0,113,227,.0); }
  50%     { box-shadow: 0 0 0 0 rgba(0,113,227,0); }
}
.reveal-on-scroll { opacity:0; transform:translateY(16px); transition:opacity .8s var(--ease-out), transform .8s var(--ease-out); }
.reveal-on-scroll.is-visible { opacity:1; transform:translateY(0); }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
  .reveal-on-scroll { opacity: 1; transform: none; }
}
`;
