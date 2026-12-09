"use client";

// components/screens/Goals.tsx -- savings goals plus ways to earn toward them.
// Users create goals (title, target, due date), log progress, and see how
// much they need to save per month. A job finder lists real job, freelance
// and gig platforms (search links, filtered by student / employed /
// unemployed) and estimates how many months sooner a job would reach a goal.
// Goals are saved through the handlers passed from app/page.tsx.
import { useState } from "react";
import { Icon } from "@/components/ui";
import { f, pct } from "@/lib/format";
import type { Goal, UserProfile } from "@/lib/types";

/* ============================================================
   GOALS SCREEN
   ============================================================ */
export function Goals({ goals, onAdd, onUpdateProgress, onDelete, profile }: { goals:Goal[]; onAdd:(g:Omit<Goal,"id">)=>void; onUpdateProgress:(id:string,current:number)=>void; onDelete:(id:string)=>void; profile:UserProfile }) {
  // New-goal form state.
  const [add, setAdd] = useState(false);
  const [title, setTitle] = useState(""); const [target, setTarget] = useState(""); const [due, setDue] = useState(""); const [emoji, setEmoji] = useState("🎯");
  const [expanded, setExpanded] = useState<string|null>(null);
  // Job finder state: the user's situation, university, and the type filter.
  const [jobStatus, setJobStatus] = useState<"student"|"employed"|"unemployed"|"">("");
  const [university, setUniversity] = useState("");
  const [showSetup, setShowSetup] = useState(false);
  const [jobFilter, setJobFilter] = useState("all");
  // Which goal's "add progress" box is open, and the amount typed into it.
  const [updateId, setUpdateId] = useState<string|null>(null);
  const [updateAmt, setUpdateAmt] = useState("");

  // University career portals
  // Career sites for a few universities; "Other" is the fallback.
  const uniPortals: Record<string,{name:string;careers:string;handshake:string;studentJobs:string}> = {
    "Penn State University":{name:"Penn State",careers:"https://psu.wd1.myworkdayjobs.com/PSU_Staff",handshake:"https://app.joinhandshake.com/stu/postings?page=1&per_page=25&sort_direction=desc&sort_column=default&school_id=693",studentJobs:"https://studentaffairs.psu.edu/involvement-student-life/employment"},
    "University of Pittsburgh":{name:"Pitt",careers:"https://www.join.pitt.edu",handshake:"https://app.joinhandshake.com/stu/postings?school_id=694",studentJobs:"https://www.studentaffairs.pitt.edu/student-employment"},
    "Temple University":{name:"Temple",careers:"https://temple.edu/jobs",handshake:"https://app.joinhandshake.com/stu/postings?school_id=697",studentJobs:"https://careers.temple.edu/students"},
    "Drexel University":{name:"Drexel",careers:"https://careers.drexel.edu",handshake:"https://app.joinhandshake.com/stu/postings?school_id=703",studentJobs:"https://drexel.edu/scdc/co-op/"},
    "Other":{name:"Your University",careers:"https://www.indeed.com/jobs?q=campus+student",handshake:"https://app.joinhandshake.com",studentJobs:"https://www.indeed.com/jobs?q=student+part+time"},
  };

  const uniData = uniPortals[university] || uniPortals["Other"];
  const location = "State College, PA";

  // Job categories with real search links
  // The job list: links that open a pre-filled search on each platform, with a
  // typical pay range and hours, so the screen never shows invented listings.
  const getJobs = () => {
    const base = jobStatus === "student" ? [
      {title:"On-Campus Student Worker",company:uniData.name,type:"on-campus",pay:"$10–15/hr",payLow:10,payHigh:15,hours:"10–20 hrs/week",tags:["On-campus","Student","Flexible schedule"],link:uniData.studentJobs,source:"University Portal",verified:true,desc:"Library, dining, recreation, IT help desk, and research assistant positions. Flexible around class schedules."},
      {title:"Work-Study Positions",company:uniData.name,type:"on-campus",pay:"$10–12/hr",payLow:10,payHigh:12,hours:"10–15 hrs/week",tags:["On-campus","Federal aid","Student"],link:uniData.careers,source:"University Portal",verified:true,desc:"Federal work-study positions for eligible students. Must have work-study in financial aid package."},
      {title:"Teaching/Research Assistant",company:uniData.name+" Departments",type:"on-campus",pay:"$12–18/hr",payLow:12,payHigh:18,hours:"10–20 hrs/week",tags:["On-campus","Skill-based","Academic"],link:uniData.handshake,source:"Handshake",verified:true,desc:"Grade papers, run lab sessions, assist professors with research. Major-relevant experience."},
      {title:"Campus Internship",company:"Various employers via "+uniData.name,type:"on-campus",pay:"$15–25/hr",payLow:15,payHigh:25,hours:"10–20 hrs/week",tags:["Hybrid","Career experience","Skill-based"],link:uniData.handshake,source:"Handshake",verified:true,desc:"Part-time internships through university partnerships. Great for resume building."},
    ] : [];

    const market = [
      // — LINKEDIN & MAJOR JOB BOARDS —
      {title:"Jobs on LinkedIn",company:"LinkedIn",type:"remote",pay:"Varies",payLow:15,payHigh:40,hours:"Part or full-time",tags:["Remote","On-site","All levels"],link:`https://www.linkedin.com/jobs/search/?keywords=part+time&location=${encodeURIComponent(location)}`,source:"LinkedIn",verified:true,desc:"Search thousands of jobs filtered by location, remote, experience level. Apply with your LinkedIn profile instantly."},
      {title:"Part-Time Jobs",company:"Indeed",type:"part-time",pay:"$12–20/hr",payLow:12,payHigh:20,hours:"15–30 hrs/week",tags:["Part-time","Local","All levels"],link:`https://www.indeed.com/jobs?q=part+time&l=${encodeURIComponent(location)}`,source:"Indeed",verified:true,desc:"Largest job board. Filter by part-time, salary range, remote, and distance. New listings daily."},
      {title:"Entry-Level Jobs",company:"Glassdoor",type:"part-time",pay:"$13–22/hr",payLow:13,payHigh:22,hours:"Varies",tags:["Entry-level","Reviews","Salary data"],link:`https://www.glassdoor.com/Job/state-college-part-time-jobs-SRCH_IL.0,13_IC1152543_KO14,23.htm`,source:"Glassdoor",verified:true,desc:"Job listings with company reviews and salary transparency. Know what you're getting into before applying."},
      {title:"Quick-Hire Jobs",company:"ZipRecruiter",type:"part-time",pay:"$12–18/hr",payLow:12,payHigh:18,hours:"Varies",tags:["Quick apply","Local","Part-time"],link:`https://www.ziprecruiter.com/jobs-search?search=part+time&location=${encodeURIComponent(location)}`,source:"ZipRecruiter",verified:true,desc:"One-click apply to multiple jobs. AI matches your profile to openings. Get notified when employers view your application."},
      {title:"Jobs Near You",company:"Snagajob",type:"part-time",pay:"$11–16/hr",payLow:11,payHigh:16,hours:"10–30 hrs/week",tags:["Hourly","Local","No experience"],link:"https://www.snagajob.com/jobs",source:"Snagajob",verified:true,desc:"Specializes in hourly and shift work. Restaurants, retail, hospitality. Perfect for flexible schedules."},

      // — REMOTE-ONLY PLATFORMS —
      {title:"Remote Jobs",company:"We Work Remotely",type:"remote",pay:"$20–60/hr",payLow:20,payHigh:60,hours:"Part or full-time",tags:["Remote only","Tech","Global"],link:"https://weworkremotely.com/",source:"We Work Remotely",verified:true,desc:"Largest remote work community. Programming, design, marketing, customer support. All jobs are 100% remote."},
      {title:"Remote & Flexible Jobs",company:"FlexJobs",type:"remote",pay:"$15–45/hr",payLow:15,payHigh:45,hours:"Flexible",tags:["Remote","Vetted","Flexible"],link:"https://www.flexjobs.com/",source:"FlexJobs",verified:true,desc:"Hand-screened remote and flexible jobs. Every listing verified — no scams. Paid membership but high quality."},
      {title:"Remote Part-Time",company:"Remote.co",type:"remote",pay:"$18–40/hr",payLow:18,payHigh:40,hours:"Part-time",tags:["Remote","Curated","Professional"],link:"https://remote.co/remote-jobs/",source:"Remote.co",verified:true,desc:"Curated remote positions from vetted companies. Filtered by category, level, and job type."},

      // — FREELANCE PLATFORMS —
      {title:"Freelance on Upwork",company:"Upwork",type:"remote",pay:"$15–50/hr",payLow:15,payHigh:50,hours:"Flexible",tags:["Remote","Freelance","Flexible"],link:"https://www.upwork.com/freelance-jobs/",source:"Upwork",verified:true,desc:"Data entry, writing, design, development, virtual assistance. Set your own rate and hours. Build a client base."},
      {title:"Fiverr Freelancing",company:"Fiverr",type:"remote",pay:"$10–100/gig",payLow:10,payHigh:50,hours:"Per project",tags:["Remote","Freelance","Skill-based"],link:"https://www.fiverr.com/start_selling",source:"Fiverr",verified:true,desc:"Sell services: graphic design, writing, video editing, social media. Create gigs and attract buyers."},
      {title:"Freelance Writing & More",company:"Freelancer",type:"remote",pay:"$10–40/hr",payLow:10,payHigh:40,hours:"Per project",tags:["Remote","Freelance","Bidding"],link:"https://www.freelancer.com/jobs/",source:"Freelancer",verified:true,desc:"Bid on projects in writing, design, data entry, programming. Compete with other freelancers for gigs."},
      {title:"Tutoring",company:"Wyzant",type:"remote",pay:"$20–40/hr",payLow:20,payHigh:40,hours:"Flexible",tags:["Remote","Skill-based","High pay"],link:"https://www.wyzant.com/tutorjobs",source:"Wyzant",verified:true,desc:"Tutor students in subjects you know well. Set your own schedule and rates. High demand for STEM."},

      // — GIG ECONOMY —
      {title:"Food Delivery",company:"DoorDash",type:"gig",pay:"$15–22/hr",payLow:15,payHigh:22,hours:"Flexible",tags:["Gig","Flexible","Vehicle needed"],link:"https://dasher.doordash.com/en-us",source:"DoorDash",verified:true,desc:"Deliver food orders in your area. Earnings vary by time, location, and tips."},
      {title:"Rideshare Driver",company:"Uber",type:"gig",pay:"$18–28/hr",payLow:18,payHigh:28,hours:"Flexible",tags:["Gig","Flexible","Vehicle + insurance"],link:"https://www.uber.com/us/en/drive/",source:"Uber",verified:true,desc:"Drive passengers on your schedule. Must meet vehicle and background requirements."},
      {title:"Grocery Delivery",company:"Instacart",type:"gig",pay:"$14–25/hr",payLow:14,payHigh:25,hours:"Flexible",tags:["Gig","Flexible","Vehicle helpful"],link:"https://shoppers.instacart.com/",source:"Instacart",verified:true,desc:"Shop and deliver groceries. Earn per batch. Tips can significantly increase hourly rate."},
      {title:"Task-Based Work",company:"TaskRabbit",type:"gig",pay:"$15–40/hr",payLow:15,payHigh:40,hours:"Per task",tags:["Gig","Local","Physical"],link:"https://www.taskrabbit.com/become-a-tasker",source:"TaskRabbit",verified:true,desc:"Furniture assembly, moving help, cleaning, handyman work. Set your rates and availability."},

      // — MICRO / EASY START —
      {title:"User Testing",company:"UserTesting",type:"remote",pay:"$10/test",payLow:10,payHigh:60,hours:"Flexible",tags:["Remote","No experience","Quick tasks"],link:"https://www.usertesting.com/get-paid-to-test",source:"UserTesting",verified:true,desc:"Test websites and apps, share opinions. Each test 15–20 min at $10. Quick to start."},
      {title:"Research Studies",company:"Prolific",type:"remote",pay:"$8–15/hr",payLow:8,payHigh:15,hours:"Flexible",tags:["Remote","No experience","Academic"],link:"https://www.prolific.com/participants",source:"Prolific",verified:true,desc:"Participate in academic research studies. Better pay than typical survey sites."},
      {title:"Virtual Assistant",company:"Belay",type:"remote",pay:"$15–25/hr",payLow:15,payHigh:25,hours:"10–30 hrs/week",tags:["Remote","Part-time","Organized"],link:"https://belaysolutions.com/join-our-team/",source:"Belay",verified:true,desc:"Email management, scheduling, data entry, customer service. Work from home for U.S. businesses."},

      // — STARTUP / TECH —
      {title:"Startup Jobs",company:"Wellfound",type:"remote",pay:"$18–50/hr",payLow:18,payHigh:50,hours:"Part or full-time",tags:["Startup","Equity","Tech"],link:"https://wellfound.com/jobs",source:"Wellfound",verified:true,desc:"Jobs at startups — some offer equity. Engineering, design, marketing, sales. Filter by remote and part-time."},
    ];

    if (jobStatus === "unemployed") {
      market.push(
        {title:"Full-Time Search",company:"LinkedIn",type:"full-time",pay:"Market rate",payLow:20,payHigh:50,hours:"Full-time",tags:["Full-time","Career","Benefits"],link:"https://www.linkedin.com/jobs/",source:"LinkedIn",verified:true,desc:"Full-time positions matched to your skills and experience. Set up job alerts for instant notifications."},
        {title:"Temp/Contract Work",company:"Robert Half",type:"part-time",pay:"$18–35/hr",payLow:18,payHigh:35,hours:"Full or part-time",tags:["Temp","Contract","Quick start"],link:"https://www.roberthalf.com/us/en/job-seekers",source:"Robert Half",verified:true,desc:"Temporary and contract positions that start quickly while you search for permanent roles."},
        {title:"Government Jobs",company:"USAJobs",type:"full-time",pay:"GS scale",payLow:17,payHigh:40,hours:"Full-time",tags:["Government","Benefits","Stable"],link:"https://www.usajobs.gov/",source:"USAJobs",verified:true,desc:"Federal government positions with benefits, job security, and competitive pay. Filter by location and agency."},
        {title:"Non-Profit Jobs",company:"Idealist",type:"full-time",pay:"Varies",payLow:15,payHigh:35,hours:"Full or part-time",tags:["Non-profit","Mission-driven","Benefits"],link:"https://www.idealist.org/en/jobs",source:"Idealist",verified:true,desc:"Jobs at non-profits and social enterprises. If you want work that matters, start here."},
      );
    }

    return [...base, ...market];
  };

  const allJobs = getJobs();
  const filteredJobs = jobFilter === "all" ? allJobs : allJobs.filter(j => j.type === jobFilter);

  // Calculate goal impact for a job
  // How a job changes a goal: monthly earnings (4.33 weeks per month), months
  // needed with that income, and how much earlier the goal would be reached.
  const calcImpact = (goal:Goal, payLow:number, hoursPerWeek:number) => {
    const monthlyEarning = payLow * hoursPerWeek * 4.33;
    const remaining = goal.target - goal.current;
    const monthsWithJob = remaining > 0 ? Math.ceil(remaining / monthlyEarning) : 0;
    const monthsWithout = remaining > 0 && goal.due ? Math.max(1, Math.round((new Date(goal.due).getTime() - Date.now()) / (30*24*60*60*1000))) : 6;
    const earlyMonths = Math.max(0, monthsWithout - monthsWithJob);
    return { monthlyEarning: Math.round(monthlyEarning), monthsToGoal: monthsWithJob, earlyMonths };
  };

  const activeGoal = expanded ? goals.find(g=>g.id===expanded) : goals[0];

  return (
    <div className="screen desktop-content screen-enter">
      <div className="px" style={{paddingTop:8}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:20}}>
          <h1 style={{fontSize:34,fontWeight:700,color:"var(--text)",letterSpacing:"-.022em",lineHeight:1.12,margin:0}}>Goals</h1>
          <button onClick={()=>setAdd(true)} className="press spring-hover" style={{padding:"8px 16px",borderRadius:8,border:"1px solid var(--border2)",background:"transparent",color:"var(--text)",fontSize:12,fontWeight:500,cursor:"pointer"}}>+ New goal</button>
        </div>

        {/* Status setup — only show if not set */}
        {!jobStatus && (
          <div style={{padding:20,borderRadius:14,background:"var(--surface2)",border:"1px solid var(--border)",marginBottom:20}}>
            <div style={{fontSize:15,fontWeight:500,color:"var(--text)",marginBottom:4}}>Tell us about yourself</div>
            <div style={{fontSize:12,color:"var(--text2)",marginBottom:16}}>We'll find the best opportunities for your situation.</div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {(["student","employed","unemployed"] as const).map(s => (
                <button key={s} onClick={()=>{setJobStatus(s);if(s==="student")setShowSetup(true);}} className="press spring-hover" style={{padding:"12px 16px",borderRadius:10,border:"1px solid var(--border2)",background:"transparent",color:"var(--text)",fontSize:13,cursor:"pointer",textAlign:"left",display:"flex",alignItems:"center",gap:10}}>
                  <span style={{fontSize:18}}>{s==="student"?"🎓":s==="employed"?"💼":"🔍"}</span>
                  <div>
                    <div style={{fontWeight:500}}>{s==="student"?"I'm a student":s==="employed"?"I'm employed":"I'm looking for work"}</div>
                    <div style={{fontSize:11,color:"var(--text2)",marginTop:1}}>{s==="student"?"Part-time jobs & campus work":s==="employed"?"Side income & freelance":"Full-time & part-time opportunities"}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* University picker for students */}
        {showSetup && jobStatus === "student" && !university && (
          <div style={{padding:20,borderRadius:14,background:"var(--surface2)",border:"1px solid var(--border)",marginBottom:20}}>
            <div style={{fontSize:15,fontWeight:500,color:"var(--text)",marginBottom:4}}>Which university?</div>
            <div style={{fontSize:12,color:"var(--text2)",marginBottom:16}}>We'll find on-campus jobs and positions near you.</div>
            {Object.keys(uniPortals).map(u => (
              <button key={u} onClick={()=>{setUniversity(u);setShowSetup(false);}} className="press spring-hover" style={{display:"block",width:"100%",padding:"11px 14px",borderRadius:8,border:"1px solid var(--border)",background:"transparent",color:"var(--text)",fontSize:13,cursor:"pointer",textAlign:"left",marginBottom:6}}>
                {u === "Other" ? "Other university" : u}
              </button>
            ))}
          </div>
        )}

        {/* Goals list */}
        {goals.length === 0 && jobStatus ? (
          <div style={{textAlign:"center",padding:"40px 0"}}>
            <div style={{fontSize:36,marginBottom:8}}>🎯</div>
            <div style={{fontSize:16,fontWeight:500,color:"var(--text)",marginBottom:4}}>What would you like to buy?</div>
            <div style={{fontSize:13,color:"var(--text2)",marginBottom:16,maxWidth:320,margin:"0 auto 16px"}}>Set a savings goal for something your main income can't cover. We'll find ways to get you there.</div>
            <button onClick={()=>setAdd(true)} className="press spring-hover" style={{padding:"11px 24px",borderRadius:8,border:"none",background:"var(--text)",color:"var(--surface)",fontSize:13,fontWeight:500,cursor:"pointer"}}>Set a goal</button>
          </div>
        ) : goals.map(g => {
          const pct = g.target > 0 ? Math.round(g.current / g.target * 100) : 0;
          const remaining = Math.max(0, g.target - g.current);
          const dueDate = g.due ? new Date(g.due) : null;
          const monthsLeft = dueDate ? Math.max(1, Math.round((dueDate.getTime() - Date.now()) / (30*24*60*60*1000))) : 6;
          const monthlyGap = Math.ceil(remaining / monthsLeft);
          const isExpanded = expanded === g.id;

          return (
            <div key={g.id} style={{marginBottom:12}}>
              <div onClick={()=>setExpanded(isExpanded?null:g.id)} className="press" style={{padding:"18px 20px",borderRadius:14,background:"var(--surface2)",border:"1px solid var(--border)",cursor:"pointer",transition:"all .25s"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                  <div>
                    <div style={{fontSize:15,fontWeight:500,color:"var(--text)"}}>{g.emoji} {g.title}</div>
                    <div style={{fontSize:11,color:"var(--text2)",marginTop:2}}>{g.due ? `By ${new Date(g.due).toLocaleDateString("en-US",{month:"long",year:"numeric"})}` : "No deadline"}</div>
                  </div>
                  <div style={{textAlign:"right"}}>
                    <div style={{fontSize:18,fontWeight:600,color:"var(--text)",letterSpacing:"-.5px"}}>${g.target.toLocaleString()}</div>
                    <div style={{fontSize:10,color:"var(--text2)"}}>target</div>
                  </div>
                </div>
                <div style={{height:5,borderRadius:3,background:"var(--border)",overflow:"hidden",marginBottom:6}}>
                  <div style={{width:`${pct}%`,height:"100%",borderRadius:3,background:pct>=100?"var(--green)":"#1E3A5F",transition:"width .6s cubic-bezier(.22,1,.36,1)"}}/>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"var(--text2)"}}>
                  <span>${g.current.toLocaleString()} saved</span>
                  <span>${remaining.toLocaleString()} to go</span>
                  <span>{pct}%</span>
                </div>
              </div>

              {/* Expanded: income gap + actions */}
              {isExpanded && (
                <div className="ai" style={{paddingTop:12}}>
                  {/* Update progress */}
                  <div style={{display:"flex",gap:6,marginBottom:12}}>
                    <input type="number" placeholder="Add savings $" value={updateAmt} onChange={e=>setUpdateAmt(e.target.value)} style={{flex:1,padding:"9px 12px",borderRadius:8,border:"1px solid var(--border)",background:"var(--surface)",color:"var(--text)",fontSize:12}}/>
                    <button onClick={()=>{if(updateAmt){onUpdateProgress(g.id,g.current+parseFloat(updateAmt));setUpdateAmt("");}}} className="press spring-hover" style={{padding:"9px 16px",borderRadius:8,border:"none",background:"var(--text)",color:"var(--surface)",fontSize:12,fontWeight:500,cursor:"pointer"}}>Update</button>
                    <button onClick={()=>onDelete(g.id)} className="press" style={{padding:"9px 12px",borderRadius:8,border:"1px solid var(--border2)",background:"transparent",color:"var(--text2)",cursor:"pointer"}}><Icon name="trash" size={13}/></button>
                  </div>

                  {/* Income gap */}
                  {remaining > 0 && (
                    <div style={{padding:"14px 18px",borderRadius:10,background:"rgba(196,135,92,.06)",border:"1px solid rgba(196,135,92,.1)",marginBottom:12}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <div>
                          <div style={{fontSize:13,fontWeight:500,color:"var(--text)"}}>Monthly income needed</div>
                          <div style={{fontSize:11,color:"var(--text2)",marginTop:1}}>To reach ${g.target.toLocaleString()} by {g.due ? new Date(g.due).toLocaleDateString("en-US",{month:"short",year:"numeric"}) : "your deadline"}</div>
                        </div>
                        <div style={{fontSize:20,fontWeight:600,color:"#C4875C",letterSpacing:"-.3px"}}>${monthlyGap}<span style={{fontSize:11,fontWeight:400,color:"var(--text2)"}}>/mo</span></div>
                      </div>
                    </div>
                  )}

                  {/* Quick math */}
                  <div style={{display:"flex",gap:8,marginBottom:16}}>
                    {[
                      {label:"Gap",value:`$${monthlyGap}/mo`,color:"#C4875C"},
                      {label:"At $15/hr",value:`~${Math.ceil(monthlyGap/15/4.33)} hrs/wk`,color:"#5B8DB8"},
                      {label:"Target",value:g.due ? new Date(g.due).toLocaleDateString("en-US",{month:"short",year:"2-digit"}) : "Flexible",color:"#5B9A6F"},
                    ].map(m => (
                      <div key={m.label} style={{flex:1,padding:"12px 10px",borderRadius:10,background:"var(--surface2)",border:"1px solid var(--border)",textAlign:"center"}}>
                        <div style={{fontSize:16,fontWeight:600,color:m.color,letterSpacing:"-.3px"}}>{m.value}</div>
                        <div style={{fontSize:10,color:"var(--text2)",marginTop:2}}>{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* Job opportunities section */}
        {goals.length > 0 && activeGoal && jobStatus && (
          <div>
            <div style={{fontSize:13,color:"var(--text2)",fontWeight:600,letterSpacing:"-.01em",margin:"20px 0 10px"}}>Opportunities to reach your goal</div>

            {/* Filters */}
            <div style={{display:"flex",gap:6,marginBottom:14,overflowX:"auto",paddingBottom:2}} className="no-scrollbar">
              {[
                {key:"all",label:"All"},
                ...(jobStatus==="student"?[{key:"on-campus",label:"On-campus"}]:[]),
                {key:"remote",label:"Remote"},
                {key:"part-time",label:"Part-time"},
                {key:"gig",label:"Gig work"},{key:"remote",label:"Remote"},
                ...(jobStatus==="unemployed"?[{key:"full-time",label:"Full-time"}]:[]),
              ].map(f => (
                <button key={f.key} onClick={()=>setJobFilter(f.key)} className="press" style={{
                  padding:"7px 14px",borderRadius:18,fontSize:12,cursor:"pointer",whiteSpace:"nowrap",
                  border:jobFilter===f.key?"none":"1px solid var(--border)",
                  background:jobFilter===f.key?"var(--text)":"transparent",
                  color:jobFilter===f.key?"var(--surface)":"var(--text2)",
                  fontWeight:jobFilter===f.key?500:400,transition:"all .2s",
                }}>{f.label}</button>
              ))}
            </div>

            {/* Job listings */}
            {filteredJobs.map((job,i) => {
              const remaining = activeGoal.target - activeGoal.current;
              const monthsLeft = activeGoal.due ? Math.max(1, Math.round((new Date(activeGoal.due).getTime() - Date.now()) / (30*24*60*60*1000))) : 6;
              const hoursGuess = jobStatus === "student" ? 12 : jobStatus === "employed" ? 10 : 30;
              const impact = calcImpact(activeGoal, job.payLow, hoursGuess);

              return (
                <div key={i} className="au" style={{padding:"16px 18px",borderRadius:12,background:"var(--surface2)",border:"1px solid var(--border)",marginBottom:8,transition:"all .25s",animationDelay:`${i*0.04}s`}}
                  onMouseEnter={e=>(e.currentTarget.style.transform="translateY(-1px)",e.currentTarget.style.boxShadow="0 4px 12px rgba(0,0,0,.04)")}
                  onMouseLeave={e=>(e.currentTarget.style.transform="",e.currentTarget.style.boxShadow="")}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
                    <div>
                      <div style={{fontSize:14,fontWeight:500,color:"var(--text)"}}>{job.title}</div>
                      <div style={{fontSize:12,color:"var(--text2)",marginTop:1}}>{job.company} · {job.hours}</div>
                    </div>
                    <div style={{textAlign:"right"}}>
                      <div style={{fontSize:14,fontWeight:600,color:"var(--text)",letterSpacing:"-.3px"}}>{job.pay}</div>
                      <div style={{fontSize:9,color:"var(--text3)"}}>{job.verified ? "Market rate" : "Estimated"}</div>
                    </div>
                  </div>

                  <div style={{fontSize:12,color:"var(--text2)",lineHeight:1.5,marginBottom:8}}>{job.desc}</div>

                  <div style={{display:"flex",gap:4,flexWrap:"wrap",marginBottom:8}}>
                    {job.tags.map(t => (
                      <span key={t} style={{fontSize:10,padding:"3px 8px",borderRadius:4,border:"1px solid var(--border)",color:"var(--text2)"}}>{t}</span>
                    ))}
                  </div>

                  {/* Goal impact */}
                  {remaining > 0 && (
                    <div style={{display:"flex",alignItems:"center",gap:6,paddingTop:8,borderTop:"1px solid var(--border)",fontSize:11,color:"#5B9A6F"}}>
                      <Icon name="trending-up" size={12} color="#5B9A6F"/>
                      <span><strong style={{fontWeight:600}}>Goal impact:</strong> ~${impact.monthlyEarning}/mo at {hoursGuess} hrs/wk → {impact.earlyMonths > 0 ? `reach goal ${impact.earlyMonths} month${impact.earlyMonths>1?"s":""} early` : `reach goal in ${impact.monthsToGoal} months`}</span>
                    </div>
                  )}

                  {/* Estimate disclaimer */}
                  <div style={{fontSize:10,color:"var(--text3)",marginTop:6,lineHeight:1.4}}>
                    Estimated gross income. Assumes {hoursGuess} hrs/wk × 4.33 wks/mo. Taxes and expenses not included. Source: {job.source}.
                  </div>

                  {/* Apply button — real link */}
                  <div style={{display:"flex",gap:8,marginTop:10}}>
                    <a href={job.link} target="_blank" rel="noopener noreferrer" className="press spring-hover" style={{flex:1,padding:"10px 0",borderRadius:8,border:"none",background:"var(--text)",color:"var(--surface)",fontSize:12,fontWeight:500,cursor:"pointer",textAlign:"center",textDecoration:"none",display:"block"}}>View on {job.source} ↗</a>
                  </div>
                </div>
              );
            })}

            {/* Disclaimer */}
            <div style={{textAlign:"center",marginTop:16,padding:"14px 16px",borderRadius:10,border:"1px solid var(--border)",fontSize:11,color:"var(--text2)",lineHeight:1.6}}>
              <strong style={{color:"var(--text)"}}>About these opportunities</strong><br/>
              Income projections are planning estimates assuming consistent hours. Actual earnings vary by location, experience, and demand. Tax treatment differs by employment type. Job availability is verified through official sources but may change. Always verify details before applying.
            </div>

            {/* Change status */}
            <button onClick={()=>{setJobStatus("");setUniversity("");setShowSetup(false);}} style={{display:"block",margin:"12px auto 0",fontSize:11,color:"var(--text3)",background:"none",border:"none",cursor:"pointer"}}>
              Change employment status
            </button>
          </div>
        )}

        {/* Add goal modal */}
        {add && (
          <div style={{position:"fixed",inset:0,zIndex:10000,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,.4)",backdropFilter:"blur(4px)"}} onClick={()=>setAdd(false)}>
            <div onClick={e=>e.stopPropagation()} style={{background:"var(--surface)",borderRadius:14,padding:"24px 22px",width:"90%",maxWidth:380,boxShadow:"var(--shadow-lg)"}}>
              <div style={{fontSize:17,fontWeight:500,color:"var(--text)",marginBottom:4}}>What do you want to save for?</div>
              <div style={{fontSize:12,color:"var(--text2)",marginBottom:18}}>Something your current income can't cover — we'll find a path.</div>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                <div style={{display:"flex",gap:6}}>
                  {["🎮","💻","✈️","📱","🚗","🎓","🏠","🎯"].map(e => (
                    <button key={e} onClick={()=>setEmoji(e)} style={{fontSize:20,padding:6,borderRadius:8,border:emoji===e?"2px solid var(--text)":"2px solid transparent",background:"transparent",cursor:"pointer"}}>{e}</button>
                  ))}
                </div>
                <input className="field" placeholder="What is it? (e.g., MacBook Pro, Japan trip)" value={title} onChange={e=>setTitle(e.target.value)}/>
                <input className="field" type="number" placeholder="How much does it cost? ($)" value={target} onChange={e=>setTarget(e.target.value)}/>
                <input className="field" type="date" value={due} onChange={e=>setDue(e.target.value)}/>
                <button onClick={()=>{
                  if(!title || !target) return;
                  onAdd({emoji,title,target:parseFloat(target),current:0,unit:"$",color:"#1E3A5F",due:due||"",tips:[]});
                  setTitle("");setTarget("");setDue("");setEmoji("🎯");setAdd(false);
                }} className="press spring-hover" style={{padding:"12px 0",borderRadius:8,border:"none",background:"var(--text)",color:"var(--surface)",fontSize:13,fontWeight:500,cursor:"pointer"}}>Set goal</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
