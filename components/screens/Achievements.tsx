"use client";

// components/screens/Achievements.tsx -- badges earned from real progress in
// the user's own data (e.g. utilization under 30%, a card paid off, spending
// profile filled in). Each badge's condition is computed below; nothing is
// stored, so badges update as the data changes.

import { Icon, PageHead } from "@/components/ui";
import type { CreditCard, S, UserProfile } from "@/lib/types";

/* ============================================================
   ACHIEVEMENTS
   ============================================================ */
export function Achievements({ go, cards, profile }: { go:(s:S)=>void; cards:CreditCard[]; profile:UserProfile }) {
  const totalBal = cards.reduce((s,c)=>s+c.balance,0);
  const totalLim = cards.reduce((s,c)=>s+c.limit,0);
  const util = totalLim>0?Math.round(totalBal/totalLim*100):0;
  const paidOffCards = cards.filter(c=>c.balance===0 && c.limit>0);
  const spendingFilled = Object.values(profile.spending||{}).some(v=>Number(v)>0);

  const badges = [
    {id:"first-card",icon:"card",title:"First Card Added",desc:"Added your first card to WiseCard",unlocked:cards.length>=1},
    {id:"diversified",icon:"wallet",title:"Diversified Wallet",desc:"Own 3 or more cards",unlocked:cards.length>=3},
    {id:"low-util",icon:"analytics",title:"Utilization Master",desc:"Overall utilization under 30%",unlocked:cards.length>0 && util<30},
    {id:"debt-free-card",icon:"check-circle",title:"Debt Crusher",desc:"Paid a card down to $0",unlocked:paidOffCards.length>=1},
    {id:"profile-complete",icon:"edit",title:"Profile Pro",desc:"Filled in your spending profile",unlocked:spendingFilled},
    {id:"five-cards",icon:"trophy",title:"Card Collector",desc:"Own 5 or more cards",unlocked:cards.length>=5},
    {id:"perfect-util",icon:"shield",title:"Pristine Credit",desc:"Utilization under 10%",unlocked:cards.length>0 && util<10},
    {id:"high-points",icon:"star",title:"Points Powerhouse",desc:"10,000+ total points across cards",unlocked:cards.reduce((s,c)=>s+c.points,0)>=10000},
  ];
  const unlockedCount = badges.filter(b=>b.unlocked).length;

  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Achievements" sub={`${unlockedCount} of ${badges.length} unlocked`} back={()=>go("settings")}/>
      <div className="px">
        <div className="au card-surface" style={{padding:"20px",marginBottom:20,textAlign:"center",background:"var(--accentbg)"}}>
          <div style={{height:8,background:"var(--border2)",borderRadius:99,overflow:"hidden",marginBottom:10}}>
            <div style={{height:"100%",width:`${Math.round(unlockedCount/badges.length*100)}%`,background:"var(--accent)",borderRadius:99,transition:"width .6s ease"}}/>
          </div>
          <p style={{color:"var(--accent)",fontSize:14,fontWeight:700}}>{unlockedCount}/{badges.length} badges earned</p>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          {badges.map(b=>(
            <div key={b.id} className="card-surface" style={{padding:"16px 14px",textAlign:"center",opacity:b.unlocked?1:0.45,border:b.unlocked?"1.5px solid var(--accent)":"1px solid var(--border)"}}>
              <div style={{width:48,height:48,borderRadius:"50%",background:b.unlocked?"var(--accentbg)":"var(--surface2)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 10px",color:b.unlocked?"var(--accent)":"var(--text3)"}}><Icon name={b.icon} size={22}/></div>
              <p style={{color:"var(--text)",fontSize:13,fontWeight:700,marginBottom:4}}>{b.title}</p>
              <p style={{color:"var(--text2)",fontSize:11,lineHeight:1.3}}>{b.desc}</p>
              {b.unlocked && <p style={{color:"var(--green)",fontSize:11,fontWeight:700,marginTop:6}}>Unlocked</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
