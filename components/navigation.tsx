"use client";

// components/navigation.tsx -- the app's navigation.
//   Sidebar    left sidebar on desktop and tablets. It is a narrow icon rail
//              that expands on hover to show labels, the user's name and
//              estimated score, the theme switch and Sign Out.
//   MobileNav  bottom tab bar on phones with the five most used screens.
// CSS in lib/styles.ts shows one or the other depending on screen width.
import { useState } from "react";
import { Icon } from "@/components/ui";
import type { S, UserProfile } from "@/lib/types";

/* ============================================================
   DESKTOP SIDEBAR
   ============================================================ */
export function Sidebar({ active, go, theme, toggleTheme, profile, onSignOut }: {
  active:S; go:(s:S)=>void; theme:"dark"|"light"; toggleTheme:()=>void; profile:UserProfile; onSignOut?:()=>void;
}) {
  // Expanded while the mouse is over the sidebar.
  const [expanded, setExpanded] = useState(false);
  // The menu: groups of screens. `id` is the screen id from lib/types.ts that
  // go() switches to; `icon` is a name understood by <Icon> in components/ui.tsx.
  const groups: {label:string; items:{id:S; icon:string; name:string; badge?:string}[]}[] = [
    { label:"", items:[
      {id:"home",icon:"home",name:"Overview"},
    ]},
    { label:"MONEY", items:[
      {id:"cards",icon:"credit-card",name:"Cards",badge:String(0)},
      {id:"perks",icon:"gift",name:"Rewards"},
      {id:"analytics",icon:"bar-chart",name:"Insights"},
    ]},
    { label:"INTELLIGENCE", items:[
      {id:"chat",icon:"cpu",name:"Advisor"},
      {id:"credit-optimizer",icon:"trending-up",name:"Credit"},
      {id:"ai-recommender",icon:"star",name:"Optimizer"},
    ]},
    { label:"PLAN", items:[
      {id:"travel",icon:"travel",name:"Travel"},
      {id:"goals",icon:"goal",name:"Goals"},
      {id:"skills-advisor",icon:"rocket",name:"Opportunities"},
      {id:"split",icon:"split",name:"Split"},
    ]},
    { label:"SYSTEM", items:[
      {id:"tools",icon:"optimize",name:"Tools"},
      {id:"settings",icon:"settings",name:"Settings"},
    ]},
  ];

  const scoreColor = "var(--accent)";

  return (
    <div className="desktop-sidebar" onMouseEnter={()=>setExpanded(true)} onMouseLeave={()=>setExpanded(false)}
      style={{padding:"20px 0",display:"flex",flexDirection:"column",gap:0,transition:"width .3s cubic-bezier(.4,0,.2,1)",
        width:expanded?280:72,overflow:"hidden",background:"var(--surface)",borderRight:"1px solid var(--border)"}}>

      {/* Identity */}
      <div style={{padding:"0 16px 20px",borderBottom:"1px solid var(--border)",marginBottom:8,overflow:"hidden"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:36,height:36,borderRadius:"50%",background:"linear-gradient(180deg,#A5A5AA,#86868B)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:15,fontWeight:600,color:"white"}}>
            {profile.name?.[0]||"W"}
          </div>
          <div style={{opacity:expanded?1:0,transition:"opacity .2s",whiteSpace:"nowrap",minWidth:0}}>
            <div style={{fontSize:13,fontWeight:700,color:"var(--text)",letterSpacing:"-.2px"}}>{profile.name||"User"}</div>
            <div style={{display:"flex",alignItems:"center",gap:6,marginTop:2}}>
              <span style={{fontSize:20,fontWeight:800,color:scoreColor,letterSpacing:"-1px",lineHeight:1}}>{profile.creditScore?.split(/[-–+ ]/)[0]||"740"}</span>
              <span style={{fontSize:10,color:"var(--text2)",fontWeight:500}}>{profile.creditScore?.match(/\(([^)]+)\)/)?.[1] || "Estimated"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div style={{flex:1,overflowY:"auto",overflowX:"hidden",padding:"0 8px"}}>
        {groups.map((g,gi) => (
          <div key={gi} style={{marginBottom:4}}>
            {g.label && expanded && <div style={{fontSize:13,fontWeight:600,color:"var(--text2)",letterSpacing:"-.01em",padding:"12px 12px 6px"}}>{g.label}</div>}
            {!g.label && !expanded && <div style={{height:4}}/>}
            {g.label && !expanded && <div style={{height:1,background:"var(--border)",margin:"8px 12px"}}/>}
            {g.items.map(item => {
              // Highlight the item for the current screen.
              const isActive = active === item.id || (item.id==="cards" && active==="card-detail") || (item.id==="credit-optimizer" && active==="credit-optimizer");
              return (
                <button key={item.id} onClick={()=>go(item.id)} className="press" aria-label={item.name} title={expanded ? undefined : item.name} aria-current={isActive ? "page" : undefined}
                  style={{width:"100%",display:"flex",alignItems:"center",gap:12,padding:expanded?"10px 12px":"10px 0",
                    borderRadius:10,border:"none",cursor:"pointer",position:"relative",
                    background:isActive?"rgba(255,255,255,.08)":"transparent",
                    color:isActive?"var(--text)":"var(--text2)",
                    transition:"all .2s cubic-bezier(.4,0,.2,1)",
                    justifyContent:expanded?"flex-start":"center",
                  }}>
                  {isActive && <div style={{position:"absolute",left:expanded?0:-4,top:"50%",transform:"translateY(-50%)",width:2,height:16,borderRadius:1,background:"var(--accent)",transition:"all .25s cubic-bezier(.4,0,.2,1)"}}/>}
                  <span style={{display:"flex",flexShrink:0}}><Icon name={item.icon} size={18} strokeWidth={isActive?2:1.6}/></span>
                  {expanded && <span style={{fontSize:13,fontWeight:isActive?600:450,whiteSpace:"nowrap",letterSpacing:"-.1px"}}>{item.name}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Theme + Sign out */}
      <div style={{padding:"12px 8px 8px",borderTop:"1px solid var(--border)",display:"flex",flexDirection:"column",gap:4}}>
        <button onClick={toggleTheme} className="press" style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:10,border:"none",cursor:"pointer",background:"transparent",color:"var(--text2)",width:"100%",justifyContent:expanded?"flex-start":"center"}}>
          <Icon name={theme==="dark"?"sun":"moon"} size={18} strokeWidth={1.5}/>
          {expanded && <span style={{fontSize:13,fontWeight:450}}>{theme==="dark"?"Light":"Dark"}</span>}
        </button>
        {onSignOut && <button onClick={onSignOut} className="press" style={{display:"flex",alignItems:"center",gap:12,padding:"10px 12px",borderRadius:10,border:"none",cursor:"pointer",background:"transparent",color:"var(--text2)",width:"100%",justifyContent:expanded?"flex-start":"center"}}>
          <Icon name="logout" size={18} strokeWidth={1.5}/>
          {expanded && <span style={{fontSize:13,fontWeight:450}}>Sign Out</span>}
        </button>}
      </div>
    </div>
  );
}

export function MobileNav({ active, go }: { active:S; go:(s:S)=>void }) {
  // [screen id, icon name, label] for each tab.
  const tabs: [S,string,string][] = [
    ["home","home","Home"],["cards","card","Cards"],["chat","chat","AI"],["travel","travel","Travel"],["goals","goal","Goals"],
  ];
  return (
    <nav className="mobile-nav nav-safe" style={{
      position:"fixed",bottom:0,left:0,right:0,
      // solid page colour: --surface is translucent (4% opaque in dark mode)
      background:"var(--bg)",borderTop:"1px solid var(--border)",
      display:"flex",zIndex:200,paddingTop:4,
    }}>
      {tabs.map(([id,icon,label]) => {
        const on = active === id;
        return (
          <button key={id} onClick={()=>go(id)} className="press" style={{
            flex:1,padding:"8px 0 10px",background:"none",border:"none",
            display:"flex",flexDirection:"column",alignItems:"center",gap:4,
          }}>
            <span style={{color:on?"var(--accent)":"var(--text3)",transition:"color .15s"}}><Icon name={icon} size={19}/></span>
            <span style={{fontSize:11,fontWeight:on?600:400,color:on?"var(--accent)":"var(--text3)"}}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
