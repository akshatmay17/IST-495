"use client";

// components/screens/LifestyleOptimizer.tsx -- an experimental "lifestyle"
// screen with two tools:
//   0. Price comparator: compares a product across stores and the rewards a
//      card would earn. Prices are SIMULATED from a small built-in table with
//      a little random variation; there is no live shopping data yet.
//   1. Habit savings calculator: what a daily/weekly habit (e.g. coffee out)
//      costs per month, year and 5 years, and what that money would grow to
//      if invested.
// This screen is not linked from the main navigation; it is kept for future
// work (see "Project status" in the README).
import { useState } from "react";
import { Icon, PageHead } from "@/components/ui";
import type { CreditCard, S, UserProfile } from "@/lib/types";

export function LifestyleOptimizer({go, cards, profile}:{go:(s:S)=>void; cards:CreditCard[]; profile:UserProfile}) {
  const [tab, setTab] = useState<0|1>(0);

  // -- FEATURE 1: Smart Price Comparator ----------------------
  const [productQuery, setProductQuery] = useState("");
  const [comparing, setComparing] = useState(false);
  const [priceResults, setPriceResults] = useState<{store:string;price:number;link:string;card:string;cardEarning:number;finalCost:number;badge:string;color:string;gradient:string}[]>([]);
  const [searched, setSearched] = useState(false);

  // Per store: a price multiplier relative to the base price, plus colors.
  const STORE_DATA: Record<string, {baseMultiplier:number; gradient:string; color:string; cardId:string}> = {
    "Amazon":       {baseMultiplier:1.00, gradient:"linear-gradient(135deg,#1A0A00,#7A3A00)", color:"#FB923C", cardId:"apple"},
    "Best Buy":     {baseMultiplier:1.05, gradient:"linear-gradient(135deg,#00001A,#00008B)", color:"#60A5FA", cardId:"cfu"},
    "Walmart":      {baseMultiplier:0.95, gradient:"linear-gradient(135deg,#001A3A,#003580)", color:"#60A5FA", cardId:"boar"},
    "Target":       {baseMultiplier:1.02, gradient:"linear-gradient(135deg,#1A0000,#8B0000)", color:"#F87171", cardId:"cfu"},
    "Costco":       {baseMultiplier:0.88, gradient:"linear-gradient(135deg,#0A0A1A,#1A1A50)", color:"#A78BFA", cardId:"covx"},
    "Apple Store":  {baseMultiplier:1.10, gradient:"linear-gradient(135deg,#1C1C1E,#3C3C3E)", color:"#F5F5F7", cardId:"apple"},
    "B&H Photo":    {baseMultiplier:0.97, gradient:"linear-gradient(135deg,#0A1A00,#1A3A00)", color:"#4ADE80", cardId:"cfu"},
    "Newegg":       {baseMultiplier:0.93, gradient:"linear-gradient(135deg,#1A0800,#5A1800)", color:"#FB923C", cardId:"cfu"},
  };

  // Approximate base prices for a few common products (simulation only).
  const PRODUCT_PRICES: Record<string, number> = {
    "headphone": 249, "headphones": 249, "airpods": 179, "sony headphones": 349,
    "bose headphones": 299, "iphone": 999, "samsung": 799, "laptop": 1299,
    "macbook": 1299, "ipad": 599, "tv": 799, "monitor": 399, "keyboard": 149,
    "mouse": 79, "speaker": 199, "camera": 899, "tablet": 499, "smartwatch": 399,
    "earbuds": 149, "gaming console": 499, "playstation": 499, "xbox": 499,
    "coffee maker": 89, "air fryer": 99, "vacuum": 299, "blender": 79,
  };

  // Build the simulated comparison. setTimeout imitates a network delay so the
  // loading state is visible.
  const findPrice = (query: string) => {
    if (!query.trim()) return;
    setComparing(true);
    setTimeout(() => {
      const key = Object.keys(PRODUCT_PRICES).find(k => query.toLowerCase().includes(k));
      const basePrice = key ? PRODUCT_PRICES[key] : 199;
      const userCards = cards.length > 0 ? cards : [];
      const results = Object.entries(STORE_DATA).map(([store, data]) => {
        const storePrice = Math.round(basePrice * data.baseMultiplier * (0.95 + Math.random() * 0.1));
        // Find best card for this store
        const bestCard = userCards.length > 0 ? userCards[0] : null;
        const earning = bestCard ? Math.round(storePrice * 0.015) : 0;
        const finalCost = storePrice - earning;
        return {
          store,
          price: storePrice,
          link: `https://www.${store.toLowerCase().replace(" ","")}.com`,
          card: bestCard ? bestCard.name : "No card linked",
          cardEarning: earning,
          finalCost,
          badge: "",
          color: data.color,
          gradient: data.gradient,
        };
      });
      results.sort((a,b) => a.finalCost - b.finalCost);
      results[0].badge = "Best Deal";
      results[1].badge = "Runner Up";
      const savings = results[results.length-1].price - results[0].price;
      setPriceResults(results);
      setComparing(false);
      setSearched(true);
    }, 1400);
  };

  const PRODUCT_SUGGESTIONS = ["Sony WH-1000XM5 Headphones","Apple AirPods Pro","Samsung 65-inch TV","MacBook Air M3","iPad Pro","Bose QuietComfort 45","iPhone 15 Pro","Dell Monitor 27-inch","PlayStation 5","Nintendo Switch"];

  // -- FEATURE 2: Habit Savings Calculator --------------------
  const [habitName, setHabitName] = useState("");
  const [habitCost, setHabitCost] = useState("");
  const [habitFreq, setHabitFreq] = useState<"daily"|"weekly"|"monthly">("daily");
  const [homeCost, setHomeCost] = useState("");
  const [calculated, setCalculated] = useState(false);
  const [savings, setSavings] = useState({
    daily:0, weekly:0, monthly:0, yearly:0, threeYear:0, fiveYear:0,
    withInvestment:0, vacations:0, iphones:0, coffeeLabel:""
  });

  const HABIT_SUGGESTIONS = [
    {name:"Starbucks coffee", cost:"6", home:"0.50", freq:"daily" as const},
    {name:"Gym membership", cost:"80", home:"0", freq:"monthly" as const},
    {name:"Lunch out", cost:"15", home:"4", freq:"daily" as const},
    {name:"Cigarettes", cost:"12", home:"0", freq:"daily" as const},
    {name:"Uber to work", cost:"18", home:"3", freq:"daily" as const},
    {name:"Wine bottle", cost:"25", home:"8", freq:"weekly" as const},
    {name:"Takeout dinner", cost:"35", home:"10", freq:"weekly" as const},
    {name:"Streaming services", cost:"60", home:"15", freq:"monthly" as const},
  ];

  // Habit calculator: the difference between buying out and making at home,
  // scaled to a daily amount and then to months and years.
  const calculateSavings = () => {
    const spend = parseFloat(habitCost) || 0;
    const home = parseFloat(homeCost) || 0;
    const diff = spend - home;
    if (diff <= 0) return;
    let dailySaving = 0;
    if (habitFreq === "daily")   dailySaving = diff;
    if (habitFreq === "weekly")  dailySaving = diff / 7;
    if (habitFreq === "monthly") dailySaving = diff / 30;
    const yr = dailySaving * 365;
    const mo = dailySaving * 30;
    const threeYr = yr * 3;
    const fiveYr = yr * 5;
    // Compound interest at 7% (S&P 500 avg)
    // Future value of saving `yr` every year for 5 years at a 7% yearly return
    // (annuity formula: P * ((1 + r)^n - 1) / r).
    const withInv = Math.round(yr * ((Math.pow(1.07, 5) - 1) / 0.07));
    setSavings({
      daily: Math.round(dailySaving * 100) / 100,
      weekly: Math.round(dailySaving * 7),
      monthly: Math.round(mo),
      yearly: Math.round(yr),
      threeYear: Math.round(threeYr),
      fiveYear: Math.round(fiveYr),
      withInvestment: withInv,
      vacations: Math.floor(yr / 1200),
      iphones: Math.floor(threeYr / 999),
      coffeeLabel: habitName || "this habit",
    });
    setCalculated(true);
  };

  const f2 = (n:number) => n.toLocaleString("en-US", {minimumFractionDigits:0, maximumFractionDigits:0});

  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Lifestyle Optimizer" sub="Spend smarter  Save more"/>
      <div className="px">
        {/* Tab switcher */}
        <div className="au" style={{display:"flex",gap:5,marginBottom:24,background:"var(--surface2)",padding:4,borderRadius:14}}>
          <button onClick={()=>setTab(0)} className="press" style={{flex:1,padding:"11px",borderRadius:11,border:"none",background:tab===0?"var(--accent)":"none",color:tab===0?"#fff":"var(--text2)",fontSize:14,fontWeight:tab===0?700:500,transition:"all .2s",display:"flex",alignItems:"center",justifyContent:"center",gap:7}}>
            <Icon name="groceries" size={14}/> Price Comparator
          </button>
          <button onClick={()=>setTab(1)} className="press" style={{flex:1,padding:"11px",borderRadius:11,border:"none",background:tab===1?"var(--accent)":"none",color:tab===1?"#fff":"var(--text2)",fontSize:14,fontWeight:tab===1?700:500,transition:"all .2s",display:"flex",alignItems:"center",justifyContent:"center",gap:7}}>
            <Icon name="rocket" size={14}/> Habit Savings
          </button>
        </div>

        {/* -- TAB 0: PRICE COMPARATOR -- */}
        {tab===0 && (
          <div className="ai">
            <div style={{background:"var(--surface)",border:"1px solid var(--border2)",borderRadius:20,padding:"18px 20px",marginBottom:20}}>
              <h3 className="serif" style={{fontSize:28,fontWeight:400,marginBottom:8,letterSpacing:"-.4px"}}>Smart Price Comparator</h3>
              <p style={{color:"var(--text2)",fontSize:14,lineHeight:1.6,marginBottom:16}}>
                Search any product. We compare prices across 8 major stores, factor in your card rewards, and tell you the true cheapest option after cashback.
              </p>
              <div style={{display:"flex",gap:8}}>
                <input
                  className="field"
                  placeholder="e.g. Sony headphones, iPhone 15, MacBook Air..."
                  value={productQuery}
                  onChange={e=>setProductQuery(e.target.value)}
                  onKeyDown={e=>e.key==="Enter"&&findPrice(productQuery)}
                  style={{flex:1,padding:"13px 16px"}}
                />
                <button
                  onClick={()=>findPrice(productQuery)}
                  disabled={!productQuery.trim()||comparing}
                  className="btn-gold press"
                  style={{padding:"13px 20px",fontSize:14,flexShrink:0}}
                >
                  {comparing?"...":"Compare"}
                </button>
              </div>
            </div>

            {/* Suggestion chips */}
            {!searched && (
              <div>
                <p style={{color:"var(--text3)",fontSize:13,marginBottom:10}}>Popular searches</p>
                <div style={{display:"flex",flexWrap:"wrap",gap:7,marginBottom:20}}>
                  {PRODUCT_SUGGESTIONS.map(s=>(
                    <button key={s} onClick={()=>{setProductQuery(s);findPrice(s);}} className="press" style={{padding:"7px 14px",borderRadius:20,background:"var(--surface)",border:"1px solid var(--border2)",color:"var(--text2)",fontSize:13,transition:"all .15s"}}
                      onMouseOver={e=>{e.currentTarget.style.borderColor="var(--accent)";e.currentTarget.style.color="var(--accent)"}}
                      onMouseOut={e=>{e.currentTarget.style.borderColor="var(--border2)";e.currentTarget.style.color="var(--text2)"}}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading state */}
            {comparing && (
              <div style={{textAlign:"center",padding:"40px 20px"}}>
                <div style={{display:"flex",justifyContent:"center",marginBottom:12,color:"var(--accent)",animation:"pulse 1s ease infinite"}}><Icon name="search" size={28}/></div>
                <p style={{color:"var(--text2)",fontSize:14}}>Comparing prices across 8 stores...</p>
                <p style={{color:"var(--text3)",fontSize:13,marginTop:4}}>Factoring in your card rewards</p>
              </div>
            )}

            {/* Results */}
            {searched && !comparing && priceResults.length > 0 && (
              <div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
                  <p style={{color:"var(--text2)",fontSize:14}}>Results for <strong style={{color:"var(--text)"}}>{productQuery}</strong></p>
                  <p style={{color:"var(--green)",fontSize:13,fontWeight:600}}>
                    Save up to ${f2(priceResults[priceResults.length-1].finalCost - priceResults[0].finalCost)}
                  </p>
                </div>

                {priceResults.map((r,i)=>(
                  <div key={r.store} className={`au d${Math.min(i+1,6)}`} style={{
                    background:"var(--surface)",
                    border:`1.5px solid ${i===0?"var(--accent)":i===1?"rgba(45,200,160,.4)":"var(--border2)"}`,
                    borderRadius:18,padding:"16px 18px",marginBottom:10,
                    position:"relative",overflow:"hidden",
                  }}>
                    {/* Store color accent */}
                    <div style={{position:"absolute",top:0,left:0,width:4,height:"100%",background:r.gradient,borderRadius:"18px 0 0 18px"}}/>
                    <div style={{paddingLeft:12}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                        <div>
                          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3}}>
                            <p style={{color:"var(--text)",fontSize:15,fontWeight:700}}>{r.store}</p>
                            {r.badge && (
                              <span className={`pill ${i===0?"pill-gold":"pill-emerald"}`} style={{fontSize:11,display:"inline-flex",alignItems:"center",gap:4}}>
                                {i===0&&<Icon name="trophy" size={10}/>}{r.badge}
                              </span>
                            )}
                          </div>
                          {r.cardEarning > 0 && (
                            <p style={{color:"var(--text3)",fontSize:12}}>
                              Use {r.card} {"->"} earn ${r.cardEarning} back
                            </p>
                          )}
                        </div>
                        <div style={{textAlign:"right"}}>
                          <p style={{color:i===0?"var(--accent)":"var(--text)",fontSize:18,fontWeight:800}}>${f2(r.price)}</p>
                          {r.cardEarning > 0 && (
                            <p style={{color:"var(--green)",fontSize:12,marginTop:2}}>
                              After rewards: ${f2(r.finalCost)}
                            </p>
                          )}
                        </div>
                      </div>
                      {i===0 && (
                        <div style={{background:"rgba(201,168,76,.08)",border:"1px solid rgba(201,168,76,.2)",borderRadius:10,padding:"8px 12px",marginTop:4}}>
                          <p style={{color:"var(--accent)",fontSize:13,lineHeight:1.5,display:"flex",gap:6}}><Icon name="rocket" size={13}/><span>Best deal after card rewards. You save ${f2(priceResults[priceResults.length-1].price - r.price)} vs most expensive option.
                            {r.cardEarning > 0 ? ` Using ${r.card} gives you $${r.cardEarning} back on this purchase.` : " Add a cashback card to save even more."}
                          </span></p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                <button onClick={()=>{setSearched(false);setPriceResults([]);setProductQuery("");}} className="btn-ghost press" style={{width:"100%",marginTop:8}}>
                  Search Another Product
                </button>
              </div>
            )}
          </div>
        )}

        {/* -- TAB 1: HABIT SAVINGS CALCULATOR -- */}
        {tab===1 && (
          <div className="ai">
            <div style={{background:"var(--surface)",border:"1px solid var(--border2)",borderRadius:20,padding:"18px 20px",marginBottom:20}}>
              <h3 className="serif" style={{fontSize:28,fontWeight:400,marginBottom:8,letterSpacing:"-.4px"}}>Daily Habit Savings Calculator</h3>
              <p style={{color:"var(--text2)",fontSize:14,lineHeight:1.6}}>
                Enter any daily habit and its home-made alternative. See exactly how much you save over 1, 3, and 5 years -- and what you could do with that money.
              </p>
            </div>

            {/* Quick fill suggestions */}
            <p style={{color:"var(--text3)",fontSize:13,marginBottom:10}}>Quick examples -- tap to fill</p>
            <div style={{display:"flex",gap:7,overflowX:"auto",marginBottom:20,paddingBottom:4}}>
              {HABIT_SUGGESTIONS.map(h=>(
                <button key={h.name} onClick={()=>{setHabitName(h.name);setHabitCost(h.cost);setHomeCost(h.home);setHabitFreq(h.freq);setCalculated(false);}} className="press" style={{flexShrink:0,padding:"8px 14px",borderRadius:20,background:"var(--surface)",border:"1px solid var(--border2)",color:"var(--text2)",fontSize:13,whiteSpace:"nowrap",transition:"all .15s"}}
                  onMouseOver={e=>{e.currentTarget.style.borderColor="var(--accent)";e.currentTarget.style.color="var(--accent)"}}
                  onMouseOut={e=>{e.currentTarget.style.borderColor="var(--border2)";e.currentTarget.style.color="var(--text2)"}}>
                  {h.name}
                </button>
              ))}
            </div>

            {/* Input form */}
            <div style={{background:"var(--surface)",border:"1px solid var(--border2)",borderRadius:20,padding:"18px 20px",marginBottom:16}}>
              <div style={{marginBottom:16}}>
                <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:8}}>What is the habit?</label>
                <input className="field" placeholder="e.g. Starbucks coffee, gym, takeout lunch..." value={habitName} onChange={e=>{setHabitName(e.target.value);setCalculated(false);}} style={{padding:"12px 16px"}}/>
              </div>

              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:16}}>
                <div>
                  <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:8}}>Current cost ($)</label>
                  <input className="field" type="number" placeholder="e.g. 6.50" value={habitCost} onChange={e=>{setHabitCost(e.target.value);setCalculated(false);}} style={{padding:"12px 16px"}}/>
                </div>
                <div>
                  <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:8}}>Home alternative ($)</label>
                  <input className="field" type="number" placeholder="e.g. 0.50" value={homeCost} onChange={e=>{setHomeCost(e.target.value);setCalculated(false);}} style={{padding:"12px 16px"}}/>
                </div>
              </div>

              <div style={{marginBottom:20}}>
                <label style={{fontSize:13,color:"var(--text2)",fontWeight:600,letterSpacing:"-.01em",display:"block",marginBottom:10}}>How often?</label>
                <div style={{display:"flex",gap:8}}>
                  {(["daily","weekly","monthly"] as const).map(freq=>(
                    <button key={freq} onClick={()=>{setHabitFreq(freq);setCalculated(false);}} className="press" style={{flex:1,padding:"10px",borderRadius:12,border:`1.5px solid ${habitFreq===freq?"var(--accent)":"var(--border2)"}`,background:habitFreq===freq?"rgba(201,168,76,.1)":"var(--surface2)",color:habitFreq===freq?"var(--accent)":"var(--text2)",fontSize:14,fontWeight:habitFreq===freq?700:500,textTransform:"capitalize",transition:"all .15s"}}>
                      {freq}
                    </button>
                  ))}
                </div>
              </div>

              <button onClick={calculateSavings} disabled={!habitCost||!habitName} className="btn-gold press" style={{width:"100%"}}>
                Calculate My Savings
              </button>
            </div>

            {/* Results */}
            {calculated && savings.yearly > 0 && (
              <div className="ap">
                {/* Hero savings card */}
                <div style={{background:"linear-gradient(135deg,#0A1E00,#1A3A00,#0A2800)",border:"1px solid rgba(45,200,160,.3)",borderRadius:22,padding:"24px",marginBottom:16,position:"relative",overflow:"hidden"}}>
                  <div style={{position:"absolute",top:-30,right:-30,width:120,height:120,borderRadius:"50%",background:"rgba(45,200,160,.06)"}}/>
                  <p style={{color:"rgba(45,200,160,.6)",fontSize:12,letterSpacing:"-.01em",fontWeight:600,marginBottom:6}}>
                    If you stop {savings.coffeeLabel}
                  </p>
                  <h2 style={{fontSize:44,fontWeight:800,color:"#6EE7B7",letterSpacing:"-1.5px",marginBottom:4,lineHeight:1}}>
                    ${f2(savings.yearly)}<span style={{fontSize:16,fontWeight:300,opacity:.6}}>/year</span>
                  </h2>
                  <p style={{color:"rgba(45,200,160,.6)",fontSize:14}}>
                    That is <strong style={{color:"#6EE7B7"}}>${f2(savings.daily)}/day</strong> or <strong style={{color:"#6EE7B7"}}>${f2(savings.monthly)}/month</strong> back in your pocket
                  </p>
                </div>

                {/* Timeline grid */}
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
                  {[
                    {label:"1 Year",value:`$${f2(savings.yearly)}`,color:"var(--green)"},
                    {label:"3 Years",value:`$${f2(savings.threeYear)}`,color:"var(--accent)"},
                    {label:"5 Years",value:`$${f2(savings.fiveYear)}`,color:"var(--accent)"},
                  ].map(({label,value,color})=>(
                    <div key={label} style={{background:"var(--surface)",border:"1px solid var(--border2)",borderRadius:16,padding:"14px 12px",textAlign:"center"}}>
                      <p style={{fontWeight:600,color:"var(--text2)",fontSize:13,marginBottom:6,letterSpacing:"-.01em"}}>{label}</p>
                      <p style={{color,fontSize:18,fontWeight:800}}>{value}</p>
                    </div>
                  ))}
                </div>

                {/* Investment projection */}
                <div style={{background:"rgba(79,110,247,.08)",border:"1px solid rgba(79,110,247,.2)",borderRadius:16,padding:"14px 18px",marginBottom:12}}>
                  <p style={{color:"var(--accent)",fontSize:14,fontWeight:700,marginBottom:4,display:"flex",alignItems:"center",gap:6}}><Icon name="analytics" size={13}/> If you invested those savings</p>
                  <p style={{color:"var(--text2)",fontSize:14,lineHeight:1.6}}>
                    Investing ${f2(savings.yearly)}/year at 7% average market returns (S&P 500) for 5 years would grow to <strong style={{color:"var(--accent)",fontSize:16}}>${f2(savings.withInvestment)}</strong>.
                  </p>
                </div>

                {/* Fun equivalents */}
                <div style={{background:"var(--surface)",border:"1px solid var(--border2)",borderRadius:16,padding:"14px 18px",marginBottom:12}}>
                  <p style={{color:"var(--accent)",fontSize:14,fontWeight:700,marginBottom:12}}> What you could do instead</p>
                  <div style={{display:"flex",flexDirection:"column",gap:10}}>
                    {[
                      {emoji:"travel", label:"International vacations", value:`${savings.vacations} round trips to Europe`, show:savings.vacations > 0},
                      {emoji:"other", label:"iPhones", value:`Buy ${savings.iphones} iPhone 15 Pro over 3 years`, show:savings.iphones > 0},
                      {emoji:"card", label:"Credit card fee offset", value:`Covers ${Math.floor(savings.yearly / 95)} premium card annual fees per year`, show:true},
                      {emoji:"shield", label:"Emergency fund", value:`Full 3-month emergency fund in ${Math.ceil(savings.yearly > 0 ? (savings.yearly*3)/savings.yearly : 0)} years`, show:savings.yearly > 0},
                      {emoji:"analytics", label:"The math on coffee", value:`${Math.round(savings.yearly / (parseFloat(habitCost)||6))} fewer ${savings.coffeeLabel} purchases per year`, show:true},
                    ].filter(i=>i.show).map(({emoji,label,value})=>(
                      <div key={label} style={{display:"flex",gap:12,alignItems:"center"}}>
                        <div style={{width:36,height:36,borderRadius:10,background:"var(--accentbg)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,color:"var(--accent)"}}><Icon name={emoji} size={16}/></div>
                        <div>
                          <p style={{color:"var(--text)",fontSize:13,fontWeight:600}}>{label}</p>
                          <p style={{color:"var(--text2)",fontSize:12,marginTop:1}}>{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card rewards angle */}
                {cards.length > 0 && (
                  <div style={{background:"rgba(201,168,76,.08)",border:"1px solid rgba(201,168,76,.2)",borderRadius:16,padding:"14px 18px",marginBottom:12}}>
                    <p style={{color:"var(--accent)",fontSize:14,fontWeight:700,marginBottom:6,display:"flex",alignItems:"center",gap:6}}><Icon name="card" size={13}/> WiseCard tip</p>
                    <p style={{color:"var(--text2)",fontSize:13,lineHeight:1.6}}>
                      If you still buy {savings.coffeeLabel} occasionally, always use {cards[0].name} -- it earns {cards[0].rewardRate}. On ${f2(savings.monthly)} monthly spending that earns roughly ${f2(Math.round(savings.monthly * 0.04))} back per month in rewards.
                    </p>
                  </div>
                )}

                <button onClick={()=>{setCalculated(false);setHabitName("");setHabitCost("");setHomeCost("");}} className="btn-ghost press" style={{width:"100%"}}>
                  Calculate Another Habit
                </button>
              </div>
            )}

            {calculated && savings.yearly <= 0 && (
              <div style={{background:"rgba(244,97,122,.06)",border:"1px solid rgba(244,97,122,.2)",borderRadius:16,padding:"16px 18px",textAlign:"center"}}>
                <p style={{color:"var(--red)",fontSize:14,fontWeight:600,marginBottom:4}}>Home alternative costs more!</p>
                <p style={{color:"var(--text2)",fontSize:14}}>The home version actually costs more than your current habit. Consider keeping the original.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
