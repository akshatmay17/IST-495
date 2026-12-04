"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";

export function AuthScreen({onAuth}:{onAuth:(user:any)=>void}) {
  const [mode, setMode] = useState<"login"|"signup"|"forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pwStrength, setPwStrength] = useState(0);

  const calcStrength = (pw: string) => {
    let s = 0;
    if (pw.length >= 8) s++;
    if (/[A-Z]/.test(pw)) s++;
    if (/[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    setPwStrength(s);
  };

  const handleAuth = async () => {
    if (mode === "forgot") {
      if (!email) { setError("Please enter your email"); return; }
      setLoading(true); setError(""); setSuccess("");
      try {
        const res = await fetch("/api/forgot-password", {
          method:"POST", headers:{"Content-Type":"application/json"},
          body: JSON.stringify({ email })
        });
        const data = await res.json();
        if (!res.ok) setError(data.error || "Failed to send reset email");
        else setSuccess("If that email exists, a reset link has been sent. Check your inbox.");
      } catch(e) { setError("Network error. Please try again."); }
      setLoading(false); return;
    }
    if (!email || !password) { setError("Please fill in all fields"); return; }
    if (mode === "signup" && password.length < 8) { setError("Password must be at least 8 characters"); return; }
    setLoading(true); setError(""); setSuccess("");
    try {
      if (mode === "signup") {
        if (!name) { setError("Please enter your name"); setLoading(false); return; }
        const { error } = await supabase.auth.signUp({ email, password, options: { data: { name } } });
        if (error) setError(error.message);
        else { setSuccess("Account created! Please check your email to verify, then log in."); setMode("login"); }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setError(error.message === "Invalid login credentials" ? "Incorrect email or password" : error.message);
        else onAuth(data.user); // pass the user we already have -- don't wait on a separate event
      }
    } catch(e) { setError("Something went wrong. Try again."); }
    setLoading(false);
  };

  return (
    <div style={{background:"var(--bg)",minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"24px",fontFamily:"var(--sans)"}}>
      <div style={{width:"100%",maxWidth:400}}>
        {/* Logo */}
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{width:50,height:50,borderRadius:13,background:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px"}}>
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="1" y="4" width="22" height="16" rx="2"/>
              <line x1="1" y1="10" x2="23" y2="10"/>
            </svg>
          </div>
          <div style={{fontSize:12,letterSpacing:2,fontWeight:600,marginBottom:8,color:"var(--accent)",textTransform:"uppercase"}}>WiseCard</div>
          <h1 style={{fontSize:26,fontWeight:700,lineHeight:1.2,letterSpacing:"-.5px",color:"var(--text)"}}>
            {mode==="login"?"Welcome back":mode==="signup"?"Get started":"Reset password"}
          </h1>
          <p style={{color:"var(--text2)",fontSize:14,marginTop:6}}>
            {mode==="login"?"Sign in to your account":mode==="signup"?"Start optimizing your cards":"Enter your email and we'll send a reset link"}
          </p>
        </div>

        {/* Form */}
        <div style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:12,padding:"28px 24px",boxShadow:"var(--shadow-lg)"}}>
          {mode==="signup" && (
            <div style={{marginBottom:16}}>
              <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:8}}>Your Name</label>
              <input className="field" placeholder="First name" value={name} onChange={e=>setName(e.target.value)} style={{padding:"13px 16px"}}/>
            </div>
          )}
          <div style={{marginBottom:16}}>
            <label style={{fontSize:13,color:"var(--text2)",fontWeight:500,display:"block",marginBottom:8}}>Email</label>
            <input className="field" type="email" placeholder="your@email.com" value={email} onChange={e=>setEmail(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleAuth()} style={{padding:"13px 16px"}}/>
          </div>
          {mode!=="forgot" && (
            <div style={{marginBottom:mode==="signup"?8:24}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
                <label style={{fontSize:13,color:"var(--text2)",fontWeight:500}}>Password</label>
                {mode==="login" && <button type="button" onClick={()=>{setMode("forgot");setError("");setSuccess("");}} style={{background:"none",border:"none",color:"var(--accent)",fontSize:13,cursor:"pointer",padding:0}}>Forgot password?</button>}
              </div>
              <input className="field" type="password" placeholder={mode==="signup"?"At least 8 characters":""} value={password}
                onChange={e=>{setPassword(e.target.value);if(mode==="signup")calcStrength(e.target.value);}}
                onKeyDown={e=>e.key==="Enter"&&handleAuth()} style={{padding:"13px 16px"}}/>
            </div>
          )}
          {mode==="signup" && password.length>0 && (
            <div style={{marginBottom:20}}>
              <div style={{display:"flex",gap:4,marginBottom:4}}>
                {[1,2,3,4].map(i=>(
                  <div key={i} style={{flex:1,height:3,borderRadius:2,background:pwStrength>=i?(i<=1?"var(--red)":i<=2?"var(--amber)":i<=3?"var(--accent)":"var(--green)"):"var(--border2)",transition:"background .2s"}}/>
                ))}
              </div>
              <span style={{fontSize:12,color:"var(--text2)"}}>{["","Weak","Fair","Good","Strong"][pwStrength]} password</span>
            </div>
          )}

          {error && <div style={{background:"var(--redbg)",border:"1px solid rgba(239,68,68,.2)",borderRadius:10,padding:"10px 14px",marginBottom:16}}><p style={{color:"var(--red)",fontSize:14,margin:0}}>{error}</p></div>}
          {success && <div style={{background:"var(--greenbg)",border:"1px solid rgba(34,197,94,.2)",borderRadius:10,padding:"10px 14px",marginBottom:16}}><p style={{color:"var(--green)",fontSize:14,margin:0}}>{success}</p></div>}

          <button onClick={handleAuth} disabled={loading} className="btn-gold press" style={{width:"100%",opacity:loading?0.7:1}}>
            {loading&&<span style={{width:15,height:15,borderRadius:"50%",border:"2px solid rgba(255,255,255,.3)",borderTopColor:"white",animation:"spin .7s linear infinite",display:"inline-block",flexShrink:0,marginRight:8}}/>}{loading?(mode==="login"?"Signing in...":mode==="signup"?"Creating account...":"Sending..."):mode==="login"?"Sign In":mode==="signup"?"Create Account":"Send Reset Link"}
          </button>

          <button onClick={()=>{setMode(mode==="login"?"signup":"login");setError("");setSuccess("");setPwStrength(0);setPassword("");}} style={{width:"100%",marginTop:14,background:"none",border:"none",color:"var(--text2)",fontSize:14,cursor:"pointer",padding:"8px"}}>
            {mode==="login" ? "Don't have an account? Sign up" : mode==="signup" ? "Already have an account? Sign in" : "Back to sign in"}
          </button>
        </div>

        <p style={{color:"var(--text3)",fontSize:12,textAlign:"center",marginTop:16,lineHeight:1.6}}>
          {mode==="signup" ? "By creating an account, you agree to our Terms of Service and Privacy Policy. " : ""}Your data is encrypted with AES-256 and never shared
        </p>
      </div>
    </div>
  );
}
