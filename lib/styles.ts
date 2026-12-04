/* ============================================================
   DESIGN SYSTEM -- v4
   Aesthetic: Luxury fintech. Premium dark mode with glassmorphism.
   Deep blacks, muted blue accent with soft glow. Inter font.
   Inspired by 21st.dev premium components. Feels exclusive.
   ============================================================ */

export const DARK_CSS = `
  --bg:        #0A0E1A;
  --bg2:       #111827;
  --surface:   rgba(255,255,255,.04);
  --surface2:  rgba(255,255,255,.06);
  --border:    rgba(255,255,255,.08);
  --border2:   rgba(255,255,255,.12);
  --border-soft: rgba(255,255,255,.03);
  --text:      #F1F3F8;
  --text2:     #7B89A8;
  --text3:     #3A4560;
  --accent:    #A78BFA;
  --accent2:   #8B5CF6;
  --accentbg:  rgba(167,139,250,.10);
  --green:     #34D399;
  --greenbg:   rgba(52,211,153,.08);
  --red:       #FB7185;
  --redbg:     rgba(251,113,133,.08);
  --amber:     #FBBF24;
  --amberbg:   rgba(251,191,36,.08);
  --sans:      'Inter', system-ui, -apple-system, sans-serif;
  --serif:     'Fraunces', Georgia, 'Times New Roman', serif;
  --shadow:    0 4px 24px rgba(0,0,0,.35);
  --shadow-lg: 0 12px 40px rgba(0,0,0,.5);
  --radius:    12px;
  --radius-sm: 9px;   /* inputs, small buttons, badges */
  --radius-md: 12px;  /* cards, panels, list rows */
  --radius-lg: 22px;  /* hero blocks, feature surfaces */
  --radius-full: 999px; /* pills, avatars */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px;
  --elev-0: none;
  --elev-1: 0 2px 8px rgba(0,0,0,.3), 0 0px 1px rgba(0,0,0,.15);
  --elev-2: 0 8px 24px rgba(0,0,0,.35), 0 2px 6px rgba(0,0,0,.2);
  --elev-3: 0 20px 50px rgba(0,0,0,.5), 0 4px 12px rgba(0,0,0,.25);
`;

export const LIGHT_CSS = `
  --bg:        #F8FAFD;
  --bg2:       #EEF2F9;
  --surface:   rgba(255,255,255,.85);
  --surface2:  rgba(255,255,255,.6);
  --border:    rgba(0,0,0,.06);
  --border2:   rgba(0,0,0,.10);
  --border-soft: rgba(0,0,0,.03);
  --text:      #0F172A;
  --text2:     #64748B;
  --text3:     #CBD5E1;
  --accent:    #7C3AED;
  --accent2:   #6D28D9;
  --accentbg:  rgba(124,58,237,.06);
  --green:     #059669;
  --greenbg:   rgba(5,150,105,.06);
  --red:       #E11D48;
  --redbg:     rgba(225,29,72,.06);
  --amber:     #D97706;
  --amberbg:   rgba(217,119,6,.06);
  --sans:      'Inter', system-ui, -apple-system, sans-serif;
  --serif:     'Fraunces', Georgia, 'Times New Roman', serif;
  --shadow:    0 1px 3px rgba(0,0,0,.04), 0 4px 16px rgba(0,0,0,.03);
  --shadow-lg: 0 12px 40px rgba(0,0,0,.08);
  --radius:    12px;
  --radius-sm: 9px;   /* inputs, small buttons, badges */
  --radius-md: 12px;  /* cards, panels, list rows */
  --radius-lg: 22px;  /* hero blocks, feature surfaces */
  --radius-full: 999px; /* pills, avatars */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px;
  --elev-0: none;
  --elev-1: 0 1px 3px rgba(0,0,0,.03), 0 4px 12px rgba(0,0,0,.02);
  --elev-2: 0 4px 16px rgba(0,0,0,.05), 0 1px 3px rgba(0,0,0,.03);
  --elev-3: 0 16px 40px rgba(0,0,0,.08), 0 4px 10px rgba(0,0,0,.04);
`;

export const BASE_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,300;0,400;0,500;0,600;0,700&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root { ${LIGHT_CSS} }
:root.dark { ${DARK_CSS} }

html, body {
  background: var(--bg);
  color: var(--text);
  font-family: var(--sans);
  font-size: 15px;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: hidden;
  position: relative;
}
/* Subtle grain texture -- the single biggest "this feels real, not flat-AI-generated" fix.
   Pure CSS, fixed-position overlay, ~2% opacity. Barely perceptible consciously but adds
   genuine material depth that flat solid colors lack. */
body::before {
  content: "";
  position: fixed; inset: 0; z-index: 9999; pointer-events: none;
  opacity: 0.018; mix-blend-mode: soft-light;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}

button, input, select, textarea { font-family: var(--sans); cursor: pointer; }

/* Ambient accent glow — luxury depth */
:root.dark body { background: #08090E; }
:root.dark .desktop-main::before {
  content: "";
  position: fixed; top: -20%; right: -15%; width: 50%; height: 50%;
  z-index: -1; pointer-events: none;
  background: radial-gradient(ellipse at center, rgba(212,168,71,.015) 0%, transparent 70%);
  filter: blur(80px);
}
::-webkit-scrollbar { display: none; }

@keyframes fadeUp  { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
@keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
@keyframes popIn   { from { opacity:0; transform:scale(.96); } to { opacity:1; transform:scale(1); } }

/* Landing page card marquee */
@keyframes cardMarquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
.card-marquee { animation: cardMarquee 20s linear infinite; }
@keyframes glow    { 0%,100% { box-shadow:0 0 20px rgba(139,92,246,.15); } 50% { box-shadow:0 0 30px rgba(139,92,246,.25); } }
@keyframes pulse   { 0%,100%{opacity:1} 50%{opacity:.4} }

.au { animation: fadeUp .4s cubic-bezier(.16,1,.3,1) both; }
.ai { animation: fadeIn .3s cubic-bezier(.16,1,.3,1) both; }
.ap { animation: popIn  .35s cubic-bezier(.16,1,.3,1) both; }
.d1{animation-delay:.04s} .d2{animation-delay:.08s} .d3{animation-delay:.12s}
.d4{animation-delay:.16s} .d5{animation-delay:.2s}  .d6{animation-delay:.24s}
.press:active { opacity:.85; transform:scale(.98); transition:opacity .1s, transform .1s cubic-bezier(.4,0,.2,1); }

/* Form elements */
.field {
  width:100%; padding:12px 16px;
  border-radius:10px;
  background:var(--surface);
  backdrop-filter:blur(12px);
  -webkit-backdrop-filter:blur(12px);
  border:1px solid var(--border2);
  color:var(--text); font-size:14px; outline:none;
  transition:border-color .2s ease, box-shadow .2s ease;
  font-family:var(--sans);
}
.field:focus { border-color:var(--accent); box-shadow:0 0 0 3px var(--accentbg), 0 0 20px var(--accentbg); }
.field::placeholder { color:var(--text3); }
select.field { appearance:none; }

/* Badges */
.pill { display:inline-flex; align-items:center; padding:2px 8px; border-radius:99px; font-size:11px; font-weight:600; }
.pill-gold    { background:var(--accentbg); color:var(--accent); border:1px solid rgba(37,99,235,.15); }
.pill-blue    { background:var(--accentbg); color:var(--accent); border:1px solid rgba(37,99,235,.15); }
.pill-emerald { background:var(--greenbg);  color:var(--green);  border:1px solid rgba(22,163,74,.2); }
.pill-green   { background:var(--greenbg);  color:var(--green);  border:1px solid rgba(22,163,74,.2); }
.pill-rose    { background:var(--redbg);    color:var(--red);    border:1px solid rgba(220,38,38,.2); }
.pill-red     { background:var(--redbg);    color:var(--red);    border:1px solid rgba(220,38,38,.2); }
.pill-amber   { background:var(--amberbg);  color:var(--amber);  border:1px solid rgba(217,119,6,.2); }
.pill-accent  { background:var(--accentbg); color:var(--accent); border:1px solid rgba(37,99,235,.15); }
.pill-gray    { background:var(--surface2); color:var(--text2);  border:1px solid var(--border); }

/* Surfaces -- tonal separation + soft shadow instead of hard borders, for a premium feel */
.card-s        { background:var(--surface);  border:1px solid var(--border-soft); border-radius:var(--radius-md); box-shadow:var(--elev-1); }
.card-s2       { background:var(--surface2); border:1px solid var(--border-soft); border-radius:var(--radius-md); }
.card-surface  { background:var(--surface); backdrop-filter:blur(20px) saturate(1.5); -webkit-backdrop-filter:blur(20px) saturate(1.5); border:1px solid var(--border); border-radius:var(--radius-md); box-shadow:0 1px 0 rgba(255,255,255,.06) inset, var(--elev-1); position:relative; transition:box-shadow .2s ease, border-color .2s ease; }
:root.dark .card-surface { box-shadow:0 1px 0 rgba(255,255,255,.03) inset, var(--shadow); border-color:rgba(255,255,255,.06); }
.card-surface-2{ background:var(--surface2); border:1px solid var(--border-soft); border-radius:var(--radius-md); }

/* Utilities */
.divider { height:1px; background:var(--border); width:100%; }
.no-scrollbar { scrollbar-width:none; -ms-overflow-style:none; }
.no-scrollbar::-webkit-scrollbar { display:none; }
.screen  { min-height:100vh; padding-bottom:88px; }
.px      { padding-left:20px; padding-right:20px; }
.serif   { font-family:var(--serif); font-weight:500; letter-spacing:-0.02em; }
.nav-safe{ padding-bottom:max(12px,env(safe-area-inset-bottom)); }
.track   { background:var(--border2); border-radius:99px; overflow:hidden; }
.fill    { height:100%; border-radius:99px; transition:width .6s ease; }
.gold-text { color:var(--accent); font-weight:600; }
.hover-lift { transition:box-shadow .25s cubic-bezier(.4,0,.2,1), transform .25s cubic-bezier(.4,0,.2,1), border-color .25s ease; }
.hover-lift:hover { box-shadow:var(--shadow-lg), 0 0 0 1px var(--accent)/8; transform:translateY(-2px); border-color:var(--border2); }

/* Buttons */
.btn-gold {
  background:linear-gradient(135deg,var(--accent2) 0%,var(--accent) 50%,#C084FC 100%);
  color:#fff; border:none; font-weight:500;
  border-radius:var(--radius-sm); padding:13px 22px; font-size:14px;
  font-family:var(--sans); cursor:pointer; position:relative; overflow:hidden;
  box-shadow:0 1px 0 rgba(255,255,255,.15) inset, 0 8px 24px -6px rgba(139,92,246,.4);
  transition:transform .2s cubic-bezier(.4,0,.2,1), box-shadow .2s cubic-bezier(.4,0,.2,1); letter-spacing:.2px;
}
.btn-gold::after {
  content:""; position:absolute; top:0; left:-60%; width:40%; height:100%;
  background:linear-gradient(115deg,transparent,rgba(255,255,255,.15),transparent);
  transform:skewX(-18deg); transition:left .7s cubic-bezier(.16,1,.3,1);
}
.btn-gold:hover::after { left:130%; }
.btn-gold:hover { transform:translateY(-1px); box-shadow:0 1px 0 rgba(255,255,255,.3) inset, 0 10px 22px -4px rgba(37,99,235,.55); }
.btn-gold:active { transform:translateY(0); box-shadow:0 1px 0 rgba(255,255,255,.2) inset, 0 4px 10px -2px rgba(37,99,235,.4); }
.btn-gold:disabled { background:var(--border2); color:var(--text3); cursor:not-allowed; box-shadow:none; }

.btn-ghost {
  background:var(--surface); color:var(--text2);
  border:1.5px solid var(--border2); font-weight:500;
  border-radius:var(--radius-sm); padding:10px 18px; font-size:14px;
  font-family:var(--sans); cursor:pointer;
  transition:border-color .18s ease, color .18s ease, background .18s ease, transform .15s ease;
}
.btn-ghost:hover { border-color:var(--accent); color:var(--accent); background:var(--accentbg); transform:translateY(-1px); box-shadow:0 4px 16px var(--accentbg); }
.btn-ghost:active { transform:translateY(0); }

/* Toggle */
.toggle-track {
  width:44px; height:24px; border-radius:12px;
  background:var(--border2); border:none; cursor:pointer;
  position:relative; transition:background .2s; flex-shrink:0;
}
.toggle-track.on { background:linear-gradient(135deg,var(--accent2),var(--accent)); }
.toggle-knob {
  position:absolute; top:3px; left:3px;
  width:18px; height:18px; border-radius:50%; background:white;
  transition:left .2s ease; box-shadow:0 1px 3px rgba(0,0,0,.2);
}
.toggle-track.on .toggle-knob { left:23px; }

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
  .desktop-sidebar { position: fixed; left: 0; top: 0; height: 100vh; overflow-y: auto; z-index: 100; display: flex !important; flex-direction: column; backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px); }
  .desktop-main { margin-left: 72px; transition: margin-left .3s cubic-bezier(.4,0,.2,1); }
  .mobile-nav { display: none !important; }
  .desktop-content { max-width: 720px; margin: 0 auto; padding: 36px 28px 80px; }
}

/* -- Laptop (1200px - 1439px) -- */
@media (min-width: 1200px) and (max-width: 1439px) {
  .desktop-sidebar { position: fixed; left: 0; top: 0; height: 100vh; overflow-y: auto; z-index: 100; display: flex !important; flex-direction: column; backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px); }
  .desktop-main { margin-left: 72px; transition: margin-left .3s cubic-bezier(.4,0,.2,1); }
  .mobile-nav { display: none !important; }
  .desktop-content { max-width: 900px; margin: 0 auto; padding: 40px 32px 80px; }
}

/* -- Desktop / iMac / Large Monitor (1440px+) -- */
@media (min-width: 1440px) {
  .desktop-sidebar { position: fixed; left: 0; top: 0; height: 100vh; overflow-y: auto; z-index: 100; display: flex !important; flex-direction: column; backdrop-filter:blur(20px); -webkit-backdrop-filter:blur(20px); }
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
.card-3d-inner:hover {
  box-shadow: 0 8px 24px rgba(15,23,42,.15), 0 1px 2px rgba(15,23,42,.08);
}

/* Shimmer sweep across cards */
@keyframes cardShimmer {
  0% { transform: translateX(-150%) skewX(-20deg); }
  100% { transform: translateX(250%) skewX(-20deg); }
}
.card-shimmer::after {
  content: "";
  position: absolute; inset: 0;
  background: linear-gradient(105deg, transparent 30%, rgba(255,255,255,.04) 45%, rgba(255,255,255,.08) 50%, rgba(255,255,255,.04) 55%, transparent 70%);
  transform: translateX(-150%) skewX(-20deg);
  pointer-events: none;
}
.card-shimmer:hover::after {
  animation: cardShimmer .8s ease forwards;
}

/* Smooth number counter animation */
@keyframes countUp {
  from { opacity: 0; transform: translateY(8px); filter: blur(4px); }
  to { opacity: 1; transform: translateY(0); filter: blur(0); }
}
.animate-number {
  animation: countUp .5s cubic-bezier(.4,0,.2,1) both;
}

/* Score entrance — dramatic reveal */
@keyframes scoreReveal {
  from { opacity: 0; transform: scale(0.92); }
  to { opacity: 1; transform: scale(1); }
}
.score-entrance {
  animation: scoreReveal .8s cubic-bezier(.16,1,.3,1) both;
}

/* Marker slide */
@keyframes markerSlide {
  from { opacity: 0; transform: translateX(-50%) scale(0); }
  to { opacity: 1; transform: translateX(-50%) scale(1); }
}
.marker-animate {
  animation: markerSlide .6s cubic-bezier(.34,1.56,.64,1) .3s both;
}

/* Stagger children */
.stagger > * { opacity: 0; animation: fadeUp .35s cubic-bezier(.4,0,.2,1) both; }
.stagger > *:nth-child(1) { animation-delay: .05s; }
.stagger > *:nth-child(2) { animation-delay: .1s; }
.stagger > *:nth-child(3) { animation-delay: .15s; }
.stagger > *:nth-child(4) { animation-delay: .2s; }
.stagger > *:nth-child(5) { animation-delay: .25s; }
.stagger > *:nth-child(6) { animation-delay: .3s; }

/* Pulse glow for important actions */
@keyframes pulseGlow {
  0%, 100% { box-shadow: 0 0 0 0 rgba(212,168,71,.3); }
  50% { box-shadow: 0 0 0 8px rgba(212,168,71,0); }
}
.{ animation: pulseGlow 2s ease-in-out infinite; }

/* Spring hover for buttons */
.spring-hover {
  transition: transform .25s cubic-bezier(.22,1,.36,1), box-shadow .25s ease;
}
.spring-hover:hover { transform: translateY(-1px); }
.spring-hover:active { transform: scale(.97); transition-duration: .08s; }
@keyframes screenFade {
  from { opacity:0; transform:translateY(6px); }
  to   { opacity:1; transform:translateY(0); }
}
.screen-enter { animation: screenFade .35s cubic-bezier(.16,1,.3,1) both; }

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
  0%,100% { box-shadow: 0 0 0 0 rgba(37,99,235,.25); }
  50%     { box-shadow: 0 0 0 14px rgba(37,99,235,0); }
}
.reveal-on-scroll { opacity:0; transform:translateY(30px); transition:opacity .7s ease, transform .7s ease; }
.reveal-on-scroll.is-visible { opacity:1; transform:translateY(0); }
`;
