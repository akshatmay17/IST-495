"use client";

// components/screens/Notifications.tsx -- alerts built from the user's cards:
// payments due within 7 days, cards above 30% utilization and annual fees
// renewing soon, plus notification preferences. The last two alerts in the
// list are fixed examples (no push or email notifications are sent yet).

import { useState } from "react";
import { Icon, PageHead, Toggle } from "@/components/ui";
import { daysUntil, f } from "@/lib/format";
import type { CreditCard, S } from "@/lib/types";

export function Notifications({ go, cards }: { go:(s:S)=>void; cards:CreditCard[] }) {
  // Which kinds of alerts the user wants (kept for this session only).
  const [prefs, setPrefs] = useState({paymentDue:true,utilizationHigh:true,perkExpiring:true,scoreChange:true,newOffer:true,weeklyDigest:true,appUpdates:false,annualFeeRenewal:true});
  const tog = (k: keyof typeof prefs) => setPrefs(p=>({...p,[k]:!p[k]}));
  // Annual fee renewal alerts -- based on openedDate anniversary
  // A card's annual fee is charged on the anniversary of its opening date, so
  // find the next anniversary and how many days away it is.
  const annualFeeAlerts = cards.filter(c=>c.annualFee>0 && c.openedDate).map(c=>{
    const opened = new Date(c.openedDate!);
    const now = new Date();
    const nextRenewal = new Date(opened);
    nextRenewal.setFullYear(now.getFullYear());
    if(nextRenewal < now) nextRenewal.setFullYear(now.getFullYear()+1);
    const daysUntilRenewal = Math.ceil((nextRenewal.getTime()-now.getTime())/86400000);
    return {card:c, daysUntilRenewal};
  }).filter(x=>x.daysUntilRenewal<=30);

  // Every alert to show, as { type, title, description, time }.
  const alerts = [
    ...cards.filter(c=>daysUntil(c.dueDate)<=7&&daysUntil(c.dueDate)>=0).map(c=>({type:"warning" as const,title:`Payment due in ${daysUntil(c.dueDate)} days`,desc:`${c.name} — $${f(c.minPayment)} minimum due`,time:"Now"})),
    ...cards.filter(c=>c.balance/c.limit>0.3).map(c=>({type:"error" as const,title:"High utilization alert",desc:`${c.name} is at ${Math.round(c.balance/c.limit*100)}% — pay down to protect your score`,time:"Today"})),
    ...annualFeeAlerts.map(({card,daysUntilRenewal})=>({type:"warning" as const,title:`Annual fee renews in ${daysUntilRenewal} days`,desc:`${card.name} — $${card.annualFee} fee. Decide whether to keep, downgrade, or call retention.`,time:"Soon"})),
    {type:"info" as const,title:"Weekly digest ready",desc:"Your WiseCard financial recap for this week is ready",time:"Mon"},
    {type:"success" as const,title:"New cashback offer",desc:"5% back on gas activated on your Chase card",time:"Yesterday"},
  ];
  // Icon and color for each alert type.
  const ico=(t:string)=>t==="warning"?"warning":t==="error"?"alert":t==="success"?"check-circle":"info";
  const icoColor=(t:string)=>t==="warning"?"var(--amber)":t==="error"?"var(--red)":t==="success"?"var(--green)":"var(--accent)";
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Notifications" back={()=>go("settings")}/>
      <div className="px">
        {alerts.length>0&&(
          <>
            <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Recent</p>
            <div className="card-surface" style={{marginBottom:24,overflow:"hidden"}}>
              {alerts.map((a,i)=>(
                <div key={i} style={{padding:"14px 16px",borderBottom:i<alerts.length-1?"1px solid var(--border)":"none",display:"flex",gap:12,alignItems:"flex-start"}}>
                  <span style={{flexShrink:0,color:icoColor(a.type)}}><Icon name={ico(a.type)} size={18}/></span>
                  <div style={{flex:1}}>
                    <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{a.title}</p>
                    <p style={{color:"var(--text2)",fontSize:13,marginTop:2,lineHeight:1.4}}>{a.desc}</p>
                  </div>
                  <span style={{color:"var(--text3)",fontSize:12,flexShrink:0,marginTop:1}}>{a.time}</span>
                </div>
              ))}
            </div>
          </>
        )}
        <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Preferences</p>
        <div className="card-surface" style={{overflow:"hidden"}}>
          {([
            ["paymentDue","card","Payment Reminders","7 and 3 days before due dates"],
            ["utilizationHigh","analytics","Utilization Warnings","When any card exceeds 30%"],
            ["perkExpiring","perks","Perk Expiry Alerts","Before credits and offers expire"],
            ["scoreChange","trend-down","Score Changes","When your credit score changes"],
            ["newOffer","gift","New Offers","When new cashback offers activate"],
            ["weeklyDigest","mail","Weekly Digest","Monday morning financial recap"],
            ["annualFeeRenewal","card","Annual Fee Reminders","30 days before your card's fee renews"],
            ["appUpdates","bell","App Updates","New features and improvements"],
          ] as [keyof typeof prefs,string,string,string][]).map(([key,icon,label,desc],i,arr)=>(
            <div key={key} style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",borderBottom:i<arr.length-1?"1px solid var(--border)":"none"}}>
              <span style={{width:26,display:"flex",justifyContent:"center",color:"var(--text2)"}}><Icon name={icon} size={16}/></span>
              <div style={{flex:1}}>
                <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{label}</p>
                <p style={{color:"var(--text2)",fontSize:12,marginTop:1}}>{desc}</p>
              </div>
              <Toggle on={prefs[key]} set={()=>tog(key)}/>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
