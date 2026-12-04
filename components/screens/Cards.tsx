"use client";
import { useState, useRef } from "react";
import { Icon } from "@/components/ui";
import type { CreditCard, S } from "@/lib/types";

/* ============================================================
   CARDS SCREEN
   ============================================================ */
export function Cards({ cards, go, onDelete, onToggleFreeze }: { cards:CreditCard[]; go:(s:S)=>void; onDelete?:(id:string)=>void; onToggleFreeze?:(id:string)=>void }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [tab, setTab] = useState<"overview"|"rewards"|"benefits"|"activity">("overview");
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useRef(0);

  const cardDesigns: Record<string,{bg:string;network:string;stageTint:string}> = {
    "Amex":{bg:"linear-gradient(135deg,#006FCF 0%,#004A8F 40%,#003170 100%)",network:"AMEX",stageTint:"rgba(0,79,207,.07)"},
    "Chase":{bg:"linear-gradient(135deg,#1a1f3a 0%,#0c1629 50%,#1a2744 100%)",network:"VISA",stageTint:"rgba(26,31,58,.06)"},
    "Capital One":{bg:"linear-gradient(135deg,#1b4332 0%,#2d6a4f 50%,#1b4332 100%)",network:"VISA",stageTint:"rgba(45,106,79,.06)"},
    "Discover":{bg:"linear-gradient(135deg,#E85D1A 0%,#C44A15 100%)",network:"DISCOVER",stageTint:"rgba(232,93,26,.05)"},
    "Citi":{bg:"linear-gradient(135deg,#003B70 0%,#002855 100%)",network:"VISA",stageTint:"rgba(0,59,112,.06)"},
    "Wells Fargo":{bg:"linear-gradient(135deg,#D71E28 0%,#A0161D 100%)",network:"VISA",stageTint:"rgba(215,30,40,.05)"},
  };
  const getDesign = (issuer:string) => cardDesigns[issuer] || {bg:"linear-gradient(135deg,#1E293B,#0F172A)",network:"VISA",stageTint:"rgba(30,41,59,.05)"};

  const c = cards[activeIdx] || cards[0];
  if (!c && cards.length === 0) return (
    <div className="screen desktop-content screen-enter">
      <div className="px" style={{textAlign:"center",paddingTop:80}}>
        <div style={{fontSize:17,fontWeight:500,color:"var(--text)",marginBottom:4}}>Your wallet starts here</div>
        <div style={{fontSize:13,color:"var(--text2)",marginBottom:20}}>Add your cards and WiseCard finds the best one for every purchase.</div>
        <button onClick={()=>go("add-card")} className="press spring-hover" style={{padding:"11px 24px",borderRadius:8,border:"none",background:"var(--accent)",color:"white",fontSize:13,fontWeight:500,cursor:"pointer"}}>Add first card</button>
      </div>
    </div>
  );

  const design = getDesign(c.issuer);
  const util = c.limit > 0 ? Math.round(c.balance / c.limit * 100) : 0;
  const utilLabel = util < 30 ? "Healthy" : util < 50 ? "Fair" : "High";

  const onPointerDown = (e:React.PointerEvent) => { startX.current = e.clientX; setDragging(true); };
  const onPointerMove = (e:React.PointerEvent) => { if (!dragging) return; setDragX(e.clientX - startX.current); };
  const onPointerUp = () => {
    setDragging(false);
    if (dragX < -50 && activeIdx < cards.length - 1) { setActiveIdx(activeIdx + 1); setTab("overview"); }
    else if (dragX > 50 && activeIdx > 0) { setActiveIdx(activeIdx - 1); setTab("overview"); }
    setDragX(0);
  };

  const tabs = ["overview","rewards","benefits","activity"] as const;

  return (
    <div className="screen desktop-content screen-enter">
      {/* Stage — transparent gradient background from card color */}
      <div style={{position:"relative",padding:"12px 20px 20px",marginBottom:20,borderRadius:"0 0 16px 16px",overflow:"hidden"}}>
        <div style={{position:"absolute",inset:0,background:`linear-gradient(160deg, ${design.stageTint} 0%, transparent 60%)`,pointerEvents:"none",transition:"background .5s"}}/>

        {/* Header */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20,position:"relative"}}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div>
              <div style={{fontSize:13,color:"var(--text2)"}}>
                {cards.length} {cards.length===1?"card":"cards"} · {cards.reduce((s,cd)=>s+cd.points,0).toLocaleString()} points
              </div>
            </div>
          </div>
          <button onClick={()=>go("add-card")} className="press spring-hover" style={{padding:"8px 16px",borderRadius:8,border:"1px solid var(--border2)",background:"transparent",color:"var(--text)",fontSize:12,fontWeight:500,cursor:"pointer"}}>+ Add card</button>
        </div>

        {/* Card carousel */}
        <div style={{touchAction:"pan-y",cursor:dragging?"grabbing":"grab"}}
          onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp}
          onPointerLeave={()=>{if(dragging){setDragging(false);setDragX(0)}}}>
          <div style={{display:"flex",transition:dragging?"none":"transform .45s cubic-bezier(.22,1,.36,1)",
            transform:`translateX(${-activeIdx*100+(dragX/6)}%)`,userSelect:"none"}}>
            {cards.map((cd,i) => {
              const d = getDesign(cd.issuer);
              const isActive = i === activeIdx;
              return (
                <div key={cd.id} style={{minWidth:"100%",display:"flex",justifyContent:"center",padding:"4px 16px",boxSizing:"border-box"}}>
                  <div className="card-shimmer" style={{
                    width:"100%",maxWidth:380,height:215,borderRadius:14,padding:"22px 24px",
                    display:"flex",flexDirection:"column",justifyContent:"space-between",
                    background:d.bg,position:"relative",overflow:"hidden",
                    boxShadow:isActive?"0 12px 40px rgba(0,0,0,.18), 0 2px 8px rgba(0,0,0,.08)":"0 4px 12px rgba(0,0,0,.08)",
                    transform:isActive?"scale(1)":"scale(.93)",opacity:isActive?1:0.5,
                    transition:"transform .45s cubic-bezier(.22,1,.36,1), opacity .45s, box-shadow .45s",
                  }}
                  onMouseMove={(e)=>{if(!isActive)return;const el=e.currentTarget;const r=el.getBoundingClientRect();const x=(e.clientX-r.left)/r.width;const y=(e.clientY-r.top)/r.height;el.style.transform=`scale(1) perspective(800px) rotateX(${(y-.5)*-6}deg) rotateY(${(x-.5)*6}deg)`;}}
                  onMouseLeave={(e)=>{e.currentTarget.style.transform=isActive?'scale(1)':'scale(.93)';}}>
                    {/* Card light reflection */}
                    <div style={{position:"absolute",inset:0,background:"linear-gradient(125deg,rgba(255,255,255,.1) 0%,transparent 40%,rgba(255,255,255,.02) 80%,transparent 100%)",pointerEvents:"none"}}/>
                    <div style={{position:"relative",zIndex:1}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                        <div style={{fontSize:11,letterSpacing:"1.5px",textTransform:"uppercase",color:"rgba(255,255,255,.45)",fontWeight:500}}>{cd.issuer}</div>
                        <div style={{fontSize:10,letterSpacing:"1px",color:"rgba(255,255,255,.35)",fontWeight:500}}>{d.network}</div>
                      </div>
                      <div style={{width:34,height:26,borderRadius:5,background:"linear-gradient(145deg,#d4a847,#b8922e)",margin:"14px 0",opacity:.85,boxShadow:"0 1px 2px rgba(0,0,0,.15)"}}/>
                      <div style={{fontSize:14,letterSpacing:"3.5px",color:"rgba(255,255,255,.5)",fontFamily:"var(--mono,monospace)"}}>•••• •••• •••• {String(i*1111+1008).slice(-4)}</div>
                    </div>
                    <div style={{position:"relative",zIndex:1,display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
                      <div>
                        <div style={{fontSize:11.5,letterSpacing:"1.2px",textTransform:"uppercase",color:"rgba(255,255,255,.55)"}}>{cd.name.length > 20 ? cd.name.slice(0,20) : cd.name}</div>
                      </div>
                      <div style={{textAlign:"right"}}>
                        <div style={{fontSize:9,color:"rgba(255,255,255,.2)",letterSpacing:".5px"}}>VALID THRU</div>
                        <div style={{fontSize:11,color:"rgba(255,255,255,.35)"}}>08/28</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dots */}
        {cards.length > 1 && (
          <div style={{display:"flex",justifyContent:"center",gap:5,marginTop:14}}>
            {cards.map((_,i) => (
              <div key={i} onClick={()=>{setActiveIdx(i);setTab("overview");}} style={{
                width:i===activeIdx?18:6,height:6,borderRadius:3,cursor:"pointer",
                background:i===activeIdx?"var(--text)":"var(--border2)",
                transition:"all .3s cubic-bezier(.22,1,.36,1)",
              }}/>
            ))}
          </div>
        )}
      </div>

      <div className="px">
        {/* Card name */}
        <div style={{marginBottom:0}}>
          <div style={{fontSize:18,fontWeight:500,color:"var(--text)",letterSpacing:"-.3px"}}>{c.name}</div>
          <div style={{fontSize:12,color:"var(--text2)",marginTop:2}}>{c.issuer} · {c.cashback || "Rewards"}{c.annualFee > 0 ? ` · $${c.annualFee}/yr` : " · No annual fee"}</div>
        </div>

        {/* Tabs */}
        <div style={{display:"flex",gap:0,borderBottom:"1px solid var(--border)",margin:"16px 0 0",position:"relative"}}>
          {tabs.map(t => (
            <button key={t} onClick={()=>setTab(t)} className="press" style={{
              padding:"10px 18px",fontSize:13,border:"none",cursor:"pointer",
              background:"transparent",position:"relative",
              color:tab===t?"var(--text)":"var(--text2)",
              fontWeight:tab===t?500:400,
              transition:"color .2s",
            }}>
              {t.charAt(0).toUpperCase()+t.slice(1)}
              {tab===t && <div style={{position:"absolute",bottom:-1,left:18,right:18,height:1.5,borderRadius:1,background:"var(--text)",transition:"all .25s cubic-bezier(.22,1,.36,1)"}}/>}
            </button>
          ))}
        </div>

        {/* ═══ OVERVIEW TAB ═══ */}
        {tab === "overview" && (
          <div className="ai" style={{paddingTop:4}}>
            {/* Stats */}
            <div style={{display:"flex",padding:"18px 0",borderBottom:"1px solid var(--border)"}}>
              {[
                {label:"Balance",value:`$${c.balance.toLocaleString()}`},
                {label:"Available",value:`$${(c.limit-c.balance).toLocaleString()}`},
                {label:"Due",value:c.dueDate||"Aug 15"},
                {label:"Minimum",value:`$${c.minPayment||25}`},
              ].map((s,i) => (
                <div key={i} style={{flex:1,textAlign:"center",borderRight:i<3?"1px solid var(--border)":"none"}}>
                  <div style={{fontSize:17,fontWeight:500,color:"var(--text)",letterSpacing:"-.3px"}}>{s.value}</div>
                  <div style={{fontSize:10,color:"var(--text2)",marginTop:3}}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Utilization */}
            <div style={{padding:"16px 0"}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                <span style={{fontSize:12,color:"var(--text2)"}}>Utilization</span>
                <span style={{fontSize:12,fontWeight:500,color:"var(--text)"}}>{util}% · {utilLabel}</span>
              </div>
              <div style={{height:3,borderRadius:2,background:"var(--border)",overflow:"hidden"}}>
                <div style={{width:`${util}%`,height:"100%",borderRadius:2,background:"var(--text)",opacity:.4,transition:"width .6s cubic-bezier(.22,1,.36,1)"}}/>
              </div>
            </div>

            {/* Actions */}
            <div style={{display:"flex",gap:8,marginBottom:16}}>
              <button className="press spring-hover" style={{flex:1,padding:"11px 0",borderRadius:8,border:"none",background:"var(--text)",color:"var(--surface)",fontSize:13,fontWeight:500,cursor:"pointer"}}>Pay now</button>
              <button className="press spring-hover" style={{flex:1,padding:"11px 0",borderRadius:8,border:"1px solid var(--border2)",background:"transparent",color:"var(--text)",fontSize:13,fontWeight:500,cursor:"pointer"}}>Autopay</button>
              <button onClick={()=>onToggleFreeze?.(c.id)} className="press spring-hover" style={{padding:"11px 16px",borderRadius:8,border:"1px solid var(--border2)",background:"transparent",color:"var(--text2)",cursor:"pointer"}}><Icon name={c.isFrozen?"unlock":"lock"} size={14} strokeWidth={1.5}/></button>
            </div>

            {/* AI Insight */}
            {util > 15 && (
              <div style={{padding:"14px 16px",borderRadius:10,background:"var(--surface2)",border:"1px solid var(--border)",marginBottom:16,fontSize:12,color:"var(--text2)",lineHeight:1.6}}>
                <Icon name="cpu" size={13} color="var(--text2)"/> <span style={{fontWeight:500,color:"var(--text)"}}>Pay $600</span> before statement closes to drop utilization to <span style={{fontWeight:500,color:"var(--text)"}}>{Math.round(util*0.5)}%</span>. Estimated impact: <span style={{fontWeight:500,color:"var(--green)"}}>+8–12 pts</span>.
              </div>
            )}

            {/* Offers */}
            {c.offers.length > 0 && (<>
              <div style={{fontSize:11,color:"var(--text3)",fontWeight:500,letterSpacing:".8px",textTransform:"uppercase",margin:"4px 0 10px"}}>Offers</div>
              {c.offers.map((o,i) => (
                <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0",borderBottom:i<c.offers.length-1?"1px solid var(--border)":"none",cursor:"pointer",transition:"padding-left .2s"}}
                  onMouseEnter={e=>(e.currentTarget.style.paddingLeft="4px")} onMouseLeave={e=>(e.currentTarget.style.paddingLeft="0")}>
                  <div>
                    <div style={{fontSize:13,color:"var(--text)"}}>{o.title}</div>
                    <div style={{fontSize:11,color:"var(--text2)",marginTop:1}}>{o.merchant} · Expires {o.expires}</div>
                  </div>
                  <span style={{fontSize:10,color:"var(--text2)",padding:"2px 8px",border:"1px solid var(--border)",borderRadius:4}}>{o.value}</span>
                </div>
              ))}
            </>)}

            {/* Earning rate */}
            <div style={{fontSize:11,color:"var(--text3)",fontWeight:500,letterSpacing:".8px",textTransform:"uppercase",margin:"20px 0 10px"}}>Earning rate</div>
            <div style={{fontSize:12,color:"var(--text2)",marginBottom:8}}>{c.rewardRate}</div>
          </div>
        )}

        {/* ═══ REWARDS TAB ═══ */}
        {tab === "rewards" && (
          <div className="ai" style={{paddingTop:16}}>
            <div style={{display:"flex",padding:"0 0 16px"}}>
              {[
                {label:"Points",value:c.points.toLocaleString()},
                {label:"Value",value:`$${Math.round(c.points*0.01)}`},
                {label:"This month",value:`+${Math.round(c.points*0.08)}`},
              ].map((s,i) => (
                <div key={i} style={{flex:1,textAlign:"center"}}>
                  <div style={{fontSize:20,fontWeight:500,color:"var(--text)",letterSpacing:"-.3px"}}>{s.value}</div>
                  <div style={{fontSize:10,color:"var(--text2)",marginTop:3}}>{s.label}</div>
                </div>
              ))}
            </div>
            {c.bestPlaces?.length > 0 && (<>
              <div style={{fontSize:11,color:"var(--text3)",fontWeight:500,letterSpacing:".8px",textTransform:"uppercase",margin:"8px 0 10px"}}>Best places to use</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                {c.bestPlaces.map((p,i) => (
                  <span key={i} style={{fontSize:11,padding:"5px 10px",borderRadius:6,border:"1px solid var(--border)",color:"var(--text2)"}}>{p}</span>
                ))}
              </div>
            </>)}
            {c.signupBonus && (
              <div style={{margin:"20px 0 0",padding:"14px 16px",borderRadius:10,background:"var(--surface2)",border:"1px solid var(--border)",fontSize:12,color:"var(--text2)",lineHeight:1.6}}>
                <span style={{fontWeight:500,color:"var(--text)"}}>Welcome bonus:</span> {c.signupBonus.split("--")[0].trim()}
              </div>
            )}
          </div>
        )}

        {/* ═══ BENEFITS TAB ═══ */}
        {tab === "benefits" && (
          <div className="ai" style={{paddingTop:16}}>
            {c.keyBenefits?.map((b,i) => (
              <div key={i} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"11px 0",borderBottom:i<c.keyBenefits.length-1?"1px solid var(--border)":"none"}}>
                <div style={{width:4,height:4,borderRadius:"50%",background:"var(--text3)",flexShrink:0,marginTop:6}}/>
                <div style={{fontSize:13,color:"var(--text)",lineHeight:1.5}}>{b}</div>
              </div>
            ))}
            {c.bestFor?.length > 0 && (<>
              <div style={{fontSize:11,color:"var(--text3)",fontWeight:500,letterSpacing:".8px",textTransform:"uppercase",margin:"20px 0 10px"}}>Best for</div>
              {c.bestFor.map((b,i) => (
                <div key={i} style={{fontSize:13,color:"var(--text2)",padding:"6px 0"}}>{b}</div>
              ))}
            </>)}
            {c.notGoodFor?.length > 0 && (<>
              <div style={{fontSize:11,color:"var(--text3)",fontWeight:500,letterSpacing:".8px",textTransform:"uppercase",margin:"20px 0 10px"}}>Not ideal for</div>
              {c.notGoodFor.map((b,i) => (
                <div key={i} style={{fontSize:13,color:"var(--text2)",padding:"6px 0"}}>{b}</div>
              ))}
            </>)}
          </div>
        )}

        {/* ═══ ACTIVITY TAB ═══ */}
        {tab === "activity" && (
          <div className="ai" style={{paddingTop:16}}>
            <div style={{display:"flex",padding:"0 0 16px"}}>
              {[
                {label:"APR",value:c.apr?.split("-")[0]||"N/A"},
                {label:"Annual fee",value:c.annualFee>0?`$${c.annualFee}`:"$0"},
                {label:"Perks value",value:`$${c.perksValue}/yr`},
              ].map((s,i) => (
                <div key={i} style={{flex:1,textAlign:"center"}}>
                  <div style={{fontSize:17,fontWeight:500,color:"var(--text)",letterSpacing:"-.3px"}}>{s.value}</div>
                  <div style={{fontSize:10,color:"var(--text2)",marginTop:3}}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{fontSize:12,color:"var(--text2)",lineHeight:1.6,padding:"12px 0 20px",borderTop:"1px solid var(--border)"}}>
              Net annual value: <span style={{fontWeight:500,color:"var(--text)"}}>${c.perksValue - c.annualFee}/yr</span> after fee. {c.perksValue > c.annualFee ? "This card pays for itself." : "Consider whether the benefits justify the fee."}
            </div>
          </div>
        )}

        {/* Bottom actions */}
        <div style={{borderTop:"1px solid var(--border)",marginTop:20,paddingTop:16}}>
          <button onClick={()=>onToggleFreeze?.(c.id)} className="press spring-hover" style={{width:"100%",padding:"11px 0",borderRadius:8,border:"1px solid var(--border2)",background:"transparent",color:"var(--text)",fontSize:13,fontWeight:500,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6,marginBottom:8}}>
            <Icon name={c.isFrozen?"unlock":"lock"} size={14} strokeWidth={1.5}/> {c.isFrozen?"Unfreeze":"Freeze"} card
          </button>
          <div style={{textAlign:"center",marginTop:8}}>
            <button onClick={()=>onDelete?.(c.id)} style={{fontSize:12,color:"var(--text3)",background:"none",border:"none",cursor:"pointer"}}>Remove card</button>
          </div>
        </div>
      </div>
    </div>
  );
}
