"use client";
import { useState, useEffect, useCallback } from "react";
import { Icon, PageHead } from "@/components/ui";
import { featureImpacts, riskLevelFor, scoreProfile, whatIfScenarios } from "@/lib/creditModel";
import { f, pct } from "@/lib/format";
import { authFetch, supabase } from "@/lib/supabase";
import type { S, UserProfile } from "@/lib/types";

export function CreditOptimizer({go, profile}:{go:(s:S)=>void; profile:UserProfile}) {
  const [tab, setTab] = useState<"input"|"results"|"ai">("input");
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [aiResult, setAiResult] = useState<any>(null);
  const [liveScore, setLiveScore] = useState(700);
  const [history, setHistory] = useState<{score:number;date:string}[]>([]);
  const [p, setP] = useState({
    utilization: 0.35, age: 35, late30: 0, late60: 0, late90: 0,
    debtRatio: 0.4, income: 5000, openLoans: 8, realEstate: 1, dependents: 1,
  });




  useEffect(() => { setLiveScore(scoreProfile(p).score); }, [p]);


  /* ── Run Full Analysis ── */
  const runAnalysis = useCallback(() => {
    setLoading(true);
    setTimeout(() => {
      const { score, risk } = scoreProfile(p);
      const riskLevel = riskLevelFor(risk);
      const factors = featureImpacts(p);
      const scenarios = whatIfScenarios(p, score);


      setResult({ score, risk, riskLevel, factors, scenarios });
      setHistory(prev => {
        const newHistory = [...prev.slice(-19), { score, date: new Date().toLocaleTimeString(), fullDate: new Date().toISOString() }];
        // Persist to Supabase if user is logged in
        try {
          supabase.auth.getSession().then(({data:{session}}) => {
            if (session?.user?.id) {
              supabase.from("credit_scores").upsert({
                user_id: session.user.id,
                score,
                risk: risk.toFixed(4),
                profile_snapshot: JSON.stringify(p),
                created_at: new Date().toISOString(),
              }).then(() => {});
            }
          });
        } catch {}
        return newHistory;
      });
      setTab("results");
      setLoading(false);
    }, 800);
  }, [p]);

  /* ── AI-Powered Deep Analysis ── */
  const runAI = useCallback(async () => {
    if (!result) return;
    setAiLoading(true);
    setTab("ai");
    try {
      const res = await authFetch("/api/credit-analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: p }),
      });
      const data = await res.json();
      if (res.ok) setAiResult(data);
      else setAiResult({ error: data.error || "AI analysis failed" });
    } catch {
      setAiResult({ error: "Network error — check your connection" });
    }
    setAiLoading(false);
  }, [result, p]);

  const scoreColor = (s:number) => s >= 750 ? "#22c55e" : s >= 700 ? "#65a30d" : s >= 650 ? "#ca8a04" : s >= 600 ? "#ea580c" : "#ef4444";
  const scoreLabel = (s:number) => s >= 750 ? "Excellent" : s >= 700 ? "Good" : s >= 650 ? "Fair" : s >= 600 ? "Poor" : "Very Poor";
  const cardS:React.CSSProperties = { background:"var(--card)", borderRadius:"var(--radius)", padding:18, boxShadow:"var(--shadow)", border:"1px solid var(--border)", marginBottom:14 };
  const riskColors:{[k:string]:string} = { "Very Low":"#22c55e", "Low":"#65a30d", "Moderate":"#ca8a04", "High":"#ea580c", "Very High":"#ef4444" };

  // Hero score — linear scale, not speedometer
  const ScoreHero = ({score}:{score:number}) => {
    const pct = Math.max(0, Math.min(100, ((score - 300) / 550) * 100));
    return (
      <div style={{textAlign:"center",padding:"8px 0 16px"}}>
        <div className="score-entrance" style={{fontSize:48,fontWeight:600,color:scoreColor(score),letterSpacing:"-2px",lineHeight:1,transition:"color .4s"}}>{score}</div>
        <div style={{fontSize:14,fontWeight:600,color:scoreColor(score),marginTop:4,letterSpacing:".5px",textTransform:"uppercase",transition:"color .4s"}}>{scoreLabel(score)}</div>
        {history.length >= 2 && (() => {
          // real change since the previous analysis (not invented)
          const diff = history[history.length - 1].score - history[history.length - 2].score;
          return diff !== 0 ? (
            <div style={{fontSize:12,color:diff>0?"var(--green)":"var(--red)",marginTop:6,fontWeight:500}}>{diff>0?"+":""}{diff} since your last analysis</div>
          ) : null;
        })()}

        {/* Linear scale */}
        <div style={{position:"relative",margin:"20px auto 0",maxWidth:320}}>
          <div style={{height:4,borderRadius:2,background:"var(--border)",position:"relative",overflow:"visible"}}>
            <div style={{position:"absolute",left:0,top:0,height:"100%",width:`${pct}%`,borderRadius:2,
              background:`linear-gradient(90deg, #F87171 0%, #FBBF24 35%, #D4A847 55%, #34D399 80%)`,
              transition:"width .6s cubic-bezier(.4,0,.2,1)",boxShadow:`0 0 8px ${scoreColor(score)}30`}}/>
            <div className="marker-animate" style={{position:"absolute",left:`${pct}%`,top:-4,width:12,height:12,borderRadius:"50%",
              background:scoreColor(score),border:"2px solid var(--surface)",
              transition:"left .6s cubic-bezier(.4,0,.2,1)",
              boxShadow:`0 0 12px ${scoreColor(score)}40`}}/>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",marginTop:8}}>
            <span style={{fontSize:10,color:"var(--text3)"}}>300</span>
            <span style={{fontSize:10,color:"var(--text3)"}}>850</span>
          </div>
        </div>

        {/* Next milestone */}
        <div style={{marginTop:12,fontSize:12,color:"var(--text2)"}}>
          Next milestone: <span style={{fontWeight:600,color:"var(--text)"}}>760 · Excellent</span>
        </div>
      </div>
    );
  };

  // Mini sparkline for score history
  const Sparkline = ({data}:{data:{score:number}[]}) => {
    if (data.length < 2) return null;
    const min = Math.min(...data.map(d=>d.score)) - 10;
    const max = Math.max(...data.map(d=>d.score)) + 10;
    const w = 200, h = 40;
    const points = data.map((d,i) => `${(i/(data.length-1))*w},${h - ((d.score-min)/(max-min))*h}`).join(' ');
    return (
      <svg width={w} height={h} style={{display:"block",margin:"8px auto 0"}}>
        <polyline points={points} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        {data.map((d,i) => <circle key={i} cx={(i/(data.length-1))*w} cy={h - ((d.score-min)/(max-min))*h} r={3} fill={i===data.length-1?"var(--accent)":"var(--border)"}/>)}
      </svg>
    );
  };

  const sliders: {label:string; field:keyof typeof p; min:number; max:number; step:number; fmt:(v:number)=>string; warn?:(v:number)=>boolean; tip:string}[] = [
    { label:"Credit Utilization", field:"utilization", min:0, max:2, step:0.01, fmt:v=>`${(v*100).toFixed(0)}%`, warn:v=>v>0.3, tip:"Balance ÷ Credit Limit. Keep below 30%." },
    { label:"Age", field:"age", min:18, max:100, step:1, fmt:v=>`${v}`, tip:"Older age = lower risk in the model." },
    { label:"30-59 Days Late", field:"late30", min:0, max:13, step:1, fmt:v=>`${v}`, warn:v=>v>0, tip:"Times 30-59 days past due in last 2 years." },
    { label:"60-89 Days Late", field:"late60", min:0, max:8, step:1, fmt:v=>`${v}`, warn:v=>v>0, tip:"Times 60-89 days past due in the last 2 years." },
    { label:"90+ Days Late", field:"late90", min:0, max:13, step:1, fmt:v=>`${v}`, warn:v=>v>0, tip:"Times 90+ days late. Every late-payment type lowers the score." },
    { label:"Debt-to-Income", field:"debtRatio", min:0, max:5, step:0.01, fmt:v=>`${(v*100).toFixed(0)}%`, warn:v=>v>0.5, tip:"Monthly debt payments ÷ monthly income." },
    { label:"Monthly Income", field:"income", min:0, max:50000, step:100, fmt:v=>`$${v.toLocaleString()}`, tip:"Gross monthly income before taxes." },
    { label:"Open Credit Lines", field:"openLoans", min:0, max:40, step:1, fmt:v=>`${v}`, tip:"Total open loans and credit lines." },
    { label:"Real Estate Loans", field:"realEstate", min:0, max:10, step:1, fmt:v=>`${v}`, tip:"Mortgages and home equity lines." },
    { label:"Dependents", field:"dependents", min:0, max:10, step:1, fmt:v=>`${v}`, tip:"Number of dependents in household." },
  ];

  const tabs = [
    { id: "input" as const, label: "Profile", icon: "✏️" },
    { id: "results" as const, label: "Analysis", icon: "📊" },
    { id: "ai" as const, label: "AI Insights", icon: "🤖" },
  ];

  return (
    <div className="px" style={{paddingBottom:100}}>
      <PageHead title="Credit" sub="Score analysis and improvement"/>



      {/* Tab nav */}
      <div style={{display:"flex",gap:4,marginBottom:16,background:"var(--card)",borderRadius:10,padding:4,border:"1px solid var(--border)"}}>
        {tabs.map(t => (
          <button key={t.id} onClick={()=>{if(t.id==="results"&&!result)return;if(t.id==="ai"&&!result)return;setTab(t.id)}} className="press"
            style={{flex:1,padding:"9px 0",borderRadius:8,fontSize:12,fontWeight:tab===t.id?700:500,border:"none",
              background:tab===t.id?"var(--accent)":"transparent",color:tab===t.id?"white":"var(--text2)",
              cursor:t.id!=="input"&&!result?"not-allowed":"pointer",opacity:t.id!=="input"&&!result?0.4:1,
              transition:"all .2s",fontFamily:"var(--sans)"}}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ═══════════════ INPUT TAB ═══════════════ */}
      {tab === "input" && <>
        <div style={{...cardS, textAlign:"center"}}>
          <ScoreHero score={liveScore}/>
          <Sparkline data={history}/>
          {history.length > 0 && <div style={{fontSize:10,color:"var(--text2)",marginTop:4}}>Score history from this session</div>}
          <div style={{fontSize:11,color:"var(--text2)",marginTop:4}}>Adjust your profile below to see how changes affect your score</div>
        </div>

        <div style={cardS}>
          <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:4}}>Profile</div>
          
          {sliders.map(({label,field,min,max,step,fmt,warn,tip}) => (
            <div key={field} style={{marginBottom:14}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}>
                <span style={{fontSize:12,fontWeight:600,color:"var(--text)"}}>{label}</span>
                <span style={{fontSize:13,fontWeight:700,color:warn?.(p[field])?"var(--red)":"var(--accent)",fontFamily:"var(--mono,monospace)"}}>{fmt(p[field])}</span>
              </div>
              <input type="range" min={min} max={max} step={step} value={p[field]}
                onChange={e => setP(prev => ({...prev, [field]: parseFloat(e.target.value)}))}
                style={{width:"100%",accentColor:warn?.(p[field])?"var(--red)":"var(--accent)",height:6}} />
              <div style={{fontSize:10,color:"var(--text2)",marginTop:1}}>{tip}</div>
            </div>
          ))}
        </div>

        <button onClick={runAnalysis} disabled={loading} className="press spring-hover" style={{
          width:"100%",padding:"15px 0",borderRadius:12,border:"none",cursor:"pointer",
          background:loading?"var(--border2)":"var(--accent)",color:"white",
          fontSize:15,fontWeight:700,boxShadow:"0 4px 14px rgba(212,168,71,.2)",
          fontFamily:"var(--sans)",
        }}>
          {loading ? "Analyzing..." : "Run Analysis"}
        </button>
      </>}

      {/* ═══════════════ RESULTS TAB ═══════════════ */}
      {tab === "results" && result && <>
        {/* Score card */}
        <div style={{...cardS, textAlign:"center"}}>
          <ScoreHero score={result.score}/>
          <div style={{display:"flex",justifyContent:"center",gap:20,marginTop:8,flexWrap:"wrap"}}>
            {[
              {label:"Risk Level",value:result.riskLevel,color:riskColors[result.riskLevel]||"var(--text)"},
              {label:"Default Prob",value:`${(result.risk*100).toFixed(1)}%`,color:"var(--text)"},
              {label:"Model",value:"Logistic regression",color:"var(--accent)"},
            ].map((m,i) => (
              <div key={i}>
                <div style={{fontSize:9,color:"var(--text2)",textTransform:"uppercase",letterSpacing:.8,fontWeight:600}}>{m.label}</div>
                <div style={{fontSize:14,fontWeight:700,color:m.color,marginTop:2}}>{m.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Factor impact breakdown */}
        <div style={cardS}>
          <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:2}}>Factor Breakdown</div>
          <div style={{fontSize:11,color:"var(--text2)",marginBottom:14}}>How each factor affects your score</div>
          {result.factors.map((f:any, i:number) => {
            const maxImp = Math.max(...result.factors.map((x:any)=>Math.abs(x.impact)), 1);
            const pct = Math.min(Math.abs(f.impact)/maxImp*100, 100);
            const hurts = f.impact > 0;
            return (
              <div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 0",borderBottom:i<result.factors.length-1?"1px solid var(--border)":"none"}}>
                <span style={{width:22,textAlign:"center",flexShrink:0,color:"var(--text2)",display:"flex",alignItems:"center",justifyContent:"center"}}><Icon name={f.icon} size={13}/></span>
                <div style={{width:110,fontSize:11,color:"var(--text)",fontWeight:500,flexShrink:0}}>{f.feature}</div>
                <div style={{flex:1,height:8,background:"var(--border)",borderRadius:4,overflow:"hidden",position:"relative"}}>
                  <div style={{position:"absolute",left:"50%",top:-1,width:1,height:10,background:"var(--text2)",opacity:.3}}/>
                  <div style={{position:"absolute",...(hurts?{left:"50%"}:{right:"50%"}),top:0,height:"100%",
                    width:`${pct/2}%`,background:hurts?"#ef4444":"#22c55e",borderRadius:4,
                    transition:"width .5s cubic-bezier(.4,0,.2,1)",
                    boxShadow:hurts?"0 0 6px rgba(239,68,68,.3)":"0 0 6px rgba(34,197,94,.3)"}}/>
                </div>
                <span style={{fontSize:11,color:"var(--text2)",width:55,textAlign:"right",flexShrink:0,fontFamily:"var(--mono,monospace)"}}>{f.value}</span>
                <span style={{fontSize:10,fontWeight:700,color:hurts?"#ef4444":"#22c55e",width:16,textAlign:"center"}}>{hurts?"↓":"↑"}</span>
              </div>
            );
          })}
        </div>

        {/* Counterfactual scenarios */}
        {result.scenarios.length > 0 && (
          <div style={cardS}>
            <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:2}}>What-If Scenarios</div>
            <div style={{fontSize:11,color:"var(--text2)",marginBottom:12}}>Counterfactual analysis — how specific changes affect your score</div>
            {result.scenarios.map((s:any, i:number) => (
              <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 0",borderBottom:i<result.scenarios.length-1?"1px solid var(--border)":"none"}}>
                <div style={{display:"flex",alignItems:"center",gap:8,flex:1}}>
                  <span style={{width:20,height:20,borderRadius:6,background:"var(--accentbg)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Icon name="trending-up" size={11} color="var(--accent)"/></span>
                  <div>
                    <div style={{fontSize:12,fontWeight:600,color:"var(--text)"}}>{s.label}</div>
                    <div style={{fontSize:11,color:"var(--text2)",marginTop:1}}>{s.current} → {s.improved}</div>
                  </div>
                </div>
                <div style={{background:"rgba(34,197,94,.1)",color:"#22c55e",padding:"5px 12px",borderRadius:8,fontSize:14,fontWeight:700,flexShrink:0}}>+{s.gain}</div>
              </div>
            ))}
          </div>
        )}

        {/* AI Analysis button */}
        <button onClick={runAI} disabled={aiLoading} className="press spring-hover" style={{
          width:"100%",padding:"15px 0",borderRadius:12,border:"none",cursor:"pointer",
          background:aiLoading?"var(--border2)":"var(--accent2)",color:"white",
          fontSize:15,fontWeight:700,boxShadow:"0 4px 14px rgba(212,168,71,.15)",
          fontFamily:"var(--sans)",marginBottom:10,
        }}>
          {aiLoading ? "Generating insights..." : "Get AI Insights"}
        </button>

        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>setTab("input")} className="btn-ghost press" style={{flex:1,padding:"12px 0",fontSize:13,fontWeight:600,fontFamily:"var(--sans)"}}>← Adjust Profile</button>
          <button onClick={()=>{
            const w = window.open("","_blank");
            if (!w) return;
            const factors_html = result.factors.map((f:any) => 
              "<div style=\"display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f0f0f0\"><span>" + f.icon + " " + f.feature + "</span><span style=\"color:" + (f.impact>0?"#ef4444":"#22c55e") + ";font-weight:600\">" + f.value + " (" + (f.impact>0?"↓":"↑") + " score)</span></div>"
            ).join("");
            const scenarios_html = result.scenarios.map((s:any) =>
              "<div style=\"display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f0f0f0\"><span>" + s.icon + " " + s.label + " (" + s.current + " → " + s.improved + ")</span><span style=\"color:#22c55e;font-weight:700\">+" + s.gain + " pts</span></div>"
            ).join("");
            let ai_html = "";
            if (aiResult && !aiResult.error) {
              ai_html = "<h2>AI-Powered Recommendations</h2><p style=\"font-size:13px;line-height:1.6\">" + (aiResult.summary||"") + "</p>";
              if (aiResult.recommendations) {
                ai_html += aiResult.recommendations.map((r:any) => "<div style=\"margin:12px 0;padding:12px;border-left:3px solid " + (r.priority==="HIGH"?"#ef4444":r.priority==="MEDIUM"?"#f59e0b":"#22c55e") + ";background:#fafafa;border-radius:0 8px 8px 0\"><strong>[" + r.priority + "] " + r.title + "</strong><br/><span style=\"font-size:12px;color:#666\">" + r.why + "</span></div>").join("");
              }
              if (aiResult.three_month_plan) ai_html += "<h2>3-Month Action Plan</h2><p style=\"font-size:13px;line-height:1.6;white-space:pre-line\">" + aiResult.three_month_plan + "</p>";
            }
            const html = "<!DOCTYPE html><html><head><title>Credit Analysis Report</title><style>body{font-family:system-ui,sans-serif;max-width:700px;margin:40px auto;padding:20px;color:#1a1a2e}h1{font-size:28px}h2{font-size:18px;color:#2563eb;margin-top:28px;border-bottom:2px solid #e5e7eb;padding-bottom:6px}.footer{margin-top:40px;padding-top:16px;border-top:2px solid #e5e7eb;font-size:11px;color:#999;text-align:center}@media print{body{margin:20px}}</style></head><body>"
              + "<h1>Credit Score Analysis Report</h1>"
              + "<p style=\"color:#666\">Generated by WiseCard · " + new Date().toLocaleDateString() + " · Logistic regression trained on 150K records (AUC 0.84)</p>"
              + "<div style=\"font-size:64px;font-weight:800;text-align:center;margin:20px 0;color:" + scoreColor(result.score) + "\">" + result.score + "</div>"
              + "<div style=\"text-align:center;font-size:16px;font-weight:600;color:" + scoreColor(result.score) + "\">" + scoreLabel(result.score) + "</div>"
              + "<div style=\"text-align:center;margin:16px 0\"><span style=\"margin:0 16px\"><strong>" + result.riskLevel + "</strong><br/>Risk Level</span><span style=\"margin:0 16px\"><strong>" + (result.risk*100).toFixed(1) + "%</strong><br/>Default Prob</span></div>"
              + "<h2>Factor Impact</h2>" + factors_html
              + "<h2>What-If Scenarios</h2>" + scenarios_html
              + "<h2>Profile</h2><table style=\"width:100%;font-size:13px\">"
              + "<tr><td>Utilization</td><td style=\"text-align:right\">" + (p.utilization*100).toFixed(0) + "%</td></tr>"
              + "<tr><td>Age</td><td style=\"text-align:right\">" + p.age + "</td></tr>"
              + "<tr><td>Late (30/60/90+)</td><td style=\"text-align:right\">" + p.late30 + "/" + p.late60 + "/" + p.late90 + "</td></tr>"
              + "<tr><td>Debt Ratio</td><td style=\"text-align:right\">" + (p.debtRatio*100).toFixed(0) + "%</td></tr>"
              + "<tr><td>Income</td><td style=\"text-align:right\">$" + p.income.toLocaleString() + "</td></tr>"
              + "</table>" + ai_html
              + "<div class=\"footer\">WiseCard · Kaggle 150K profiles · Logistic regression · Penn State IST 495</div>"
              + "</body></html>";
            w.document.write(html);
            w.document.close();
            setTimeout(() => w.print(), 500);
          }} className="btn-ghost press" style={{flex:1,padding:"12px 0",fontSize:13,fontWeight:600,fontFamily:"var(--sans)",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
            📄 Export PDF
          </button>
        </div>
      </>}

      {/* ═══════════════ AI TAB ═══════════════ */}
      {tab === "ai" && <>
        {aiLoading && (
          <div style={{...cardS, textAlign:"center",padding:40}}>
            <div style={{width:40,height:40,borderRadius:"50%",border:"3px solid var(--border)",borderTopColor:"var(--accent)",animation:"spin .8s linear infinite",margin:"0 auto 16px"}}/>
            <div style={{fontSize:14,fontWeight:600,color:"var(--text)"}}>Claude is analyzing your credit profile...</div>
            <div style={{fontSize:12,color:"var(--text2)",marginTop:6}}>Turning your model results into a personal plan</div>
          </div>
        )}

        {aiResult && !aiResult.error && !aiLoading && <>
          {/* AI Summary */}
          <div style={{...cardS, background:"linear-gradient(135deg, rgba(124,58,237,.06), rgba(236,72,153,.04))", border:"1px solid rgba(124,58,237,.12)"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <span style={{color:"var(--accent)",display:"flex"}}><Icon name="cpu" size={18}/></span>
              <span style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>AI Assessment</span>
              <span style={{fontSize:9,padding:"2px 6px",borderRadius:4,background:"var(--accentbg)",color:"var(--accent)",fontWeight:600}}>AI</span>
            </div>
            <p style={{fontSize:13,color:"var(--text)",lineHeight:1.6,margin:0}}>{aiResult.summary}</p>
          </div>

          {/* AI Recommendations */}
          {aiResult.recommendations?.map((r:any, i:number) => (
            <div key={i} style={{...cardS,
              borderLeft:`3px solid ${r.priority==="HIGH"?"#ef4444":r.priority==="MEDIUM"?"#f59e0b":"#22c55e"}`}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6,flexWrap:"wrap"}}>
                <span style={{fontSize:9,fontWeight:700,padding:"2px 7px",borderRadius:5,letterSpacing:.5,
                  background:r.priority==="HIGH"?"#ef4444":r.priority==="MEDIUM"?"#f59e0b":"#22c55e",color:"white"}}>{r.priority}</span>
                <span style={{fontSize:13,fontWeight:700,color:"var(--text)",flex:1}}>{r.title}</span>
              </div>
              {r.impact && <div style={{fontSize:11,color:"var(--accent)",fontWeight:600,marginBottom:4}}>Expected impact: {r.impact}</div>}
              <p style={{fontSize:11,color:"var(--text2)",margin:"0 0 8px",lineHeight:1.5}}>{r.why}</p>
              {r.steps?.map((step:string, j:number) => (
                <div key={j} style={{display:"flex",alignItems:"flex-start",gap:6,marginBottom:3}}>
                  <span style={{fontSize:10,color:"var(--accent)",marginTop:1,flexShrink:0,fontWeight:700}}>{j+1}.</span>
                  <span style={{fontSize:11,color:"var(--text)"}}>{step}</span>
                </div>
              ))}
              {r.timeframe && <div style={{fontSize:10,color:"var(--text2)",marginTop:6,fontStyle:"italic"}}>⏱ {r.timeframe}</div>}
            </div>
          ))}

          {/* Insights */}
          {aiResult.insights?.length > 0 && (
            <div style={cardS}>
              <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:10}}>Key Insights</div>
              {aiResult.insights.map((insight:string, i:number) => (
                <div key={i} style={{fontSize:12,color:"var(--text)",padding:"8px 12px",background:"rgba(37,99,235,.04)",borderRadius:8,marginBottom:6,lineHeight:1.5,borderLeft:"2px solid var(--accent)"}}>
                  {insight}
                </div>
              ))}
            </div>
          )}

          {/* 3-Month Plan */}
          {aiResult.three_month_plan && (
            <div style={{...cardS, background:"rgba(34,197,94,.03)", border:"1px solid rgba(34,197,94,.15)"}}>
              <div style={{fontSize:14,fontWeight:700,color:"var(--text)",marginBottom:8}}>3-Month Action Plan</div>
              <p style={{fontSize:12,color:"var(--text)",lineHeight:1.7,margin:0,whiteSpace:"pre-line"}}>{aiResult.three_month_plan}</p>
            </div>
          )}
        </>}

        {aiResult?.error && !aiLoading && (
          <div style={{...cardS, background:"rgba(239,68,68,.05)", border:"1px solid rgba(239,68,68,.15)"}}>
            <div style={{fontSize:13,fontWeight:600,color:"var(--red)",marginBottom:4}}>AI Analysis Unavailable</div>
            <p style={{fontSize:12,color:"var(--text2)",margin:0}}>{aiResult.error}</p>
            <p style={{fontSize:11,color:"var(--text2)",margin:"8px 0 0"}}>The score and factor breakdown on the Results tab still work. They run in your browser using the trained model.</p>
          </div>
        )}

        <div style={{display:"flex",gap:8,marginTop:4}}>
          <button onClick={()=>setTab("results")} className="btn-ghost press" style={{flex:1,padding:"12px 0",fontSize:13,fontWeight:600,fontFamily:"var(--sans)"}}>← Results</button>
          <button onClick={()=>setTab("input")} className="btn-ghost press" style={{flex:1,padding:"12px 0",fontSize:13,fontWeight:600,fontFamily:"var(--sans)"}}>✏️ Edit Profile</button>
        </div>
      </>}

      {/* Footer */}
      <div style={{textAlign:"center",marginTop:20,padding:"12px 0"}}>
        <div style={{fontSize:10,color:"var(--text3)",lineHeight:1.5}}>
          Score from a logistic regression trained on 150,000 consumer credit records. An estimate, not a FICO score.
        </div>
      </div>
    </div>
  );
}
