"use client";

// components/screens/Travel.tsx -- travel rewards. Three tabs:
//   0. Points: which card to use for each kind of travel purchase,
//      highlighting the cards the user owns;
//   1. Book Travel: example high-value redemptions (cents per point);
//   2. Transfers: for each points program (Chase, Amex, Capital One,
//      Citi...), the airlines and hotels its points can move to, and at
//      what ratio (data in lib/data.ts TRANSFER_PROGRAMS).
import { useState } from "react";
import { Icon, PageHead } from "@/components/ui";
import { issuerToProgram, TRANSFER_PROGRAMS } from "@/lib/data";
import { f } from "@/lib/format";
import type { CreditCard } from "@/lib/types";

/* ============================================================
   TRAVEL SCREEN
   ============================================================ */
export function Travel({ cards }: { cards:CreditCard[] }) {
  // Selected tab, selected program, and airlines vs hotels.
  const [tab, setTab] = useState(0);
  const [selProgram, setSelProgram] = useState<string|null>(null);
  const [selPartnerType, setSelPartnerType] = useState<"airlines"|"hotels">("airlines");
  const totalPts = cards.reduce((s,c)=>s+c.points,0);

  // Which programs the user actually has, based on their cards
  // The points programs the user can use, from the issuers of their cards
  // (Set removes duplicates when two cards share an issuer).
  const ownedPrograms = Array.from(new Set(cards.map(c=>c.issuer))).map(i=>issuerToProgram(i)).filter(Boolean) as typeof TRANSFER_PROGRAMS;
  // The program to show: the one picked, else the user's first, else the first overall.
  const activeProgram = TRANSFER_PROGRAMS.find(p=>p.id===selProgram) || ownedPrograms[0] || TRANSFER_PROGRAMS[0];

  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Travel & Points" sub="Maximize every mile and hotel night"/>
      <div className="px">
        <div className="au" style={{display:"flex",gap:5,marginBottom:24,background:"var(--surface2)",padding:4,borderRadius:14}}>
          {["Points","Book Travel","Transfers"].map((t,i)=>(
            <button key={t} onClick={()=>setTab(i)} className="press" style={{flex:1,padding:"10px",borderRadius:11,border:"none",background:tab===i?"var(--accent)":"none",color:tab===i?"#fff":"var(--text2)",fontSize:14,fontWeight:tab===i?700:500,transition:"all .2s"}}>{t}</button>
          ))}
        </div>

        {tab===0&&<div className="ai">
          {/* Best Card by Destination */}
          <div className="card-surface hover-lift" style={{padding:18,marginBottom:16}}>
            <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:10,display:"flex",alignItems:"center",gap:6}}>
              <Icon name="globe" size={14}/> Best Card by Purchase Type
            </div>
            {[
              {cat:"Flights (direct booking)",match:["csr","amp","covx"],best:"Sapphire Reserve (8x via Chase Travel) or Amex Platinum (5x direct)"},
              {cat:"Hotels (direct booking)",match:["csr","amp","covx"],best:"Sapphire Reserve (8x Chase Travel) or Venture X (10x portal)"},
              {cat:"International Dining",match:["csr","amg"],best:"Amex Gold (4x, no FX fee) or Sapphire Reserve (3x, no FX fee)"},
              {cat:"Rental Cars",match:["csr","covx"],best:"Sapphire Reserve (primary CDW insurance) or Venture X (10x portal)"},
              {cat:"Airport Shopping",match:["covx","cov"],best:"Capital One Venture/Venture X (2x on everything, no FX fee)"},
            ].map((row,i) => {
              const hasCard = row.match.some(m => cards.some(c => c.dbId === m));
              return (
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:i<4?"1px solid var(--border)":"none"}}>
                  <div>
                    <div style={{fontSize:12,fontWeight:600,color:"var(--text)"}}>{row.cat}</div>
                    <div style={{fontSize:10,color:"var(--text2)",marginTop:1}}>{row.best}</div>
                  </div>
                  <span style={{fontSize:9,padding:"2px 6px",borderRadius:4,background:hasCard?"rgba(34,197,94,.1)":"rgba(239,68,68,.1)",color:hasCard?"#22c55e":"#ef4444",fontWeight:600}}>{hasCard?"In Wallet":"Get Card"}</span>
                </div>
              );
            })}
            <div style={{fontSize:10,color:"var(--text2)",marginTop:8,fontStyle:"italic"}}>Based on your {cards.length} cards · Excludes foreign transaction fees</div>
          </div>
          <div className="card-surface hover-lift" style={{padding:22,marginBottom:16}}>
            <p style={{color:"var(--text2)",fontSize:13,marginBottom:4}}>Total across all programs</p>
            <h2 style={{fontSize:38,fontWeight:700,letterSpacing:"-1px",marginBottom:4}}>{f(totalPts)}</h2>
            <p className="gold-text" style={{fontSize:15,fontWeight:600}}> ${f(Math.round(totalPts*.015))} estimated value</p>
          </div>
          {cards.length===0 ? <p style={{color:"var(--text2)",fontSize:14,textAlign:"center",padding:"40px 0"}}>Add cards to see your points breakdown</p>
          : cards.map((c,i)=>(
            <div key={c.id} className={`au d${i+1} card-surface hover-lift`} style={{padding:"14px 16px",marginBottom:10,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{display:"flex",alignItems:"center",gap:12}}>
                <div style={{width:42,height:28,borderRadius:7,background:c.gradient,boxShadow:"0 2px 8px rgba(0,0,0,.5)"}}/>
                <div><p style={{color:"var(--text)",fontSize:14,fontWeight:600,letterSpacing:"-.1px"}}>{c.name}</p><p style={{color:"var(--text2)",fontSize:12,marginTop:1}}>{c.issuer}</p></div>
              </div>
              <div style={{textAlign:"right"}}>
                <p style={{color:"var(--text)",fontSize:14,fontWeight:700}}>{f(c.points)}</p>
                <p className="gold-text" style={{fontSize:12,marginTop:1}}> ${f(Math.round(c.points*.015))}</p>
              </div>
            </div>
          ))}
        </div>}

        {tab===1&&<div className="ai">
          <p style={{color:"var(--text2)",fontSize:14,marginBottom:16,display:"flex",alignItems:"center",gap:6}}><Icon name="fire" size={14}/> Best redemptions with your current points</p>
          {[
            {route:"US -> Europe Business Class",pts:"55,000 pts",via:"Air France via Chase UR",val:"~$3,200 ticket",cpp:"5.8/pt"},
            {route:"US -> Japan Economy",pts:"35,000 pts",via:"ANA via Amex MR",val:"~$1,100 ticket",cpp:"3.1/pt"},
            {route:"Park Hyatt Tokyo",pts:"35,000 pts/night",via:"World of Hyatt",val:"~$700/night",cpp:"2.0/pt"},
            {route:"US -> Caribbean",pts:"25,000 pts",via:"Delta via Amex MR",val:"~$650 ticket",cpp:"2.6/pt"},
          ].map((r,i)=>(
            <div key={i} className={`au d${i+1} card-surface hover-lift`} style={{padding:"16px 18px",marginBottom:10}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}>
                <p style={{color:"var(--text)",fontSize:14,fontWeight:600,flex:1,paddingRight:10}}>{r.route}</p>
                <span className="pill pill-gold">{r.cpp}</span>
              </div>
              <p style={{color:"var(--text2)",fontSize:13,marginBottom:8}}>{r.via}</p>
              <div style={{display:"flex",justifyContent:"space-between"}}>
                <span style={{color:"var(--accent)",fontSize:14,fontWeight:700}}>{r.pts}</span>
                <span style={{color:"var(--green)",fontSize:14,fontWeight:600}}>{r.val}</span>
              </div>
            </div>
          ))}
        </div>}

        {tab===2&&<div className="ai">
          {ownedPrograms.length>0 && (
            <div style={{background:"var(--accentbg)",borderRadius:12,padding:"10px 14px",marginBottom:16,border:"1px solid rgba(37,99,235,.15)"}}>
              <p style={{color:"var(--accent)",fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:6}}><Icon name="check" size={13}/> Showing programs based on your {cards.length} card{cards.length!==1?"s":""}</p>
            </div>
          )}

          {/* Program selector pills */}
          <div style={{display:"flex",gap:8,overflowX:"auto",paddingBottom:4,marginBottom:18,WebkitOverflowScrolling:"touch"}}>
            {TRANSFER_PROGRAMS.map(p=>{
              const owned = ownedPrograms.some(op=>op.id===p.id);
              const isActive = activeProgram.id===p.id;
              return (
                <button key={p.id} onClick={()=>setSelProgram(p.id)} className="press" style={{
                  flexShrink:0,padding:"9px 14px",borderRadius:99,whiteSpace:"nowrap",
                  border:`1.5px solid ${isActive?p.color:"var(--border)"}`,
                  background:isActive?`${p.color}18`:"var(--surface2)",cursor:"pointer",transition:"all .15s",
                  display:"flex",alignItems:"center",gap:6,
                }}>
                  <span style={{width:8,height:8,borderRadius:"50%",background:p.color,flexShrink:0}}/>
                  <span style={{fontSize:13,fontWeight:isActive?700:500,color:isActive?p.color:"var(--text2)"}}>{p.name}</span>
                  {owned&&<span style={{fontSize:10,color:"var(--green)",fontWeight:700}}>●</span>}
                </button>
              );
            })}
          </div>

          {/* Program note */}
          <div className="card-surface" style={{padding:"13px 16px",marginBottom:16,borderLeft:`3px solid ${activeProgram.color}`}}>
            <p style={{color:"var(--text2)",fontSize:13,lineHeight:1.5}}>{activeProgram.note}</p>
          </div>

          {/* Airlines/Hotels toggle */}
          <div style={{display:"flex",gap:8,marginBottom:14}}>
            <button onClick={()=>setSelPartnerType("airlines")} className="press" style={{flex:1,padding:"9px",borderRadius:10,border:"1px solid var(--border)",background:selPartnerType==="airlines"?"var(--surface2)":"none",fontSize:13,fontWeight:selPartnerType==="airlines"?700:500,color:selPartnerType==="airlines"?"var(--text)":"var(--text2)"}}>
              <span style={{display:"inline-flex",alignItems:"center",gap:6}}><Icon name="travel" size={13}/> Airlines ({activeProgram.airlines.length})</span>
            </button>
            {activeProgram.hotels.length>0 && (
              <button onClick={()=>setSelPartnerType("hotels")} className="press" style={{flex:1,padding:"9px",borderRadius:10,border:"1px solid var(--border)",background:selPartnerType==="hotels"?"var(--surface2)":"none",fontSize:13,fontWeight:selPartnerType==="hotels"?700:500,color:selPartnerType==="hotels"?"var(--text)":"var(--text2)"}}>
                <span style={{display:"inline-flex",alignItems:"center",gap:6}}><Icon name="home" size={13}/> Hotels ({activeProgram.hotels.length})</span>
              </button>
            )}
          </div>

          {/* Partner list */}
          <div className="card-surface" style={{overflow:"hidden"}}>
            {(selPartnerType==="airlines"?activeProgram.airlines:activeProgram.hotels).map((partner,i,arr)=>(
              <div key={partner.name} style={{padding:"13px 16px",borderBottom:i<arr.length-1?"1px solid var(--border)":"none"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                  <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{partner.name}</p>
                  <span style={{color:activeProgram.color,fontSize:14,fontWeight:700}}>{partner.ratio}</span>
                </div>
                <p style={{color:"var(--text2)",fontSize:12,lineHeight:1.4}}>{partner.best}</p>
                {(partner as any).flag && (
                  <p style={{color:"var(--amber)",fontSize:12,marginTop:5,lineHeight:1.4,display:"flex",gap:5}}>
                    <Icon name="warning" size={12}/><span>{(partner as any).flag}</span>
                  </p>
                )}
              </div>
            ))}
          </div>

          <p style={{color:"var(--text3)",fontSize:12,textAlign:"center",marginTop:14,lineHeight:1.5}}>
            Transfer ratios shown are standard rates. Issuers regularly run 20-30% transfer bonuses to specific partners — check the issuer's app before transferring.
          </p>
        </div>}
      </div>
    </div>
  );
}
