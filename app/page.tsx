"use client";

// app/page.tsx -- the WiseCard app shell (the only page of the app).
//
// WiseCard is a single-page app: instead of one URL per screen, this component
// keeps the current screen in React state (`screen`) and renders the matching
// component from components/screens/. It is responsible for:
//   1. Authentication: watching the Supabase session and showing the landing
//      page, the sign-in form, onboarding or the app.
//   2. Loading the signed-in user's data (profile, cards, goals, assets,
//      transactions, card applications) from Supabase once after sign-in.
//   3. Holding that data in state and passing it down to the screens as props.
//   4. Saving changes: every add/update/delete handler below updates the screen
//      immediately ("optimistic update") and then writes the change to Supabase.
//   5. Signing the user out after 15 minutes of inactivity (if enabled).
//
// "use client" (line 1) tells Next.js this component runs in the browser,
// because it uses React state, effects and browser APIs.
import { useState, useEffect, useRef } from "react";
import SkillsAdvisor from "@/components/SkillsAdvisor";
import { MobileNav, Sidebar } from "@/components/navigation";
import { AIRecommender } from "@/components/screens/AIRecommender";
import { About } from "@/components/screens/About";
import { Achievements } from "@/components/screens/Achievements";
import { AddCard } from "@/components/screens/AddCard";
import { Analytics } from "@/components/screens/Analytics";
import { AuthScreen } from "@/components/screens/AuthScreen";
import { CardStrategy } from "@/components/screens/CardStrategy";
import { Cards } from "@/components/screens/Cards";
import { Chat } from "@/components/screens/Chat";
import { Compare } from "@/components/screens/Compare";
import { CreditOptimizer } from "@/components/screens/CreditOptimizer";
import { DebtPlanner } from "@/components/screens/DebtPlanner";
import { EditProfile } from "@/components/screens/EditProfile";
import { Goals } from "@/components/screens/Goals";
import { HelpCenter } from "@/components/screens/HelpCenter";
import { Home } from "@/components/screens/Home";
import { Landing } from "@/components/screens/Landing";
import { LifestyleOptimizer } from "@/components/screens/LifestyleOptimizer";
import { NetWorth } from "@/components/screens/NetWorth";
import { Notifications } from "@/components/screens/Notifications";
import { Onboard } from "@/components/screens/Onboard";
import { Perks } from "@/components/screens/Perks";
import { Privacy } from "@/components/screens/Privacy";
import { PrivacyPolicy } from "@/components/screens/PrivacyPolicy";
import { Referral } from "@/components/screens/Referral";
import { Settings } from "@/components/screens/Settings";
import { Split } from "@/components/screens/Split";
import { TermsOfService } from "@/components/screens/TermsOfService";
import { ToolsHub } from "@/components/screens/ToolsHub";
import { Travel } from "@/components/screens/Travel";
import { showToast, ToastContainer } from "@/components/ui";
import { BASE_CSS } from "@/lib/styles";
import { supabase } from "@/lib/supabase";
import type { Asset, CardApplication, CreditCard, Goal, S, Txn, UserProfile } from "@/lib/types";

// The root component. Next.js renders it for the URL "/".
export default function App() {
  // Which screen is visible. S (lib/types.ts) lists every valid screen id.
  // Starts on "onboard" and switches to "home" once a saved profile is found.
  const [screen, setScreen] = useState<S>("onboard");
  // True when the user arrived from a "reset password" email. A ref (not state)
  // because it only steers navigation and should not cause a re-render.
  const passwordRecovery = useRef(false);
  // The user's profile from onboarding: name, income, monthly spending per
  // category, etc. Starts empty and is filled from the "profiles" table.
  const [profile, setProfile] = useState<UserProfile>({name:"",age:"",income:"",lifestyles:[],creditScore:"",spending:{dining:"",groceries:"",travel:"",gas:"",shopping:"",other:""},goal:""});
  // Data the screens work with, each mirrored from one Supabase table:
  //   cards            -> "cards"             (the wallet)
  //   goals            -> "goals"             (savings goals)
  //   assets           -> "assets"            (net worth tracker)
  //   txns             -> "transactions"      (Insights / spending log)
  //   cardApplications -> "card_applications" (5/24 application tracker)
  const [cards, setCards] = useState<CreditCard[]>([]);
  // Auto sign-out after inactivity; the switch lives in Privacy & Security.
  const [autoLogoutEnabled, setAutoLogoutEnabled] = useState(true);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [txns, setTxns] = useState<Txn[]>([]);
  const [cardApplications, setCardApplications] = useState<CardApplication[]>([]);
  // UI state: color theme, the signed-in Supabase user, whether the session
  // check is still running, whether the user's data has been loaded, and
  // whether the visitor clicked "Get started" / "Sign in" on the landing page.
  const [theme, setTheme] = useState<"dark"|"light">("light");
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [showAuthForm, setShowAuthForm] = useState(false);

  // Add the app-wide stylesheet (lib/styles.ts) to <head> once. The id check
  // stops it being added twice (React may run effects twice in development).
  useEffect(()=>{
    try {
      const el = document.createElement("style");
      el.id = "wisecard-styles";
      if (!document.getElementById("wisecard-styles")) {
        el.textContent = BASE_CSS;
        document.head.appendChild(el);
      }
    } catch(e) { console.error("Style injection failed:", e); }
  },[]);

  useEffect(()=>{
    // Switch themes by toggling the "dark" class on <html>; the CSS variables in
    // lib/styles.ts change their values under html.dark.
    if(theme==="light") document.documentElement.classList.remove("dark");
    else document.documentElement.classList.add("dark");
  },[theme]);

  // Check auth state on load
  useEffect(()=>{
    // 1) Read any existing session (Supabase keeps it in localStorage), so a
    // returning user stays signed in after a page reload.
    supabase.auth.getSession().then(({data:{session}})=>{
      setUser(session?.user ?? null);
      setAuthLoading(false);
    });
    // 2) Listen for later sign-in / sign-out events for as long as the app is open.
    const {data:{subscription}} = supabase.auth.onAuthStateChange((event,session)=>{
      setUser(session?.user ?? null);
      // Opened from a "reset password" email: the link signs the user in,
      // so send them straight to the Change Password form.
      if (event === "PASSWORD_RECOVERY") {
        passwordRecovery.current = true;
        setScreen("privacy");
        showToast("Choose a new password below.", "info");
      }
    });
    // Stop listening when the component unmounts.
    return ()=>subscription.unsubscribe();
  },[]);

  // Load user data from Supabase when logged in
  useEffect(()=>{
    // Runs once after sign-in. Each query below only returns the signed-in user's
    // rows: row-level security in supabase/schema.sql enforces that on the
    // database side, and .eq("user_id", user.id) makes the intent explicit.
    // The database uses snake_case column names, so each row is mapped to the
    // camelCase TypeScript types from lib/types.ts.
    if(!user || dataLoaded) return;
    const loadData = async () => {
      // Load profile
      const {data:prof} = await supabase.from("profiles").select("*").eq("id",user.id).single();
      if(prof) {
        setProfile({
          name:prof.name||"", age:prof.age||"", income:prof.income||"",
          lifestyles:prof.lifestyles||[], creditScore:prof.credit_score||"",
          goal:prof.goal||"",
          spending:{
            dining:prof.spending_dining||"", groceries:prof.spending_groceries||"",
            travel:prof.spending_travel||"", gas:prof.spending_gas||"",
            shopping:prof.spending_shopping||"", other:prof.spending_other||"",
          },
          budgetCaps: prof.budget_caps || undefined,
        });
        // A saved profile means onboarding is done, so open the Overview.
        // (Without a profile the user stays on the onboarding screen.)
        if (!passwordRecovery.current) setScreen("home");
      }
      // Load cards
      const {data:cardData} = await supabase.from("cards").select("*").eq("user_id",user.id);
      if(cardData && cardData.length>0) {
        const mapped = cardData.map((c:any):CreditCard=>({
          id:c.id, dbId:c.db_id, name:c.name, issuer:c.issuer,
          gradient:c.gradient, accentColor:c.accent_color,
          balance:c.balance, limit:c.credit_limit, minPayment:c.min_payment,
          dueDate:c.due_date, points:c.points, apr:c.apr,
          rewardRate:c.reward_rate, annualFee:c.annual_fee, perksValue:c.perks_value,
          cashback:c.cashback, category:c.category,
          signupBonus:c.signup_bonus||"", bestFor:c.best_for||[],
          keyBenefits:c.key_benefits||[], bestPlaces:c.best_places||[],
          notGoodFor:c.not_good_for||[],
          openedDate:c.opened_date||"", bonusTarget:c.bonus_target||0,
          bonusDeadline:c.bonus_deadline||"", bonusProgress:c.bonus_progress||0,
          offers:[], // no live offers feed yet; the old placeholder offers had expired
        }));
        setCards(mapped);
      }

      // Load goals
      const {data:goalData} = await supabase.from("goals").select("*").eq("user_id",user.id);
      if(goalData) {
        setGoals(goalData.map((g:any):Goal=>({
          id:g.id, emoji:g.emoji||"goal", title:g.title, target:g.target, current:g.current,
          unit:g.unit||"$", color:g.color||"#2563EB", due:g.due||"", tips:g.tips||[],
        })));
      }

      // Load assets (net worth)
      const {data:assetData} = await supabase.from("assets").select("*").eq("user_id",user.id);
      if(assetData) {
        setAssets(assetData.map((a:any):Asset=>({id:a.id, name:a.name, value:a.value})));
      }

      // Load transactions (analytics)
      const {data:txnData} = await supabase.from("transactions").select("*").eq("user_id",user.id);
      if(txnData) {
        setTxns(txnData.map((t:any):Txn=>({
          id:t.id, cat:t.category, amount:t.amount, desc:t.description||"", card:t.card_name||"", date:t.txn_date||"",
        })));
      }

      // Load card applications (5/24 tracker)
      const {data:appData} = await supabase.from("card_applications").select("*").eq("user_id",user.id);
      if(appData) {
        setCardApplications(appData.map((a:any):CardApplication=>({id:a.id, issuer:a.issuer, date:a.date_opened})));
      }

      setDataLoaded(true);
    };
    loadData();
  },[user, dataLoaded]);

  // Navigation helper passed to every screen: go("cards") opens the wallet.
  const go = (s:S) => setScreen(s);
  const toggleTheme = () => setTheme(t=>t==="dark"?"light":"dark");

  // Save card to Supabase + local state
  // ---------------------------------------------------------------------------
  // Data handlers. They all follow the same pattern:
  //   1. update React state first, so the screen changes instantly;
  //   2. then save to Supabase if a user is signed in;
  //   3. for inserts, swap the temporary id for the id the database created.
  // ---------------------------------------------------------------------------
  //
  // Add a card picked in the Add Card screen to the wallet.
  const addCard = async (card:CreditCard) => {
    // Add to local state immediately with temp id for instant UI feedback
    setCards(p=>[...p,card]);
    showToast(`${card.name} added to your wallet`);
    if(user) {
      // Insert without specifying id -- let Supabase auto-generate the real UUID,
      // then swap our temp local id for the real one so update/delete work correctly.
      const {data, error} = await supabase.from("cards").insert({
        user_id:user.id, db_id:card.dbId, name:card.name, issuer:card.issuer,
        gradient:card.gradient, accent_color:card.accentColor,
        balance:card.balance, credit_limit:card.limit, min_payment:card.minPayment,
        due_date:card.dueDate, points:card.points, apr:card.apr,
        reward_rate:card.rewardRate, annual_fee:card.annualFee, perks_value:card.perksValue,
        cashback:card.cashback, category:card.category,
        signup_bonus:card.signupBonus, best_for:card.bestFor,
        key_benefits:card.keyBenefits, best_places:card.bestPlaces,
        not_good_for:card.notGoodFor, opened_date:card.openedDate||"",
        bonus_target:card.bonusTarget||0, bonus_deadline:card.bonusDeadline||"", bonus_progress:card.bonusProgress||0,
      }).select().single();
      if(error) { console.error("Failed to save card:", error); showToast("Card saved locally but failed to sync", "error"); return; }
      if(data) {
        // Swap temp id for the real database id
        setCards(p=>p.map(c=>c.id===card.id ? {...c, id:data.id} : c));
      }
    }
  };

  // Save profile to Supabase
  // Save the profile (from onboarding or Edit Profile). upsert = insert the row
  // if it does not exist yet, otherwise update it. Then return to the Overview.
  const saveProfile = async (p:UserProfile) => {
    setProfile(p);
    showToast("Profile saved successfully");
    if(user) {
      await supabase.from("profiles").upsert({
        id:user.id, name:p.name, age:p.age, income:p.income,
        credit_score:p.creditScore, lifestyles:p.lifestyles, goal:p.goal,
        spending_dining:p.spending.dining, spending_groceries:p.spending.groceries,
        spending_travel:p.spending.travel, spending_gas:p.spending.gas,
        spending_shopping:p.spending.shopping, spending_other:p.spending.other,
        budget_caps: p.budgetCaps || null,
      });
    }
    setScreen("home");
  };

  // Update card balance and points
  // Update a card's balance and points (from the Overview's quick edit).
  const updateCard = async (cardId: string, balance: number, points: number) => {
    setCards(p => p.map(c => c.id===cardId ? {...c, balance, points} : c));
    if(user) {
      await supabase.from("cards").update({balance, points}).eq("id", cardId);
    }
  };

  // Freeze/unfreeze a card (local state only -- simulates a security lock, no real bank action)
  const toggleCardFreeze = (cardId: string) => {
    setCards(p => p.map(c => c.id===cardId ? {...c, isFrozen: !c.isFrozen} : c));
    const card = cards.find(c=>c.id===cardId);
    showToast(card?.isFrozen ? `${card.name} unfrozen` : `${card?.name} frozen`, card?.isFrozen ? "success" : "warning");
  };

  // Update a card's sign-up bonus progress (from the Card Strategy screen).
  const updateCardBonus = async (cardId: string, bonusTarget: number, bonusDeadline: string, bonusProgress: number) => {
    setCards(p => p.map(c => c.id===cardId ? {...c, bonusTarget, bonusDeadline, bonusProgress} : c));
    if(user) {
      await supabase.from("cards").update({bonus_target:bonusTarget, bonus_deadline:bonusDeadline, bonus_progress:bonusProgress}).eq("id", cardId);
    }
  };

  // Delete a card
  const deleteCard = async (cardId: string) => {
    const card = cards.find(c => c.id === cardId);
    setCards(p => p.filter(c => c.id !== cardId));
    if (user && card) {
      await supabase.from("cards").delete().eq("id", cardId);
    }
    showToast("Card removed from wallet", "info");
  };

  // ===== GOALS =====
  // Create a savings goal. The id is a temporary random string until the
  // database returns the real UUID.
  const addGoal = async (goal: Omit<Goal,"id">) => {
    const tempId = Math.random().toString(36).slice(2);
    setGoals(p=>[...p,{...goal,id:tempId}]);
    if(user) {
      const {data} = await supabase.from("goals").insert({
        user_id:user.id, emoji:goal.emoji, title:goal.title, target:goal.target,
        current:goal.current, unit:goal.unit, color:goal.color, due:goal.due, tips:goal.tips,
      }).select().single();
      if(data) setGoals(p=>p.map(g=>g.id===tempId?{...g,id:data.id}:g));
    }
    showToast("Goal created");
  };
  // Record progress toward a goal.
  const updateGoalProgress = async (goalId: string, current: number) => {
    setGoals(p=>p.map(g=>g.id===goalId?{...g,current}:g));
    if(user) await supabase.from("goals").update({current}).eq("id", goalId);
  };
  // Remove a goal.
  const deleteGoal = async (goalId: string) => {
    setGoals(p=>p.filter(g=>g.id!==goalId));
    if(user) await supabase.from("goals").delete().eq("id", goalId);
    showToast("Goal removed", "info");
  };

  // ===== ASSETS (Net Worth) =====
  // Add an asset (savings, car, investments...) to the net worth tracker.
  const addAsset = async (name: string, value: number) => {
    const tempId = Math.random().toString(36).slice(2);
    setAssets(p=>[...p,{id:tempId,name,value}]);
    if(user) {
      const {data} = await supabase.from("assets").insert({user_id:user.id, name, value}).select().single();
      if(data) setAssets(p=>p.map(a=>a.id===tempId?{...a,id:data.id}:a));
    }
    showToast("Asset added");
  };
  // Remove an asset.
  const deleteAsset = async (assetId: string) => {
    setAssets(p=>p.filter(a=>a.id!==assetId));
    if(user) await supabase.from("assets").delete().eq("id", assetId);
  };

  // ===== TRANSACTIONS (Analytics) =====
  // Log a purchase for the Insights screen.
  const addTxn = async (cat: string, amount: number, desc: string, card: string, date: string) => {
    const tempId = Math.random().toString(36).slice(2);
    setTxns(p=>[...p,{id:tempId,cat,amount,desc,card,date}]);
    if(user) {
      const {data} = await supabase.from("transactions").insert({
        user_id:user.id, category:cat, amount, description:desc, card_name:card, txn_date:date,
      }).select().single();
      if(data) setTxns(p=>p.map(t=>t.id===tempId?{...t,id:data.id}:t));
    }
    showToast("Transaction added to analytics");
  };
  // Remove a logged purchase.
  const deleteTxn = async (txnId: string) => {
    setTxns(p=>p.filter(t=>t.id!==txnId));
    if(user) await supabase.from("transactions").delete().eq("id", txnId);
  };

  // ===== CARD APPLICATIONS (5/24 tracker) =====
  // Log a card application (used for Chase's "5/24" rule: no more than five new
  // cards in 24 months).
  const addCardApplication = async (issuer: string, date: string) => {
    const tempId = Math.random().toString(36).slice(2);
    setCardApplications(p=>[...p,{id:tempId,issuer,date}]);
    if(user) {
      const {data} = await supabase.from("card_applications").insert({user_id:user.id, issuer, date_opened:date}).select().single();
      if(data) setCardApplications(p=>p.map(a=>a.id===tempId?{...a,id:data.id}:a));
    }
    showToast("Card application logged");
  };
  // Remove a logged application.
  const deleteCardApplication = async (appId: string) => {
    setCardApplications(p=>p.filter(a=>a.id!==appId));
    if(user) await supabase.from("card_applications").delete().eq("id", appId);
  };

  // Sign out
  // Sign out: end the Supabase session and clear everything held in memory so
  // the next user on this device sees nothing from the previous one.
  const signOut = async () => {
    await supabase.auth.signOut();
    showToast("Signed out", "info");
    setUser(null); setCards([]); setDataLoaded(false);
    setProfile({name:"",age:"",income:"",lifestyles:[],creditScore:"",spending:{dining:"",groceries:"",travel:"",gas:"",shopping:"",other:""},goal:""});
    setScreen("onboard");
  };

  // Real session auto-logout — signs out after 15 minutes of no mouse/keyboard activity.
  // Respects the actual toggle in Privacy & Security instead of always running regardless of it.
  useEffect(()=>{
    if(!user || !autoLogoutEnabled) return;
    // 15 minutes in milliseconds. Any mouse, keyboard, scroll or touch activity
    // restarts the timer; the cleanup function removes the listeners when the
    // user signs out or turns the feature off.
    const TIMEOUT_MS = 15*60*1000;
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(()=>{
        showToast("Signed out due to inactivity", "info");
        signOut();
      }, TIMEOUT_MS);
    };
    const events = ["mousedown","mousemove","keydown","scroll","touchstart"];
    events.forEach(e=>window.addEventListener(e, reset));
    reset();
    return ()=>{
      clearTimeout(timer);
      events.forEach(e=>window.removeEventListener(e, reset));
    };
  },[user, autoLogoutEnabled]);

  // Loading spinner while checking auth
  // ---------------------------------------------------------------------------
  // What to render. The order of these checks is the user's journey:
  //   loading -> landing page -> sign-in form -> onboarding -> the app.
  // ---------------------------------------------------------------------------
  if(authLoading) return (
    <div style={{background:"var(--bg)",minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"var(--sans)"}}>
      <div style={{textAlign:"center"}}>
          <div style={{width:52,height:52,borderRadius:14,background:"var(--accent)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px"}}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg></div>
        <p style={{color:"var(--text2)",fontSize:14}}>Loading WiseCard...</p>
      </div>
    </div>
  );

  // Show landing page first, then auth screen if not logged in
  if(!user && !showAuthForm) return <Landing onGetStarted={()=>setShowAuthForm(true)} onSignIn={()=>setShowAuthForm(true)}/>;
  if(!user) return <AuthScreen onAuth={(authedUser)=>{setUser(authedUser);setDataLoaded(false);}}/>;

  // Show onboarding if logged in but no profile yet
  if(screen==="onboard") return <Onboard done={saveProfile}/>;

  // The chat screen uses the full width (no side padding, no mobile tab bar).
  const isChat = screen === "chat";

  return (
    <div style={{background:"var(--bg)",minHeight:"100vh",fontFamily:"var(--sans)"}}>
      {/* Pop-up messages ("Card added") from showToast() in components/ui.tsx. */}
      <ToastContainer/>
      {/* Desktop sidebar; components/navigation.tsx hides it on small screens. */}
      <Sidebar active={screen} go={go} theme={theme} toggleTheme={toggleTheme} profile={profile} onSignOut={signOut}/>
      <div className={isChat?"":"desktop-main"}>
        {/*
          Exactly one of these lines renders: the one whose id matches `screen`.
          Each screen receives only the data and handlers it needs.
        */}
        {screen==="home"     && <Home     profile={profile} cards={cards} go={go} dataLoaded={dataLoaded} onUpdateCard={updateCard}/>}
        {screen==="cards"    && <Cards    cards={cards} go={go} onDelete={deleteCard} onToggleFreeze={toggleCardFreeze}/>}
        {screen==="add-card" && <AddCard  go={go} onAdd={addCard}/>}
        {screen==="chat"     && <Chat     cards={cards} profile={profile} go={go}/>}
        {screen==="travel"   && <Travel   cards={cards}/>}
        {screen==="goals"    && <Goals goals={goals} onAdd={addGoal} onUpdateProgress={updateGoalProgress} onDelete={deleteGoal} profile={profile}/>}
        {screen==="skills-advisor" && <SkillsAdvisor/>}
        {screen==="split"    && <Split    cards={cards}/>}
        {screen==="perks"    && <Perks    cards={cards}/>}
        {screen==="settings"      && <Settings go={go} profile={profile} theme={theme} toggleTheme={toggleTheme} onSignOut={signOut}/>}
        {screen==="lifestyle"      && <LifestyleOptimizer go={go} cards={cards} profile={profile}/>}
        {screen==="credit-optimizer" && <CreditOptimizer go={go} profile={profile}/>}
        {screen==="ai-recommender" && <AIRecommender go={go} cards={cards} profile={profile}/>}
        {screen==="analytics"      && <Analytics go={go} cards={cards} profile={profile} txns={txns} onAddTxn={addTxn} onDeleteTxn={deleteTxn}/>}
        {screen==="notifications"  && <Notifications go={go} cards={cards}/>}
        {screen==="compare"        && <Compare go={go} cards={cards}/>}
        {screen==="edit-profile"   && <EditProfile go={go} profile={profile} onSave={saveProfile}/>}
        {screen==="referral"       && <Referral go={go}/>}
        {screen==="privacy"        && <Privacy go={go} profile={profile} cards={cards} goals={goals} assets={assets} txns={txns} cardApplications={cardApplications} autoLogoutEnabled={autoLogoutEnabled} setAutoLogoutEnabled={setAutoLogoutEnabled}/>}
        {screen==="privacy-policy" && <PrivacyPolicy go={go}/>}
        {screen==="terms"          && <TermsOfService go={go}/>}
        {screen==="tools"          && <ToolsHub go={go}/>}
        {screen==="about"          && <About go={go}/>}
        {screen==="card-strategy"  && <CardStrategy go={go} cards={cards} applications={cardApplications} onAddApplication={addCardApplication} onDeleteApplication={deleteCardApplication} onUpdateBonus={updateCardBonus}/>}
        {screen==="debt-planner"   && <DebtPlanner go={go} cards={cards}/>}
        {screen==="net-worth"      && <NetWorth go={go} cards={cards} assets={assets} onAddAsset={addAsset} onDeleteAsset={deleteAsset}/>}
        {screen==="achievements"   && <Achievements go={go} cards={cards} profile={profile}/>}
        {screen==="help"           && <HelpCenter go={go}/>}
      </div>
      {/* Bottom tab bar on phones. */}
      {!isChat && <MobileNav active={screen} go={go}/>}
    </div>
  );
}
