"use client";

// components/screens/DebtPlanner.tsx -- "when will I be debt-free?"
// Simulates paying off the balances on the user's cards month by month,
// using each card's minimum payment plus an optional extra amount, with one
// of two strategies:
//   avalanche  extra money goes to the highest-interest card first
//              (least interest paid overall)
//   snowball   extra money goes to the smallest balance first
//              (quick wins that keep people motivated)

import { useState } from "react";
import { EmptyState, Icon, PageHead } from "@/components/ui";
import { aprMidpoint, f } from "@/lib/format";
import type { CreditCard, S } from "@/lib/types";

/* ============================================================
   DEBT PAYOFF PLANNER
   ============================================================ */
export function DebtPlanner({ go, cards }: { go:(s:S)=>void; cards:CreditCard[] }) {
  // Extra dollars per month on top of the minimums, and the chosen strategy.
  const [extraPayment, setExtraPayment] = useState("100");
  const [method, setMethod] = useState<"avalanche"|"snowball">("avalanche");
  const debtCards = cards.filter(c=>c.balance>0);
  const totalDebt = debtCards.reduce((s,c)=>s+c.balance,0);
  const totalMin = debtCards.reduce((s,c)=>s+c.minPayment,0);
  const extra = Number(extraPayment)||0;

  // Sort by method
  const order = [...debtCards].sort((a,b)=>{
    if(method==="avalanche") return aprMidpoint(b.apr)-aprMidpoint(a.apr);
    return a.balance-b.balance;
  });

  // Simulate payoff
  // Month-by-month simulation (capped at 30 years so it always ends):
  //   1. each card accrues one month of interest (APR / 12, using the middle
  //      of the card's APR range, see aprMidpoint in lib/format.ts);
  //   2. the minimum payment is made on every card;
  //   3. the extra money pays down cards in strategy order.
  // Returns the months needed, total interest, and the balance after each month.
  const simulate = () => {
    let balances = order.map(c=>({id:c.id,name:c.name,balance:c.balance,apr:aprMidpoint(c.apr),minPay:c.minPayment}));
    let months=0, totalInterest=0;
    const timeline:{month:number;totalRemaining:number}[] = [];
    let extraPool = extra;
    while(balances.some(b=>b.balance>0) && months<360){
      months++;
      let monthInterest=0;
      let availableExtra = extraPool;
      for(const b of balances){
        if(b.balance<=0) continue;
        const interest = b.balance*(b.apr/100/12);
        monthInterest += interest;
        b.balance += interest;
        let payment = Math.min(b.balance, b.minPay);
        b.balance -= payment;
      }
      // apply extra to first card with balance (per method order)
      for(const b of balances){
        if(availableExtra<=0) break;
        if(b.balance<=0) continue;
        const pay = Math.min(b.balance, availableExtra);
        b.balance -= pay;
        availableExtra -= pay;
      }
      totalInterest += monthInterest;
      timeline.push({month:months, totalRemaining: balances.reduce((s,b)=>s+Math.max(0,b.balance),0)});
    }
    return {months, totalInterest:Math.round(totalInterest), timeline};
  };

  const result = totalDebt>0 ? simulate() : null;
  const years = result ? Math.floor(result.months/12) : 0;
  const remMonths = result ? result.months%12 : 0;

  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Debt Payoff Planner" sub="See exactly when you'll be debt-free" back={()=>go("settings")}/>
      <div className="px">
        {debtCards.length===0 ? (
          <EmptyState icon="check-circle" title="No debt to pay off!" sub="None of your cards carry a balance. Keep it that way!"/>
        ) : (
          <>
            <div className="au card-surface" style={{padding:"20px 18px",marginBottom:18,background:"var(--redbg)",border:"1px solid rgba(220,38,38,.15)"}}>
              <p style={{color:"var(--text2)",fontSize:13,marginBottom:4}}>Total debt across {debtCards.length} card{debtCards.length!==1?"s":""}</p>
              <p style={{color:"var(--red)",fontSize:32,fontWeight:800}}>${f(totalDebt)}</p>
              <p style={{color:"var(--text2)",fontSize:13,marginTop:4}}>${f(totalMin)}/mo minimum payments</p>
            </div>

            <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Strategy</p>
            <div style={{display:"flex",gap:8,marginBottom:16}}>
              {(["avalanche","snowball"] as const).map(m=>(
                <button key={m} onClick={()=>setMethod(m)} className="press" style={{flex:1,padding:"12px",borderRadius:12,border:`1.5px solid ${method===m?"var(--accent)":"var(--border)"}`,background:method===m?"var(--accentbg)":"var(--surface)",textAlign:"left"}}>
                  <p style={{color:method===m?"var(--accent)":"var(--text)",fontSize:14,fontWeight:700,marginBottom:2,display:"flex",alignItems:"center",gap:6}}>{m==="avalanche"?<><Icon name="trend-down" size={14}/> Avalanche</>:<><Icon name="trophy" size={14}/> Snowball</>}</p>
                  <p style={{color:"var(--text2)",fontSize:11,lineHeight:1.3}}>{m==="avalanche"?"Highest APR first — saves the most money":"Smallest balance first — quick wins, motivation"}</p>
                </button>
              ))}
            </div>

            <div className="card-surface" style={{padding:16,marginBottom:18}}>
              <label style={{fontSize:13,color:"var(--text2)",fontWeight:600,display:"block",marginBottom:8}}>Extra monthly payment (beyond minimums)</label>
              <input className="field" type="number" value={extraPayment} onChange={e=>setExtraPayment(e.target.value)} placeholder="$100" style={{padding:"11px 14px"}}/>
            </div>

            {result && (
              <div className="au card-surface" style={{padding:"20px",marginBottom:18,background:"var(--greenbg)",border:"1px solid rgba(39,103,73,.15)"}}>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,textAlign:"center"}}>
                  <div>
                    <p style={{color:"var(--green)",fontSize:24,fontWeight:800}}>{years>0?`${years}y `:""}{remMonths}mo</p>
                    <p style={{color:"var(--text2)",fontSize:12,marginTop:3}}>Time to debt-free</p>
                  </div>
                  <div>
                    <p style={{color:"var(--green)",fontSize:24,fontWeight:800}}>${f(result.totalInterest)}</p>
                    <p style={{color:"var(--text2)",fontSize:12,marginTop:3}}>Total interest paid</p>
                  </div>
                </div>
              </div>
            )}

            <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Attack Order ({method==="avalanche"?"highest APR":"smallest balance"} first)</p>
            <div className="card-surface" style={{overflow:"hidden"}}>
              {order.map((c,i,arr)=>(
                <div key={c.id} style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",borderBottom:i<arr.length-1?"1px solid var(--border)":"none"}}>
                  <div style={{width:26,height:26,borderRadius:"50%",background:i===0?"var(--accent)":"var(--surface2)",color:i===0?"#fff":"var(--text2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,flexShrink:0}}>{i+1}</div>
                  <div style={{flex:1}}>
                    <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{c.name}</p>
                    <p style={{color:"var(--text2)",fontSize:12}}>${f(c.balance)} balance · {c.apr} APR</p>
                  </div>
                  {i===0 && <span className="pill pill-gold" style={{fontSize:11}}>Focus here</span>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
