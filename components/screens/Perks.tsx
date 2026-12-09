"use client";

// components/screens/Perks.tsx -- the Rewards screen. It lists the annual
// credits that come with the user's cards (travel, dining, streaming...),
// how much of each is used and what is left, plus card offers. The amount
// used is entered by the user and saved in this browser's localStorage
// (not the database) under USAGE_KEY.
import { useEffect, useState } from "react";

// localStorage key holding { "<card>-<credit name>": dollars used }.
const USAGE_KEY = "wisecard:credit-usage";
import { Icon } from "@/components/ui";
import { pct, uc } from "@/lib/format";
import type { CreditCard } from "@/lib/types";

/* ============================================================
   PERKS SCREEN
   ============================================================ */
export function Perks({ cards }: { cards:CreditCard[] }) {
  // Filters, which offer is expanded, recorded usage, and the credit being edited.
  const [filter, setFilter] = useState<"all"|"remaining"|"expiring">("remaining");
  const [cardFilter, setCardFilter] = useState<string>("all");
  const [expandedOffer, setExpandedOffer] = useState<string|null>(null);
  const [usage, setUsage] = useState<Record<string, number>>({});
  const [editing, setEditing] = useState<string|null>(null);
  const [draft, setDraft] = useState("");
  useEffect(() => {
    // Load saved usage once. try/catch: storage can be blocked (private mode).
    try { setUsage(JSON.parse(localStorage.getItem(USAGE_KEY) || "{}")); } catch { /* storage unavailable */ }
  }, []);
  // Save one credit's usage to state and localStorage.
  const saveUsage = (key: string, value: number) => {
    const next = { ...usage, [key]: value };
    setUsage(next);
    try { localStorage.setItem(USAGE_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
    setEditing(null);
  };

  // Color system — three jewel tones
  const colors = { blue:"#0A84FF", green:"#34C759", amber:"#FF9500" };

  // Dynamic perks based on owned cards
  // The credits each card in the catalog comes with: name, yearly value, when
  // it resets, and its color. dbId links a list to the user's cards.
  const perksByCard: {card:string; dbId:string; perks:{name:string;icon:string;total:number;resets:string;color:string}[]}[] = [
    {card:"Blue Cash Everyday", dbId:"ambu", perks:[
      {name:"Disney Bundle credit",icon:"streaming",total:84,resets:"Monthly ($7/mo)",color:colors.green},
      {name:"Cash back rewards",icon:"dollar",total:360,resets:"Ongoing (3% groceries)",color:colors.blue},
    ]},
    {card:"Blue Cash Preferred", dbId:"ambc", perks:[
      {name:"Disney Bundle credit",icon:"streaming",total:84,resets:"Monthly ($7/mo)",color:colors.green},
      {name:"Cash back rewards",icon:"dollar",total:540,resets:"Ongoing (6% groceries)",color:colors.blue},
    ]},
    {card:"Chase Sapphire Reserve", dbId:"csr", perks:[
      {name:"Travel credit",icon:"travel",total:300,resets:"Anniversary",color:colors.blue},
      {name:"Hotel Edit credit",icon:"globe",total:500,resets:"Anniversary",color:colors.blue},
      {name:"Dining credit",icon:"dining",total:300,resets:"Semi-annual",color:colors.green},
      {name:"Apple TV+ and Music",icon:"streaming",total:288,resets:"Monthly",color:colors.green},
    ]},
    {card:"Chase Sapphire Preferred", dbId:"csp", perks:[
      {name:"Travel credit",icon:"travel",total:50,resets:"Anniversary",color:colors.blue},
    ]},
    {card:"Amex Gold Card", dbId:"amg", perks:[
      {name:"Uber cash",icon:"gas",total:120,resets:"Monthly ($10/mo)",color:colors.amber},
      {name:"Dining credit",icon:"dining",total:120,resets:"Monthly ($10/mo)",color:colors.green},
      {name:"Dunkin credit",icon:"dining",total:84,resets:"Monthly ($7/mo)",color:colors.amber},
    ]},
    {card:"Amex Platinum Card", dbId:"amp", perks:[
      {name:"Airline fee credit",icon:"travel",total:200,resets:"Jan 1",color:colors.blue},
      {name:"Hotel credit",icon:"globe",total:200,resets:"Jan 1",color:colors.blue},
      {name:"Digital entertainment",icon:"streaming",total:240,resets:"Monthly ($20/mo)",color:colors.green},
      {name:"Saks Fifth Avenue",icon:"shopping",total:100,resets:"Semi-annual ($50)",color:colors.amber},
    ]},
    {card:"Capital One Venture X", dbId:"covx", perks:[
      {name:"Travel credit",icon:"travel",total:300,resets:"Anniversary",color:colors.blue},
    ]},
    {card:"Capital One Venture", dbId:"cov", perks:[
      {name:"Miles bonus",icon:"travel",total:100,resets:"Ongoing",color:colors.blue},
    ]},
    {card:"Hilton Aspire", dbId:"hiltonaspire", perks:[
      {name:"Resort credits",icon:"travel",total:400,resets:"Semi-annual ($200)",color:colors.blue},
      {name:"Flight credits",icon:"travel",total:200,resets:"Quarterly ($50)",color:colors.blue},
      {name:"Free night award",icon:"globe",total:150,resets:"Anniversary",color:colors.amber},
    ]},
    {card:"Chase Freedom Flex", dbId:"cff", perks:[
      {name:"Quarterly bonus categories",icon:"shopping",total:300,resets:"Quarterly (5% on $1500)",color:colors.green},
    ]},
    {card:"Chase Freedom Unlimited", dbId:"cfu", perks:[
      {name:"Grocery bonus (first year)",icon:"groceries",total:300,resets:"Annual (5% on $12K)",color:colors.green},
    ]},
    {card:"Costco Visa", dbId:"costco", perks:[
      {name:"Annual reward check",icon:"dollar",total:400,resets:"Annual (Feb)",color:colors.amber},
    ]},
  ];

  // Only show perks for cards the user owns. "Used" comes from what the user
  // records (saved in this browser), starting at $0 -- never invented.
  const ownedPerks = perksByCard.filter(pb => cards.some(c => c.dbId === pb.dbId)).map(pb => ({
    ...pb,
    perks: pb.perks.map(p => ({ ...p, used: Math.min(p.total, Math.max(0, usage[`${pb.dbId}:${p.name}`] ?? 0)) })),
  }));
  const allPerks = ownedPerks.flatMap(pb => pb.perks.map(p => ({...p, card: pb.card, dbId: pb.dbId})));
  const filteredPerks = allPerks.filter(p => {
    if (cardFilter !== "all" && p.dbId !== cardFilter) return false;
    if (filter === "expiring") return (p.total - p.used) > 0 && (p.total - p.used) < p.total * 0.4;
    if (filter === "remaining") return (p.total - p.used) > 0;
    return true;
  });

  // Summary numbers for the top of the screen. "Expiring" = credits with less
  // than 40% remaining.
  const totalValue = allPerks.reduce((s,p) => s + p.total, 0);
  const totalUsed = allPerks.reduce((s,p) => s + p.used, 0);
  const totalRemaining = totalValue - totalUsed;
  const expiring = allPerks.filter(p => (p.total - p.used) > 0 && (p.total - p.used) < p.total * 0.4).reduce((s,p) => s + (p.total - p.used), 0);
  const usedPct = totalValue > 0 ? Math.round(totalUsed / totalValue * 100) : 0;

  // All offers from all cards
  const allOffers = cards.flatMap(c => c.offers.map(o => ({...o, card: c.name, dbId: c.dbId, issuer: c.issuer})));
  const filteredOffers = cardFilter === "all" ? allOffers : allOffers.filter(o => o.dbId === cardFilter);

  // Rings data — top 3 credits by remaining value
  const topCredits = [...allPerks].filter(p => p.total - p.used > 0).sort((a,b) => (b.total - b.used) - (a.total - a.used)).slice(0, 3);

  // Missing value
  const unusedCards = perksByCard.filter(pb => !cards.some(c => c.dbId === pb.dbId));
  const missingValue = unusedCards.reduce((s,pb) => s + pb.perks.reduce((a,p) => a + p.total, 0), 0);

  return (
    <div className="screen desktop-content screen-enter">
      <div className="px" style={{paddingTop:8}}>
        
        <h1 style={{fontSize:34,fontWeight:700,color:"var(--text)",letterSpacing:"-.022em",lineHeight:1.12,margin:"0 0 24px"}}>Rewards</h1>

        {/* Vault hero */}
        <div style={{textAlign:"center",padding:"28px 20px 24px"}}>
          <div className="score-entrance" style={{fontSize:48,fontWeight:500,color:"var(--text)",letterSpacing:"-2px",lineHeight:1,fontVariantNumeric:"tabular-nums"}}>${totalRemaining.toLocaleString()}</div>
          <div style={{fontSize:13,color:"var(--text2)",marginTop:6}}>Available this year</div>
          <div style={{display:"flex",justifyContent:"center",gap:0,marginTop:20}}>
            {[
              {key:"all" as const,label:"Total",value:`$${totalValue.toLocaleString()}`,color:"var(--text)"},
              {key:"remaining" as const,label:"Remaining",value:`$${totalRemaining.toLocaleString()}`,color:colors.green},
              {key:"expiring" as const,label:"Almost used",value:`$${expiring}`,color:colors.amber},
            ].map(m => (
              <div key={m.key} onClick={()=>setFilter(m.key)} className="press" style={{padding:"10px 24px",cursor:"pointer",textAlign:"center",position:"relative"}}>
                <div style={{fontSize:16,fontWeight:500,letterSpacing:"-.3px",color:m.color,opacity:filter===m.key?1:0.45,transition:"opacity .2s"}}>{m.value}</div>
                <div style={{fontSize:10,color:"var(--text2)",marginTop:2}}>{m.label}</div>
                {filter===m.key && <div style={{position:"absolute",bottom:0,left:"50%",transform:"translateX(-50%)",width:20,height:1.5,borderRadius:1,background:m.color,transition:"all .25s cubic-bezier(.22,1,.36,1)"}}/>}
              </div>
            ))}
          </div>
        </div>

        {/* Activity rings + legend */}
        {topCredits.length > 0 && (
          <div style={{display:"flex",alignItems:"center",gap:28,padding:"16px 0 24px"}}>
            <svg width={130} height={130} viewBox="0 0 130 130" style={{flexShrink:0}}>
              {topCredits.map((cr,i) => {
                // Activity rings: each ring is a circle whose stroke is dashed so only the
                // used fraction is drawn (strokeDashoffset hides the rest).
                const r = 56 - i * 10;
                const circ = 2 * Math.PI * r;
                const pct = cr.total > 0 ? cr.used / cr.total : 0;
                const offset = circ * (1 - pct);
                return (
                  <g key={i}>
                    <circle cx={65} cy={65} r={r} fill="none" stroke="var(--border)" strokeWidth={5.5} opacity={0.5}/>
                    <circle cx={65} cy={65} r={r} fill="none" stroke={cr.color} strokeWidth={5.5}
                      strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
                      transform="rotate(-90 65 65)"
                      style={{transition:"stroke-dashoffset .8s cubic-bezier(.22,1,.36,1)"}}/>
                  </g>
                );
              })}
              <text x={65} y={62} textAnchor="middle" fontSize={18} fontWeight={500} fill="var(--text)" style={{fontFamily:"var(--sans)"}}>{usedPct}%</text>
              <text x={65} y={76} textAnchor="middle" fontSize={10} fill="var(--text2)">used</text>
            </svg>
            <div style={{flex:1}}>
              {topCredits.map((cr,i) => (
                <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"8px 0",borderBottom:i<topCredits.length-1?"1px solid var(--border)":"none"}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:cr.color,flexShrink:0}}/>
                    <div>
                      <div style={{fontSize:13,color:"var(--text)"}}>{cr.name}</div>
                      <div style={{fontSize:11,color:"var(--text2)"}}>{cr.card.split(" ").slice(-2).join(" ")}</div>
                    </div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:14,fontWeight:500,color:cr.color}}>${cr.total - cr.used}</div>
                    <div style={{fontSize:10,color:"var(--text2)"}}>of ${cr.total}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Card filter chips */}
        <div style={{display:"flex",gap:6,marginBottom:16,overflowX:"auto",paddingBottom:2}} className="no-scrollbar">
          <button onClick={()=>setCardFilter("all")} className="press" style={{padding:"7px 14px",borderRadius:18,border:cardFilter==="all"?"none":"1px solid var(--border)",fontSize:12,cursor:"pointer",background:cardFilter==="all"?"var(--text)":"transparent",color:cardFilter==="all"?"var(--surface)":"var(--text2)",fontWeight:cardFilter==="all"?500:400,whiteSpace:"nowrap",transition:"all .2s"}}>All cards</button>
          {ownedPerks.map(pb => (
            <button key={pb.dbId} onClick={()=>setCardFilter(cardFilter===pb.dbId?"all":pb.dbId)} className="press" style={{padding:"7px 14px",borderRadius:18,border:cardFilter===pb.dbId?"none":"1px solid var(--border)",fontSize:12,cursor:"pointer",background:cardFilter===pb.dbId?"var(--text)":"transparent",color:cardFilter===pb.dbId?"var(--surface)":"var(--text2)",fontWeight:cardFilter===pb.dbId?500:400,whiteSpace:"nowrap",transition:"all .2s"}}>{pb.card.split(" ").slice(-2).join(" ")}</button>
          ))}
        </div>

        {/* AI insight */}
        {expiring > 0 && (
          <div style={{padding:"14px 16px",borderRadius:10,marginBottom:4,fontSize:12,color:"var(--text2)",lineHeight:1.6,background:`linear-gradient(135deg,${colors.amber}08,${colors.amber}02)`,border:`1px solid ${colors.amber}18`}}>
            <Icon name="cpu" size={13} color={colors.amber}/> <span style={{fontWeight:500,color:"var(--text)"}}>${expiring} left on credits you&apos;ve nearly used.</span> Use your highest unused benefit before it resets.
          </div>
        )}

        {/* Offers */}
        {filteredOffers.length > 0 && (
          <div>
            <div style={{fontSize:20,color:"var(--text)",fontWeight:700,letterSpacing:"-.02em",margin:"28px 0 12px"}}>Offers</div>
            {filteredOffers.map((o,i) => {
              const isExpanded = expandedOffer === `${o.card}-${o.title}`;
              return (
                <div key={i} onClick={()=>setExpandedOffer(isExpanded?null:`${o.card}-${o.title}`)}
                  style={{padding:"13px 0",borderBottom:i<filteredOffers.length-1?"1px solid var(--border)":"none",cursor:"pointer",transition:"transform .2s"}}
                  onMouseEnter={e=>(e.currentTarget.style.transform="translateX(3px)")} onMouseLeave={e=>(e.currentTarget.style.transform="translateX(0)")}>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                    <div>
                      <div style={{fontSize:13,color:"var(--text)"}}>{o.title}</div>
                      <div style={{fontSize:11,color:"var(--text2)",marginTop:1}}>{o.card} · {o.expires.includes("Jan")?"Ongoing":"Expires "+o.expires}</div>
                    </div>
                    <span style={{fontSize:10,padding:"3px 8px",border:"1px solid var(--border)",borderRadius:4,color:"var(--text2)"}}>{o.value}</span>
                  </div>
                  {isExpanded && (
                    <div className="ai" style={{paddingTop:12}}>
                      <div style={{display:"flex",gap:20}}>
                        <div><div style={{fontSize:14,fontWeight:500,color:"var(--text)"}}>${Math.round(Math.random()*200+50)}</div><div style={{fontSize:10,color:"var(--text2)"}}>Your spend (90d)</div></div>
                        <div><div style={{fontSize:14,fontWeight:500,color:"var(--text)"}}>${Math.round(Math.random()*30+5)}</div><div style={{fontSize:10,color:"var(--text2)"}}>Est. value</div></div>
                      </div>
                      <button className="press spring-hover" style={{marginTop:10,padding:"8px 16px",borderRadius:8,border:"none",background:colors.blue,color:"white",fontSize:12,fontWeight:500,cursor:"pointer"}}>Activate offer</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Credits */}
        {filteredPerks.length > 0 && (
          <div>
            <div style={{fontSize:20,color:"var(--text)",fontWeight:700,letterSpacing:"-.02em",margin:"28px 0 12px"}}>Credits</div>
            {filteredPerks.map((p,i) => {
              const remaining = p.total - p.used;
              const pct = p.total > 0 ? Math.round(p.used / p.total * 100) : 0;
              const isActive = remaining <= 0;
              return (
                <div key={i} style={{borderBottom:i<filteredPerks.length-1?"1px solid var(--border)":"none"}}>
                <div role="button" tabIndex={0} aria-label={`Update how much of ${p.name} you've used`}
                  onClick={()=>{const k=`${p.dbId}:${p.name}`; setEditing(editing===k?null:k); setDraft(String(p.used));}}
                  onKeyDown={e=>{if(e.key==="Enter"){const k=`${p.dbId}:${p.name}`; setEditing(editing===k?null:k); setDraft(String(p.used));}}}
                  style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 0",cursor:"pointer",transition:"transform .2s"}}
                  onMouseEnter={e=>(e.currentTarget.style.transform="translateX(3px)")} onMouseLeave={e=>(e.currentTarget.style.transform="translateX(0)")}>
                  <div style={{display:"flex",alignItems:"center",gap:8,flex:1}}>
                    <div style={{width:6,height:6,borderRadius:"50%",background:p.color,flexShrink:0}}/>
                    <div>
                      <div style={{fontSize:13,color:"var(--text)"}}>{p.name}</div>
                      <div style={{fontSize:11,color:"var(--text2)"}}>{p.card.split(" ").slice(-2).join(" ")} · {p.resets}</div>
                    </div>
                  </div>
                  {!isActive && <div style={{width:80,height:3,borderRadius:2,background:`${p.color}20`,overflow:"hidden",margin:"0 12px",flexShrink:0}}>
                    <div style={{width:`${pct}%`,height:"100%",borderRadius:2,background:p.color,transition:"width .6s cubic-bezier(.22,1,.36,1)"}}/>
                  </div>}
                  <div style={{textAlign:"right",minWidth:55}}>
                    {isActive ? (
                      <div style={{fontSize:12,fontWeight:500,color:colors.green}}>Active</div>
                    ) : (
                      <>
                        <div style={{fontSize:13,fontWeight:500,color:p.color}}>${remaining}</div>
                        <div style={{fontSize:10,color:"var(--text2)"}}>of ${p.total}</div>
                      </>
                    )}
                  </div>
                </div>
                {editing === `${p.dbId}:${p.name}` && (
                  <form onSubmit={e=>{e.preventDefault(); const v=parseFloat(draft); if(!isNaN(v)) saveUsage(`${p.dbId}:${p.name}`, Math.min(p.total, Math.max(0, v)));}}
                    style={{display:"flex",alignItems:"center",gap:8,padding:"0 0 12px 14px",fontSize:12,color:"var(--text2)"}}>
                    <label htmlFor={`used-${i}`}>Used so far: $</label>
                    <input id={`used-${i}`} type="number" min={0} max={p.total} step="1" value={draft} autoFocus
                      onChange={e=>setDraft(e.target.value)}
                      style={{width:80,padding:"6px 8px",borderRadius:6,border:"1px solid var(--border2)",background:"var(--surface)",color:"var(--text)",fontSize:12}}/>
                    <span>of ${p.total}</span>
                    <button type="submit" className="press" style={{padding:"6px 12px",borderRadius:6,border:"none",background:"var(--accent)",color:"white",fontSize:12,cursor:"pointer"}}>Save</button>
                  </form>
                )}
                </div>
              );
            })}
          </div>
        )}

        {/* Missing value */}
        {missingValue > 0 && (
          <div style={{marginTop:24,paddingTop:20,borderTop:"1px solid var(--border)"}}>
            <div style={{fontSize:20,fontWeight:500,color:"var(--text)",letterSpacing:"-.5px"}}>${missingValue.toLocaleString()}<span style={{fontSize:12,color:"var(--text2)",fontWeight:400}}>/year</span></div>
            <div style={{fontSize:12,color:"var(--text2)",marginTop:2}}>In credits from cards you don't own</div>
            <div style={{display:"flex",gap:6,marginTop:10,flexWrap:"wrap"}}>
              {unusedCards.slice(0,3).map((uc,i) => (
                <span key={i} style={{fontSize:11,padding:"4px 10px",borderRadius:6,border:"1px solid var(--border)",color:"var(--text2)"}}>{uc.card} ${uc.perks.reduce((s,p)=>s+p.total,0)}</span>
              ))}
              {unusedCards.length > 3 && <span style={{fontSize:11,padding:"4px 10px",borderRadius:6,border:"1px solid var(--border)",color:"var(--text2)"}}>+{unusedCards.length-3} more</span>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
