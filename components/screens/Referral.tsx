"use client";

// components/screens/Referral.tsx -- a referral code the user can copy and
// share. The code is generated in the browser for display; a referral
// rewards program is not connected yet.

import { useState } from "react";
import { EmptyState, Icon, PageHead, showToast } from "@/components/ui";
import type { S } from "@/lib/types";

/* ============================================================
   REFERRAL SCREEN
   ============================================================ */
export function Referral({ go }: { go:(s:S)=>void }) {
  const [copied,setCopied]=useState(false);
  const [code]=useState("WISE"+Math.random().toString(36).slice(2,7).toUpperCase());
  // Copy the code to the clipboard and show "Copied" for 2 seconds.
  const copy=()=>{navigator.clipboard.writeText(code).then(()=>{setCopied(true);setTimeout(()=>setCopied(false),2000);showToast("Referral code copied!");});};
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Refer a Friend" back={()=>go("settings")}/>
      <div className="px">
        <div className="card-surface au" style={{padding:"28px 22px",textAlign:"center",marginBottom:16,background:"var(--accentbg)",border:"1px solid rgba(37,99,235,.15)"}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:14,color:"var(--accent)"}}><Icon name="gift" size={40}/></div>
          <h2 style={{fontSize:22,fontWeight:700,color:"var(--text)",marginBottom:8}}>Give $20, Get $20</h2>
          <p style={{color:"var(--text2)",fontSize:14,lineHeight:1.6,maxWidth:280,margin:"0 auto 22px"}}>Share WiseCard with a friend. When they sign up and add their first card, you both get $20 in rewards.</p>
          <div style={{background:"var(--surface)",border:"2px dashed var(--accent)",borderRadius:12,padding:"16px",marginBottom:14}}>
            <p style={{color:"var(--text2)",fontSize:13,fontWeight:600,letterSpacing:"-.01em",marginBottom:6}}>Your referral code</p>
            <p style={{color:"var(--accent)",fontSize:26,fontWeight:600,letterSpacing:4}}>{code}</p>
          </div>
          <button onClick={copy} className="btn-gold press" style={{width:"100%",padding:"13px",fontSize:14}}>{copied?"✓ Copied!":"Copy Code"}</button>
        </div>
        <div className="card-surface" style={{padding:"20px",marginBottom:16}}>
          <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:14}}>How It Works</p>
          {[["1","Share your code","Send it via text, email, or social media"],["2","Friend signs up","They create a WiseCard account with your code"],["3","Both get rewarded","After they add their first card, you both earn $20"]].map(([n,t,d])=>(
            <div key={n} style={{display:"flex",gap:12,marginBottom:14,alignItems:"flex-start"}}>
              <div style={{width:26,height:26,borderRadius:"50%",background:"var(--accent)",color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,flexShrink:0}}>{n}</div>
              <div><p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{t}</p><p style={{color:"var(--text2)",fontSize:13,marginTop:2,lineHeight:1.4}}>{d}</p></div>
            </div>
          ))}
        </div>
        <div className="card-surface" style={{padding:"16px 20px"}}>
          <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:8}}>Your Referrals</p>
          <EmptyState icon="users" title="No referrals yet" sub="Share your code to start earning when friends join WiseCard."/>
        </div>
      </div>
    </div>
  );
}
