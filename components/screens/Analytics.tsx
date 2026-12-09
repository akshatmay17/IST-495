"use client";

// components/screens/Analytics.tsx -- the Insights screen (spending).
// The user logs purchases ("Log purchase"); this screen then shows total
// spending for the chosen period with the change from the period before, a
// daily spending chart with hover details, a category breakdown bar, the
// purchase list and a simple next-month prediction. Before any purchases are
// logged, the onboarding spending estimates are shown and labelled as such.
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
  // Spending categories with their label, icon and chart color.
  const CATS = [
    {label:"Dining",key:"dining",color:"#FF9500",icon:"dining"},
    {label:"Groceries",key:"groceries",color:"#34C759",icon:"groceries"},
    {label:"Travel",key:"travel",color:"#0A84FF",icon:"travel"},
    {label:"Gas",key:"gas",color:"#5AC8FA",icon:"gas"},
    {label:"Shopping",key:"shopping",color:"#FF2D55",icon:"shopping"},
    {label:"Other",key:"other",color:"#8E8E93",icon:"other"},
  ];
  // "Log purchase" form state: amount, description, category and card.
  const [showAdd, setShowAdd] = useState(false);
  const [amt, setAmt] = useState(""); const [desc, setDesc] = useState(""); const [cat, setCat] = useState("dining"); const [card, setCard] = useState(cards[0]?.name||"");
  // Selected category filter, chosen period, and chart hover position.
  const [activeCat, setActiveCat] = useState<string|null>(null);
  const [period, setPeriod] = useState<"1M"|"3M"|"6M"|"1Y">("1M");
  const [hoverDay, setHoverDay] = useState<number|null>(null);
  const [hoverX, setHoverX] = useState(0);
  const chartRef = useRef<HTMLDivElement>(null);

  // Everything below is computed from the transactions the user logged.
  // Dates are compared as "YYYY-MM-DD" strings in the user's own timezone
  // (localDateKey in lib/format.ts); such strings sort in date order.
  const DAYS = { "1M": 30, "3M": 90, "6M": 180, "1Y": 365 }[period];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const dayKey = (offset: number) => { const d = new Date(today); d.setDate(d.getDate() - offset); return localDateKey(d); };
  const startKey = dayKey(DAYS - 1), prevStartKey = dayKey(2 * DAYS - 1);
  const inPeriod = txns.filter(t => t.date && t.date >= startKey);
  const inPrevPeriod = txns.filter(t => t.date && t.date >= prevStartKey && t.date < startKey);
  const sum = (list: Txn[]) => list.reduce((s, t) => s + t.amount, 0);

  // No purchases logged in this period: fall back to the onboarding estimates.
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
  // Percent change versus the previous period of the same length.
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
  // Scale each day to chart coordinates. SVG's y axis points down, so larger
  // amounts get smaller y values.
  const points = dailyData.map((d,i) => ({x: (i/(dailyData.length-1))*chartW, y: chartH - (d.val/maxVal)*(chartH-20) - 10}));
  // A smooth curve through the points (cubic Bezier segments), and the same
  // path closed along the bottom to fill the area underneath.
  const linePath = points.map((p,i) => {
    if (i===0) return `M${p.x},${p.y}`;
    const prev = points[i-1];
    const cpx1 = prev.x + (p.x-prev.x)*0.4, cpx2 = prev.x + (p.x-prev.x)*0.6;
    return `C${cpx1},${prev.y} ${cpx2},${p.y} ${p.x},${p.y}`;
  }).join(" ");
  const areaPath = linePath + ` L${chartW},${chartH} L0,${chartH} Z`;

  // Bubble sizes — proportional to spending

  const filteredTxns = (activeCat ? txns.filter(t=>t.cat===activeCat) : txns).slice().sort((a,b)=>(a.date||"")<(b.date||"")?-1:1);

  // Turn the mouse position into the nearest day for the tooltip.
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
          <h1 style={{fontSize:34,fontWeight:700,color:"var(--text)",letterSpacing:"-.022em",lineHeight:1.12,margin:0}}>Insights</h1>
          <button onClick={()=>setShowAdd(true)} className="btn-gold" style={{padding:"8px 16px",fontSize:14}}>Log purchase</button>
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
        <div className="au d1" role="tablist" style={{display:"inline-flex",borderRadius:9,padding:2,background:"rgba(118,118,128,.12)",margin:"10px 0 16px",gap:2}}>
          {(["1M","3M","6M","1Y"] as const).map(p => (
            <button key={p} role="tab" aria-selected={period===p} onClick={()=>setPeriod(p)} style={{
              padding:"6px 18px",borderRadius:7,border:"none",cursor:"pointer",fontSize:13,
              fontWeight:period===p?600:500,
              background:period===p?"var(--surface)":"transparent",
              color:"var(--text)",
              boxShadow:period===p?"0 3px 8px rgba(0,0,0,.12), 0 3px 1px rgba(0,0,0,.04)":"none",
              transition:"background .25s var(--ease), box-shadow .25s var(--ease)",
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
            <div style={{position:"absolute",left:points[hoverDay].x-4,top:points[hoverDay].y-4,width:8,height:8,borderRadius:"50%",background:"var(--accent)",border:"2px solid var(--surface)",pointerEvents:"none",zIndex:2,transition:"left .05s, top .05s"}}/>
          )}
          
          <svg viewBox={`0 0 ${chartW} ${chartH}`} preserveAspectRatio="none" style={{width:"100%",height:"100%"}}>
            <defs>
              <linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity=".18"/>
                <stop offset="100%" stopColor="var(--accent)" stopOpacity=".01"/>
              </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#aGrad)" style={{animation:"fadeUp .8s ease both"}}/>
            <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round"/>
            <circle cx={points[points.length-1]?.x} cy={points[points.length-1]?.y} r="3.5" fill="var(--accent)"/>
          </svg>
        </div>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"var(--text3)",padding:"4px 0",marginBottom:4}}>
          {axisLabels.map((l, i) => <span key={i}>{l}</span>)}
        </div>

        {/* Spending by category -- one segmented bar, like Apple Card */}
        {merged.length > 0 && (
          <div className="card-surface au d2" style={{padding:"20px 22px",margin:"24px 0 16px"}}>
            <h2 style={{fontSize:20,fontWeight:700,color:"var(--text)",marginBottom:14}}>Spending by category</h2>
            <div style={{display:"flex",height:10,borderRadius:5,overflow:"hidden",gap:2,marginBottom:14}} aria-hidden="true">
              {merged.map(m => (
                <div key={m.key} style={{flex:m.val,background:m.color,opacity:activeCat && activeCat!==m.key ? .25 : 1,transition:"opacity .3s var(--ease)"}}/>
              ))}
            </div>
            {merged.map((m,i) => {
              const isActive = activeCat === m.key;
              return (
                <button key={m.key} onClick={()=>setActiveCat(isActive?null:m.key)} aria-pressed={isActive}
                  style={{display:"flex",alignItems:"center",gap:12,width:"100%",padding:"10px 0",background:"none",border:"none",
                    borderTop:i>0?"1px solid var(--border)":"none",cursor:"pointer",textAlign:"left",color:"var(--text)",
                    opacity:activeCat && !isActive ? .45 : 1,transition:"opacity .25s var(--ease)"}}>
                  <span style={{width:10,height:10,borderRadius:"50%",background:m.color,flexShrink:0}}/>
                  <span style={{flex:1,fontSize:15,fontWeight:isActive?600:400}}>{m.label}</span>
                  <span style={{fontSize:13,color:"var(--text2)",width:44,textAlign:"right"}}>{displayTotal>0?Math.round(m.val/displayTotal*100):0}%</span>
                  <span style={{fontSize:15,fontWeight:500,width:90,textAlign:"right"}}>{money(m.val)}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Key metrics */}
        <div className="card-surface au d3" style={{display:"flex",padding:"18px 0",marginBottom:8}}>
          {[
            {label:"Utilization",value:`${util}%`,color:util<30?"var(--text)":util<50?"var(--amber)":"var(--red)"},
            {label:"Points earned",value:totalPts.toLocaleString(),color:"var(--text)"},
            {label:"Est. rewards value",value:`$${Math.round(totalPts*0.01).toLocaleString()}`,color:"var(--text)"},
          ].map((m,i) => (
            <div key={i} style={{flex:1,textAlign:"center",borderRight:i<2?"1px solid var(--border)":"none"}}>
              <div style={{fontSize:22,fontWeight:600,color:m.color,letterSpacing:"-.02em"}}>{m.value}</div>
              <div style={{fontSize:13,color:"var(--text2)",marginTop:2}}>{m.label}</div>
            </div>
          ))}
        </div>

        {/* Transaction feed */}
        <div style={{fontSize:20,color:"var(--text)",fontWeight:700,letterSpacing:"-.02em",margin:"28px 0 12px"}}>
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
            <button onClick={()=>setShowAdd(true)} className="btn-gold" style={{padding:"10px 20px",fontSize:15}}>Log your first purchase</button>
          </div>
        )}

        {/* Spending predictor */}
        {txns.length >= 3 && (
          <div style={{margin:"20px 0"}}>
            <div style={{fontSize:20,color:"var(--text)",fontWeight:700,letterSpacing:"-.02em",marginBottom:12}}>Predicted next month</div>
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
