"use client";

// components/screens/Onboard.tsx -- the first-run questionnaire, one question
// per step:
//   0 welcome  1 name and age  2 income, credit score range and lifestyle
//   3 monthly spending per category  4 main financial goal  5 done
// When finished it calls done(profile) -> saveProfile in app/page.tsx, which
// saves the answers to the "profiles" table and opens the Overview.

import { useState } from "react";
import { Icon } from "@/components/ui";
import type { UserProfile } from "@/lib/types";

/* ============================================================
   ONBOARDING
   ============================================================ */
export function Onboard({ done }: { done:(p:UserProfile)=>void }) {
  // Current step and the answers collected so far.
  const [step, setStep] = useState(0);
  const [p, setP] = useState<UserProfile>({
    name:"", age:"", income:"", lifestyles:[], creditScore:"",
    spending:{dining:"",groceries:"",travel:"",gas:"",shopping:"",other:""},
    goal:"",
  });
  // Small updaters: set one field; add/remove a lifestyle tag; set one
  // spending category.
  const set = (k: keyof UserProfile, v: any) => setP(prev => ({...prev,[k]:v}));
  const toggleLife = (l: string) => set("lifestyles", (p.lifestyles||[]).includes(l) ? p.lifestyles.filter(x=>x!==l) : [...p.lifestyles,l]);
  const setSp = (k: keyof typeof p.spending, v: string) => set("spending", {...p.spending,[k]:v});

  // The choices offered on each step.
  const LIFESTYLES = ["Frequent Traveler","Foodie","Business Professional","Homebody","Tech Enthusiast","Fashion & Shopping","Student","Fitness & Health"];
  const INCOMES = ["Under $30,000","$30,000-$60,000","$60,000-$100,000","$100,000-$150,000","$150,000-$250,000","$250,000+"];
  const SCORES = ["300-579 (Poor)","580-669 (Fair)","670-739 (Good)","740-799 (Very Good)","800+ (Exceptional)"];
  const GOALS = [
    ["travel","Maximize Travel Rewards","Earn points for free flights & hotels"],
    ["wallet","Save More Money","Reduce spend and build savings"],
    ["trend-down","Build Credit Score","Reach 750+ and unlock premium cards"],
    ["card","Optimize Card Portfolio","Get the right cards for my lifestyle"],
    ["dollar","Pay Off Debt","Become debt free efficiently"],
  ];

  // The step's main "Continue" button.
  const GoldBtn = ({ label, disabled, onClick }: { label:string; disabled?:boolean; onClick:()=>void }) => (
    <button onClick={onClick} disabled={disabled} className="btn-gold press" style={{
      width:"100%",
      background:disabled?"var(--border2)":"var(--accent)",
      color:disabled?"var(--text3)":"#ffffff",
    }}>{label}</button>
  );

  return (
    <div style={{background:"var(--bg)",minHeight:"100vh",maxWidth:480,margin:"0 auto",fontFamily:"var(--sans)"}}>
      {/* Progress */}
      {step>0 && step<6 && (
        <div style={{position:"fixed",top:0,left:0,right:0,maxWidth:480,margin:"0 auto",height:3,background:"var(--border2)",zIndex:999}}>
          <div style={{height:"100%",background:"var(--accent)",width:`${(step/5)*100}%`,transition:"width .4s ease",borderRadius:99}}/>
        </div>
      )}
      {step>0 && step<6 && (
        <button onClick={()=>setStep(s=>s-1)} style={{position:"fixed",top:18,left:20,background:"none",border:"none",color:"var(--text3)",fontSize:22,zIndex:999,fontFamily:"var(--sans)"}}></button>
      )}

      {/* Step 0 -- Welcome */}
      {step===0 && (
        <div className="au" style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"100vh",padding:"40px 28px",textAlign:"center",background:"var(--bg)"}}>
          <div style={{width:64,height:64,borderRadius:16,background:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:24,boxShadow:"0 4px 16px rgba(37,99,235,.25)"}}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
          </div>
          <div style={{fontSize:12,letterSpacing:"-.01em",marginBottom:10,fontWeight:600,color:"var(--accent)"}}>WiseCard</div>
          <h1 style={{fontSize:34,lineHeight:1.15,marginBottom:14,fontWeight:700,color:"var(--text)",letterSpacing:"-.5px"}}>Your cards,<br/>working harder.</h1>
          <p style={{color:"var(--text2)",fontSize:15,lineHeight:1.7,marginBottom:40,maxWidth:300}}>AI-powered credit card optimization. Maximize rewards, track spending, make smarter decisions.</p>
          <GoldBtn label="Get Started" onClick={()=>setStep(1)}/>
                    <p style={{color:"var(--text3)",fontSize:13,marginTop:14}}>Free  Takes 3 minutes</p>
        </div>
      )}

      {/* Step 1 -- Name & Age */}
      {step===1 && (
        <div className="au" style={{padding:"80px 28px 40px"}}>
          <span className="pill pill-gold" style={{marginBottom:20,display:"inline-flex"}}>Step 1 of 5</span>
          <h2 className="serif" style={{fontSize:46,fontWeight:400,marginBottom:10,lineHeight:1.1,letterSpacing:"-1px"}}>What's your<br/>name?</h2>
          <p style={{color:"var(--text2)",fontSize:14,marginBottom:32,lineHeight:1.6}}>We personalize every recommendation around you.</p>
          <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:8}}>First Name</label>
          <input className="field" placeholder="Your first name" value={p.name} onChange={e=>set("name",e.target.value)} style={{fontSize:20,padding:"18px 20px",marginBottom:20}} autoFocus onKeyDown={e=>e.key==="Enter"&&p.name.trim()&&setStep(2)}/>
          <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:8}}>Age</label>
          <input className="field" type="number" placeholder="Your age" value={p.age} onChange={e=>set("age",e.target.value)} style={{marginBottom:32}}/>
          <GoldBtn label="Continue ->" disabled={!p.name.trim()} onClick={()=>setStep(2)}/>
        </div>
      )}

      {/* Step 2 -- Financial profile */}
      {step===2 && (
        <div className="au" style={{padding:"80px 28px 40px"}}>
          <span className="pill pill-gold" style={{marginBottom:20,display:"inline-flex"}}>Step 2 of 5</span>
          <h2 className="serif" style={{fontSize:46,fontWeight:400,marginBottom:10,lineHeight:1.1,letterSpacing:"-1px"}}>Financial<br/>profile</h2>
          <p style={{color:"var(--text2)",fontSize:14,marginBottom:28,lineHeight:1.6}}>Used to calculate approval chances and optimize your strategy.</p>
          <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:8}}>Annual Income</label>
          <select className="field" value={p.income} onChange={e=>set("income",e.target.value)} style={{marginBottom:20,appearance:"none"}}>
            <option value="">Select income range</option>
            {INCOMES.map(o=><option key={o} value={o}>{o}</option>)}
          </select>
          <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:8}}>Credit Score (approximate)</label>
          <select className="field" value={p.creditScore} onChange={e=>set("creditScore",e.target.value)} style={{marginBottom:24,appearance:"none"}}>
            <option value="">Select score range</option>
            {SCORES.map(o=><option key={o} value={o}>{o}</option>)}
          </select>
          <label style={{fontSize:13,color:"var(--text2)",fontWeight:600,letterSpacing:"-.01em",display:"block",marginBottom:10}}>Lifestyle (select all that apply)</label>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:32}}>
            {LIFESTYLES.map(l => {
              const on = (p.lifestyles||[]).includes(l);
              return (
                <button key={l} onClick={()=>toggleLife(l)} className="press" style={{
                  padding:"11px 10px",borderRadius:12,textAlign:"left",fontSize:13,fontWeight:500,
                  border:`1.5px solid ${on?"var(--accent)":"var(--border2)"}`,
                  background:on?"rgba(201,168,76,.1)":"var(--surface)",
                  color:on?"var(--accent)":"var(--text2)",
                  transition:"all .15s",position:"relative",
                }}>
                  {on && <span style={{position:"absolute",top:7,right:9,fontSize:11,color:"var(--accent)",fontWeight:800}}></span>}
                  {l}
                </button>
              );
            })}
          </div>
          <GoldBtn label="Continue ->" disabled={!p.income||!p.creditScore||p.lifestyles.length===0} onClick={()=>setStep(3)}/>
        </div>
      )}

      {/* Step 3 -- Monthly spending */}
      {step===3 && (
        <div className="au" style={{padding:"80px 28px 40px"}}>
          <span className="pill pill-gold" style={{marginBottom:20,display:"inline-flex"}}>Step 3 of 5</span>
          <h2 className="serif" style={{fontSize:46,fontWeight:400,marginBottom:10,lineHeight:1.1,letterSpacing:"-1px"}}>Monthly<br/>spending</h2>
          <p style={{color:"var(--text2)",fontSize:14,marginBottom:28,lineHeight:1.6}}>Approximate is fine. We use this to find your highest-earning card combinations.</p>
          {([
            ["dining","Dining & Takeout"],["groceries","Groceries"],
            ["travel","Travel & Hotels"],["gas","Gas & Transport"],
            ["shopping","Shopping"],["other","Everything Else"],
          ] as [keyof typeof p.spending, string][]).map(([k,label]) => (
            <div key={k} style={{marginBottom:16}}>
              <label style={{fontSize:13,color:"var(--text2)",fontWeight:600,display:"block",marginBottom:6}}>{label}</label>
              <input className="field" type="number" placeholder="$ per month" value={p.spending[k]} onChange={e=>setSp(k,e.target.value)} style={{padding:"12px 16px"}}/>
            </div>
          ))}
          <div style={{marginTop:8}}><GoldBtn label="Continue ->" onClick={()=>setStep(4)}/></div>
        </div>
      )}

      {/* Step 4 -- Goal */}
      {step===4 && (
        <div className="au" style={{padding:"80px 28px 40px"}}>
          <span className="pill pill-gold" style={{marginBottom:20,display:"inline-flex"}}>Step 4 of 5</span>
          <h2 className="serif" style={{fontSize:46,fontWeight:400,marginBottom:10,lineHeight:1.1,letterSpacing:"-1px"}}>Primary<br/>goal</h2>
          <p style={{color:"var(--text2)",fontSize:14,marginBottom:24,lineHeight:1.6}}>We build your entire strategy around this.</p>
          {GOALS.map(([emoji,title,desc]) => (
            <button key={title} onClick={()=>{set("goal",title);setStep(5);}} className="press hover-lift" style={{
              width:"100%",padding:"18px 20px",marginBottom:10,
              background:p.goal===title?"rgba(201,168,76,.08)":"var(--surface)",
              border:`1.5px solid ${p.goal===title?"var(--accent)":"var(--border2)"}`,
              borderRadius:16,textAlign:"left",display:"flex",gap:14,alignItems:"center",
              transition:"all .15s",
            }}>
              <div style={{width:44,height:44,borderRadius:13,background:"var(--accentbg)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,color:"var(--accent)"}}><Icon name={emoji} size={20}/></div>
              <div style={{flex:1}}>
                <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{title}</p>
                <p style={{color:"var(--text2)",fontSize:13,marginTop:2}}>{desc}</p>
              </div>
              <span style={{color:"var(--text3)",fontSize:20}}>{"->"}</span>
            </button>
          ))}
        </div>
      )}

      {/* Step 5 -- Add first card prompt */}
      {step===5 && (
        <div className="au" style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"100vh",padding:"40px 28px",textAlign:"center"}}>
          <div style={{width:90,height:90,borderRadius:26,background:"linear-gradient(135deg,var(--green),#1A8A6A)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:42,marginBottom:32,boxShadow:"0 8px 32px rgba(45,200,160,.3)"}}></div>
          <h2 className="serif" style={{fontSize:52,fontWeight:400,marginBottom:14,lineHeight:1.05,letterSpacing:"-1.2px"}}>Welcome,<br/>{p.name}.</h2>
          <p style={{color:"var(--text2)",fontSize:14,lineHeight:1.8,marginBottom:12,maxWidth:300}}>Your profile is set. Now add your credit cards -- we'll show your balances, due dates, points, offers, and cashback all in one place.</p>
          <p style={{color:"var(--accent)",fontSize:14,marginBottom:40}}>You'll add your cards on the next screen.</p>
          <GoldBtn label="Enter Dashboard ->" onClick={()=>done(p)}/>
        </div>
      )}
    </div>
  );
}
