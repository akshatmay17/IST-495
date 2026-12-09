"use client";

// components/screens/EditProfile.tsx -- edit the answers from onboarding
// (name, age, income, credit score range, monthly spending) and optional
// monthly budget limits per category. Saving calls onSave -> saveProfile in
// app/page.tsx, which writes the "profiles" row in Supabase.

import { useState } from "react";
import { PageHead } from "@/components/ui";
import type { S, UserProfile } from "@/lib/types";

/* ============================================================
   EDIT PROFILE SCREEN
   ============================================================ */
export function EditProfile({ go, profile, onSave }: { go:(s:S)=>void; profile:UserProfile; onSave:(p:UserProfile)=>void }) {
  // Edit a copy, so nothing changes until the user presses Save.
  const [p,setP]=useState({...profile});
  // Updaters for one field, one spending category, and one budget limit.
  const set=(k:keyof UserProfile,v:any)=>setP(prev=>({...prev,[k]:v}));
  const setSp=(k:keyof typeof p.spending,v:string)=>set("spending",{...p.spending,[k]:v});
  const setCap=(k:keyof typeof p.spending,v:string)=>set("budgetCaps",{...(p.budgetCaps||{dining:"",groceries:"",travel:"",gas:"",shopping:"",other:""}),[k]:v});
  const INCOMES=["Under $30,000","$30,000-$60,000","$60,000-$100,000","$100,000-$150,000","$150,000-$250,000","$250,000+"];
  const SCORES=["300-579 (Poor)","580-669 (Fair)","670-739 (Good)","740-799 (Very Good)","800+ (Exceptional)"];
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Edit Profile" back={()=>go("settings")}/>
      <div className="px">
        <div className="card-surface" style={{padding:"20px",marginBottom:16}}>
          <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:14}}>Personal Info</p>
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div>
              <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:6}}>Full Name</label>
              <input className="field" value={p.name} onChange={e=>set("name",e.target.value)} placeholder="Your name"/>
            </div>
            <div>
              <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:6}}>Annual Income</label>
              <select className="field" value={p.income} onChange={e=>set("income",e.target.value)}>
                <option value="">Select income range</option>
                {INCOMES.map(i=><option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:6}}>Credit Score Range</label>
              <select className="field" value={p.creditScore} onChange={e=>set("creditScore",e.target.value)}>
                <option value="">Select score range</option>
                {SCORES.map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>
        <div className="card-surface" style={{padding:"20px",marginBottom:20}}>
          <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:14}}>Monthly Spending</p>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {([["dining","Dining"],["groceries","Groceries"],["travel","Travel"],["gas","Gas"],["shopping","Shopping"],["other","Other"]] as [keyof typeof p.spending,string][]).map(([k,label])=>(
              <div key={k}>
                <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:5}}>{label} / month</label>
                <input className="field" type="number" placeholder="$0" value={p.spending[k]} onChange={e=>setSp(k,e.target.value)}/>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface" style={{padding:"20px",marginBottom:20}}>
          <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:6}}>Budget Caps</p>
          <p style={{color:"var(--text2)",fontSize:13,marginBottom:14,lineHeight:1.5}}>Set a monthly limit per category. We'll warn you in Analytics when you're close to going over.</p>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {([["dining","Dining"],["groceries","Groceries"],["travel","Travel"],["gas","Gas"],["shopping","Shopping"],["other","Other"]] as [keyof typeof p.spending,string][]).map(([k,label])=>(
              <div key={k}>
                <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:5}}>{label} cap / month</label>
                <input className="field" type="number" placeholder="No cap set" value={p.budgetCaps?.[k]||""} onChange={e=>setCap(k,e.target.value)}/>
              </div>
            ))}
          </div>
        </div>

        <button onClick={()=>{onSave(p);go("settings");}} className="btn-gold press" style={{width:"100%",padding:"14px",fontSize:15}}>Save Changes</button>
      </div>
    </div>
  );
}
