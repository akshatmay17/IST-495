"use client";

// components/screens/Compare.tsx -- compare two cards side by side: fees,
// rewards, APR, bonus and estimated yearly value for a chosen monthly spend,
// plus what each card is best and worst for. Either card can be one the user
// owns or any card from the catalog.
import { useState } from "react";
import { PageHead } from "@/components/ui";
import { CARD_DB } from "@/lib/data";
import type { CreditCard, S } from "@/lib/types";

/* ============================================================
   COMPARE CARDS SCREEN
   ============================================================ */
export function Compare({ go, cards }: { go:(s:S)=>void; cards:CreditCard[] }) {
  // The user's cards first, then every catalog card they don't own, converted
  // to the same shape so both lists can be compared the same way.
  const allCards = [...cards,...CARD_DB.filter(d=>!cards.find(c=>c.dbId===d.id)).map(d=>({
    id:d.id,dbId:d.id,name:d.name,issuer:d.issuer,gradient:d.gradient,accentColor:d.accentColor,
    balance:0,limit:0,minPayment:0,dueDate:"",points:0,apr:d.apr||"",
    rewardRate:d.rewardRate,annualFee:d.annualFee,perksValue:d.perksValue,
    offers:[],cashback:d.cashback,category:d.category,
    signupBonus:d.signupBonus,bestFor:d.bestFor,keyBenefits:d.keyBenefits,bestPlaces:d.bestPlaces,notGoodFor:d.notGoodFor,
  }))];
  // The two cards being compared (by catalog id) and the monthly spend slider.
  const [a,setA]=useState(allCards[0]?.dbId||"");
  const [b,setB]=useState(allCards[1]?.dbId||"");
  const [monthlySpend, setMonthlySpend] = useState(2000);
  const cA=allCards.find(c=>c.dbId===a); const cB=allCards.find(c=>c.dbId===b);

  // Calculate estimated annual rewards value
  const calcAnnualValue = (c:any) => {
    // Simple heuristic: parse reward rate for the multiplier
    const rateStr = c.rewardRate || "";
    let baseRate = 0.015; // default 1.5%
    const match5 = rateStr.match(/(\d+)x/i);
    if (match5) baseRate = parseInt(match5[1]) * 0.01; // e.g. "3x" → 3%
    const match2 = rateStr.match(/(\d+)%/);
    if (match2) baseRate = parseInt(match2[1]) / 100;
    // Blended rate: assume 40% of spend is in bonus categories
    const blendedRate = baseRate * 0.4 + 0.01 * 0.6;
    const annualRewards = monthlySpend * 12 * blendedRate;
    const netValue = annualRewards + c.perksValue - c.annualFee;
    return { annualRewards: Math.round(annualRewards), netValue: Math.round(netValue), roi: c.annualFee > 0 ? ((annualRewards + c.perksValue - c.annualFee) / c.annualFee * 100).toFixed(0) : "∞" };
  };

  // Comparison table rows: [label, value for a card, which side wins].
  const rows:[string,(c:any)=>string,(a:any,b:any)=>string][]=[
    ["Annual Fee",c=>`$${c.annualFee}`,(a,b)=>a.annualFee<b.annualFee?"a":a.annualFee>b.annualFee?"b":"tie"],
    ["Perks Value",c=>`$${c.perksValue}/yr`,(a,b)=>a.perksValue>b.perksValue?"a":a.perksValue<b.perksValue?"b":"tie"],
    ["Net Value",c=>`$${c.perksValue-c.annualFee}/yr`,(a,b)=>(a.perksValue-a.annualFee)>(b.perksValue-b.annualFee)?"a":(a.perksValue-a.annualFee)<(b.perksValue-b.annualFee)?"b":"tie"],
    ["Rewards",c=>c.rewardRate,()=>"tie"],
    ["APR",c=>c.apr||"N/A",(a,b)=>{const pa=parseFloat((a.apr||"99").replace(/[^\d.]/g,"")); const pb=parseFloat((b.apr||"99").replace(/[^\d.]/g,"")); return pa<pb?"a":pa>pb?"b":"tie";}],
    ["Type",c=>c.cashback,()=>"tie"],
    ["Category",c=>c.category,()=>"tie"],
  ];

  const valA = cA ? calcAnnualValue(cA) : null;
  const valB = cB ? calcAnnualValue(cB) : null;

  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Compare Cards" sub="Side-by-side with ROI analysis" back={()=>go("settings")}/>
      <div className="px">
        <div className="mobile-stack" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
          {[{val:a,set:setA,label:"Card A"},{val:b,set:setB,label:"Card B"}].map(({val,set,label})=>(
            <div key={label}>
              <p style={{color:"var(--text2)",fontSize:12,fontWeight:600,letterSpacing:"-.01em",marginBottom:7}}>{label}</p>
              <select className="field" value={val} onChange={e=>set(e.target.value)} style={{fontSize:13,padding:"10px 12px"}}>
                {allCards.map(c=><option key={c.dbId} value={c.dbId}>{c.name} ({c.issuer})</option>)}
              </select>
            </div>
          ))}
        </div>

        {/* Monthly spend slider for ROI calc */}
        <div className="card-surface" style={{padding:14,marginBottom:14}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
            <span style={{fontSize:12,fontWeight:600,color:"var(--text)"}}>Monthly Spend Estimate</span>
            <span style={{fontSize:13,fontWeight:700,color:"var(--accent)",fontFamily:"var(--mono,monospace)"}}>${monthlySpend.toLocaleString()}</span>
          </div>
          <input type="range" min={500} max={10000} step={100} value={monthlySpend}
            onChange={e=>setMonthlySpend(parseInt(e.target.value))}
            style={{width:"100%",accentColor:"var(--accent)"}} />
          <div style={{fontSize:10,color:"var(--text2)",marginTop:2}}>Adjust to see estimated annual rewards value for each card</div>
        </div>

        {cA&&cB&&(
          <>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:18}}>
              {[cA,cB].map(c=>(
                <div key={c.dbId} className="card-shimmer" style={{background:c.gradient,borderRadius:14,padding:"16px 14px",position:"relative",overflow:"hidden"}}>
                  <p style={{fontWeight:600,color:"rgba(255,255,255,.55)",fontSize:13,letterSpacing:"-.01em"}}>{c.issuer}</p>
                  <p style={{color:"#fff",fontSize:15,fontWeight:700,marginTop:3}}>{c.name}</p>
                  <p style={{color:"rgba(255,255,255,.6)",fontSize:12,marginTop:5}}>{c.rewardRate}</p>
                </div>
              ))}
            </div>

            {/* ROI Summary */}
            {valA && valB && (
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
                {[{c:cA,v:valA,other:valB},{c:cB,v:valB,other:valA}].map(({c,v,other})=>{
                  const winner = v.netValue > other.netValue;
                  return (
                    <div key={c.dbId} className="card-surface" style={{padding:14,border:winner?"2px solid var(--green)":"1px solid var(--border)"}}>
                      {winner && <div style={{fontSize:13,fontWeight:700,color:"var(--green)",letterSpacing:"-.01em",marginBottom:6}}>⭐ Better Value</div>}
                      <div style={{fontSize:11,color:"var(--text2)",marginBottom:2}}>Est. Annual Rewards</div>
                      <div style={{fontSize:18,fontWeight:700,color:"var(--text)"}}>${v.annualRewards}</div>
                      <div style={{fontSize:11,color:"var(--text2)",marginTop:6,marginBottom:2}}>Net Annual Value</div>
                      <div style={{fontSize:16,fontWeight:700,color:v.netValue>=0?"var(--green)":"var(--red)"}}>{v.netValue>=0?"+":""}${v.netValue}</div>
                      {c.annualFee > 0 && <div style={{fontSize:10,color:"var(--text2)",marginTop:4}}>ROI: {v.roi}%</div>}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="card-surface" style={{overflow:"hidden",marginBottom:18}}>
              {rows.map(([label,fmt,winner],i,arr)=>{
                const w=winner(cA,cB);
                return (
                  <div key={label} style={{display:"grid",gridTemplateColumns:"1fr 100px 1fr",padding:"12px 14px",borderBottom:i<arr.length-1?"1px solid var(--border)":"none",alignItems:"center",gap:6}}>
                    <p style={{color:w==="a"?"var(--green)":"var(--text)",fontSize:13,fontWeight:w==="a"?700:400}}>{fmt(cA)}</p>
                    <p style={{color:"var(--text2)",fontSize:13,textAlign:"center",fontWeight:600,letterSpacing:"-.01em"}}>{label}</p>
                    <p style={{color:w==="b"?"var(--green)":"var(--text)",fontSize:13,fontWeight:w==="b"?700:400,textAlign:"right"}}>{fmt(cB)}</p>
                  </div>
                );
              })}
            </div>

            {/* Best For / Not Good For */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
              {[cA,cB].map(c=>(
                <div key={c.dbId} className="card-surface" style={{padding:"14px"}}>
                  <p style={{color:"var(--green)",fontSize:12,fontWeight:700,marginBottom:8}}>Best for</p>
                  {(c.bestFor||[]).slice(0,3).map((b:string,i:number)=>(
                    <p key={i} style={{color:"var(--text2)",fontSize:12,marginBottom:4,lineHeight:1.4}}>• {b}</p>
                  ))}
                </div>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[cA,cB].map(c=>(
                <div key={c.dbId} className="card-surface" style={{padding:"14px"}}>
                  <p style={{color:"var(--red)",fontSize:12,fontWeight:700,marginBottom:8}}>Not ideal for</p>
                  {(c.notGoodFor||[]).slice(0,3).map((b:string,i:number)=>(
                    <p key={i} style={{color:"var(--text2)",fontSize:12,marginBottom:4,lineHeight:1.4}}>• {b}</p>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
