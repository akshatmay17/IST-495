"use client";

// components/ui.tsx -- small UI building blocks shared by all screens:
//   Icon            line icons drawn as inline SVG, chosen by name
//   NetworkBadge    the payment network mark on card artwork
//   showToast /
//   ToastContainer  pop-up notifications ("Card added")
//   Skeleton        grey placeholder shown while data loads
//   EmptyState      the message shown when a list is empty
//   Bar             a thin progress bar
//   Toggle          an iOS-style on/off switch
//   PageHead        a screen's large title with an optional Back link
//   useScrollReveal fades sections in as they scroll into view
import { useState, useEffect } from "react";
import { cardNetwork, pct } from "@/lib/format";
import type { Toast, ToastType } from "@/lib/types";

/* ============================================================
   ICON SYSTEM -- clean, minimal line icons (replaces emoji)
   Apple-style: thin stroke, rounded caps, monochrome, inherits color
   ============================================================ */
// Usage: <Icon name="card" size={18}/>. Icons use stroke="currentColor", so
// they take the text color of whatever they sit in. Unknown names fall back
// to a plain circle.
export function Icon({ name, size=18, color="currentColor", strokeWidth=1.5 }: { name:string; size?:number; color?:string; strokeWidth?:number }) {
  const p = { width:size, height:size, viewBox:"0 0 24 24", fill:"none" as const, style:{stroke:color}, strokeWidth, strokeLinecap:"round" as const, strokeLinejoin:"round" as const };
  switch(name) {
    case "card": return <svg {...p}><rect x="2" y="5" width="20" height="14" rx="2.5"/><line x1="2" y1="10" x2="22" y2="10"/></svg>;
    case "chat": return <svg {...p}><path d="M21 11.5a8.5 8.5 0 1 1-3.8-7.1"/><path d="M21 11.5L13 11.5"/><path d="M3 21l3.5-3.5"/><circle cx="13" cy="11.5" r="8.5" strokeDasharray="0"/></svg>;
    case "analytics": return <svg {...p}><path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/></svg>;
    case "travel": return <svg {...p}><path d="M3 13l8-2 5-8 2 1-3 8 5 1.5-1 2L13 15l-3 5-2-.5.5-4-6-2.5z"/></svg>;
    case "goal": return <svg {...p}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>;
    case "split": return <svg {...p}><circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><line x1="8.5" y1="7.5" x2="10" y2="15.5"/><line x1="15.5" y1="7.5" x2="14" y2="15.5"/></svg>;
    case "optimize": return <svg {...p}><path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/><circle cx="12" cy="12" r="4"/></svg>;
    case "perks": return <svg {...p}><path d="M20 7h-3.6a2.5 2.5 0 0 0 0-3.5C15.5 2.5 14 3 12 5c-2-2-3.5-2.5-4.4-1.5a2.5 2.5 0 0 0 0 3.5H4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1z"/><path d="M12 7v14"/><path d="M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/></svg>;
    case "settings": return <svg {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>;
    case "search": return <svg {...p}><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.5" y2="16.5"/></svg>;
    case "bell": return <svg {...p}><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>;
    case "lock": return <svg {...p}><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>;
    case "unlock": return <svg {...p}><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.2-2.4"/></svg>;
    case "gift": return <svg {...p}><rect x="3" y="9" width="18" height="11" rx="1.5"/><path d="M12 9v11M3 13h18"/><path d="M12 9C9 9 8 7.5 8 6a2 2 0 0 1 4 0 2 2 0 0 1 4 0c0 1.5-1 3-4 3z"/></svg>;
    case "trophy": return <svg {...p}><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4a2 2 0 0 0 2 4M17 6h3a2 2 0 0 1-2 4"/><path d="M9 19h6M12 14v5"/></svg>;
    case "dollar": return <svg {...p}><line x1="12" y1="2" x2="12" y2="22"/><path d="M17 6.5C17 5 15.4 4 12 4S7 5.3 7 7s1.8 2.5 5 3 5 1.5 5 3.5-2 3.5-5 3.5-5-1-5-2.5"/></svg>;
    case "trend-down": return <svg {...p}><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></svg>;
    case "help": return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.5-1 1-1 2"/><line x1="12" y1="17" x2="12" y2="17.1"/></svg>;
    case "info": return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="12" y1="11" x2="12" y2="16"/><line x1="12" y1="8" x2="12" y2="8.1"/></svg>;
    case "warning": return <svg {...p}><path d="M12 3.5L21.5 20H2.5L12 3.5z"/><line x1="12" y1="10" x2="12" y2="14"/><line x1="12" y1="17" x2="12" y2="17.1"/></svg>;
    case "alert": return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="12" y1="7" x2="12" y2="13"/><line x1="12" y1="16" x2="12" y2="16.1"/></svg>;
    case "check": return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>;
    case "check-circle": return <svg {...p}><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>;
    case "arrow-right": return <svg {...p}><line x1="4" y1="12" x2="20" y2="12"/><polyline points="13 5 20 12 13 19"/></svg>;
    case "plus": return <svg {...p}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
    case "edit": return <svg {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>;
    case "trash": return <svg {...p}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>;
    case "calendar": return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="16" y1="3" x2="16" y2="7"/></svg>;
    case "clock": return <svg {...p}><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>;
    case "shield": return <svg {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/></svg>;
    case "key": return <svg {...p}><circle cx="8" cy="14" r="4.5"/><path d="M11.3 10.7L20 2M16 6l3 3M13 9l2.5 2.5"/></svg>;
    case "mail": return <svg {...p}><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M3 6.5l9 6 9-6"/></svg>;
    case "star": return <svg {...p}><path d="M12 3l2.7 6 6.3.6-4.8 4.3 1.4 6.3L12 17l-5.6 3.2 1.4-6.3-4.8-4.3 6.3-.6z"/></svg>;
    case "home": return <svg {...p}><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/></svg>;
    case "wallet": return <svg {...p}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 10h18"/><path d="M16 14h.01"/><path d="M7 7V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/></svg>;
    case "percent": return <svg {...p}><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>;
    case "users": return <svg {...p}><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6"/><circle cx="17" cy="9" r="2.8"/><path d="M21.5 20c0-2.6-1.7-4.7-4-5.5"/></svg>;
    case "dining": return <svg {...p}><path d="M7 2v8a2 2 0 0 0 4 0V2M9 10v12M16 2c-1.5 1-2 3-2 5s.5 4 2 5V2zM16 12v10"/></svg>;
    case "groceries": return <svg {...p}><path d="M3 6h2l2.5 11.5h10L20 9H6"/><circle cx="9" cy="20" r="1.3"/><circle cx="16" cy="20" r="1.3"/></svg>;
    case "gas": return <svg {...p}><path d="M4 21V9l5-5h4v17"/><path d="M4 13h9"/><path d="M17 8l2.5 2.5a2 2 0 0 1 .5 1.3V18a1.5 1.5 0 0 1-3 0v-3"/></svg>;
    case "shopping": return <svg {...p}><path d="M6 8h12l1.5 12h-15z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>;
    case "streaming": return <svg {...p}><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M12 18v3"/><polygon points="10 8 10 14 15 11"/></svg>;
    case "drugstore": return <svg {...p}><rect x="4" y="4" width="16" height="16" rx="2"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>;
    case "other": return <svg {...p}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>;
    case "download": return <svg {...p}><path d="M12 3v13"/><polyline points="6 11 12 17 18 11"/><path d="M4 20h16"/></svg>;
    case "logout": return <svg {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;
    case "fire": return <svg {...p}><path d="M12 2c2 3-2 5 0 8 1.5 2 4 2.5 4 5.5a4 4 0 0 1-8 0c0-1 .3-1.8.8-2.6C8 14 7 15.5 7 17a5 5 0 0 0 10 0c0-6-5-7-5-15z"/></svg>;
    case "rocket": return <svg {...p}><path d="M12 2c3 2 5 6 5 10-1 1-2 2-2 2H9s-1-1-2-2c0-4 2-8 5-10z"/><path d="M9 14l-3 3 1 4 4-1M15 14l3 3-1 4-4-1"/></svg>;
    case "globe": return <svg {...p}><circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3c2.5 2.5 4 5.8 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.8-4-9s1.5-6.5 4-9z"/></svg>;
    case "credit-score": return <svg {...p}><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>;
    case "refresh": return <svg {...p}><polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/><path d="M3.5 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.65 4.36A9 9 0 0 0 20.5 15"/></svg>;
    case "trending-up": return <svg {...p}><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>;
    case "dollar-sign": return <svg {...p}><line x1="12" y1="2" x2="12" y2="22"/><path d="M17 6.5C17 5 15.4 4 12 4S7 5.3 7 7s1.8 2.5 5 3 5 1.5 5 3.5-2 3.5-5 3.5-5-1-5-2.5"/></svg>;
    case "cpu": return <svg {...p}><rect x="5" y="5" width="14" height="14" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><line x1="9" y1="2" x2="9" y2="5"/><line x1="15" y1="2" x2="15" y2="5"/><line x1="9" y1="19" x2="9" y2="22"/><line x1="15" y1="19" x2="15" y2="22"/><line x1="2" y1="9" x2="5" y2="9"/><line x1="2" y1="15" x2="5" y2="15"/><line x1="19" y1="9" x2="22" y2="9"/><line x1="19" y1="15" x2="22" y2="15"/></svg>;
    case "bar-chart": return <svg {...p}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>;
    case "credit-card": return <svg {...p}><rect x="2" y="5" width="20" height="14" rx="2.5"/><line x1="2" y1="10" x2="22" y2="10"/></svg>;
    case "alert-triangle": return <svg {...p}><path d="M12 3.5L21.5 20H2.5L12 3.5z"/><line x1="12" y1="10" x2="12" y2="14"/><line x1="12" y1="17" x2="12" y2="17.1"/></svg>;
    case "building": return <svg {...p}><rect x="4" y="2" width="16" height="20" rx="1.5"/><line x1="9" y1="6" x2="9" y2="6.1"/><line x1="15" y1="6" x2="15" y2="6.1"/><line x1="9" y1="10" x2="9" y2="10.1"/><line x1="15" y1="10" x2="15" y2="10.1"/><line x1="9" y1="14" x2="9" y2="14.1"/><line x1="15" y1="14" x2="15" y2="14.1"/><path d="M10 22v-4h4v4"/></svg>;
    case "clipboard": return <svg {...p}><path d="M9 3h6a1 1 0 0 1 1 1H8a1 1 0 0 1 1-1z"/><rect x="4" y="5" width="16" height="17" rx="2"/><line x1="8" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="13" y2="14"/></svg>;
    case "sun": return <svg {...p}><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>;
    case "moon": return <svg {...p}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>;
    default: return <svg {...p}><circle cx="12" cy="12" r="9"/></svg>;
  }
}

// Visa, Mastercard, Amex or Discover mark, picked from the card's issuer
// (see cardNetwork() in lib/format.ts).
export function NetworkBadge({ issuer, size=22 }: { issuer:string; size?:number }) {
  const network = cardNetwork(issuer);
  if (network === "Visa") return (
    <svg width={size*1.7} height={size} viewBox="0 0 44 24" fill="none">
      <text x="0" y="18" fontFamily="Arial,Helvetica,sans-serif" fontSize="17" fontWeight="900" fontStyle="italic" letterSpacing="-0.5" fill="white" style={{filter:"drop-shadow(0 1px 1px rgba(0,0,0,.25))"}}>VISA</text>
    </svg>
  );
  if (network === "Mastercard") return (
    <svg width={size*1.55} height={size} viewBox="0 0 38 24">
      <circle cx="14" cy="12" r="10.5" fill="#EB001B"/>
      <circle cx="24" cy="12" r="10.5" fill="#F79E1B"/>
      <path d="M19 4.2a10.5 10.5 0 0 1 0 15.6 10.5 10.5 0 0 1 0-15.6z" fill="#FF5F00"/>
    </svg>
  );
  if (network === "Amex") return (
    <svg width={size*1.9} height={size} viewBox="0 0 48 22" fill="none">
      <rect x="0" y="1" width="48" height="20" rx="3" fill="#006FCF"/>
      <text x="24" y="15" textAnchor="middle" fontFamily="Arial,Helvetica,sans-serif" fontSize="9.5" fontWeight="700" letterSpacing="0.5" fill="white">AMEX</text>
    </svg>
  );
  return (
    <svg width={size*2.3} height={size} viewBox="0 0 58 24" fill="none">
      <text x="0" y="17" fontFamily="Georgia,'Times New Roman',serif" fontSize="15" fontWeight="700" fontStyle="italic" fill="#FF6000">Discover</text>
    </svg>
  );
}

/* ============================================================
   TOAST NOTIFICATION SYSTEM
   ============================================================ */
// How toasts work: ToastContainer (rendered once in app/page.tsx) puts its
// "add a toast" function into this module-level variable when it mounts.
// Any file can then call showToast("Saved") without passing props around.
let _showToast: ((msg: string, type?: ToastType) => void) | null = null;
export const showToast = (msg: string, type: ToastType = "success") => { _showToast?.(msg, type); };

export function ToastContainer() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  useEffect(() => {
    _showToast = (msg, type = "success") => {
      // Each toast gets a random id and removes itself after 3.5 seconds.
      const id = Math.random().toString(36).slice(2);
      setToasts(p => [...p, { id, message: msg, type }]);
      setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
    };
    return () => { _showToast = null; };
  }, []);
  const icon = (t: ToastType) => t === "success" ? "\u2713" : t === "error" ? "\u2715" : t === "warning" ? "\u26A0" : "\u2139";
  const bg = (t: ToastType) => t === "success" ? "var(--green)" : t === "error" ? "var(--red)" : t === "warning" ? "var(--amber)" : "var(--accent)";
  return (
    <div style={{position:"fixed",top:20,right:20,zIndex:9999,display:"flex",flexDirection:"column",gap:8,pointerEvents:"none"}}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background:"var(--surface)", border:"1px solid var(--border)", borderRadius:10,
          padding:"12px 16px", display:"flex", alignItems:"center", gap:10,
          boxShadow:"0 4px 20px rgba(0,0,0,.15)", minWidth:240, maxWidth:320,
          animation:"toastIn .25s ease", pointerEvents:"all"
        }}>
          <span style={{width:20,height:20,borderRadius:"50%",background:bg(t.type),color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,flexShrink:0}}>{icon(t.type)}</span>
          <span style={{fontSize:14,color:"var(--text)",fontWeight:500,lineHeight:1.4}}>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   SKELETON LOADER
   ============================================================ */
// A pulsing grey block of the given width, height and corner radius.
export function Skeleton({ w="100%", h=16, r=6 }: { w?: string|number; h?: number; r?: number }) {
  return <div style={{width:w,height:h,borderRadius:r,background:"var(--border2)",animation:"pulse 1.5s ease-in-out infinite"}} />;
}
/* ============================================================
   EMPTY STATE
   ============================================================ */
// Icon, title, a sentence of help and an optional button (e.g. "Add a card").
export function EmptyState({ icon, title, sub, action, onAction }: { icon:string; title:string; sub:string; action?:string; onAction?:()=>void }) {
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"60px 24px",textAlign:"center",gap:12}}>
      <div style={{width:64,height:64,borderRadius:"50%",background:"var(--accentbg)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:6,color:"var(--accent)"}}><Icon name={icon} size={28}/></div>
      <h3 style={{fontSize:17,fontWeight:700,color:"var(--text)",margin:0}}>{title}</h3>
      <p style={{fontSize:14,color:"var(--text2)",margin:0,maxWidth:260,lineHeight:1.5}}>{sub}</p>
      {action && onAction && (
        <button onClick={onAction} className="btn-gold press" style={{marginTop:8,padding:"10px 24px",fontSize:14}}>{action}</button>
      )}
    </div>
  );
}

/* ============================================================
   SHARED ATOMS
   ============================================================ */
// Progress bar filled to v / max (pct() caps it at 100%).
export function Bar({ v, max, color="var(--accent)", h=5 }: { v:number; max:number; color?:string; h?:number }) {
  return <div className="track" style={{height:h}}><div className="fill" style={{width:`${pct(v,max)}%`, background:color, height:h}}/></div>;
}

// On/off switch. The look comes from .toggle-track in lib/styles.ts.
export function Toggle({ on, set }: { on:boolean; set:()=>void }) {
  return (
    <button onClick={set} className={`toggle-track press ${on?"on":""}`}>
      <span className="toggle-knob"/>
    </button>
  );
}

// Large title at the top of a screen. `right` is an optional element such as
// a button; `back` shows a "< Back" link that calls it.
export function PageHead({ title, sub, right, back }: { title:string; sub?:string; right?:React.ReactNode; back?:()=>void }) {
  return (
    <div className="px" style={{paddingTop:56,paddingBottom:24}}>
      {back && (
        <button onClick={back} className="press" style={{display:"inline-flex",alignItems:"center",gap:2,marginBottom:10,marginLeft:-4,padding:"4px 4px",background:"none",border:"none",color:"var(--accent)",fontSize:15}}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>
          Back
        </button>
      )}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",gap:16}}>
        <div>
          <h1 style={{fontSize:34,fontWeight:700,lineHeight:1.12,letterSpacing:"-.022em",color:"var(--text)",marginBottom:sub?6:0}}>{title}</h1>
          {sub && <p style={{fontSize:15,color:"var(--text2)"}}>{sub}</p>}
        </div>
        {right}
      </div>
    </div>
  );
}

/* ============================================================
   LANDING PAGE -- shown before sign in
   ============================================================ */
// Hook: adds .is-visible to elements with class "reveal-on-scroll" as they enter the viewport
export function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal-on-scroll");
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("is-visible"); });
    }, { threshold: 0.15 });
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, []);
}
