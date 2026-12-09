"use client";

// components/screens/About.tsx -- About WiseCard: what the app is, its version
// history and credits.

import { PageHead } from "@/components/ui";
import type { S } from "@/lib/types";

/* ============================================================
   ABOUT WISECARD SCREEN
   ============================================================ */
export function About({ go }: { go:(s:S)=>void }) {
  const changes = [
    {v:"v1.3",date:"Jun 2026",items:["Speedometer analytics on home and analytics screens","Transaction logging — track your spending in real time","Search bar with instant results","Card balance quick-update from dashboard","Spending insights and utilization alerts"]},
    {v:"v1.2",date:"May 2026",items:["Analytics screen with category breakdown","Card comparison tool","Notification preferences","Referral program — give $20, get $20","Privacy & security controls"]},
    {v:"v1.1",date:"Apr 2026",items:["Forgot password flow","Password strength indicator","Delete card with confirmation","Loading skeletons and empty states","Toast notifications for all actions"]},
    {v:"v1.0",date:"Mar 2026",items:["Initial launch — 8 screens, 54 features","AI chatbot with full user context","50+ card database","Supabase auth and data sync","Travel, Goals, Split Bills, Perks screens"]},
  ];
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="About WiseCard" back={()=>go("settings")}/>
      <div className="px">
        <div className="au card-surface" style={{padding:"28px 22px",textAlign:"center",marginBottom:20,background:"var(--accentbg)",border:"1px solid rgba(37,99,235,.12)"}}>
          <div style={{width:60,height:60,borderRadius:16,background:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px"}}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
          </div>
          <p style={{color:"var(--accent)",fontSize:14,fontWeight:700,letterSpacing:"-.01em",marginBottom:4}}>WiseCard</p>
          <p style={{color:"var(--text)",fontSize:26,fontWeight:800,marginBottom:4}}>Version 1.3.0</p>
          <p style={{color:"var(--text2)",fontSize:14}}>Save more on every card spend</p>
        </div>

        <div className="card-surface" style={{padding:"18px 20px",marginBottom:16}}>
          <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:14}}>App Info</p>
          {[
            ["Version","1.3.0"],["Build","2026.06.18"],["Platform","Web / PWA"],
            ["Cards in Database","50+"],["Features","54 across 9 modules"],["AI Model","Claude Sonnet"],
          ].map(([k,v],i,arr)=>(
            <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",paddingBottom:i<arr.length-1?12:0,marginBottom:i<arr.length-1?12:0,borderBottom:i<arr.length-1?"1px solid var(--border)":"none"}}>
              <span style={{color:"var(--text2)",fontSize:14}}>{k}</span>
              <span style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{v}</span>
            </div>
          ))}
        </div>

        <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Changelog</p>
        {changes.map(({v,date,items})=>(
          <div key={v} className="card-surface" style={{padding:"16px 18px",marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <span style={{color:"var(--accent)",fontSize:14,fontWeight:700}}>{v}</span>
              <span style={{color:"var(--text3)",fontSize:13}}>{date}</span>
            </div>
            {items.map((item,i)=>(
              <div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:i<items.length-1?7:0}}>
                <span style={{color:"var(--accent)",fontSize:13,marginTop:1,flexShrink:0}}>+</span>
                <p style={{color:"var(--text2)",fontSize:13,lineHeight:1.4}}>{item}</p>
              </div>
            ))}
          </div>
        ))}

        <p style={{color:"var(--text3)",fontSize:12,textAlign:"center",marginTop:20,lineHeight:1.6}}>
          Made with care. Your data is encrypted and never sold.
        </p>
      </div>
    </div>
  );
}
