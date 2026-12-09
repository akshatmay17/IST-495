"use client";

// components/screens/Settings.tsx -- the Settings hub: profile summary,
// light/dark theme, feature switches, and links to Edit Profile, Privacy &
// Security, Help, About, the policies and Sign Out.

import { useState } from "react";
import { Icon, PageHead, Toggle } from "@/components/ui";
import type { S, UserProfile } from "@/lib/types";

export function Settings({ go, profile, theme, toggleTheme, onSignOut }: { go:(s:S)=>void; profile:UserProfile; theme:"dark"|"light"; toggleTheme:()=>void; onSignOut?:()=>void }) {
  // Feature switches. Note: these are display preferences for this session
  // only; they are not saved yet and do not turn features off (future work).
  const [feats, setFeats] = useState({ai:true,geo:true,digest:true,split:true,travel:true,perks:true,fraud:true,goals:true,approvals:true});
  // Flip one switch.
  const tog = (k: keyof typeof feats) => setFeats(p=>({...p,[k]:!p[k]}));
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Settings"/>
      <div className="px">
        {/* Profile card */}
        <div className="au card-surface" style={{padding:"18px 20px",marginBottom:20,background:"var(--accentbg)",border:"1px solid rgba(37,99,235,.12)"}}>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <div style={{width:52,height:52,borderRadius:14,background:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,color:"white"}}><Icon name="users" size={22}/></div>
            <div style={{flex:1}}>
              <p style={{color:"var(--text)",fontSize:17,fontWeight:700}}>{profile.name||"Your Account"}</p>
              {profile.creditScore&&<p style={{color:"var(--green)",fontSize:13,marginTop:2,fontWeight:500}}>{profile.creditScore}</p>}
              {profile.income&&<p style={{color:"var(--text2)",fontSize:12,marginTop:1}}>{profile.income}</p>}
            </div>
            <button onClick={()=>go("edit-profile")} className="btn-ghost press" style={{padding:"7px 14px",fontSize:13}}>Edit</button>
          </div>
        </div>

        {/* Theme */}
        <div className="au card-surface" style={{padding:"15px 18px",marginBottom:16}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div>
              <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>Appearance</p>
              <p style={{color:"var(--text2)",fontSize:13,marginTop:1}}>{theme==="dark"?"Dark mode":"Light mode"}</p>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <span style={{color:"var(--text2)",display:"flex"}}><Icon name="globe" size={14}/></span>
              <Toggle on={theme==="light"} set={toggleTheme}/>
              <span style={{color:"var(--amber)",display:"flex"}}><Icon name="star" size={14}/></span>
            </div>
          </div>
        </div>

        {/* Feature toggles */}
        <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Features</p>
        <div className="au card-surface" style={{overflow:"hidden",marginBottom:20}}>
          {([
            ["ai","chat","AI Advisor","Personalized financial intelligence"],
            ["approvals","analytics","Approval Chances","AI card approval predictions"],
            ["geo","globe","Location Tips","Card suggestions near stores"],
            ["digest","mail","Weekly Digest","Monday morning financial recap"],
            ["split","split","Bill Splitting","Smart group expense splitting"],
            ["travel","travel","Travel & Points","Points booking and transfers"],
            ["perks","perks","Perks Tracker","Credits, offers and benefits"],
            ["fraud","shield","Fraud Alerts","Real-time security notifications"],
            ["goals","goal","Goal Engine","Financial target tracking"],
          ] as [keyof typeof feats,string,string,string][]).map(([key,icon,label,desc],i,arr)=>(
            <div key={key} style={{display:"flex",alignItems:"center",gap:12,padding:"13px 16px",borderBottom:i<arr.length-1?"1px solid var(--border)":"none"}}>
              <span style={{width:24,display:"flex",justifyContent:"center",color:"var(--text2)"}}><Icon name={icon} size={16}/></span>
              <div style={{flex:1}}>
                <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{label}</p>
                <p style={{color:"var(--text2)",fontSize:12,marginTop:1}}>{desc}</p>
              </div>
              <Toggle on={feats[key]} set={()=>tog(key)}/>
            </div>
          ))}
        </div>

        {/* Account links */}
        <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Account</p>
        <div className="au d2 card-surface" style={{overflow:"hidden",marginBottom:20}}>
          {([
            ["edit","Edit Profile","Update your info and spending",()=>go("edit-profile")],
            ["analytics","Spending Analytics","See where your money goes",()=>go("analytics")],
            ["percent","Compare Cards","Side-by-side card comparison",()=>go("compare")],
            ["bell","Notifications","Manage alerts and reminders",()=>go("notifications")],
            ["gift","Refer a Friend","Give $20, get $20 in rewards",()=>go("referral")],
            ["lock","Privacy & Security","Data, security and permissions",()=>go("privacy")],
            ["help","Help Center","FAQs and support",()=>go("help")],
            ["info","About WiseCard","Version info and changelog",()=>go("about")],
          ] as [string,string,string,()=>void][]).map(([icon,label,desc,action],i,arr)=>(
            <button key={label} onClick={action} className="press" style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:"13px 16px",background:"none",border:"none",borderBottom:i<arr.length-1?"1px solid var(--border)":"none",textAlign:"left"}}>
              <span style={{width:24,display:"flex",justifyContent:"center",flexShrink:0,color:"var(--text2)"}}><Icon name={icon} size={17}/></span>
              <div style={{flex:1}}>
                <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{label}</p>
                <p style={{color:"var(--text2)",fontSize:12,marginTop:1}}>{desc}</p>
              </div>
              <span style={{color:"var(--text3)",fontSize:14}}>→</span>
            </button>
          ))}
        </div>

        <div className="card-surface" style={{overflow:"hidden",marginBottom:24}}>
          <button onClick={onSignOut} className="press" style={{width:"100%",padding:"14px 16px",background:"none",border:"none",display:"flex",alignItems:"center",gap:12,textAlign:"left"}}>
            <span style={{width:24,display:"flex",justifyContent:"center"}}><Icon name="logout" size={17}/></span>
            <p style={{color:"var(--red)",fontSize:14,fontWeight:600,flex:1}}>Sign Out</p>
            <span style={{color:"var(--red)",fontSize:14}}>→</span>
          </button>
        </div>

        <p style={{color:"var(--text3)",fontSize:12,textAlign:"center",marginBottom:20}}>WiseCard v1.3.0 · Made with care</p>
      </div>
    </div>
  );
}
