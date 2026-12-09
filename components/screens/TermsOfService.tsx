"use client";

// components/screens/TermsOfService.tsx -- the terms of service, written as a
// list of sections ({ title, body paragraphs }) and rendered in order.

import { Icon, PageHead } from "@/components/ui";
import type { S } from "@/lib/types";

/* ============================================================
   TERMS OF SERVICE SCREEN
   ============================================================ */
export function TermsOfService({ go }: { go:(s:S)=>void }) {
  const sections = [
    {
      title: "1. Acceptance of Terms",
      body: [
        "By creating an account or using WiseCard, you agree to these Terms of Service and our Privacy Policy. If you do not agree, please do not use the app.",
      ],
    },
    {
      title: "2. Description of Service",
      body: [
        "WiseCard is a personal finance tracking and education tool. It helps you track credit cards you manually add, log spending, set goals, and receive AI-generated suggestions about card usage and rewards optimization.",
        "WiseCard is NOT a bank, lender, or financial institution. We do not issue credit cards, extend credit, move money, or have any access to your real bank or card accounts.",
        "WiseCard does not connect to your real bank or card accounts. All balances, limits, and points are entered manually by you and may not reflect your real-time, actual account status.",
      ],
    },
    {
      title: "3. Not Financial or Legal Advice",
      body: [
        "Information and suggestions provided by WiseCard's AI Advisor, approval-chance estimates, and recommendation tools are for general informational and educational purposes only.",
        "They do not constitute professional financial, legal, tax, or credit advice, and should not be relied upon as the sole basis for any financial decision. Always verify current rates, fees, and terms directly with the card issuer before applying for or using any financial product.",
        "Approval-chance percentages are rough estimates based on self-reported income and credit score ranges. They are not guarantees of approval and do not reflect the issuer's actual underwriting criteria.",
      ],
    },
    {
      title: "4. Your Account",
      body: [
        "You are responsible for maintaining the confidentiality of your password and for all activity that occurs under your account.",
        "You must provide accurate information when creating your account. You may not impersonate another person or entity.",
        "You must be at least 18 years old to create an account.",
      ],
    },
    {
      title: "5. Acceptable Use",
      body: [
        "You agree not to use WiseCard to: violate any law; attempt to gain unauthorized access to other users' data or to WiseCard's systems; introduce malware or attempt to disrupt the service; or scrape, resell, or redistribute WiseCard's content or card database without permission.",
      ],
    },
    {
      title: "6. Disclaimers and Limitation of Liability",
      body: [
        "WiseCard is provided \"as is\" and \"as available\" without warranties of any kind, express or implied, including but not limited to accuracy, reliability, or fitness for a particular purpose.",
        "To the fullest extent permitted by law, WiseCard and its creators are not liable for any direct, indirect, incidental, or consequential damages arising from your use of the app, including but not limited to financial loss resulting from card application decisions, missed payments, or reliance on AI-generated suggestions.",
        "Sign-up bonus values, transfer ratios, APRs, and fees displayed in the app are believed accurate as of the date shown but can change at any time at the issuer's discretion. Always confirm current terms directly with the issuer.",
      ],
    },
    {
      title: "7. Intellectual Property",
      body: [
        "The WiseCard name, design, and original content are the property of WiseCard. Card names, issuer names, and trademarks referenced in the app belong to their respective owners and are used for identification and comparison purposes only. WiseCard is not affiliated with, endorsed by, or sponsored by any card issuer mentioned in the app.",
      ],
    },
    {
      title: "8. Termination",
      body: [
        "You may stop using WiseCard and delete your account at any time via Settings. We reserve the right to suspend or terminate accounts that violate these terms.",
      ],
    },
    {
      title: "9. Changes to These Terms",
      body: [
        "We may update these Terms from time to time. Continued use of WiseCard after changes take effect constitutes acceptance of the revised Terms.",
      ],
    },
    {
      title: "10. Contact Us",
      body: [
        "Questions about these Terms can be sent to support@wisecard.app.",
      ],
    },
  ];
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Terms of Service" back={()=>go("privacy")}/>
      <div className="px">
        <div className="card-surface au" style={{padding:"14px 16px",marginBottom:20,background:"var(--amberbg)",border:"1px solid rgba(217,119,6,.2)"}}>
          <p style={{color:"var(--amber)",fontSize:13,fontWeight:600,marginBottom:3,display:"flex",alignItems:"center",gap:6}}><Icon name="warning" size={12}/> Student project notice</p>
          <p style={{color:"var(--text2)",fontSize:12,lineHeight:1.5}}>These terms accurately describe WiseCard's current prototype. They have not been reviewed by a lawyer and should be professionally reviewed before any commercial launch with real users.</p>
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
