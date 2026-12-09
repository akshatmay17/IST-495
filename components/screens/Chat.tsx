"use client";

// components/screens/Chat.tsx -- the AI Advisor chat.
// Each question is sent to POST /api/chat together with a system prompt that
// describes the user's profile and cards, so the advice is about their own
// wallet. The server forwards it to Claude, which may search the web for
// current offers; answers that used search are marked in the chat.
import { useState, useEffect, useRef, useCallback } from "react";
import { Icon } from "@/components/ui";
import { QCHIPS } from "@/lib/data";
import { f } from "@/lib/format";
import type { CreditCard, Msg, S, UserProfile } from "@/lib/types";
import { authFetch } from "@/lib/supabase";

export function Chat({ cards, profile, go }: { cards:CreditCard[]; profile:UserProfile; go:(s:S)=>void }) {
  // The conversation, starting with a welcome message.
  const [msgs, setMsgs] = useState<Msg[]>([
    {role:"ai",text:`Hi ${profile.name||"there"}! I'm your WiseCard AI advisor. I know your complete profile -- your cards, balances, spending habits, and goals. I can help you with: which card to use anywhere, how to maximize rewards and cashback, improving your credit score, paying off debt faster, applying for new cards, using any feature in the app, or any financial question. I can also search the web for current bonus offers and APRs if those have changed. What would you like to know?`,id:0},
  ]);
  // val: the text box; busy: waiting for an answer; nextId: ids for new bubbles.
  const [val, setVal] = useState("");
  const [busy, setBusy] = useState(false);
  const [nextId, setNextId] = useState(1);
  const endRef = useRef<HTMLDivElement>(null);
  // Scroll to the newest message whenever one is added.
  useEffect(()=>{endRef.current?.scrollIntoView({behavior:"smooth"});},[msgs,busy]);
  // Send one question: show it immediately, call the API, then show the answer.
  const send = useCallback(async (text:string)=>{
    if(!text.trim()||busy) return;
    const uid=nextId;
    setMsgs(p=>[...p,{role:"user",text,id:uid}]);
    setNextId(n=>n+2); setVal(""); setBusy(true);
    try {
      const totalPts=cards.reduce((s,c)=>s+c.points,0);
      const totalBal=cards.reduce((s,c)=>s+c.balance,0);
      const totalLim=cards.reduce((s,c)=>s+c.limit,0);
      const util=totalLim>0?Math.round(totalBal/totalLim*100):0;
      // Instructions for Claude plus a snapshot of the user's profile and cards.
      const systemPrompt = `You are the AI financial advisor inside WiseCard. Respond like a knowledgeable human advisor -- natural, clear, and appropriately detailed.

RULES:
- Greetings (hi, hello, hey, how are you) -> respond with a warm intro that tells them exactly what you can do. Example: "Hi [name]! I'm your WiseCard AI advisor. I know your full profile -- your cards, balances, points, spending habits, and goals. Here's what I can help you with: which card to use at any store or restaurant, how to maximize your rewards and cashback, how to improve your credit score, whether to apply for a new card, how to pay off debt faster, how to use any feature in the app, checking current bonus offers or APRs with a live web search, or anything else about your finances. What would you like to know?" -- keep it natural and friendly
- Simple questions -> answer in 1-2 sentences
- Complex financial questions -> answer as thoroughly as needed with real numbers and clear explanations
- Questions asking for a list or comparison -> use a clean numbered or bulleted list
- NEVER use **bold** or *italic* markdown formatting -- plain text only
- NEVER use emojis
- NEVER start with "Great!" "Sure!" "Absolutely!" or filler phrases
- Be direct and specific -- always reference their actual cards, balances, and spending when relevant
- Match the depth of your answer to the complexity of the question

APP GUIDE -- you know every feature:
- Dashboard: shows total points value, credit utilization, payment alerts, card approval chances
- My Cards: tap any card to see balance, minimum payment, due date, points, active offers, benefits. Tap + Add Card to add a new card by searching from 50+ real US cards
- AI Advisor (here): ask anything about your cards, spending, rewards, credit score
- Travel: see all your points across programs, best redemptions, transfer partners ranked by value
- Goals: track financial goals with progress rings and AI action plans
- Split Bills: split restaurant bills with friends, select who you ate with, settle via Venmo
- Perks: see active cashback offers and annual credits before they expire
- Optimizer: compare prices across 8 stores for any product, or calculate how much you save cutting a daily habit
- AI Picks: get personalized card recommendations to apply for, or find which card to use at any merchant
- Settings: toggle features on/off, switch between dark and light theme

HOW TO GUIDE USERS:
- If user seems lost or confused -> briefly explain what WiseCard can do and suggest where to start
- If user asks "how do I..." -> give exact step by step instructions for that feature
- If user asks "what can you do" -> list the main features in a short bullet list
- Always be helpful and point users to the right screen

USER PROFILE:
- Name: ${profile.name || "User"}
- Income: ${profile.income || "not set"}
- Credit Score: ${profile.creditScore || "not set"}
- Goal: ${profile.goal || "not set"}
- Monthly Spending: Dining $${profile.spending?.dining||0}, Groceries $${profile.spending?.groceries||0}, Travel $${profile.spending?.travel||0}, Gas $${profile.spending?.gas||0}, Shopping $${profile.spending?.shopping||0}

THEIR CARDS (${cards.length} total):
${cards.map(c=>`- ${c.name} (${c.issuer}): Balance $${c.balance}, Limit $${c.limit}, Points ${c.points}, Due: ${c.dueDate||"not set"}, Rewards: ${c.rewardRate}`).join("\n")}

PORTFOLIO: ${f(totalPts)} total points worth ~$${f(Math.round(totalPts*0.015))} | Utilization: ${util}%`;

      // authFetch attaches the sign-in token (lib/supabase.ts).
      const response = await authFetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemPrompt,
          messages: [{ role: "user", content: text }],
        }),
      });
      const data = await response.json();
      const aiText = data.text || data.error || "Sorry, I could not get a response. Please try again.";
      setMsgs(p=>[...p,{role:"ai",text:aiText,id:uid+1,searched:!!data.usedSearch}]);
    } catch(err) {
      setMsgs(p=>[...p,{role:"ai",text:"Connection error. Please check your internet and try again.",id:uid+1}]);
    }
    setBusy(false);
  },[busy,nextId,cards,profile]);

  return (
    <div style={{display:"flex",flexDirection:"column",height:"100vh",background:"var(--bg)"}}>
      <div style={{padding:"56px 20px 14px",borderBottom:"1px solid var(--border2)",background:"var(--surface)"}}>
        <div style={{display:"flex",alignItems:"center",gap:12,maxWidth:800,margin:"0 auto"}}>
          <button onClick={()=>go("home")} className="press" style={{width:38,height:38,borderRadius:11,background:"var(--surface2)",border:"1px solid var(--border)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,cursor:"pointer"}}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{stroke:"var(--text)"}} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div style={{width:44,height:44,borderRadius:13,background:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,boxShadow:"0 4px 16px rgba(37,99,235,.15)",flexShrink:0}}></div>
          <div>
            <h2 style={{fontSize:17,fontWeight:600}}>AI Financial Advisor</h2>
            <div style={{display:"flex",alignItems:"center",gap:5,marginTop:2}}>
              <span style={{width:8,height:8,borderRadius:"50%",background:"var(--green)",display:"inline-block"}}/>
              <span style={{color:"var(--text2)",fontSize:12}}>Knows your cards, goals & spending profile</span>
            </div>
          </div>
        </div>
      </div>

      <div style={{flex:1,overflowY:"auto",padding:"20px 16px 0",display:"flex",flexDirection:"column",gap:14}}>
        <div style={{maxWidth:800,margin:"0 auto",width:"100%",display:"flex",flexDirection:"column",gap:14}}>
          {msgs.map(m=>(
            <div key={m.id} className="ai" style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",alignItems:"flex-end",gap:8}}>
              {m.role==="ai"&&<div style={{width:32,height:32,borderRadius:10,flexShrink:0,background:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}></div>}
              <div style={{maxWidth:"78%",padding:"13px 18px",
                borderRadius:m.role==="user"?"20px 20px 5px 20px":"20px 20px 20px 5px",
                background:m.role==="user"?"var(--accent)":"var(--surface)",
                border:m.role==="ai"?"1px solid var(--border2)":"none",
                boxShadow:m.role==="user"?"0 4px 20px rgba(37,99,235,.15)":"var(--shadow)",
              }}>
                {m.searched && (
                  <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:8,paddingBottom:8,borderBottom:"1px solid var(--border)"}}>
                    <span style={{color:"var(--accent)",display:"flex"}}><Icon name="search" size={12}/></span>
                    <span style={{fontSize:12,color:"var(--accent)",fontWeight:600}}>Searched the web for current info</span>
                  </div>
                )}
                <p style={{color:m.role==="user"?"#ffffff":"var(--text)",fontSize:14,lineHeight:1.7}}>{m.text}</p>
              </div>
            </div>
          ))}
          {busy&&(
            <div style={{display:"flex",alignItems:"flex-end",gap:8}}>
              <div style={{width:32,height:32,borderRadius:10,background:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}></div>
              <div style={{padding:"14px 18px",borderRadius:"20px 20px 20px 5px",background:"var(--surface)",border:"1px solid var(--border2)"}}>
                <div style={{display:"flex",gap:5,alignItems:"center"}}>
                  {[0,1,2].map(i=><span key={i} style={{width:8,height:8,borderRadius:"50%",background:"var(--accent)",display:"inline-block",animation:"pulse 1.2s ease infinite",animationDelay:`${i*.2}s`}}/>)}
                </div>
              </div>
            </div>
          )}
          <div ref={endRef}/>
        </div>
      </div>

      <div style={{padding:"12px 16px 16px",borderTop:"1px solid var(--border2)",background:"var(--surface)"}}>
        <div style={{maxWidth:800,margin:"0 auto"}}>
          <div style={{display:"flex",gap:7,overflowX:"auto",marginBottom:10,paddingBottom:2}}>
            {QCHIPS.map(q=>(
              <button key={q} onClick={()=>send(q)} className="press" style={{
                flexShrink:0,padding:"7px 14px",borderRadius:20,
                background:"var(--surface2)",border:"1px solid var(--border2)",
                color:"var(--text2)",fontSize:12,fontWeight:500,whiteSpace:"nowrap",transition:"all .15s",
              }}
                onMouseOver={e=>{e.currentTarget.style.borderColor="var(--accent)";e.currentTarget.style.color="var(--accent)"}}
                onMouseOut={e=>{e.currentTarget.style.borderColor="var(--border2)";e.currentTarget.style.color="var(--text2)"}}>
                {q}
              </button>
            ))}
          </div>
          <div style={{display:"flex",gap:8}}>
            <input className="field" value={val} onChange={e=>setVal(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&send(val)}
              placeholder="Ask anything about your cards..."
              style={{flex:1,padding:"13px 16px"}}/>
            <button onClick={()=>send(val)} disabled={!val.trim()||busy} className="press" style={{
              padding:"13px 20px",borderRadius:12,border:"none",
              background:val.trim()&&!busy?"var(--accent)":"var(--surface2)",
              color:val.trim()&&!busy?"#ffffff":"var(--text3)",fontSize:18,
              transition:"all .2s",
              boxShadow:val.trim()&&!busy?"0 4px 20px rgba(37,99,235,.15)":"none",
            }}>{"->"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
