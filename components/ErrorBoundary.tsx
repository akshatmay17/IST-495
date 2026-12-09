"use client";

// components/ErrorBoundary.tsx -- a safety net around the whole app (used in
// app/layout.tsx). If any component throws an error while rendering, React
// calls getDerivedStateFromError and this shows a "Something went wrong"
// screen with a Refresh button instead of a blank white page.
// Error boundaries must be class components; React has no hook for this.
import { Component, type ReactNode } from "react";

/* ============================================================
   ERROR BOUNDARY - catches all runtime errors
   ============================================================ */
export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean; error: unknown }> {
  constructor(props:any) { super(props); this.state = {hasError:false,error:null}; }
  // Called by React when a child throws: remember the error and switch to the
  // fallback screen on the next render.
  static getDerivedStateFromError(error:any) { return {hasError:true,error}; }
  render() {
    if(this.state.hasError) {
      return (
        <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#F3F6FB",fontFamily:"Inter,system-ui,sans-serif",padding:24}}>
          <div style={{maxWidth:480,textAlign:"center"}}>
            <div style={{width:48,height:48,borderRadius:12,background:"#2563EB",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px"}}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
            </div>
            <h1 style={{fontSize:22,fontWeight:700,color:"#1A202C",marginBottom:8}}>Something went wrong</h1>
            <p style={{color:"#718096",fontSize:15,marginBottom:24}}>Please refresh the page to continue.</p>
            <button onClick={()=>window.location.reload()} style={{background:"#2563EB",color:"white",border:"none",borderRadius:8,padding:"12px 24px",fontSize:15,fontWeight:600,cursor:"pointer"}}>
              Refresh Page
            </button>
          </div>
        </div>
      );
    }
    // No error: render the app normally.
    return this.props.children;
  }
}
