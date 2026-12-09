"use client";

// components/screens/Landing.tsx -- the public landing page shown before sign-in
// (app/page.tsx renders it when nobody is signed in). It has its own scoped
// styles (the CSS string below, all classes prefixed lp-) and uses real
// screenshots from public/landing/. Get started and Sign in open AuthScreen.

import Image from "next/image";
import { useScrollReveal } from "@/components/ui";

/* Landing page -- Apple product-page language: one idea per section, real
   screenshots of the product instead of decoration, generous space, and a
   single blue accent reserved for actions. Every claim here is something the
   app actually does. */

const CSS = `
.lp { background:#fff; color:#1d1d1f; font-family:var(--sans); }
.lp-nav { position:sticky; top:0; z-index:50; height:52px; display:flex; align-items:center; justify-content:space-between;
  padding:0 max(22px, calc((100vw - 1024px) / 2)); background:rgba(255,255,255,.8);
  backdrop-filter:saturate(1.8) blur(20px); -webkit-backdrop-filter:saturate(1.8) blur(20px); border-bottom:1px solid rgba(0,0,0,.08); }
.lp-brand { display:flex; align-items:center; gap:8px; font-weight:600; font-size:17px; letter-spacing:-.02em; }
.lp-link { background:none; border:none; color:#0066cc; font-size:15px; cursor:pointer; padding:6px 4px; }
.lp-link:hover { text-decoration:underline; }
.lp-btn { background:#0071e3; color:#fff; border:none; border-radius:980px; font-size:17px; padding:12px 24px; cursor:pointer; transition:background .2s var(--ease); }
.lp-btn:hover { background:#0077ed; }
.lp-btn-sm { font-size:14px; padding:7px 16px; }
.lp-hero { text-align:center; padding:96px 22px 0; }
.lp-h1 { font-family:var(--display); font-size:clamp(44px, 7vw, 80px); font-weight:700; letter-spacing:-.035em; line-height:1.04; max-width:880px; margin:0 auto; }
.lp-sub { font-size:clamp(19px, 2.2vw, 24px); color:#6e6e73; line-height:1.38; max-width:640px; margin:20px auto 0; letter-spacing:-.01em; }
.lp-ctas { display:flex; gap:24px; justify-content:center; align-items:center; margin-top:32px; flex-wrap:wrap; }
.lp-shot { display:block; width:100%; height:auto; border-radius:18px; box-shadow:0 30px 80px rgba(0,0,0,.14), 0 0 0 1px rgba(0,0,0,.06); }
.lp-hero-shot { max-width:1080px; margin:64px auto 0; padding:0 22px; position:relative; }
.lp-phone { position:absolute; right:max(0px, 4%); bottom:-48px; width:min(23%, 230px); border-radius:28px;
  box-shadow:0 30px 70px rgba(0,0,0,.22), 0 0 0 1px rgba(0,0,0,.08); overflow:hidden; background:#fff; }
.lp-section { padding:140px 22px 0; }
.lp-feature { max-width:1080px; margin:0 auto; display:grid; grid-template-columns:5fr 7fr; gap:64px; align-items:center; }
.lp-feature.flip { grid-template-columns:7fr 5fr; }
.lp-feature.flip .lp-copy { order:2; }
.lp-h2 { font-family:var(--display); font-size:clamp(34px, 4.6vw, 56px); font-weight:700; letter-spacing:-.03em; line-height:1.07; }
.lp-p { font-size:19px; line-height:1.47; color:#6e6e73; margin-top:18px; letter-spacing:-.01em; }
.lp-p strong { color:#1d1d1f; font-weight:600; }
.lp-more { max-width:1080px; margin:0 auto; display:grid; grid-template-columns:repeat(4, 1fr); gap:40px; border-top:1px solid rgba(0,0,0,.1); padding-top:40px; }
.lp-more h3 { font-size:19px; font-weight:600; letter-spacing:-.02em; }
.lp-more p { font-size:15px; color:#6e6e73; margin-top:6px; line-height:1.45; }
.lp-dark { background:#000; color:#f5f5f7; margin-top:140px; padding:120px 22px; text-align:center; }
.lp-dark .lp-p { color:#a1a1a6; max-width:620px; margin-left:auto; margin-right:auto; }
.lp-facts { display:flex; justify-content:center; gap:64px; margin-top:56px; flex-wrap:wrap; }
.lp-fact b { display:block; font-family:var(--display); font-size:44px; font-weight:700; letter-spacing:-.03em; color:#f5f5f7; }
.lp-fact span { font-size:15px; color:#a1a1a6; }
.lp-close { text-align:center; padding:140px 22px 120px; }
.lp-foot { border-top:1px solid rgba(0,0,0,.1); padding:20px max(22px, calc((100vw - 1024px) / 2)) 40px; font-size:12px; color:#6e6e73; line-height:1.6; }
@media (max-width: 860px) {
  .lp-feature, .lp-feature.flip { grid-template-columns:1fr; gap:32px; }
  .lp-feature.flip .lp-copy { order:0; }
  .lp-more { grid-template-columns:1fr 1fr; }
  .lp-phone { display:none; }
  .lp-hero { padding-top:64px; }
  .lp-section { padding-top:96px; }
}
@media (max-width: 520px) { .lp-more { grid-template-columns:1fr; } .lp-facts { gap:36px; } }
`;

function Logo({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="1.5" y="5" width="21" height="14" rx="3" fill="#1d1d1f" />
      <rect x="1.5" y="8.5" width="21" height="2.6" fill="#fff" opacity=".9" />
      <rect x="4.5" y="13.6" width="4.4" height="2.8" rx=".8" fill="#f5c451" />
    </svg>
  );
}

function Feature({ title, children, src, alt, flip }: { title: string; children: React.ReactNode; src: string; alt: string; flip?: boolean }) {
  return (
    <section className="lp-section">
      <div className={`lp-feature${flip ? " flip" : ""}`}>
        <div className="lp-copy reveal-on-scroll">
          <h2 className="lp-h2">{title}</h2>
          {children}
        </div>
        <div className="reveal-on-scroll">
          <Image className="lp-shot" src={src} alt={alt} width={1440} height={900} unoptimized />
        </div>
      </div>
    </section>
  );
}

export function Landing({ onGetStarted, onSignIn }: { onGetStarted: () => void; onSignIn: () => void }) {
  useScrollReveal();
  return (
    <div className="lp">
      <style>{CSS}</style>

      <nav className="lp-nav" aria-label="WiseCard">
        <div className="lp-brand"><Logo />WiseCard</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <button className="lp-link" onClick={onSignIn}>Sign in</button>
          <button className="lp-btn lp-btn-sm" onClick={onGetStarted}>Get started</button>
        </div>
      </nav>

      <header className="lp-hero">
        <h1 className="lp-h1 au">Every card.<br />One wallet.</h1>
        <p className="lp-sub au d1">
          WiseCard shows which card earns the most for every purchase, what really moves your credit score, and how to reach your goals sooner.
        </p>
        <div className="lp-ctas au d2">
          <button className="lp-btn" onClick={onGetStarted}>Get started</button>
          <button className="lp-link" style={{ fontSize: 17 }} onClick={onSignIn}>Sign in ›</button>
        </div>
        <div className="lp-hero-shot au d3">
          <Image className="lp-shot" src="/landing/home.webp" alt="WiseCard home: credit score, utilization, smart card picks and wallet" width={1440} height={900} priority unoptimized />
          <div className="lp-phone">
            <Image src="/landing/mobile.webp" alt="WiseCard on iPhone" width={780} height={1688} style={{ display: "block", width: "100%", height: "auto" }} unoptimized />
          </div>
        </div>
      </header>

      <Feature title="Know your number. And what moves it." src="/landing/credit.webp" alt="Credit score analysis with factor breakdown">
        <p className="lp-p">
          Your score comes from a model trained on <strong>150,000 real credit records</strong>. See exactly how many points
          utilization, late payments and income add or cost, then try a change before you make it.
        </p>
      </Feature>

      <Feature flip title="See where it all goes." src="/landing/insights.webp" alt="Spending chart and category breakdown">
        <p className="lp-p">
          Log a purchase and your month comes into focus: a daily chart, spending by category,
          and a prediction for next month built from <strong>your own history</strong>.
        </p>
      </Feature>

      <Feature title="Use every credit you pay for." src="/landing/rewards.webp" alt="Card credits and benefits tracker">
        <p className="lp-p">
          Dining credits, travel credits, monthly perks. WiseCard lists every benefit on the cards you hold,
          tracks what you&apos;ve used, and shows <strong>the best card for each category</strong>.
        </p>
      </Feature>

      <section className="lp-section">
        <div className="lp-more reveal-on-scroll">
          <div><h3>An advisor that knows your cards</h3><p>Ask anything. It checks the web for current offers and rates.</p></div>
          <div><h3>Travel, simplified</h3><p>Transfer partners and point values for every program you hold.</p></div>
          <div><h3>Goals that pay off</h3><p>Save toward what matters, with progress you can see.</p></div>
          <div><h3>Opportunities</h3><p>Upload a resume to find real certifications and freelance work.</p></div>
        </div>
      </section>

      <section className="lp-dark">
        <div className="reveal-on-scroll">
          <h2 className="lp-h2">Private by design.</h2>
          <p className="lp-p">
            Your data is yours alone: the database only lets you read your own records. AI features need your sign-in,
            and the score the AI explains is recalculated on our server, never taken on trust.
          </p>
          <div className="lp-facts">
            <div className="lp-fact"><b>150K</b><span>Credit records in training</span></div>
            <div className="lp-fact"><b>53</b><span>Automated tests</span></div>
            <div className="lp-fact"><b>0.84</b><span>Credit model AUC</span></div>
          </div>
        </div>
      </section>

      <section className="lp-close">
        <h2 className="lp-h2 reveal-on-scroll">Ready when you are.</h2>
        <p className="lp-p" style={{ marginTop: 14 }}>Free to use. Set up in under a minute.</p>
        <div className="lp-ctas"><button className="lp-btn" onClick={onGetStarted}>Get started</button></div>
      </section>

      <footer className="lp-foot">
        WiseCard is an educational project built for Penn State IST 495 and is not financial advice.
        Scores are estimates from a public dataset, not FICO scores. © 2026 Akshat Agarwal.
      </footer>
    </div>
  );
}
