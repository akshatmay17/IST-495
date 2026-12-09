"use client";

// components/screens/ToolsHub.tsx -- the Tools menu: links to the planning
// tools (Card Strategy, Debt Payoff Planner, Net Worth, Achievements).

import { Icon, PageHead } from "@/components/ui";
import type { S } from "@/lib/types";

/* ============================================================
   TOOLS HUB -- financial calculators and trackers (not settings)
   ============================================================ */
export function ToolsHub({ go }: { go:(s:S)=>void }) {
  // [icon, title, description, what happens on click, accent color]
  const tools: [string,string,string,()=>void,string][] = [
    ["gift","Card Strategy","Sign-up bonuses & 5/24 status",()=>go("card-strategy"),"#F59E0B"],
    ["trend-down","Debt Payoff Planner","Avalanche vs snowball calculator",()=>go("debt-planner"),"#EF4444"],
    ["wallet","Net Worth","Assets minus card debt",()=>go("net-worth"),"#22C55E"],
    ["trophy","Achievements","Track your progress and badges",()=>go("achievements"),"#8B5CF6"],
  ];
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Tools" sub="Calculators and trackers for your finances" back={()=>go("home")}/>
      <div className="px">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          {tools.map(([icon,label,desc,action,color])=>(
            <button key={label} onClick={action} className="press hover-lift card-surface" style={{padding:"20px 16px",textAlign:"left",width:"100%"}}>
              <div style={{width:42,height:42,borderRadius:12,background:`${color}18`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14,color}}>
                <Icon name={icon} size={20}/>
              </div>
              <p style={{color:"var(--text)",fontSize:14,fontWeight:700,marginBottom:4}}>{label}</p>
              <p style={{color:"var(--text2)",fontSize:12,lineHeight:1.4}}>{desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
