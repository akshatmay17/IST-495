"use client";

// components/screens/AddCard.tsx -- adding a card to the wallet, in 2 steps:
//   1. "search":  find the card in the catalog (lib/data.ts CARD_DB) with the
//      forgiving search in lib/cardSearch.ts, or filter by category chip.
//   2. "details": review the card's bonus and benefits, then enter your own
//      balance, limit, minimum payment, due date and points.
// handleAdd() builds the CreditCard object and passes it to onAdd()
// (addCard in app/page.tsx), which saves it to Supabase.
import { useState } from "react";
import { Icon, NetworkBadge, PageHead } from "@/components/ui";
import { CARD_DB } from "@/lib/data";
import { searchCards } from "@/lib/cardSearch";
import { CardChip, CardThumb } from "@/components/CardArt";
import type { CreditCard, S } from "@/lib/types";

export function AddCard({ go, onAdd }: { go:(s:S)=>void; onAdd:(card:CreditCard)=>void }) {
  // search: what the user typed; selected: the catalog card they picked;
  // form: their own numbers (strings while typing, converted in handleAdd);
  // step: which of the two steps is showing.
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<typeof CARD_DB[0]|null>(null);
  const [form, setForm] = useState({ balance:"", limit:"", minPayment:"", dueDate:"", points:"" });
  const [step, setStep] = useState<"search"|"details">("search");
  const [openedDate, setOpenedDate] = useState(new Date().toISOString().slice(0,10));
  // Update one field of the form, keeping the others.
  const setF = (k: keyof typeof form, v: string) => setForm(p=>({...p,[k]:v}));

  // Re-run on every keystroke: cards matching the query, best match first.
  const filtered = searchCards(CARD_DB, search);

  const handleAdd = () => {
    if (!selected) return;
    // Catalog details (rewards, fee, benefits) + the user's own numbers.
    // The id is temporary; app/page.tsx swaps it for the database id.
    const newCard: CreditCard = {
      id: Date.now().toString(),
      dbId: selected.id,
      openedDate: openedDate || new Date().toISOString().slice(0,10),
      name: selected.name,
      issuer: selected.issuer,
      gradient: selected.gradient,
      accentColor: selected.accentColor,
      balance: parseFloat(form.balance)||0,
      limit: parseFloat(form.limit)||0,
      minPayment: parseFloat(form.minPayment)||0,
      dueDate: form.dueDate,
      points: parseFloat(form.points)||0,
      apr: (selected as any).apr || "19.99%-29.99% Variable",
      rewardRate: selected.rewardRate,
      annualFee: selected.annualFee,
      perksValue: selected.perksValue,
      cashback: selected.cashback,
      category: selected.category,
      signupBonus: selected.signupBonus || "",
      bestFor: selected.bestFor || [],
      keyBenefits: selected.keyBenefits || [],
      bestPlaces: selected.bestPlaces || [],
      notGoodFor: selected.notGoodFor || [],
      offers: [],
    };
    onAdd(newCard);
    go("cards");
  };

  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title={step==="search"?"Add a Card":"Card Details"} back={step==="details"?()=>setStep("search"):()=>go("cards")} />
      <div className="px">
        {step==="search" && (
          <div className="ai">
            <p style={{color:"var(--text2)",fontSize:14,marginBottom:20,lineHeight:1.6}}>Search from 50+ US credit cards. We'll auto-fill reward rates, perks, and offers.</p>
            <div style={{position:"relative",marginBottom:20}}>
              <input className="field" type="text" inputMode="search" enterKeyHint="search" aria-label="Search cards" placeholder="Try “amex blue”, “sapphire” or “cap one”" value={search} onChange={e=>setSearch(e.target.value)} style={{paddingRight:44,boxSizing:"border-box"}} autoFocus autoComplete="off" spellCheck={false}/>
              {search && (
                <button type="button" onClick={()=>setSearch("")} aria-label="Clear search" className="press" style={{position:"absolute",right:10,top:"50%",transform:"translateY(-50%)",width:26,height:26,borderRadius:"50%",border:"none",background:"var(--border2)",color:"var(--text2)",fontSize:14,lineHeight:"26px",cursor:"pointer"}}>×</button>
              )}
            </div>

            {/* Categories */}
            <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:16}}>
              {["travel","cashback","dining","groceries","hotel","airline"].map(cat=>(
                <button key={cat} onClick={()=>setSearch(cat)} className="press pill pill-gold" style={{fontSize:12,textTransform:"capitalize"}}>{cat}</button>
              ))}
            </div>

            {search.trim() && filtered.length>0 && (
              <p aria-live="polite" style={{color:"var(--text3)",fontSize:12,marginBottom:10}}>
                {filtered.length} {filtered.length===1?"card":"cards"}
              </p>
            )}
            {filtered.length===0 && (
              <div style={{textAlign:"center",padding:"40px 16px",color:"var(--text2)"}}>
                <p style={{fontSize:15,fontWeight:600,color:"var(--text)",marginBottom:6}}>No cards match “{search.trim()}”</p>
                <p style={{fontSize:13}}>Try the bank or just the first few letters of the card name.</p>
              </div>
            )}
            <div style={{display:"flex",flexDirection:"column",gap:8,maxHeight:480,overflowY:"auto"}}>
              {filtered.map(card=>(
                <button key={card.id} onClick={()=>{setSelected(card);setStep("details");}} className="hover-lift press" style={{
                  background:"var(--surface)",border:"1px solid var(--border2)",
                  borderRadius:18,padding:"14px 16px",textAlign:"left",
                  display:"flex",gap:14,alignItems:"flex-start",transition:"border-color .2s",
                }}
                  onMouseOver={e=>(e.currentTarget.style.borderColor="var(--accent)")}
                  onMouseOut={e=>(e.currentTarget.style.borderColor="var(--border2)")}>
                  {/* Mini card artwork (components/CardArt.tsx). */}
                  <div style={{marginTop:3}}><CardThumb gradient={card.gradient}/></div>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:3}}>
                      <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{card.name}</p>
                      <span className="pill pill-emerald" style={{fontSize:11,flexShrink:0,marginLeft:8}}>{card.cashback}</span>
                    </div>
                    {(card as any).discontinued && (
                      <div style={{display:"flex",alignItems:"center",gap:5,background:"var(--redbg)",borderRadius:7,padding:"4px 8px",marginBottom:6,width:"fit-content"}}>
                        <Icon name="alert" size={11} color="var(--red)"/>
                        <span style={{color:"var(--red)",fontSize:11,fontWeight:600}}>Discontinued for new applicants</span>
                      </div>
                    )}
                    <p style={{color:"var(--text2)",fontSize:12,marginBottom:3}}>{card.issuer} · ${card.annualFee}/yr fee</p>
                    <p style={{color:"var(--accent)",fontSize:12,fontWeight:600,marginBottom:6}}>{card.rewardRate}</p>
                    {(card as any).bestFor && (card as any).bestFor.slice(0,2).map((b:string,bi:number)=>(
                      <div key={bi} style={{display:"flex",alignItems:"center",gap:5,marginBottom:2}}>
                        <span style={{width:4,height:4,borderRadius:"50%",background:"var(--green)",flexShrink:0}}/>
                        <span style={{color:"var(--text2)",fontSize:11}}>{b}</span>
                      </div>
                    ))}
                    {(card as any).signupBonus && (
                      <p style={{color:"var(--amber)",fontSize:11,marginTop:6,fontWeight:500,display:"flex",alignItems:"center",gap:4}}>
                        <Icon name="gift" size={10}/> {(card as any).signupBonus.split(" -- ")[0]}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step==="details" && selected && (
          <div className="ai">
            {/* Card preview */}
            <div style={{background:selected.gradient,borderRadius:20,padding:"24px",marginBottom:24,position:"relative",overflow:"hidden",boxShadow:"0 8px 32px rgba(0,0,0,.5)"}}>
              <div style={{position:"absolute",top:-20,right:-20,width:100,height:100,borderRadius:"50%",background:"rgba(255,255,255,.06)"}}/>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <p style={{fontWeight:600,color:"rgba(255,255,255,.5)",fontSize:12,letterSpacing:"-.01em",marginBottom:4}}>{selected.issuer}</p>
                <NetworkBadge issuer={selected.issuer} size={20}/>
              </div>
              <div style={{margin:"10px 0 14px"}}><CardChip width={40}/></div>
              <p style={{color:"#fff",fontSize:20,fontWeight:700,marginBottom:12}}>{selected.name}</p>
              <p style={{color:selected.accentColor,fontSize:14}}>{selected.rewardRate}</p>
              <div style={{display:"flex",gap:12,marginTop:16}}>
                <span className="pill" style={{background:"rgba(255,255,255,.15)",color:"#fff",fontSize:12}}>${selected.annualFee}/yr fee</span>
                <span className="pill" style={{background:"rgba(255,255,255,.15)",color:"#fff",fontSize:12}}>Perks: ${selected.perksValue}/yr</span>
              </div>
            </div>

            {(selected as any).discontinued && (
              <div style={{background:"var(--redbg)",border:"1px solid rgba(220,38,38,.2)",borderRadius:14,padding:"14px 16px",marginBottom:20,display:"flex",gap:10,alignItems:"flex-start"}}>
                <Icon name="alert" size={18} color="var(--red)"/>
                <div>
                  <p style={{color:"var(--red)",fontSize:13,fontWeight:700,marginBottom:4}}>No longer accepting new applicants</p>
                  <p style={{color:"var(--text2)",fontSize:12,lineHeight:1.5}}>{(selected as any).discontinuedNote}</p>
                </div>
              </div>
            )}

            {/* Signup Bonus */}
            {selected.signupBonus && (
              <div style={{background:"rgba(240,164,41,.08)",border:"1px solid rgba(240,164,41,.25)",borderRadius:14,padding:"12px 16px",marginBottom:16}}>
                <p style={{color:"var(--amber)",fontSize:13,fontWeight:700,marginBottom:4,display:"flex",alignItems:"center",gap:6}}><Icon name="gift" size={13}/> Welcome Bonus</p>
                <p style={{color:"var(--text)",fontSize:14,lineHeight:1.5}}>{selected.signupBonus}</p>
              </div>
            )}

            {/* Best For */}
            {selected.bestFor && selected.bestFor.length > 0 && (
              <div style={{background:"rgba(45,200,160,.06)",border:"1px solid rgba(45,200,160,.2)",borderRadius:14,padding:"12px 16px",marginBottom:16}}>
                <p style={{color:"var(--green)",fontSize:13,fontWeight:700,marginBottom:8}}> Best Used For</p>
                {(selected.bestFor||[]).map((b:string,i:number)=>(
                  <div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:i<selected.bestFor.length-1?6:0}}>
                    <span style={{width:5,height:5,borderRadius:"50%",background:"var(--green)",flexShrink:0,marginTop:5}}/>
                    <p style={{color:"var(--text2)",fontSize:13,lineHeight:1.4}}>{b}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Key Benefits */}
            {selected.keyBenefits && selected.keyBenefits.length > 0 && (
              <div style={{background:"rgba(79,110,247,.06)",border:"1px solid rgba(79,110,247,.2)",borderRadius:14,padding:"12px 16px",marginBottom:16}}>
                <p style={{color:"var(--accent)",fontSize:13,fontWeight:700,marginBottom:8}}> Key Benefits</p>
                {(selected.keyBenefits||[]).map((b:string,i:number)=>(
                  <div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:i<selected.keyBenefits.length-1?6:0}}>
                    <span style={{color:"var(--accent)",fontSize:11,flexShrink:0,marginTop:2}}>{"->"}</span>
                    <p style={{color:"var(--text2)",fontSize:13,lineHeight:1.4}}>{b}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Best Places */}
            {selected.bestPlaces && selected.bestPlaces.length > 0 && (
              <div style={{background:"rgba(201,168,76,.06)",border:"1px solid rgba(201,168,76,.2)",borderRadius:14,padding:"12px 16px",marginBottom:16}}>
                <p style={{color:"var(--accent)",fontSize:13,fontWeight:700,marginBottom:8,display:"flex",alignItems:"center",gap:6}}><Icon name="globe" size={13}/> Where to Use It</p>
                {(selected.bestPlaces||[]).map((b:string,i:number)=>(
                  <div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:i<selected.bestPlaces.length-1?6:0}}>
                    <span style={{flexShrink:0,marginTop:2,color:"var(--accent)"}}><Icon name="check" size={10}/></span>
                    <p style={{color:"var(--text2)",fontSize:13,lineHeight:1.4}}>{b}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Not good for */}
            {selected.notGoodFor && selected.notGoodFor.length > 0 && (
              <div style={{background:"rgba(244,97,122,.05)",border:"1px solid rgba(244,97,122,.2)",borderRadius:14,padding:"12px 16px",marginBottom:20}}>
                <p style={{color:"var(--red)",fontSize:13,fontWeight:700,marginBottom:8}}> Not Great For</p>
                {(selected.notGoodFor||[]).map((b:string,i:number)=>(
                  <div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",marginBottom:i<selected.notGoodFor.length-1?6:0}}>
                    <span style={{color:"var(--red)",fontSize:11,flexShrink:0,marginTop:2}}></span>
                    <p style={{color:"var(--text2)",fontSize:13,lineHeight:1.4}}>{b}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="divider" style={{marginBottom:20}}/>
            <p style={{color:"var(--text2)",fontSize:14,marginBottom:20,lineHeight:1.6}}>Enter your card details. This stays private and encrypted on your device.</p>

            {[
              {k:"balance" as const, label:"Current Balance", placeholder:"$0.00", type:"number"},
              {k:"limit" as const, label:"Credit Limit", placeholder:"$0.00", type:"number"},
              {k:"minPayment" as const, label:"Minimum Payment Due", placeholder:"$0.00", type:"number"},
              {k:"dueDate" as const, label:"Payment Due Date", placeholder:"", type:"date"},
              {k:"points" as const, label:"Current Points/Miles Balance", placeholder:"0", type:"number"},
            ].map(({k,label,placeholder,type})=>(
              <div key={k} style={{marginBottom:16}}>
                <label style={{fontSize:13,color:"var(--text2)",fontWeight:600,letterSpacing:"-.01em",display:"block",marginBottom:6}}>{label}</label>
                <input className="field" type={type} placeholder={placeholder} value={form[k]} onChange={e=>setF(k,e.target.value)} style={{padding:"13px 16px"}}/>
              </div>
            ))}

            <div style={{marginBottom:16}}>
              <label style={{fontSize:13,color:"var(--text2)",fontWeight:600,letterSpacing:"-.01em",display:"block",marginBottom:6}}>Date You Opened This Card</label>
              <input className="field" type="date" value={openedDate} onChange={e=>setOpenedDate(e.target.value)} style={{padding:"13px 16px"}}/>
              <p style={{color:"var(--text3)",fontSize:12,marginTop:6}}>Used for annual fee reminders and 5/24 tracking</p>
            </div>

            <div style={{marginTop:24}}>
              <button onClick={handleAdd} className="btn-gold press" style={{width:"100%"}}>
                Add {selected.name} {"->"}
              </button>
              <p style={{color:"var(--text3)",fontSize:12,textAlign:"center",marginTop:10,display:"flex",alignItems:"center",justifyContent:"center",gap:5}}><Icon name="lock" size={10}/> Encrypted · Never shared · You can update anytime</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
