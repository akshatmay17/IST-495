"use client";

// components/screens/NetWorth.tsx -- net worth = what you own - what you owe.
// Assets (savings, car, investments...) are entered by the user and saved via
// onAddAsset / onDeleteAsset; debt is the total balance on their cards.

import { useState } from "react";
import { EmptyState, Icon, PageHead } from "@/components/ui";
import { f } from "@/lib/format";
import type { Asset, CreditCard, S } from "@/lib/types";

/* ============================================================
   NET WORTH TRACKER
   ============================================================ */
export function NetWorth({ go, cards, assets, onAddAsset, onDeleteAsset }: { go:(s:S)=>void; cards:CreditCard[]; assets:Asset[]; onAddAsset:(name:string,value:number)=>void; onDeleteAsset:(id:string)=>void }) {
  // "Add asset" form state.
  const [showAdd, setShowAdd] = useState(false);
  const [assetName, setAssetName] = useState("");
  const [assetValue, setAssetValue] = useState("");
  const totalDebt = cards.reduce((s,c)=>s+c.balance,0);
  const totalAssets = assets.reduce((s,a)=>s+(Number(a.value)||0),0);
  const netWorth = totalAssets - totalDebt;

  // Validate the inputs, save the asset, and reset the form.
  const addAsset = () => {
    if(!assetName||!assetValue) return;
    onAddAsset(assetName, Number(assetValue));
    setAssetName(""); setAssetValue(""); setShowAdd(false);
  };
  const removeAsset = (id:string) => onDeleteAsset(id);

  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Net Worth" sub="Assets minus debt" back={()=>go("settings")}
        right={<button onClick={()=>setShowAdd(a=>!a)} className="btn-gold press" style={{padding:"8px 16px",fontSize:14}}>+ Asset</button>}/>
      <div className="px">
        <div className="au card-surface" style={{padding:"24px 20px",marginBottom:20,textAlign:"center",background:netWorth>=0?"var(--greenbg)":"var(--redbg)"}}>
          <p style={{color:"var(--text2)",fontSize:13,marginBottom:6}}>Your Net Worth</p>
          <p style={{color:netWorth>=0?"var(--green)":"var(--red)",fontSize:38,fontWeight:800}}>{netWorth<0?"-":""}${f(Math.abs(netWorth))}</p>
        </div>

        {showAdd && (
          <div className="ap card-surface" style={{padding:18,marginBottom:18,border:"1.5px solid var(--accent)"}}>
            <div style={{display:"flex",gap:10,marginBottom:12}}>
              <input className="field" placeholder="Asset name (e.g. Savings)" value={assetName} onChange={e=>setAssetName(e.target.value)} style={{flex:2,padding:"10px 12px"}}/>
              <input className="field" type="number" placeholder="$0" value={assetValue} onChange={e=>setAssetValue(e.target.value)} style={{flex:1,padding:"10px 12px"}}/>
            </div>
            <div style={{display:"flex",gap:10}}>
              <button onClick={addAsset} className="btn-gold press" style={{flex:1,padding:"10px"}}>Add</button>
              <button onClick={()=>setShowAdd(false)} className="btn-ghost press" style={{padding:"10px 16px"}}>Cancel</button>
            </div>
          </div>
        )}

        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
          <div className="card-surface" style={{padding:"16px 14px"}}>
            <p style={{color:"var(--text2)",fontSize:12,marginBottom:6}}>Total Assets</p>
            <p style={{color:"var(--green)",fontSize:20,fontWeight:800}}>${f(totalAssets)}</p>
          </div>
          <div className="card-surface" style={{padding:"16px 14px"}}>
            <p style={{color:"var(--text2)",fontSize:12,marginBottom:6}}>Total Card Debt</p>
            <p style={{color:"var(--red)",fontSize:20,fontWeight:800}}>${f(totalDebt)}</p>
          </div>
        </div>

        <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Your Assets</p>
        {assets.length===0 ? (
          <div className="card-surface"><EmptyState icon="wallet" title="No assets added" sub="Add savings, investments, or other assets to see your full net worth." action="+ Add Asset" onAction={()=>setShowAdd(true)}/></div>
        ) : (
          <div className="card-surface" style={{overflow:"hidden",marginBottom:20}}>
            {assets.map((a,i,arr)=>(
              <div key={a.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"13px 16px",borderBottom:i<arr.length-1?"1px solid var(--border)":"none"}}>
                <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{a.name}</p>
                <div style={{display:"flex",alignItems:"center",gap:10}}>
                  <p style={{color:"var(--green)",fontSize:14,fontWeight:700}}>${f(Number(a.value))}</p>
                  <button onClick={()=>removeAsset(a.id)} style={{background:"none",border:"none",color:"var(--text3)",cursor:"pointer",display:"flex"}}><Icon name="trash" size={14}/></button>
                </div>
              </div>
            ))}
          </div>
        )}

        <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Card Debt Breakdown</p>
        <div className="card-surface" style={{overflow:"hidden"}}>
          {cards.length===0 ? <p style={{padding:16,color:"var(--text2)",fontSize:14,textAlign:"center"}}>No cards added yet</p> : cards.map((c,i,arr)=>(
            <div key={c.id} style={{display:"flex",justifyContent:"space-between",padding:"13px 16px",borderBottom:i<arr.length-1?"1px solid var(--border)":"none"}}>
              <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{c.name}</p>
              <p style={{color:c.balance>0?"var(--red)":"var(--green)",fontSize:14,fontWeight:700}}>{c.balance>0?`-$${f(c.balance)}`:"$0"}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
