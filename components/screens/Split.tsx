"use client";

// components/screens/Split.tsx -- splitting a shared bill with friends.
// This screen is a demonstration with example data: a sample $247 dinner and
// example names, plus the sample bills in lib/data.ts (SAMPLE_BILLS). It shows
// the per-person amount and the points earned on the user's card. Real bill
// tracking and payment requests are future work.

import { useState } from "react";
import { Icon, PageHead } from "@/components/ui";
import { SAMPLE_BILLS } from "@/lib/data";
import { f } from "@/lib/format";
import type { CreditCard } from "@/lib/types";

export function Split({ cards }: { cards:CreditCard[] }) {
  // popup: the example bill card is shown; sel: friends selected; tab: list tab.
  const [popup, setPopup] = useState(true);
  const [sel, setSel] = useState<string[]>([]);
  const [tab, setTab] = useState(0);
  const PEOPLE = ["Sarah","Mike","Priya","James","Leila","Omar"];
  // Per-person share: the bill divided by the friends selected plus you.
  const pp = sel.length>0 ? (247/(sel.length+1)).toFixed(2) : "--";
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Split Bills" sub="Fair splits  Smart card picks"/>
      <div className="px">
        {popup&&(
          <div className="ap card-surface" style={{border:"1.5px solid var(--accent)",padding:20,marginBottom:20,position:"relative"}}>
            <button onClick={()=>setPopup(false)} style={{position:"absolute",top:14,right:16,background:"none",border:"none",color:"var(--text3)",fontSize:20}}></button>
            <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:14}}>
              <div style={{width:48,height:48,borderRadius:14,background:"var(--accentbg)",display:"flex",alignItems:"center",justifyContent:"center",color:"var(--accent)"}}><Icon name="dining" size={22}/></div>
              <div>
                <p style={{color:"var(--text)",fontSize:17,fontWeight:600,marginBottom:2}}>$247 at Nobu</p>
                <p style={{color:"var(--text2)",fontSize:13}}>
                  {cards.length>0 ? `Paid with ${cards[0].name}  ${Math.round(247*(parseFloat(cards[0].rewardRate)||1)/100*100)} pts earned` : "Split this bill?"}
                </p>
              </div>
            </div>
            <div style={{background:"rgba(45,200,160,.07)",border:"1px solid rgba(45,200,160,.2)",borderRadius:12,padding:"10px 14px",marginBottom:14}}>
              <p style={{color:"var(--green)",fontSize:13,lineHeight:1.5,display:"flex",alignItems:"flex-start",gap:6}}><Icon name="rocket" size={13}/><span>Great choice using {cards.length>0?cards[0].name:"your card"} -- maximizing your dining rewards!</span></p>
            </div>
            <p style={{color:"var(--text2)",fontSize:14,fontWeight:500,marginBottom:10}}>Who did you dine with? <span style={{color:"var(--text3)",fontWeight:400}}>(select multiple)</span></p>
            <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:16}}>
              {PEOPLE.map(p=>{const on=sel.includes(p);return(
                <button key={p} onClick={()=>setSel(prev=>on?prev.filter(x=>x!==p):[...prev,p])} className="press" style={{padding:"8px 16px",borderRadius:22,fontSize:14,fontWeight:600,border:`1.5px solid ${on?"var(--accent)":"var(--border2)"}`,background:on?"rgba(201,168,76,.12)":"var(--surface2)",color:on?"var(--accent)":"var(--text2)",transition:"all .15s"}}>
                  {on?" ":""}{p}
                </button>
              );})}
            </div>
            {sel.length>0&&<div className="ai" style={{background:"var(--surface2)",borderRadius:12,padding:"12px 16px",marginBottom:14,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <p style={{color:"var(--text2)",fontSize:14}}>Split {sel.length+1} ways</p>
              <p className="gold-text" style={{fontSize:18,fontWeight:800}}>${pp} each</p>
            </div>}
            <button onClick={()=>setPopup(false)} className="btn-gold press" style={{width:"100%"}}>
               Create Split {sel.length>0?`(${sel.length+1} people)`:""}
            </button>
          </div>
        )}
        <div style={{display:"flex",gap:5,marginBottom:20,background:"var(--surface2)",padding:4,borderRadius:13}}>
          {["Active","History"].map((t,i)=>(
            <button key={t} onClick={()=>setTab(i)} className="press" style={{flex:1,padding:"9px",borderRadius:10,border:"none",background:tab===i?"var(--accent)":"none",color:tab===i?"#fff":"var(--text2)",fontSize:13,fontWeight:700,transition:"all .2s"}}>{t}</button>
          ))}
        </div>
        {SAMPLE_BILLS.filter(b=>tab===0?!b.done:b.done).map((bill,i)=>(
          <div key={bill.id} className={`au d${i+1} card-surface`} style={{padding:"16px 18px",marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:40,height:40,borderRadius:12,background:"var(--accentbg)",display:"flex",alignItems:"center",justifyContent:"center",color:"var(--accent)",flexShrink:0}}><Icon name={bill.emoji} size={18}/></div>
                <div>
                  <p style={{color:"var(--text)",fontSize:14,fontWeight:700}}>{bill.name}</p>
                  <p style={{color:"var(--text2)",fontSize:12,marginTop:2}}>{bill.date}  {bill.card}</p>
                </div>
              </div>
              <div style={{textAlign:"right"}}>
                <p style={{color:"var(--text)",fontSize:16,fontWeight:800}}>${f(bill.amount)}</p>
                <p className="gold-text" style={{fontSize:13,marginTop:2}}>${(bill.amount/bill.people.length).toFixed(2)}/person</p>
              </div>
            </div>
            <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:12}}>
              {bill.people.map(p=><span key={p} className={`pill ${bill.done?"pill-emerald":"pill-gold"}`} style={{fontSize:11}}>{p}</span>)}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <p style={{color:"var(--text2)",fontSize:13,display:"flex",alignItems:"center",gap:5}}><Icon name="card" size={11}/> {f(bill.pts)} pts earned</p>
              {!bill.done?<div style={{display:"flex",gap:7}}>
                <button className="btn-ghost press" style={{padding:"7px 12px",fontSize:12}}>Remind</button>
                <button className="press" style={{padding:"7px 16px",background:"rgba(45,200,160,.1)",border:"1.5px solid rgba(45,200,160,.3)",borderRadius:9,color:"var(--green)",fontSize:12,fontWeight:700}}>Settle via Venmo</button>
              </div>:<span className="pill pill-emerald"> Settled</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
