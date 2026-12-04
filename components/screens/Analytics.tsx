"use client";
import { useState, useRef } from "react";
import { Icon } from "@/components/ui";
import { localDateKey, money, pct } from "@/lib/format";
import type { CreditCard, S, Txn, UserProfile } from "@/lib/types";

/* ============================================================
   AUTH SCREENS
   ============================================================ */

/* ============================================================
   SPENDING ANALYTICS SCREEN
   ============================================================ */
export function Analytics({ go, cards, profile, txns, onAddTxn, onDeleteTxn }: { go:(s:S)=>void; cards:CreditCard[]; profile:UserProfile; txns:Txn[]; onAddTxn:(cat:string,amount:number,desc:string,card:string,date:string)=>void; onDeleteTxn:(id:string)=>void }) {
  const CATS = [
    {label:"Dining",key:"dining",color:"#5B8DB8",icon:"dining"},
    {label:"Groceries",key:"groceries",color:"#5B9A6F",icon:"groceries"},
    {label:"Travel",key:"travel",color:"#C4875C",icon:"travel"},
    {label:"Gas",key:"gas",color:"#C4875C",icon:"gas"},
    {label:"Shopping",key:"shopping",color:"#8B7EB8",icon:"shopping"},
    {label:"Other",key:"other",color:"#94A3B8",icon:"other"},
  ];
  const [showAdd, setShowAdd] = useState(false);
  const [amt, setAmt] = useState(""); const [desc, setDesc] = useState(""); const [cat, setCat] = useState("dining"); const [card, setCard] = useState(cards[0]?.name||"");
  const [activeCat, setActiveCat] = useState<string|null>(null);
  const [period, setPeriod] = useState<"1M"|"3M"|"6M"|"1Y">("1M");
  const [hoverDay, setHoverDay] = useState<number|null>(null);
  const [hoverX, setHoverX] = useState(0);
  const chartRef = useRef<HTMLDivElement>(null);

  // Everything below is computed from the transactions the user logged.
  const DAYS = { "1M": 30, "3M": 90, "6M": 180, "1Y": 365 }[period];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const dayKey = (offset: number) => { const d = new Date(today); d.setDate(d.getDate() - offset); return localDateKey(d); };
  const startKey = dayKey(DAYS - 1), prevStartKey = dayKey(2 * DAYS - 1);
  const inPeriod = txns.filter(t => t.date && t.date >= startKey);
  const inPrevPeriod = txns.filter(t => t.date && t.date >= prevStartKey && t.date < startKey);
  const sum = (list: Txn[]) => list.reduce((s, t) => s + t.amount, 0);

  const usingEstimates = inPeriod.length === 0;
  const spending = profile.spending || {};
  const merged = CATS.map(c => {
    const val = usingEstimates
      ? Number((spending as any)[c.key] || 0)          // monthly estimate from onboarding
      : sum(inPeriod.filter(t => t.cat === c.key));
    return { ...c, val: Math.round(val * 100) / 100 };
  }).filter(c => c.val > 0).sort((a, b) => b.val - a.val);
  const displayTotal = Math.round((usingEstimates ? merged.reduce((s, c) => s + c.val, 0) : sum(inPeriod)) * 100) / 100;
  const prevTotal = sum(inPrevPeriod);
  const hasComparison = !usingEstimates && prevTotal > 0;
  const changePct = hasComparison ? Math.abs((displayTotal - prevTotal) / prevTotal * 100).toFixed(1) : "0";
  const isDown = displayTotal <= prevTotal;
  const periodLabel = { "1M": "30 days", "3M": "90 days", "6M": "6 months", "1Y": "12 months" }[period];
  const totalBal = cards.reduce((s,c)=>s+c.balance,0);
  const totalPts = cards.reduce((s,c)=>s+c.points,0);
  const totalLim = cards.reduce((s,c)=>s+c.limit,0);
  const util = totalLim > 0 ? Math.round(totalBal/totalLim*100) : 0;

  // Daily spending over the selected period
  const dailyData = Array.from({ length: DAYS }, (_, i) => {
    const offset = DAYS - 1 - i;
    const key = dayKey(offset);
    const d = new Date(today); d.setDate(d.getDate() - offset);
    const dayTxns = inPeriod.filter(t => t.date === key);
    return { day: i + 1, val: Math.round(sum(dayTxns) * 100) / 100, cat: dayTxns[0]?.cat || "other",
             label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) };
  });
  const axisLabels = [0, Math.floor(DAYS / 3), Math.floor((2 * DAYS) / 3), DAYS - 1].map(i => dailyData[i].label);

  // SVG chart path
  const maxVal = Math.max(...dailyData.map(d=>d.val), 1);
  const chartW = 640, chartH = 160;
  const points = dailyData.map((d,i) => ({x: (i/(dailyData.length-1))*chartW, y: chartH - (d.val/maxVal)*(chartH-20) - 10}));
  const linePath = points.map((p,i) => {
    if (i===0) return `M${p.x},${p.y}`;
    const prev = points[i-1];
    const cpx1 = prev.x + (p.x-prev.x)*0.4, cpx2 = prev.x + (p.x-prev.x)*0.6;
    return `C${cpx1},${prev.y} ${cpx2},${p.y} ${p.x},${p.y}`;
  }).join(" ");
  const areaPath = linePath + ` L${chartW},${chartH} L0,${chartH} Z`;

  // Bubble sizes — proportional to spending
  const maxCatVal = Math.max(...merged.map(m=>m.val), 1);
  const bubbleSize = (val:number) => Math.max(48, Math.round(90 * (val / maxCatVal)));

  const filteredTxns = (activeCat ? txns.filter(t=>t.cat===activeCat) : txns).slice().sort((a,b)=>(a.date||"")<(b.date||"")?-1:1);

  const handleChartHover = (e:React.MouseEvent) => {
    if (!chartRef.current) return;
    const rect = chartRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const pct = x / rect.width;
    const idx = Math.min(DAYS - 1, Math.max(0, Math.round(pct * (DAYS - 1))));
    setHoverDay(idx);
    setHoverX(x);
  };

  return (
    <div className="screen desktop-content screen-enter">
      <div className="px" style={{paddingTop:8}}>
        {/* Header */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
          <h1 style={{fontSize:24,fontWeight:500,color:"var(--text)",letterSpacing:"-.3px",margin:0}}>Insights</h1>
          <button onClick={()=>setShowAdd(true)} className="press spring-hover" style={{padding:"8px 16px",borderRadius:8,border:"1px solid var(--border2)",background:"transparent",color:"var(--text)",fontSize:12,fontWeight:500,cursor:"pointer"}}>+ Log</button>
        </div>

        {/* Hero number */}
        <div className="au">
          <div style={{display:"flex",alignItems:"baseline",gap:12,marginBottom:2}}>
            <span className="animate-number" style={{fontSize:44,fontWeight:500,color:"var(--text)",letterSpacing:"-2px",lineHeight:1}}>{money(displayTotal)}</span>
            {hasComparison && (
              <span style={{fontSize:13,fontWeight:500,color:isDown?"var(--green)":"var(--red)"}}>
                {isDown?"↓":"↑"} {changePct}%
              </span>
            )}
          </div>
          <div style={{fontSize:12,color:"var(--text2)",marginBottom:6}}>
            {usingEstimates
              ? <>Estimated monthly spending from your profile. Log transactions to see real totals.</>
              : hasComparison
                ? <>Logged in the last {periodLabel}: <span style={{fontWeight:500,color:"var(--text)"}}>{money(Math.abs(displayTotal-prevTotal))} {isDown?"less":"more"}</span> than the {periodLabel} before</>
                : <>Logged in the last {periodLabel}</>}
          </div>
        </div>

        {/* Period pills */}
        <div className="au d1" style={{display:"inline-flex",borderRadius:8,padding:3,border:"1px solid var(--border)",marginBottom:16,gap:2}}>
          {(["1M","3M","6M","1Y"] as const).map(p => (
            <button key={p} onClick={()=>setPeriod(p)} className="press" style={{
              padding:"6px 16px",borderRadius:6,border:"none",cursor:"pointer",fontSize:12,
              fontWeight:period===p?500:400,
              background:period===p?"var(--text)":"transparent",
              color:period===p?"var(--surface)":"var(--text2)",
              transition:"all .2s cubic-bezier(.22,1,.36,1)",
            }}>{p}</button>
          ))}
        </div>

        {/* Interactive area chart */}
        <div className="au d2" ref={chartRef} onMouseMove={handleChartHover} onMouseLeave={()=>setHoverDay(null)}
          style={{position:"relative",height:180,marginBottom:4,borderBottom:"1px solid var(--border)",overflow:"hidden",cursor:"crosshair"}}>
          
          {/* Hairline */}
          {hoverDay !== null && (
            <div style={{position:"absolute",top:0,bottom:0,left:hoverX,width:1,background:"var(--border2)",pointerEvents:"none",zIndex:1}}/>
          )}
          
          {/* Tooltip */}
          {hoverDay !== null && (
            <div style={{position:"absolute",top:16,left:Math.min(hoverX+10, 520),background:"var(--surface)",border:"1px solid var(--border2)",borderRadius:8,padding:"8px 12px",pointerEvents:"none",zIndex:2,boxShadow:"var(--shadow)"}}>
              <div style={{fontSize:12,fontWeight:500,color:"var(--text)"}}>{dailyData[hoverDay]?.label}</div>
              <div style={{fontSize:11,color:"var(--text2)",marginTop:2}}>{money(dailyData[hoverDay]?.val ?? 0)} spent</div>
            </div>
          )}
          
          {/* Dot on hover */}
          {hoverDay !== null && points[hoverDay] && (
            <div style={{position:"absolute",left:points[hoverDay].x-4,top:points[hoverDay].y-4,width:8,height:8,borderRadius:"50%",background:"#5B8DB8",border:"2px solid var(--surface)",pointerEvents:"none",zIndex:2,transition:"left .05s, top .05s"}}/>
          )}
          
          <svg viewBox={`0 0 ${chartW} ${chartH}`} preserveAspectRatio="none" style={{width:"100%",height:"100%"}}>
            <defs>
              <linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5B8DB8" stopOpacity=".18"/>
                <stop offset="100%" stopColor="#5B8DB8" stopOpacity=".01"/>
              </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#aGrad)" style={{animation:"fadeUp .8s ease both"}}/>
            <path d={linePath} fill="none" stroke="#5B8DB8" strokeWidth="2" strokeLinecap="round"/>
            <circle cx={points[points.length-1]?.x} cy={points[points.length-1]?.y} r="3.5" fill="#5B8DB8"/>
          </svg>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"var(--text3)",padding:"4px 0",marginBottom:4}}>
          {axisLabels.map((l, i) => <span key={i}>{l}</span>)}
        </div>

        {/* Category bubbles */}
        <div style={{fontSize:11,color:"var(--text3)",fontWeight:500,letterSpacing:".8px",textTransform:"uppercase",margin:"20px 0 10px"}}>Where your money goes</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,justifyContent:"center",padding:"8px 0 16px"}}>
          {merged.filter(m=>m.val>0).map((m,i) => {
            const sz = bubbleSize(m.val);
            const isActive = activeCat === m.key;
            const isDimmed = activeCat && !isActive;
            return (
              <div key={m.key} onClick={()=>setActiveCat(isActive?null:m.key)} className="press"
                style={{
                  width:sz,height:sz,borderRadius:"50%",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",
                  background:`${m.color}${isActive?"22":"12"}`,
                  cursor:"pointer",transition:"all .35s cubic-bezier(.22,1,.36,1)",
                  transform:isActive?"scale(1.12)":isDimmed?"scale(.85)":"scale(1)",
                  opacity:isDimmed?0.3:1,
                  animation:`popIn .4s cubic-bezier(.34,1.56,.64,1) ${i*0.08}s both`,
                }}>
                <div style={{fontSize:sz>60?13:11,fontWeight:500,color:m.color,letterSpacing:"-.3px"}}>{money(m.val)}</div>
                <div style={{fontSize:sz>60?10:8,fontWeight:500,color:m.color,opacity:.7}}>{m.label}</div>
              </div>
            );
          })}
        </div>

        {/* Key metrics */}
        <div className="au d3" style={{display:"flex",padding:"16px 0",borderTop:"1px solid var(--border)",borderBottom:"1px solid var(--border)",marginBottom:4}}>
          {[
            {label:"Utilization",value:`${util}%`,color:util<30?"var(--green)":util<50?"var(--amber)":"var(--red)"},
            {label:"Points earned",value:totalPts.toLocaleString(),color:"#5B8DB8"},
            {label:"Rewards value",value:`$${Math.round(totalPts*0.01)}`,color:"#5B9A6F"},
          ].map((m,i) => (
            <div key={i} style={{flex:1,textAlign:"center",borderRight:i<2?"1px solid var(--border)":"none"}}>
              <div style={{fontSize:18,fontWeight:500,color:m.color,letterSpacing:"-.3px"}}>{m.value}</div>
              <div style={{fontSize:10,color:"var(--text2)",marginTop:3}}>{m.label}</div>
            </div>
          ))}
        </div>

        {/* Transaction feed */}
        <div style={{fontSize:11,color:"var(--text3)",fontWeight:500,letterSpacing:".8px",textTransform:"uppercase",margin:"20px 0 10px"}}>
          {activeCat ? `${CATS.find(c=>c.key===activeCat)?.label||""} transactions` : "Recent activity"}
          {activeCat && <button onClick={()=>setActiveCat(null)} style={{fontSize:11,color:"var(--text2)",background:"none",border:"none",cursor:"pointer",marginLeft:8}}>Clear</button>}
        </div>
        
        {filteredTxns.length > 0 ? (
          <div>
            {filteredTxns.slice(-10).reverse().map((t,i) => {
              const catInfo = CATS.find(c=>c.key===t.cat);
              return (
                <div key={t.id} className="au" style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"11px 0",borderBottom:i<Math.min(filteredTxns.length,10)-1?"1px solid var(--border)":"none",cursor:"pointer",transition:"transform .2s",animationDelay:`${i*0.04}s`}}
                  onMouseEnter={e=>(e.currentTarget.style.transform="translateX(3px)")} onMouseLeave={e=>(e.currentTarget.style.transform="translateX(0)")}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:catInfo?.color||"var(--text3)",flexShrink:0}}/>
                    <div>
                      <div style={{fontSize:13,color:"var(--text)"}}>{t.desc||catInfo?.label}</div>
                      <div style={{fontSize:11,color:"var(--text2)"}}>{catInfo?.label} · {cards.find(c=>c.name===t.card)?.name||t.card||"Card"} · {t.date||"Today"}</div>
                    </div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:14,fontWeight:500,color:"var(--text)",letterSpacing:"-.3px"}}>{money(t.amount)}</div>
                    </div>
                    <button onClick={(e)=>{e.stopPropagation();onDeleteTxn(t.id)}} className="press" style={{background:"none",border:"none",cursor:"pointer",color:"var(--text3)",padding:2}}>
                      <Icon name="trash" size={12}/>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{textAlign:"center",padding:"32px 0"}}>
            <div style={{fontSize:14,fontWeight:500,color:"var(--text)",marginBottom:4}}>No transactions yet</div>
            <div style={{fontSize:12,color:"var(--text2)",marginBottom:12}}>Log your spending for better insights and predictions.</div>
            <button onClick={()=>setShowAdd(true)} className="press spring-hover" style={{padding:"9px 18px",borderRadius:8,border:"none",background:"var(--text)",color:"var(--surface)",fontSize:12,fontWeight:500,cursor:"pointer"}}>Log first transaction</button>
          </div>
        )}

        {/* Spending predictor */}
        {txns.length >= 3 && (
          <div style={{margin:"20px 0"}}>
            <div style={{fontSize:11,color:"var(--text3)",fontWeight:500,letterSpacing:".8px",textTransform:"uppercase",marginBottom:10}}>Predicted next month</div>
            <div style={{padding:"14px 16px",background:"var(--surface2)",borderRadius:10,border:"1px solid var(--border)"}}>
              {(() => {
                const catTotals: Record<string,number[]> = {};
                txns.forEach(t => { if (!catTotals[t.cat]) catTotals[t.cat] = []; catTotals[t.cat].push(t.amount); });
                const predictions = Object.entries(catTotals).map(([c, amounts]) => {
                  const avg = amounts.reduce((s,a)=>s+a,0) / amounts.length;
                  const trend = amounts.length > 1 ? (amounts[amounts.length-1] - amounts[0]) / amounts.length : 0;
                  const predicted = Math.max(0, Math.round(avg + trend));
                  const ci = CATS.find(cc => cc.key === c);
                  return { cat: c, label: ci?.label || c, color: ci?.color || "#94A3B8", predicted, trend };
                }).sort((a,b) => b.predicted - a.predicted);
                const totalPred = predictions.reduce((s,p)=>s+p.predicted,0);
                return (
                  <div>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:12}}>
                      <span style={{fontSize:12,color:"var(--text2)"}}>Estimate</span>
                      <span style={{fontSize:18,fontWeight:500,color:"var(--text)",letterSpacing:"-.5px"}}>${totalPred.toLocaleString()}</span>
                    </div>
                    {predictions.slice(0,4).map(p => (
                      <div key={p.cat} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0"}}>
                        <div style={{width:5,height:5,borderRadius:"50%",background:p.color}}/>
                        <span style={{fontSize:12,color:"var(--text)",flex:1}}>{p.label}</span>
                        <span style={{fontSize:12,fontWeight:500,color:"var(--text)"}}>${p.predicted}</span>
                        <span style={{fontSize:10,width:14,textAlign:"right",color:p.trend>5?"var(--red)":p.trend<-5?"var(--green)":"var(--text2)"}}>
                          {p.trend > 5 ? "↑" : p.trend < -5 ? "↓" : "→"}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Why card */}
        {merged.length > 1 && merged[0].val > 0 && (
          <div onClick={()=>go("chat")} className="press" style={{padding:"16px 18px",borderRadius:10,border:"1px solid var(--border)",marginTop:8,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",transition:"border-color .2s"}}
            onMouseEnter={e=>(e.currentTarget.style.borderColor="var(--border2)")} onMouseLeave={e=>(e.currentTarget.style.borderColor="var(--border)")}>
            <div>
              <div style={{fontSize:13,fontWeight:500,color:"var(--text)"}}>Why is {merged[0].label.toLowerCase()} your biggest expense?</div>
              <div style={{fontSize:11,color:"var(--text2)",marginTop:2}}>Ask the advisor to analyze your pattern</div>
            </div>
            <Icon name="arrow-right" size={16} color="var(--text2)"/>
          </div>
        )}

        {/* Add modal */}
        {showAdd && (
          <div style={{position:"fixed",inset:0,zIndex:10000,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,.4)",backdropFilter:"blur(4px)"}} onClick={()=>setShowAdd(false)}>
            <div onClick={e=>e.stopPropagation()} className="ap" style={{background:"var(--surface)",borderRadius:14,padding:"24px 22px",width:"90%",maxWidth:380,boxShadow:"var(--shadow-lg)"}}>
              <div style={{fontSize:17,fontWeight:500,color:"var(--text)",marginBottom:4}}>Log transaction</div>
              <div style={{fontSize:12,color:"var(--text2)",marginBottom:18}}>Track spending for better predictions</div>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <input className="field" type="number" placeholder="Amount" value={amt} onChange={e=>setAmt(e.target.value)}/>
                <input className="field" placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)}/>
                <select className="field" value={cat} onChange={e=>setCat(e.target.value)}>
                  {CATS.map(c=><option key={c.key} value={c.key}>{c.label}</option>)}
                </select>
                {cards.length>0 && <select className="field" value={card} onChange={e=>setCard(e.target.value)}>
                  {cards.map(c=><option key={c.id} value={c.name}>{c.name}</option>)}
                </select>}
                <button onClick={()=>{if(!amt)return;onAddTxn(cat,parseFloat(amt),desc,card,localDateKey());setAmt("");setDesc("");setShowAdd(false);}} className="press spring-hover" style={{padding:"12px 0",borderRadius:8,border:"none",background:"var(--text)",color:"var(--surface)",fontSize:13,fontWeight:500,cursor:"pointer",width:"100%"}}>Save</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
