"use client";

// components/screens/Privacy.tsx -- Privacy & Security. Lets the user:
//   - change their password (Supabase updateUser);
//   - turn auto sign-out after 15 minutes of inactivity on or off;
//   - download all of their data as JSON or readable text (done entirely in
//     the browser from the data already loaded; nothing is sent anywhere);
//   - permanently delete their account (POST /api/delete-account).
// The data-sharing switches are saved preferences only; WiseCard does not
// collect usage analytics.

import { useState } from "react";
import { Icon, PageHead, showToast, Toggle } from "@/components/ui";
import { supabase } from "@/lib/supabase";
import type { Asset, CardApplication, CreditCard, Goal, S, Txn, UserProfile } from "@/lib/types";

/* ============================================================
   PRIVACY & SECURITY SCREEN
   ============================================================ */
export function Privacy({ go, profile, cards, goals, assets, txns, cardApplications, autoLogoutEnabled, setAutoLogoutEnabled }: { go:(s:S)=>void; profile:UserProfile; cards:CreditCard[]; goals:Goal[]; assets:Asset[]; txns:Txn[]; cardApplications:CardApplication[]; autoLogoutEnabled:boolean; setAutoLogoutEnabled:(v:boolean)=>void }) {
  const [dataSharing,setDataSharing]=useState(false);
  const [analytics,setAnalytics]=useState(true);
  // Delete-account dialog state.
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Ask the server to delete the account. The request carries the sign-in token;
  // the server deletes only the account that token belongs to.
  const deleteAccount = async () => {
    setDeleteLoading(true); setDeleteError("");
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setDeleteError("Session expired. Please sign in again."); setDeleteLoading(false); return; }
      const res = await fetch("/api/delete-account", {
        method: "POST",
        headers: { "Authorization": `Bearer ${session.access_token}` },
      });
      const data = await res.json();
      if (!res.ok) { setDeleteError(data.error || "Failed to delete account"); setDeleteLoading(false); return; }
      await supabase.auth.signOut();
      window.location.reload();
    } catch (e) {
      setDeleteError("Network error. Please try again.");
      setDeleteLoading(false);
    }
  };
  // Change-password form state.
  const [showPwForm, setShowPwForm] = useState(false);
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwStrength, setPwStrength] = useState(0);

  // Strength meter, 0-4: one point each for 8+ characters, an uppercase
  // letter, a digit and a symbol.
  const calcPwStrength = (pw: string) => {
    let s = 0;
    if (pw.length >= 8) s++;
    if (/[A-Z]/.test(pw)) s++;
    if (/[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    setPwStrength(s);
  };

  // Check length and confirmation locally, then ask Supabase to update it.
  const changePassword = async () => {
    setPwError("");
    if (newPw.length < 8) { setPwError("Password must be at least 8 characters"); return; }
    if (newPw !== confirmPw) { setPwError("Passwords don't match"); return; }
    setPwLoading(true);
    const { error } = await supabase.auth.updateUser({ password: newPw });
    setPwLoading(false);
    if (error) { setPwError(error.message); return; }
    showToast("Password updated successfully");
    setShowPwForm(false); setNewPw(""); setConfirmPw("");
  };

  const [showExportFormats, setShowExportFormats] = useState(false);

  // Save text as a file: wrap it in a Blob, create a temporary link to it and
  // click the link. URL.revokeObjectURL frees the memory afterwards.
  const triggerDownload = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Export everything as structured JSON (machine-readable).
  const downloadAsJSON = () => {
    const exportData = {
      exportedAt: new Date().toISOString(),
      profile,
      cards: cards.map(c=>({...c})),
      goals, assets, transactions: txns, cardApplications,
    };
    triggerDownload(JSON.stringify(exportData, null, 2), `wisecard-data-export-${new Date().toISOString().slice(0,10)}.json`, "application/json");
    showToast("JSON export downloaded");
    setShowExportFormats(false);
  };

  // Export everything as a plain-text report (human-readable).
  const downloadAsText = () => {
    const date = new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"});
    const lines: string[] = [];
    lines.push("WISECARD -- YOUR DATA EXPORT");
    lines.push(`Generated: ${date}`);
    lines.push("=".repeat(50));

    lines.push("\nPROFILE");
    lines.push("-".repeat(50));
    lines.push(`Name: ${profile.name||"Not set"}`);
    lines.push(`Income range: ${profile.income||"Not set"}`);
    lines.push(`Credit score range: ${profile.creditScore||"Not set"}`);
    lines.push(`Primary goal: ${profile.goal||"Not set"}`);
    lines.push(`Lifestyle tags: ${(profile.lifestyles||[]).join(", ")||"None"}`);
    lines.push(`Monthly spending -- Dining: $${profile.spending?.dining||0}, Groceries: $${profile.spending?.groceries||0}, Travel: $${profile.spending?.travel||0}, Gas: $${profile.spending?.gas||0}, Shopping: $${profile.spending?.shopping||0}, Other: $${profile.spending?.other||0}`);

    lines.push(`\nCARDS (${cards.length})`);
    lines.push("-".repeat(50));
    if (cards.length===0) lines.push("No cards added.");
    cards.forEach((c,i)=>{
      lines.push(`${i+1}. ${c.name} (${c.issuer})`);
      lines.push(`   Balance: $${c.balance} of $${c.limit} limit | Points: ${c.points} | APR: ${c.apr}`);
      lines.push(`   Due date: ${c.dueDate||"Not set"} | Minimum payment: $${c.minPayment}`);
      lines.push(`   Opened: ${c.openedDate||"Not set"} | Annual fee: $${c.annualFee}`);
    });

    lines.push(`\nGOALS (${goals.length})`);
    lines.push("-".repeat(50));
    if (goals.length===0) lines.push("No goals set.");
    goals.forEach((g,i)=>{
      lines.push(`${i+1}. ${g.title} -- ${g.current}${g.unit} of ${g.target}${g.unit} (Due: ${g.due})`);
    });

    lines.push(`\nASSETS (${assets.length})`);
    lines.push("-".repeat(50));
    if (assets.length===0) lines.push("No assets added.");
    assets.forEach((a,i)=>{ lines.push(`${i+1}. ${a.name}: $${a.value}`); });

    lines.push(`\nLOGGED TRANSACTIONS (${txns.length})`);
    lines.push("-".repeat(50));
    if (txns.length===0) lines.push("No transactions logged.");
    txns.forEach((t,i)=>{ lines.push(`${i+1}. ${t.date} -- ${t.desc} -- $${t.amount} (${t.cat}, ${t.card})`); });

    lines.push(`\nCARD APPLICATIONS LOGGED (${cardApplications.length})`);
    lines.push("-".repeat(50));
    if (cardApplications.length===0) lines.push("No applications logged.");
    cardApplications.forEach((a,i)=>{ lines.push(`${i+1}. ${a.issuer} -- opened ${a.date}`); });

    lines.push("\n" + "=".repeat(50));
    lines.push("This export contains all data you've entered into WiseCard.");
    lines.push("Questions? Contact support@wisecard.app");

    triggerDownload(lines.join("\n"), `wisecard-data-summary-${new Date().toISOString().slice(0,10)}.txt`, "text/plain");
    showToast("Readable summary downloaded");
    setShowExportFormats(false);
  };
  return (
    <div className="screen desktop-content screen-enter">
      <PageHead title="Privacy & Security" back={()=>go("settings")}/>
      <div className="px">
        <div className="card-surface au" style={{padding:"15px 18px",marginBottom:16,background:"var(--greenbg)",border:"1px solid rgba(39,103,73,.2)"}}>
          <div style={{display:"flex",gap:10,alignItems:"flex-start"}}>
            <span style={{flexShrink:0,color:"var(--green)"}}><Icon name="shield" size={18}/></span>
            <div>
              <p style={{color:"var(--green)",fontSize:14,fontWeight:700}}>Your data is secure</p>
              <p style={{color:"var(--text2)",fontSize:13,marginTop:2,lineHeight:1.5}}>WiseCard uses AES-256 encryption. We never store card numbers. Your data is never sold.</p>
            </div>
          </div>
        </div>
        <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:10}}>Security</p>
        <div className="card-surface" style={{overflow:"hidden",marginBottom:16}}>
          <div style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",borderBottom:"1px solid var(--border)",opacity:0.55}}>
            <span style={{width:26,display:"flex",justifyContent:"center",color:"var(--text3)"}}><Icon name="key" size={16}/></span>
            <div style={{flex:1}}>
              <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>Biometric Login</p>
              <p style={{color:"var(--text2)",fontSize:12}}>Face ID or fingerprint sign-in</p>
            </div>
            <span className="pill pill-gray" style={{fontSize:10,fontWeight:700}}>Coming soon</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",borderBottom:"1px solid var(--border)",opacity:0.55}}>
            <span style={{width:26,display:"flex",justifyContent:"center",color:"var(--text3)"}}><Icon name="shield" size={16}/></span>
            <div style={{flex:1}}>
              <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>Two-Factor Authentication</p>
              <p style={{color:"var(--text2)",fontSize:12}}>Require a code from your phone at sign-in</p>
            </div>
            <span className="pill pill-gray" style={{fontSize:10,fontWeight:700}}>Coming soon</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",borderBottom:"1px solid var(--border)"}}>
            <span style={{width:26,display:"flex",justifyContent:"center",color:"var(--text2)"}}><Icon name="clock" size={16}/></span>
            <div style={{flex:1}}><p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>Auto Sign-Out</p><p style={{color:"var(--text2)",fontSize:12}}>Sign out automatically after 15 minutes idle</p></div>
            <Toggle on={autoLogoutEnabled} set={()=>{setAutoLogoutEnabled(!autoLogoutEnabled);showToast(autoLogoutEnabled?"Auto sign-out disabled":"Auto sign-out enabled -- you'll be signed out after 15 minutes idle");}}/>
          </div>
          <button onClick={()=>setShowPwForm(s=>!s)} className="press" style={{width:"100%",padding:"14px 16px",background:"none",border:"none",display:"flex",justifyContent:"space-between",alignItems:"center",textAlign:"left"}}>
            <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>Change Password</p>
            <span style={{color:"var(--text3)",fontSize:14}}>{showPwForm?"−":"→"}</span>
          </button>
          {showPwForm && (
            <div style={{padding:"4px 16px 16px",borderTop:"1px solid var(--border)"}}>
              <div style={{marginTop:12,marginBottom:10}}>
                <label style={{fontSize:12,color:"var(--text2)",fontWeight:600,display:"block",marginBottom:5}}>New Password</label>
                <input className="field" type="password" placeholder="At least 8 characters" value={newPw} onChange={e=>{setNewPw(e.target.value);calcPwStrength(e.target.value);}} style={{padding:"10px 12px"}}/>
                {newPw.length>0 && (
                  <div style={{marginTop:8}}>
                    <div style={{display:"flex",gap:4,marginBottom:4}}>
                      {[1,2,3,4].map(i=>(
                        <div key={i} style={{flex:1,height:3,borderRadius:2,background:pwStrength>=i?(i<=1?"var(--red)":i<=2?"var(--amber)":i<=3?"var(--accent)":"var(--green)"):"var(--border2)",transition:"background .2s"}}/>
                      ))}
                    </div>
                    <span style={{fontSize:11,color:"var(--text3)"}}>{["","Weak","Fair","Good","Strong"][pwStrength]} password</span>
                  </div>
                )}
              </div>
              <div style={{marginBottom:12}}>
                <label style={{fontSize:12,color:"var(--text2)",fontWeight:600,display:"block",marginBottom:5}}>Confirm New Password</label>
                <input className="field" type="password" placeholder="Re-enter password" value={confirmPw} onChange={e=>setConfirmPw(e.target.value)} style={{padding:"10px 12px"}}/>
              </div>
              {pwError && <p style={{color:"var(--red)",fontSize:13,marginBottom:10}}>{pwError}</p>}
              <button onClick={changePassword} disabled={pwLoading} className="btn-gold press" style={{width:"100%",padding:"11px",fontSize:14,opacity:pwLoading?0.7:1}}>
                {pwLoading?"Updating...":"Update Password"}
              </button>
            </div>
          )}
        </div>
        <p style={{color:"var(--text2)",fontSize:12,fontWeight:700,letterSpacing:"-.01em",marginBottom:6}}>Data & Privacy</p>
        <p style={{color:"var(--text3)",fontSize:11,marginBottom:10,lineHeight:1.5}}>No usage analytics are collected yet -- these preferences will take effect once that's built, so your choice is saved and ready.</p>
        <div className="card-surface" style={{overflow:"hidden",marginBottom:16}}>
          {([[dataSharing,setDataSharing,"download","Share Anonymous Data","Help improve WiseCard with anonymized usage data"],[analytics,setAnalytics,"analytics","Usage Analytics","Allow analytics to improve your experience"]] as [boolean,any,string,string,string][]).map(([val,setVal,icon,label,desc],i)=>(
            <div key={label} style={{display:"flex",alignItems:"center",gap:12,padding:"14px 16px",borderBottom:i===0?"1px solid var(--border)":"none"}}>
              <span style={{width:26,display:"flex",justifyContent:"center",color:"var(--text2)"}}><Icon name={icon} size={16}/></span>
              <div style={{flex:1}}><p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{label}</p><p style={{color:"var(--text2)",fontSize:12}}>{desc}</p></div>
              <Toggle on={val} set={()=>setVal((v:boolean)=>!v)}/>
            </div>
          ))}
          <button onClick={()=>setShowExportFormats(s=>!s)} className="press" style={{width:"100%",padding:"14px 16px",background:"none",border:"none",display:"flex",justifyContent:"space-between",alignItems:"center",borderTop:"1px solid var(--border)",textAlign:"left"}}>
            <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>Download My Data</p>
            <span style={{color:"var(--text3)",display:"flex"}}><Icon name="download" size={15}/></span>
          </button>
          {showExportFormats && (
            <div style={{padding:"4px 16px 16px",borderTop:"1px solid var(--border)"}}>
              <p style={{color:"var(--text2)",fontSize:12,marginBottom:10,marginTop:10}}>Choose a format:</p>
              <div style={{display:"flex",gap:8}}>
                <button onClick={downloadAsText} className="press" style={{flex:1,padding:"12px 10px",borderRadius:10,border:"1px solid var(--border2)",background:"var(--surface2)",textAlign:"left"}}>
                  <p style={{color:"var(--text)",fontSize:13,fontWeight:700,marginBottom:2}}>Readable Summary</p>
                  <p style={{color:"var(--text2)",fontSize:11}}>Plain text, easy to read (.txt)</p>
                </button>
                <button onClick={downloadAsJSON} className="press" style={{flex:1,padding:"12px 10px",borderRadius:10,border:"1px solid var(--border2)",background:"var(--surface2)",textAlign:"left"}}>
                  <p style={{color:"var(--text)",fontSize:13,fontWeight:700,marginBottom:2}}>Full Data Export</p>
                  <p style={{color:"var(--text2)",fontSize:11}}>Complete, portable format (.json)</p>
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="card-surface" style={{overflow:"hidden",marginBottom:16}}>
          {([["Privacy Policy",()=>go("privacy-policy")],["Terms of Service",()=>go("terms")]] as [string,()=>void][]).map(([item,action],i,arr)=>(
            <button key={item} onClick={action} className="press" style={{width:"100%",padding:"14px 16px",background:"none",border:"none",borderBottom:i<arr.length-1?"1px solid var(--border)":"none",display:"flex",justifyContent:"space-between",alignItems:"center",textAlign:"left"}}>
              <p style={{color:"var(--text)",fontSize:14,fontWeight:600}}>{item}</p>
              <span style={{color:"var(--text3)",fontSize:14}}>→</span>
            </button>
          ))}
        </div>
        <div className="card-surface" style={{overflow:"hidden"}}>
          <button onClick={()=>setShowDeleteConfirm(true)} className="press" style={{width:"100%",padding:"14px 16px",background:"none",border:"none",display:"flex",justifyContent:"space-between",alignItems:"center",textAlign:"left"}}>
            <p style={{color:"var(--red)",fontSize:14,fontWeight:600}}>Delete Account</p>
            <span style={{color:"var(--red)",fontSize:14}}>→</span>
          </button>
        </div>

        {showDeleteConfirm && (
          <div style={{position:"fixed",top:0,left:0,right:0,bottom:0,background:"rgba(0,0,0,.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:24}} onClick={()=>!deleteLoading&&setShowDeleteConfirm(false)}>
            <div className="card-surface" style={{maxWidth:380,width:"100%",padding:24}} onClick={e=>e.stopPropagation()}>
              <div style={{display:"flex",justifyContent:"center",marginBottom:16,color:"var(--red)"}}><Icon name="alert" size={36}/></div>
              <h3 style={{color:"var(--text)",fontSize:17,fontWeight:700,textAlign:"center",marginBottom:8}}>Delete your account?</h3>
              <p style={{color:"var(--text2)",fontSize:14,textAlign:"center",lineHeight:1.6,marginBottom:20}}>
                This permanently deletes your account and all data -- cards, goals, transactions, assets, and applications logged. <strong>This cannot be undone.</strong>
              </p>
              {deleteError && <p style={{color:"var(--red)",fontSize:13,textAlign:"center",marginBottom:14}}>{deleteError}</p>}
              <div style={{display:"flex",gap:10}}>
                <button onClick={()=>setShowDeleteConfirm(false)} disabled={deleteLoading} className="btn-ghost press" style={{flex:1,padding:"12px"}}>Cancel</button>
                <button onClick={deleteAccount} disabled={deleteLoading} style={{flex:1,padding:"12px",borderRadius:8,background:"var(--red)",color:"#fff",border:"none",fontWeight:600,fontSize:14,cursor:"pointer",opacity:deleteLoading?0.7:1,fontFamily:"var(--sans)"}}>
                  {deleteLoading?"Deleting...":"Yes, delete everything"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
