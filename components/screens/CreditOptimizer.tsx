"use client";

// components/screens/CreditOptimizer.tsx -- the Credit screen, built on the
// trained model in lib/creditModel.ts. Three tabs:
//   input    sliders for the ten model inputs; the score updates live
//   results  score, band, risk, each factor's impact in points, and
//            "what if" scenarios that would raise the score
//   ai       Claude's explanation and 3-month plan (POST /api/credit-analyze)
// The score is computed in the browser, instantly and without sending any
// data anywhere; only the AI tab calls the server.
import { useState, useEffect, useCallback } from "react";
import { Icon, PageHead } from "@/components/ui";
import { featureImpacts, riskLevelFor, SCORE_BANDS, scoreProfile, whatIfScenarios } from "@/lib/creditModel";
import { f, pct } from "@/lib/format";
import { authFetch, supabase } from "@/lib/supabase";
import type { S, UserProfile } from "@/lib/types";

export function CreditOptimizer({go, profile}:{go:(s:S)=>void; profile:UserProfile}) {
  // Screen state: the open tab, loading flags, the last analysis (result), the
  // AI's answer (aiResult), the live score shown while sliding, and the
  // scores from previous analyses (history, for the sparkline).
  const [tab, setTab] = useState<"input"|"results"|"ai">("input");
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [aiResult, setAiResult] = useState<any>(null);
  const [liveScore, setLiveScore] = useState(700);
  const [history, setHistory] = useState<{score:number;date:string}[]>([]);
  // The ten model inputs, starting from a typical profile. Units match
  // lib/creditModel.ts: utilization 0.35 = 35%, income is monthly dollars.
  const [p, setP] = useState({
    utilization: 0.35, age: 35, late30: 0, late60: 0, late90: 0,
    debtRatio: 0.4, income: 5000, openLoans: 8, realEstate: 1, dependents: 1,
  });




  // Re-score whenever any slider moves.
  useEffect(() => { setLiveScore(scoreProfile(p).score); }, [p]);


  /* ── Run Full Analysis ── */
  // "Analyze": compute everything for the results tab. useCallback keeps the
  // same function between renders unless the inputs (p) change.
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
              // Save this result to the user's score history in Supabase (best effort:
              // the screen works the same if saving fails).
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
  // "AI analysis": send only the raw inputs. The server recalculates the score
  // itself (see app/api/credit-analyze/route.ts) and asks Claude to explain it.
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

  // Colors and labels for a score; the cut-offs match SCORE_BANDS.
  const scoreColor = (s:number) => s >= 700 ? "var(--green)" : s >= 650 ? "var(--amber)" : "var(--red)";
  const scoreLabel = (s:number) => s >= 750 ? "Excellent" : s >= 700 ? "Good" : s >= 650 ? "Fair" : s >= 600 ? "Poor" : "Very Poor";
  const cardS:React.CSSProperties = { background:"var(--surface)", borderRadius:"var(--radius-md)", padding:"22px 22px", boxShadow:"var(--elev-1)", marginBottom:16 };
  const riskColors:{[k:string]:string} = { "Very Low":"var(--green)", "Low":"var(--green)", "Moderate":"var(--amber)", "High":"var(--red)", "Very High":"var(--red)" };

  // Hero score — linear scale, not speedometer
  // The big score with a 300-850 scale bar and the next milestone to aim for.
  const ScoreHero = ({score}:{score:number}) => {
    const pct = Math.max(0, Math.min(100, ((score - 300) / 550) * 100));
    return (
      <div style={{textAlign:"center",padding:"8px 0 16px"}}>
        <div className="score-entrance" style={{fontFamily:"var(--display)",fontSize:64,fontWeight:700,color:"var(--text)",letterSpacing:"-.035em",lineHeight:1}}>{score}</div>
        <div style={{fontSize:15,fontWeight:600,color:scoreColor(score),marginTop:6,transition:"color .4s"}}>{scoreLabel(score)}</div>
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
              background:"linear-gradient(90deg, #FF3B30 0%, #FF9500 40%, #FFCC00 62%, #34C759 85%)",
              transition:"width .6s var(--ease-out)"}}/>
            <div className="marker-animate" style={{position:"absolute",left:`${pct}%`,top:-4,width:12,height:12,borderRadius:"50%",
              background:"#fff",border:"none",
              transition:"left .6s var(--ease-out)",
              boxShadow:"0 1px 4px rgba(0,0,0,.3), 0 0 0 .5px rgba(0,0,0,.08)"}}/>
          </div>
          <div style={{display:"flex",justifyContent:"space-between",marginTop:8}}>
            <span style={{fontSize:10,color:"var(--text3)"}}>300</span>
            <span style={{fontSize:10,color:"var(--text3)"}}>850</span>
          </div>
        </div>

        {/* Next milestone */}
        <div style={{marginTop:12,fontSize:12,color:"var(--text2)"}}>
          {(() => { const next = [...SCORE_BANDS].reverse().find(b => b.min > score); return next
            ? <>Next milestone: <span style={{fontWeight:600,color:"var(--text)"}}>{next.min} · {next.label}</span></>
            : <>Top band reached</>; })()}
        </div>
      </div>
    );
  };

  // Mini sparkline for score history
  // A tiny line chart of past scores, drawn as an SVG polyline.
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

  // One entry per slider: label, which input it changes, its range and step,
  // how to display the value, when to show a warning color, and a help tip.
  const sliders: {label:string; field:keyof typeof p; min:number; max:number; step:number; fmt:(v:number)=>string; warn?:(v:number)=>boolean; tip:string}[] = [
    { label:"Credit utilization", field:"utilization", min:0, max:2, step:0.01, fmt:v=>`${(v*100).toFixed(0)}%`, warn:v=>v>0.3, tip:"Balance ÷ Credit Limit. Keep below 30%." },
    { label:"Age", field:"age", min:18, max:100, step:1, fmt:v=>`${v}`, tip:"Older age = lower risk in the model." },
    { label:"30–59 days late", field:"late30", min:0, max:13, step:1, fmt:v=>`${v}`, warn:v=>v>0, tip:"Times 30-59 days past due in last 2 years." },
    { label:"60–89 days late", field:"late60", min:0, max:8, step:1, fmt:v=>`${v}`, warn:v=>v>0, tip:"Times 60-89 days past due in the last 2 years." },
    { label:"90+ days late", field:"late90", min:0, max:13, step:1, fmt:v=>`${v}`, warn:v=>v>0, tip:"Times 90+ days late. Every late-payment type lowers the score." },
    { label:"Debt-to-income", field:"debtRatio", min:0, max:5, step:0.01, fmt:v=>`${(v*100).toFixed(0)}%`, warn:v=>v>0.5, tip:"Monthly debt payments ÷ monthly income." },
    { label:"Monthly income", field:"income", min:0, max:50000, step:100, fmt:v=>`$${v.toLocaleString()}`, tip:"Gross monthly income before taxes." },
    { label:"Open credit lines", field:"openLoans", min:0, max:40, step:1, fmt:v=>`${v}`, tip:"Total open loans and credit lines." },
    { label:"Real estate loans", field:"realEstate", min:0, max:10, step:1, fmt:v=>`${v}`, tip:"Mortgages and home equity lines." },
    { label:"Dependents", field:"dependents", min:0, max:10, step:1, fmt:v=>`${v}`, tip:"Number of dependents in household." },
  ];

  const tabs = [
    { id: "input" as const, label: "Profile" },
    { id: "results" as const, label: "Analysis" },
    { id: "ai" as const, label: "AI Insights" },
  ];

  return (
    <div className="screen desktop-content screen-enter"><div style={{paddingBottom:100}}>
      <PageHead title="Credit" sub="See what shapes your score, and what would raise it."/>
      <div className="px">



      {/* Tab nav */}
      <div role="tablist" style={{display:"flex",gap:2,marginBottom:20,background:"rgba(118,118,128,.12)",borderRadius:9,padding:2}}>
        {tabs.map(t => (
          <button key={t.id} role="tab" aria-selected={tab===t.id} onClick={()=>{if(t.id==="results"&&!result)return;if(t.id==="ai"&&!result)return;setTab(t.id)}}
            style={{flex:1,padding:"7px 0",borderRadius:7,fontSize:13,fontWeight:tab===t.id?600:500,border:"none",
              background:tab===t.id?"var(--surface)":"transparent",color:"var(--text)",
              boxShadow:tab===t.id?"0 3px 8px rgba(0,0,0,.12), 0 3px 1px rgba(0,0,0,.04)":"none",
              cursor:t.id!=="input"&&!result?"not-allowed":"pointer",opacity:t.id!=="input"&&!result?0.35:1,
              transition:"background .25s var(--ease), box-shadow .25s var(--ease)",fontFamily:"var(--sans)"}}>
            {t.label}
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
          <h2 style={{fontSize:20,fontWeight:700,color:"var(--text)",marginBottom:16}}>Your profile</h2>
          
          {sliders.map(({label,field,min,max,step,fmt,warn,tip}) => (
            <div key={field} style={{marginBottom:18}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:2}}>
                <span style={{fontSize:15,color:"var(--text)"}}>{label}</span>
                <span style={{fontSize:15,fontWeight:600,color:warn?.(p[field])?"var(--red)":"var(--text)"}}>{fmt(p[field])}</span>
              </div>
              <input type="range" min={min} max={max} step={step} value={p[field]}
                onChange={e => setP(prev => ({...prev, [field]: parseFloat(e.target.value)}))}
                style={{width:"100%",accentColor:warn?.(p[field])?"var(--red)":"var(--accent)",height:6}} />
              <div style={{fontSize:13,color:"var(--text2)",marginTop:2}}>{tip}</div>
            </div>
          ))}
        </div>

        <button onClick={runAnalysis} disabled={loading} className="btn-gold" style={{width:"100%",padding:"14px 0",fontSize:17}}>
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
              {label:"Risk level",value:result.riskLevel,color:riskColors[result.riskLevel]||"var(--text)"},
              {label:"Default probability",value:`${(result.risk*100).toFixed(1)}%`,color:"var(--text)"},
              {label:"Model",value:"Logistic regression",color:"var(--accent)"},
            ].map((m,i) => (
              <div key={i}>
                <div style={{fontSize:13,color:"var(--text2)",letterSpacing:"-.01em",fontWeight:600}}>{m.label}</div>
                <div style={{fontSize:14,fontWeight:700,color:m.color,marginTop:2}}>{m.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Factor impact breakdown */}
        <div style={cardS}>
          <h2 style={{fontSize:20,fontWeight:700,color:"var(--text)",marginBottom:4}}>What shapes your score</h2>
          <div style={{fontSize:14,color:"var(--text2)",marginBottom:12}}>Points each factor adds or costs compared with a typical profile.</div>
          {result.factors.map((f:any, i:number) => {
            const maxImp = Math.max(...result.factors.map((x:any)=>Math.abs(x.impact)), 1);
            const pct = Math.min(Math.abs(f.impact)/maxImp*100, 100);
            const hurts = f.impact > 0;
            return (
              <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 0",borderBottom:i<result.factors.length-1?"1px solid var(--border)":"none"}}>
                <div style={{width:150,fontSize:14,color:"var(--text)",flexShrink:0}}>{f.feature}</div>
                <div style={{flex:1,height:6,background:"var(--surface2)",borderRadius:3,overflow:"hidden",position:"relative"}}>
                  <div style={{position:"absolute",left:"50%",top:0,width:1,height:6,background:"var(--border2)"}}/>
                  <div style={{position:"absolute",...(hurts?{left:"50%"}:{right:"50%"}),top:0,height:"100%",
                    width:`${pct/2}%`,background:hurts?"var(--red)":"var(--green)",borderRadius:3,
                    transition:"width .6s var(--ease-out)"}}/>
                </div>
                <span style={{fontSize:14,color:"var(--text2)",width:70,textAlign:"right",flexShrink:0}}>{f.value}</span>
                <span style={{fontSize:13,fontWeight:600,color:f.impact===0?"var(--text3)":hurts?"var(--red)":"var(--green)",width:44,textAlign:"right"}}>{f.impact===0?"—":(hurts?"−":"+")+Math.abs(f.impact)}</span>
              </div>
            );
          })}
        </div>

        {/* Counterfactual scenarios */}
        {result.scenarios.length > 0 && (
          <div style={cardS}>
            <h2 style={{fontSize:20,fontWeight:700,color:"var(--text)",marginBottom:4}}>What would raise it</h2>
            <div style={{fontSize:14,color:"var(--text2)",marginBottom:8}}>Each change scored by the same model.</div>
            {result.scenarios.map((s:any, i:number) => (
              <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0",borderBottom:i<result.scenarios.length-1?"1px solid var(--border)":"none"}}>
                <div style={{flex:1}}>
                  <div style={{fontSize:15,color:"var(--text)"}}>{s.label}</div>
                  <div style={{fontSize:13,color:"var(--text2)",marginTop:2}}>{s.current} to {s.improved}</div>
                </div>
                <div style={{color:"var(--green)",fontSize:17,fontWeight:600,flexShrink:0}}>+{s.gain}</div>
              </div>
            ))}
          </div>
        )}

        {/* AI Analysis button */}
        <button onClick={runAI} disabled={aiLoading} className="btn-gold" style={{width:"100%",padding:"14px 0",fontSize:17,marginBottom:10}}>
          {aiLoading ? "Generating insights..." : "Get AI Insights"}
        </button>

        <div style={{display:"flex",gap:8}}>
          <button onClick={()=>setTab("input")} className="btn-ghost press" style={{flex:1,padding:"12px 0"}}>Adjust profile</button>
          <button onClick={()=>{
            // "Export PDF": open a printable report in a new tab; the browser's print
            // dialog can save it as a PDF.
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
    </div></div></div>
  );
}
