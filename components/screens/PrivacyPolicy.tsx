"use client";

// components/screens/PrivacyPolicy.tsx -- the privacy policy, written as a list
// of sections ({ title, body paragraphs }) and rendered in order.

import { Icon, PageHead } from "@/components/ui";
import type { S } from "@/lib/types";

export function PrivacyPolicy({ go }: { go:(s:S)=>void }) {
  const sections = [
    {
      title: "1. Information We Collect",
      body: [
        "Account information: your name, email address, and password (encrypted) when you create an account.",
        "Financial profile: income range, self-reported credit score range, and monthly spending estimates you choose to enter.",
        "Card data you enter manually: card name, issuer, balance, credit limit, points, and due dates. We do not collect, store, or have access to your full card number, CVV, or any data that would let us make charges.",
        "Transactions you log: amounts, categories, and descriptions you manually enter into the Analytics feature.",
        "Goals, assets, and budget data: any financial goals, net worth assets, or budget caps you choose to set.",
        "Usage data: pages visited and features used within the app, used only to improve the product.",
      ],
    },
    {
      title: "2. How We Use Your Information",
      body: [
        "To provide the core features of WiseCard: card tracking, spending analytics, AI-powered recommendations, and goal tracking.",
        "To personalize the AI Advisor's responses using your card and spending data, processed via Anthropic's Claude API.",
        "To send you in-app notifications about payment due dates, budget caps, and annual fee renewals, based on data you've entered.",
        "To improve WiseCard's features, fix bugs, and understand which features are used most.",
        "We do not sell your personal or financial data to third parties, and we do not use your data to show you third-party advertising.",
      ],
    },
    {
      title: "3. How We Protect Your Data",
      body: [
        "All data is encrypted in transit using TLS and at rest using AES-256 encryption, provided by our database infrastructure (Supabase, built on PostgreSQL).",
        "Row-level security policies ensure your data is only ever accessible to your own authenticated account -- not to other users.",
        "We never ask for or store your full card number, expiration date, or CVV. WiseCard cannot move money, open new accounts, or make charges on your behalf.",
        "Passwords are hashed and never stored or visible in plain text, including to WiseCard's own team.",
      ],
    },
    {
      title: "4. Third-Party Services We Use",
      body: [
        "Supabase -- our database and authentication provider, which stores your account and financial data securely.",
        "Anthropic (Claude API) -- powers the AI Advisor chat feature. Messages you send to the AI Advisor, along with relevant profile context, are sent to Anthropic's API to generate responses. See Anthropic's own privacy policy for how they handle API data.",
        "Vercel -- hosts the WiseCard application and may log standard web request metadata (e.g. IP address, browser type) for security and performance purposes.",
      ],
    },
    {
      title: "5. Your Rights and Choices",
      body: [
        "You can edit or delete any data you've entered (cards, goals, transactions, assets) at any time within the app.",
        "You can request a full export of your data in machine-readable form via Settings -> Privacy & Security -> Download My Data.",
        "You can permanently delete your account and all associated data via Settings -> Privacy & Security -> Delete Account. This action is irreversible.",
        "You can opt out of anonymized usage analytics at any time via the toggle in Privacy & Security.",
      ],
    },
    {
      title: "6. Data Retention",
      body: [
        "We retain your data for as long as your account is active. If you delete your account, your data is permanently removed from our active database, though backups may persist for a limited period before being purged.",
      ],
    },
    {
      title: "7. Children's Privacy",
      body: [
        "WiseCard is not directed at, and is not intended for use by, anyone under the age of 18. We do not knowingly collect information from minors.",
      ],
    },
    {
      title: "8. Changes to This Policy",
      body: [
        "We may update this Privacy Policy from time to time. Material changes will be communicated within the app. Continued use of WiseCard after changes take effect constitutes acceptance of the updated policy.",
      ],
    },
    {
      title: "9. Contact Us",
      body: [
        "Questions about this policy or your data can be sent to support@wisecard.app.",
      ],
    },
  ];
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Privacy Policy" back={()=>go("privacy")}/>
      <div className="px">
        <div className="card-surface au" style={{padding:"14px 16px",marginBottom:20,background:"var(--amberbg)",border:"1px solid rgba(217,119,6,.2)"}}>
          <p style={{color:"var(--amber)",fontSize:13,fontWeight:600,marginBottom:3,display:"flex",alignItems:"center",gap:6}}><Icon name="warning" size={12}/> Student project notice</p>
          <p style={{color:"var(--text2)",fontSize:12,lineHeight:1.5}}>This policy accurately describes how WiseCard's current prototype handles data. It has not been reviewed by a lawyer and should be professionally reviewed before any commercial launch with real users.</p>
        </div>
        <p style={{color:"var(--text2)",fontSize:13,marginBottom:20}}>Last updated: June 2026</p>
        {sections.map(sec=>(
          <div key={sec.title} style={{marginBottom:22}}>
            <h3 style={{color:"var(--text)",fontSize:15,fontWeight:700,marginBottom:10}}>{sec.title}</h3>
            {sec.body.map((p,i)=>(
              <p key={i} style={{color:"var(--text2)",fontSize:14,lineHeight:1.7,marginBottom:8}}>{p}</p>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
