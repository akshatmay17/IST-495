"use client";

// components/screens/HelpCenter.tsx -- frequently asked questions as an
// accordion (tap a question to open its answer; one open at a time).

import { useState } from "react";
import { Icon, PageHead } from "@/components/ui";
import type { S } from "@/lib/types";

/* ============================================================
   HELP CENTER
   ============================================================ */
export function HelpCenter({ go }: { go:(s:S)=>void }) {
  // Index of the open question, or null when all are closed.
  const [open, setOpen] = useState<number|null>(null);
  const faqs = [
    {q:"Is my financial data secure?",a:"Yes. WiseCard uses AES-256 encryption for all stored data and TLS 1.3 for data in transit. We never store your full card numbers — only the balance, limit, and rewards info you choose to enter."},
    {q:"How does the AI Advisor know my cards?",a:"The AI Advisor has read access to your card list, balances, points, and goals within your session so it can give personalized advice. It does not share this data with any third party."},
    {q:"Why don't my balances update automatically?",a:"WiseCard currently uses manual entry for balances and points. Automatic bank syncing requires a licensed data aggregator (like Plaid) which we're evaluating for a future release."},
    {q:"How accurate are the approval chance predictions?",a:"Approval chances are estimates based on general credit score and income ranges, not a guarantee. Actual approval depends on the issuer's full underwriting criteria."},
    {q:"Can I delete my account and data?",a:"Yes. Go to Settings → Privacy & Security → Delete Account. This permanently removes your profile and card data from our database."},
    {q:"How do transfer ratios work for points?",a:"Most transferable point programs (Chase, Amex, Citi, Capital One) transfer to airline/hotel partners at 1:1 ratios, with some exceptions. Check the Travel & Points → Transfers tab for exact current ratios."},
    {q:"What's the difference between Avalanche and Snowball debt payoff?",a:"Avalanche pays off your highest-APR card first to minimize total interest paid. Snowball pays off your smallest balance first for quicker psychological wins. Avalanche saves more money; Snowball keeps you motivated."},
  ];
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Help Center" back={()=>go("settings")}/>
      <div className="px">
        <div className="card-surface" style={{overflow:"hidden",marginBottom:20}}>
          {faqs.map((item,i,arr)=>(
            <div key={i} style={{borderBottom:i<arr.length-1?"1px solid var(--border)":"none"}}>
              <button onClick={()=>setOpen(o=>o===i?null:i)} className="press" style={{width:"100%",padding:"15px 16px",background:"none",border:"none",display:"flex",justifyContent:"space-between",alignItems:"center",textAlign:"left"}}>
                <p style={{color:"var(--text)",fontSize:14,fontWeight:600,flex:1,paddingRight:10}}>{item.q}</p>
                <span style={{color:"var(--text3)",fontSize:14,transform:open===i?"rotate(180deg)":"none",transition:"transform .2s"}}>⌄</span>
              </button>
              {open===i && <p style={{padding:"0 16px 16px",color:"var(--text2)",fontSize:13,lineHeight:1.6}}>{item.a}</p>}
            </div>
          ))}
        </div>

        <div className="card-surface au" style={{padding:"20px",textAlign:"center"}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:8,color:"var(--accent)"}}><Icon name="chat" size={26}/></div>
          <p style={{color:"var(--text)",fontSize:14,fontWeight:700,marginBottom:6}}>Still need help?</p>
          <p style={{color:"var(--text2)",fontSize:13,marginBottom:14}}>Our support team typically responds within 24 hours.</p>
          <a href="mailto:support@wisecard.app" className="btn-gold press" style={{display:"inline-block",padding:"11px 28px",fontSize:14,textDecoration:"none"}}>Email Support</a>
        </div>
      </div>
    </div>
  );
}
