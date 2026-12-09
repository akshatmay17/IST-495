"use client";

// components/screens/CardStrategy.tsx -- two planning tools for people who
// open new cards:
//   bonus  track progress toward each card's sign-up bonus (spend target,
//          deadline, amount spent so far), saved via onUpdateBonus
//   524    Chase's "5/24 rule": Chase usually declines applicants who opened
//          5 or more personal cards (from any bank) in the last 24 months.
//          Counts cards from the wallet's opened dates plus logged applications.

import { useState } from "react";
import { Bar, EmptyState, Icon, PageHead } from "@/components/ui";
import { f } from "@/lib/format";
import type { CardApplication, CreditCard, S } from "@/lib/types";

/* ============================================================
   CARD STRATEGY -- Sign-up Bonus Tracker + 5/24 Rule
   ============================================================ */
export function CardStrategy({ go, cards, applications, onAddApplication, onDeleteApplication, onUpdateBonus }: { go:(s:S)=>void; cards:CreditCard[]; applications:CardApplication[]; onAddApplication:(issuer:string,date:string)=>void; onDeleteApplication:(id:string)=>void; onUpdateBonus:(cardId:string,target:number,deadline:string,progress:number)=>void }) {
  // Open tab, the "log an application" inputs, and unsaved bonus edits per card.
  const [tab, setTab] = useState<"bonus"|"524">("bonus");
  const [newIssuer, setNewIssuer] = useState("Chase");
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0,10));
  const [editingBonus, setEditingBonus] = useState<Record<string,{target:string;deadline:string;progress:string}>>({});

  // The values to show in a card's bonus form: the user's unsaved edits if any,
  // otherwise what is saved on the card.
  const getBonusInput = (card: CreditCard) => editingBonus[card.id] || {
    target: String(card.bonusTarget || 4000),
    deadline: card.bonusDeadline || "",
    progress: String(card.bonusProgress || 0),
  };
  const setBonusField = (cardId:string, field:string, val:string) => {
    setEditingBonus(p=>({...p, [cardId]: {...getBonusInput(cards.find(c=>c.id===cardId)!), ...(p[cardId]||{}), [field]:val}}));
  };
  // Save the edited bonus numbers through app/page.tsx (updateCardBonus).
  const saveBonus = (cardId:string) => {
    const b = editingBonus[cardId];
    if(!b) return;
    onUpdateBonus(cardId, Number(b.target)||4000, b.deadline||"", Number(b.progress)||0);
  };

  const cardsWithBonus = cards.filter(c=>c.signupBonus && c.signupBonus.length>0);

  // 5/24 calculation -- count cards opened in last 24 months (combines actual cards' openedDate + logged applications)
  const now = new Date();
  const allOpenedEvents = [
    ...cards.filter(c=>c.openedDate).map(c=>({id:c.id, issuer:c.issuer, date:c.openedDate!, fromCard:true})),
    ...applications.map(a=>({id:a.id, issuer:a.issuer, date:a.date, fromCard:false})),
  ];
  const cardsLast24mo = allOpenedEvents.filter(c=>{
    const d = new Date(c.date);
    const months = (now.getFullYear()-d.getFullYear())*12 + (now.getMonth()-d.getMonth());
    return months <= 24;
  });
  // Under 5 new cards in 24 months = still eligible under the rule.
  const under524 = cardsLast24mo.length < 5;

  const addOpenedCard = () => {
    onAddApplication(newIssuer, newDate);
  };
  const removeOpenedCard = (id:string) => onDeleteApplication(id);

  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Card Strategy" sub="Bonuses & application rules" back={()=>go("settings")}/>
      <div className="px">
        <div className="au" style={{display:"flex",gap:5,marginBottom:20,background:"var(--surface2)",padding:4,borderRadius:14}}>
          {(["bonus","524"] as const).map(t=>(
            <button key={t} onClick={()=>setTab(t)} className="press" style={{flex:1,padding:"10px",borderRadius:11,border:"none",background:tab===t?"var(--accent)":"none",color:tab===t?"#fff":"var(--text2)",fontSize:14,fontWeight:tab===t?700:500}}>
              {t==="bonus"?"Sign-up Bonuses":"5/24 Status"}
            </button>
          ))}
        </div>

        {tab==="bonus" && (
          cardsWithBonus.length===0 ? (
            <EmptyState icon="gift" title="No bonuses to track" sub="Add a card with a sign-up bonus to start tracking your progress toward the minimum spend." action="Add a Card" onAction={()=>go("add-card")}/>
          ) : (
            <>
              {cardsWithBonus.map(card=>{
                const b = getBonusInput(card);
                const target = Number(b.target)||4000;
                const progress = Number(b.progress)||0;
                const pct2 = Math.min(100, Math.round(progress/target*100));
                const daysLeft = b.deadline ? Math.ceil((new Date(b.deadline).getTime()-Date.now())/86400000) : null;
                return (
                  <div key={card.id} className="card-surface" style={{padding:"16px 18px",marginBottom:14}}>
                    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                      <div style={{width:36,height:24,borderRadius:6,background:card.gradient,flexShrink:0}}/>
                      <div style={{flex:1}}>
                        <p style={{color:"var(--text)",fontSize:14,fontWeight:700}}>{card.name}</p>
                        <p style={{color:"var(--text2)",fontSize:12}}>{card.signupBonus}</p>
                      </div>
                    </div>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:10}}>
                      <div>
                        <label style={{fontSize:11,color:"var(--text3)",display:"block",marginBottom:4}}>Target ($)</label>
                        <input className="field" type="number" value={b.target} onChange={e=>setBonusField(card.id,"target",e.target.value)} style={{padding:"7px 9px",fontSize:13}}/>
                      </div>
                      <div>
                        <label style={{fontSize:11,color:"var(--text3)",display:"block",marginBottom:4}}>Spent so far</label>
                        <input className="field" type="number" value={b.progress} onChange={e=>setBonusField(card.id,"progress",e.target.value)} style={{padding:"7px 9px",fontSize:13}}/>
                      </div>
                      <div>
                        <label style={{fontSize:11,color:"var(--text3)",display:"block",marginBottom:4}}>Deadline</label>
                        <input className="field" type="date" value={b.deadline} onChange={e=>setBonusField(card.id,"deadline",e.target.value)} style={{padding:"7px 9px",fontSize:12}}/>
                      </div>
                    </div>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                      <span style={{color:"var(--text2)",fontSize:12}}>${f(progress)} of ${f(target)}</span>
                      <span style={{color:pct2>=100?"var(--green)":"var(--accent)",fontSize:12,fontWeight:700}}>{pct2}%{daysLeft!==null&&daysLeft>=0?` · ${daysLeft}d left`:""}</span>
                    </div>
                    <Bar v={progress} max={target} color={pct2>=100?"var(--green)":"var(--accent)"} h={6}/>
                    {pct2>=100 && <p style={{color:"var(--green)",fontSize:12,marginTop:8,fontWeight:600}}>✓ Bonus requirement met!</p>}
                    {daysLeft!==null && daysLeft>=0 && daysLeft<=14 && pct2<100 && <p style={{color:"var(--red)",fontSize:12,marginTop:8,fontWeight:600,display:"flex",alignItems:"center",gap:5}}><Icon name="warning" size={12}/> {daysLeft} days left — spend ${f(target-progress)} more</p>}
                    <button onClick={()=>saveBonus(card.id)} className="press" style={{marginTop:10,width:"100%",padding:"8px",background:"var(--surface2)",border:"1px solid var(--border)",borderRadius:8,color:"var(--text)",fontSize:13,fontWeight:600,cursor:"pointer"}}>Save Progress</button>
                  </div>
                );
              })}
            </>
          )
        )}

        {tab==="524" && (
          <>
            <div className="au card-surface" style={{padding:"22px 20px",marginBottom:18,textAlign:"center",background:under524?"var(--greenbg)":"var(--redbg)",border:`1px solid ${under524?"rgba(39,103,73,.2)":"rgba(220,38,38,.2)"}`}}>
              <p style={{fontSize:14,color:"var(--text2)",marginBottom:6}}>Cards opened in the last 24 months</p>
              <p style={{fontSize:42,fontWeight:800,color:under524?"var(--green)":"var(--red)"}}>{cardsLast24mo.length}<span style={{fontSize:18,color:"var(--text3)"}}>/5</span></p>
              <p style={{fontSize:14,fontWeight:600,color:under524?"var(--green)":"var(--red)",marginTop:6}}>
                {under524?"✓ You're eligible for new Chase cards":"✗ Chase will likely deny new applications"}
              </p>
              <p style={{color:"var(--text2)",fontSize:12,marginTop:8,lineHeight:1.5}}>Chase's 5/24 rule blocks approval if you've opened 5+ personal cards (any issuer) in the trailing 24 months.</p>
            </div>

            <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Log a Card Application</p>
            <div className="card-surface" style={{padding:16,marginBottom:18}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:12}}>
                <div>
                  <label style={{fontSize:12,color:"var(--text2)",fontWeight:600,display:"block",marginBottom:5}}>Issuer</label>
                  <select className="field" value={newIssuer} onChange={e=>setNewIssuer(e.target.value)} style={{padding:"9px 10px",fontSize:13}}>
                    {["Chase","Amex","Capital One","Citi","Discover","Bank of America","Wells Fargo","US Bank"].map(i=><option key={i} value={i}>{i}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{fontSize:12,color:"var(--text2)",fontWeight:600,display:"block",marginBottom:5}}>Date opened</label>
                  <input className="field" type="date" value={newDate} onChange={e=>setNewDate(e.target.value)} style={{padding:"9px 10px",fontSize:13}}/>
                </div>
              </div>
              <button onClick={addOpenedCard} className="btn-gold press" style={{width:"100%",padding:"10px",fontSize:14}}>+ Log Application</button>
            </div>

            {cards.filter(c=>c.openedDate).length>0 && (
              <>
                <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>From Your Wallet</p>
                <div className="card-surface" style={{overflow:"hidden",marginBottom:18}}>
                  {cards.filter(c=>c.openedDate).map((c,i,arr)=>{
                    const d = new Date(c.openedDate!);
                    const months = (now.getFullYear()-d.getFullYear())*12 + (now.getMonth()-d.getMonth());
                    const within = months<=24;
                    return (
                      <div key={c.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 16px",borderBottom:i<arr.length-1?"1px solid var(--border)":"none"}}>
                        <div>
                          <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{c.name}</p>
                          <p style={{color:"var(--text2)",fontSize:12}}>{c.openedDate} {within&&<span style={{color:"var(--accent)"}}>· counts toward 5/24</span>}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {applications.length>0 && (
              <>
                <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Other Applications (closed/not in wallet)</p>
                <div className="card-surface" style={{overflow:"hidden"}}>
                  {[...applications].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime()).map((c,i,arr)=>{
                    const d = new Date(c.date);
                    const months = (now.getFullYear()-d.getFullYear())*12 + (now.getMonth()-d.getMonth());
                    const within = months<=24;
                    return (
                      <div key={c.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 16px",borderBottom:i<arr.length-1?"1px solid var(--border)":"none"}}>
                        <div>
                          <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{c.issuer}</p>
                          <p style={{color:"var(--text2)",fontSize:12}}>{c.date} {within&&<span style={{color:"var(--accent)"}}>· counts toward 5/24</span>}</p>
                        </div>
                        <button onClick={()=>removeOpenedCard(c.id)} style={{background:"none",border:"none",color:"var(--text3)",fontSize:16,cursor:"pointer"}}>✕</button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
