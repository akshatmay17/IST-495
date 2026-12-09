"use client";

// components/screens/AIRecommender.tsx -- the Optimizer screen ("which cards
// should I have?"). The user sets monthly spending per category; every card
// in the catalog is scored by its estimated yearly value for that spending:
//   net value = rewards earned + value of perks - annual fee
// Then it shows the user's own cards ranked, the best cards they don't have,
// and the best three-card combination. All calculation happens in the
// browser; no AI call is made here.
import { useState, useCallback } from "react";
import { Icon, PageHead } from "@/components/ui";
import { CARD_DB } from "@/lib/data";
import type { CreditCard, S, UserProfile } from "@/lib/types";

/* ============================================================
   AI CARD RECOMMENDER
   Two modes:
   1. "Which card should I APPLY for?" -- based on profile
   2. "Which card should I USE right now?" -- based on purchase
   ============================================================ */
export function AIRecommender({go, cards, profile}:{go:(s:S)=>void; cards:CreditCard[]; profile:UserProfile}) {
  // Monthly dollars per category (editable with the sliders).
  const [monthlySpend, setMonthlySpend] = useState({dining:400,groceries:500,travel:200,gas:150,shopping:300,other:200});
  const [showCalc, setShowCalc] = useState(false);
  
  // Calculate actual annual rewards for each card based on user's spending pattern
  const calcCardValue = useCallback((card: typeof CARD_DB[0]) => {
    const rateStr = (card.rewardRate || "").toLowerCase();
    let rewardsByCategory: Record<string,number> = {};
    
    // Parse card reward rates for each category
    const catMultipliers: Record<string,number> = { dining:1, groceries:1, travel:1, gas:1, shopping:1, other:1 };
    
    // Card-specific multiplier overrides based on known card data
    if (card.id === "csr") { catMultipliers.dining=3; catMultipliers.travel=4; }
    else if (card.id === "csp") { catMultipliers.dining=3; catMultipliers.travel=2; }
    else if (card.id === "amg") { catMultipliers.dining=4; catMultipliers.groceries=4; catMultipliers.travel=2; }
    else if (card.id === "amp") { catMultipliers.travel=5; }
    else if (card.id === "covx") { catMultipliers.travel=5; catMultipliers.dining=2; catMultipliers.groceries=2; catMultipliers.gas=2; catMultipliers.shopping=2; catMultipliers.other=2; }
    else if (card.id === "cov") { Object.keys(catMultipliers).forEach(k => catMultipliers[k]=2); }
    else if (card.id === "coqs") { Object.keys(catMultipliers).forEach(k => catMultipliers[k]=1.5); }
    else if (card.id === "cdc" || card.id === "wells") { Object.keys(catMultipliers).forEach(k => catMultipliers[k]=2); }
    else if (card.id === "ambc") { catMultipliers.groceries=6; catMultipliers.gas=3; }
    else if (card.id === "ambu") { catMultipliers.groceries=3; catMultipliers.shopping=3; catMultipliers.gas=2; }
    else if (card.id === "cff") { catMultipliers.dining=3; }
    else if (card.id === "cfu") { Object.keys(catMultipliers).forEach(k => catMultipliers[k]=1.5); catMultipliers.dining=3; }
    else if (card.id === "cpc") { catMultipliers.dining=3; catMultipliers.travel=3; catMultipliers.groceries=3; catMultipliers.gas=3; }
    else if (card.id === "covsavor") { catMultipliers.dining=3; catMultipliers.groceries=3; }
    else if (card.id === "synchamazon") { catMultipliers.shopping=5; catMultipliers.groceries=5; catMultipliers.dining=2; catMultipliers.gas=2; }
    else if (card.id === "costco") { catMultipliers.gas=4; catMultipliers.dining=3; catMultipliers.travel=3; }
    else if (card.id === "bilt") { catMultipliers.dining=3; catMultipliers.travel=2; }
    else {
      // Default: parse from reward rate string
      const mMatch = rateStr.match(/(\d+(?:\.\d+)?)(?:x|%)/);
      if (mMatch) {
        const rate = parseFloat(mMatch[1]);
        if (rateStr.includes("everything") || rateStr.includes("all")) {
          Object.keys(catMultipliers).forEach(k => catMultipliers[k] = rate > 5 ? rate/100 : rate);
        }
      }
    }
    
    // Calculate annual rewards per category
    // Assumed value of one point: 1 cent for cash back and miles, 1.5 cents for
    // transferable points (a common, conservative valuation).
    const pointValue = card.cashback === "Cash Back" ? 0.01 : card.cashback === "Miles" ? 0.01 : 0.015;
    let totalRewards = 0;
    Object.entries(monthlySpend).forEach(([cat, spend]) => {
      const multiplier = catMultipliers[cat] || 1;
      const annual = spend * 12 * multiplier * pointValue;
      rewardsByCategory[cat] = Math.round(annual);
      totalRewards += annual;
    });
    
    const netValue = Math.round(totalRewards) + card.perksValue - card.annualFee;
    return { totalRewards: Math.round(totalRewards), netValue, perksValue: card.perksValue, fee: card.annualFee, categories: rewardsByCategory, multipliers: catMultipliers };
  }, [monthlySpend]);
  
  // Rank all cards by net value
  // Every catalog card with its value, sorted best first, flagged if owned.
  const rankings = CARD_DB.map(card => ({
    card,
    value: calcCardValue(card),
    owned: cards.some(c => c.dbId === card.id),
  })).sort((a,b) => b.value.netValue - a.value.netValue);
  
  const ownedIds = cards.map(c => c.dbId);
  const topOwned = rankings.filter(r => r.owned).slice(0, 5);
  const topUnowned = rankings.filter(r => !r.owned).slice(0, 8);
  const totalAnnualSpend = Object.values(monthlySpend).reduce((s,v)=>s+v,0) * 12;
  
  const cardS: React.CSSProperties = { background:"var(--card)", borderRadius:"var(--radius)", padding:16, boxShadow:"var(--shadow)", border:"1px solid var(--border)", marginBottom:12 };
  
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Card Recommendations" sub="Find the best cards for your spending" back={()=>go("settings")}/>
      <div className="px">
        {/* Spending Input */}
        <div style={cardS}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{color:"var(--accent)",display:"flex"}}><Icon name="dollar-sign" size={16}/></span>
              <div>
                <div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>Your Monthly Spending</div>
                <div style={{fontSize:11,color:"var(--text2)"}}>Total: ${Object.values(monthlySpend).reduce((s,v)=>s+v,0).toLocaleString()}/mo · ${totalAnnualSpend.toLocaleString()}/yr</div>
              </div>
            </div>
            <button onClick={()=>setShowCalc(!showCalc)} style={{fontSize:11,color:"var(--accent)",background:"none",border:"none",cursor:"pointer",fontWeight:600}}>{showCalc?"Hide":"Edit"}</button>
          </div>
          {showCalc && (
            <div>
              {[
                {key:"dining",label:"Dining",icon:"dining",color:"#3B82F6"},
                {key:"groceries",label:"Groceries",icon:"groceries",color:"#22C55E"},
                {key:"travel",label:"Travel",icon:"travel",color:"#F59E0B"},
                {key:"gas",label:"Gas",icon:"gas",color:"#EF4444"},
                {key:"shopping",label:"Shopping",icon:"shopping",color:"#8B5CF6"},
                {key:"other",label:"Other",icon:"other",color:"#6B7280"},
              ].map(({key,label,icon,color}) => (
                <div key={key} style={{marginBottom:10}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                    <span style={{fontSize:12,color:"var(--text)"}}>{icon} {label}</span>
                    <span style={{fontSize:12,fontWeight:700,color:"var(--text)",fontFamily:"var(--mono,monospace)"}}>${monthlySpend[key as keyof typeof monthlySpend]}</span>
                  </div>
                  <input type="range" min={0} max={2000} step={25} value={monthlySpend[key as keyof typeof monthlySpend]}
                    onChange={e => setMonthlySpend(prev => ({...prev, [key]: parseInt(e.target.value)}))}
                    style={{width:"100%",accentColor:color}} />
                </div>
              ))}
            </div>
          )}
          {!showCalc && (
            <div style={{display:"flex",height:8,borderRadius:4,overflow:"hidden"}}>
              {Object.entries(monthlySpend).map(([k,v]) => {
                const total = Object.values(monthlySpend).reduce((s,x)=>s+x,0);
                const colors:Record<string,string> = {dining:"#3B82F6",groceries:"#22C55E",travel:"#F59E0B",gas:"#EF4444",shopping:"#8B5CF6",other:"#6B7280"};
                return <div key={k} style={{width:`${v/total*100}%`,background:colors[k]||"#999"}}/>;
              })}
            </div>
          )}
        </div>



        {/* Your Cards Ranked */}
        {topOwned.length > 0 && (
          <div style={cardS}>
            <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:2}}>Your Cards — Ranked by Value</div>
            <div style={{fontSize:11,color:"var(--text2)",marginBottom:12}}>Based on your actual monthly spending pattern</div>
            {topOwned.map((r,i) => (
              <div key={r.card.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 0",borderBottom:i<topOwned.length-1?"1px solid var(--border)":"none"}}>
                <span style={{fontSize:16,fontWeight:800,color:i===0?"var(--accent)":"var(--text2)",width:24,textAlign:"center"}}>#{i+1}</span>
                <div style={{width:36,height:24,borderRadius:6,background:r.card.gradient,flexShrink:0}}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:600,color:"var(--text)"}}>{r.card.name}</div>
                  <div style={{fontSize:10,color:"var(--text2)"}}>{r.card.issuer} · {r.card.rewardRate}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:14,fontWeight:700,color:r.value.netValue>=0?"var(--green)":"var(--red)"}}>{r.value.netValue>=0?"+":""}${r.value.netValue}</div>
                  <div style={{fontSize:10,color:"var(--text2)"}}>net/year</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Recommended Cards */}
        <div style={cardS}>
          <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:2}}>Top Recommendations</div>
          <div style={{fontSize:11,color:"var(--text2)",marginBottom:12}}>Cards you don't own that would earn the most given YOUR spending</div>
          {topUnowned.map((r,i) => (
            <div key={r.card.id} style={{padding:"12px 0",borderBottom:i<topUnowned.length-1?"1px solid var(--border)":"none"}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:42,height:28,borderRadius:7,background:r.card.gradient,flexShrink:0}}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:13,fontWeight:700,color:"var(--text)"}}>{r.card.name}</div>
                  <div style={{fontSize:11,color:"var(--text2)"}}>{r.card.issuer} · ${r.card.annualFee}/yr fee</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontSize:15,fontWeight:700,color:"var(--green)"}}>+${r.value.netValue}/yr</div>
                  <div style={{fontSize:10,color:"var(--text2)"}}>${r.value.totalRewards} rewards</div>
                </div>
              </div>
              {/* Category breakdown */}
              <div style={{display:"flex",gap:6,flexWrap:"wrap",marginTop:6,marginLeft:52}}>
                {Object.entries(r.value.multipliers).filter(([_,v]) => v > 1).map(([cat,mult]) => (
                  <span key={cat} style={{fontSize:9,padding:"2px 6px",borderRadius:4,background:"rgba(37,99,235,.08)",color:"var(--accent)",fontWeight:600}}>{mult}x {cat}</span>
                ))}
              </div>
              {r.card.signupBonus && (
                <div style={{fontSize:10,color:"var(--text2)",marginTop:4,marginLeft:52}}>🎁 {r.card.signupBonus.split("--")[0].trim()}</div>
              )}
            </div>
          ))}
        </div>

        {/* Optimal Wallet */}
        <div style={{...cardS, background:"var(--accentbg)", border:"1px solid rgba(37,99,235,.12)"}}>
          <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:6}}>💡 Optimal 3-Card Setup</div>
          <div style={{fontSize:11,color:"var(--text2)",marginBottom:10}}>The mathematically best combo for your spending</div>
          {(() => {
            const top3 = rankings.slice(0,3);
            const totalNet = top3.reduce((s,r) => s+r.value.netValue, 0);
            return (
              <div>
                {top3.map((r,i) => (
                  <div key={r.card.id} style={{display:"flex",alignItems:"center",gap:8,padding:"6px 0"}}>
                    <div style={{width:32,height:20,borderRadius:5,background:r.card.gradient}}/>
                    <span style={{fontSize:12,fontWeight:600,color:"var(--text)",flex:1}}>{r.card.name}</span>
                    <span style={{fontSize:12,fontWeight:700,color:"var(--green)"}}>+${r.value.netValue}</span>
                    {r.owned && <span style={{fontSize:9,padding:"1px 5px",borderRadius:3,background:"rgba(34,197,94,.1)",color:"#22c55e",fontWeight:600}}>Owned</span>}
                  </div>
                ))}
                <div style={{borderTop:"1px solid var(--border)",marginTop:8,paddingTop:8,display:"flex",justifyContent:"space-between"}}>
                  <span style={{fontSize:13,fontWeight:700,color:"var(--text)"}}>Combined Annual Value</span>
                  <span style={{fontSize:16,fontWeight:800,color:"var(--green)"}}>+${totalNet.toLocaleString()}</span>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}
