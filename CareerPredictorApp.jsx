/**
 * Career Predictor — React Native App (Artifact Preview)
 * ─────────────────────────────────────────────────────────
 * Full app rendered as an interactive React prototype.
 * Screens: Onboarding → Year Select → Skill Picker → Quiz → Results / Roadmap
 *
 * Design direction:
 *   - Deep navy (#0B1628) base — feels serious, data-grade, trustworthy
 *   - Electric indigo (#6C63FF) primary — forward-looking, tech
 *   - Emerald (#10B981) for success / match scores
 *   - Amber (#F59E0B) for gaps / warnings
 *   - Crimson (#EF4444) for critical gaps
 *   - Sharp card corners (8px) with subtle glass-morphism borders
 *   - Inter-style sans-serif, tabular numerals for scores
 *   - Signature element: animated radial "readiness ring" on results screen
 */

import { useState, useEffect, useRef } from "react";

// ── Design Tokens ────────────────────────────────────────────────────────────
const T = {
  navy:    "#0B1628",
  navyMid: "#122038",
  navyLit: "#1A2E4A",
  border:  "#1E3356",
  indigo:  "#6C63FF",
  indigoD: "#4F46E5",
  emerald: "#10B981",
  amber:   "#F59E0B",
  crimson: "#EF4444",
  slate:   "#94A3B8",
  white:   "#F0F4FF",
  text:    "#CBD5E1",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${T.navy}; font-family: 'Inter', sans-serif; color: ${T.white}; }

  .app { width: 390px; min-height: 844px; background: ${T.navy}; margin: 0 auto;
         position: relative; overflow: hidden; border-radius: 40px;
         box-shadow: 0 40px 120px rgba(0,0,0,0.8); }

  /* Screen transitions */
  .screen { width: 100%; min-height: 844px; display: flex; flex-direction: column;
             animation: slideIn 0.3s ease; }
  @keyframes slideIn { from { opacity: 0; transform: translateX(24px); }
                        to   { opacity: 1; transform: translateX(0); } }

  /* Header */
  .header { padding: 52px 24px 16px; display: flex; align-items: center; gap: 12px; }
  .back-btn { width: 36px; height: 36px; background: ${T.navyMid}; border: 1px solid ${T.border};
               border-radius: 10px; cursor: pointer; display: flex; align-items: center;
               justify-content: center; font-size: 16px; flex-shrink: 0; }
  .back-btn:hover { background: ${T.navyLit}; }
  .screen-title { font-size: 18px; font-weight: 700; color: ${T.white}; }

  /* Cards */
  .card { background: ${T.navyMid}; border: 1px solid ${T.border}; border-radius: 16px;
           padding: 16px; margin: 0 16px 12px; }
  .card-sm { padding: 12px; margin-bottom: 8px; }

  /* Buttons */
  .btn-primary { background: ${T.indigo}; color: white; border: none; border-radius: 14px;
                  padding: 16px 24px; font-size: 16px; font-weight: 700; cursor: pointer;
                  width: calc(100% - 32px); margin: 8px 16px; transition: all 0.15s;
                  letter-spacing: -0.3px; }
  .btn-primary:hover { background: ${T.indigoD}; transform: translateY(-1px); }
  .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
  .btn-ghost { background: transparent; color: ${T.slate}; border: 1px solid ${T.border};
                border-radius: 14px; padding: 14px 24px; font-size: 15px; font-weight: 600;
                cursor: pointer; width: calc(100% - 32px); margin: 4px 16px; }

  /* Tags */
  .tag { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px;
          border-radius: 20px; font-size: 13px; font-weight: 600; cursor: pointer;
          transition: all 0.15s; border: 1.5px solid transparent; }
  .tag-default { background: ${T.navyLit}; color: ${T.slate}; border-color: ${T.border}; }
  .tag-selected { background: rgba(108,99,255,0.15); color: ${T.indigo}; border-color: ${T.indigo}; }
  .tag-wrap { display: flex; flex-wrap: wrap; gap: 8px; padding: 0 16px; margin-bottom: 12px; }

  /* Progress bar */
  .progress-track { height: 4px; background: ${T.navyLit}; border-radius: 2px; margin: 0 16px 24px; }
  .progress-fill  { height: 4px; background: ${T.indigo}; border-radius: 2px; transition: width 0.4s ease; }

  /* Score ring */
  .ring-wrap { display: flex; flex-direction: column; align-items: center; padding: 24px 0 8px; }
  .ring-label { font-size: 13px; color: ${T.slate}; margin-top: 8px; font-weight: 500; }

  /* Prediction card */
  .pred-card { background: ${T.navyMid}; border: 1px solid ${T.border}; border-radius: 16px;
                margin: 0 16px 10px; overflow: hidden; cursor: pointer; transition: border-color 0.2s; }
  .pred-card:hover { border-color: ${T.indigo}; }
  .pred-card.expanded { border-color: ${T.indigo}; }
  .pred-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; }
  .pred-rank { width: 28px; height: 28px; border-radius: 8px; display: flex; align-items: center;
                justify-content: center; font-size: 13px; font-weight: 800; flex-shrink: 0; }
  .pred-role { font-size: 15px; font-weight: 700; flex: 1; margin: 0 12px; }
  .pred-conf { font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .pred-body { padding: 0 16px 14px; border-top: 1px solid ${T.border}; }

  /* Conf bar */
  .conf-track { height: 6px; background: ${T.navyLit}; border-radius: 3px; margin: 12px 0 8px; overflow: hidden; }
  .conf-fill   { height: 6px; border-radius: 3px; transition: width 0.6s ease; }

  /* Market row */
  .market-row { display: flex; justify-content: space-between; margin-top: 12px; }
  .market-item { text-align: center; }
  .market-val  { font-size: 18px; font-weight: 800; font-variant-numeric: tabular-nums; }
  .market-key  { font-size: 11px; color: ${T.slate}; margin-top: 2px; font-weight: 500; }

  /* Gap items */
  .gap-item { display: flex; align-items: center; gap: 10px; padding: 8px 0;
               border-bottom: 1px solid ${T.border}; }
  .gap-item:last-child { border-bottom: none; }
  .gap-dot  { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .gap-skill { font-size: 13px; font-weight: 600; flex: 1; }
  .gap-wk   { font-size: 12px; color: ${T.slate}; }
  .lvl-bars { display: flex; gap: 2px; }
  .lvl-bar  { width: 14px; height: 4px; border-radius: 2px; }

  /* Quiz */
  .q-text  { font-size: 17px; font-weight: 700; line-height: 1.5; padding: 0 24px 20px; }
  .option  { background: ${T.navyMid}; border: 1.5px solid ${T.border}; border-radius: 12px;
              padding: 14px 16px; margin: 0 16px 10px; font-size: 14px; font-weight: 500;
              cursor: pointer; transition: all 0.15s; color: ${T.text}; }
  .option:hover    { border-color: ${T.indigo}; color: ${T.white}; }
  .option.selected { border-color: ${T.indigo}; background: rgba(108,99,255,0.12); color: ${T.white}; }
  .option.correct  { border-color: ${T.emerald}; background: rgba(16,185,129,0.12); color: ${T.emerald}; }
  .option.wrong    { border-color: ${T.crimson}; background: rgba(239,68,68,0.10); color: ${T.crimson}; }

  /* Roadmap */
  .phase-card { background: ${T.navyMid}; border: 1px solid ${T.border}; border-radius: 16px;
                 margin: 0 16px 12px; overflow: hidden; }
  .phase-head { padding: 14px 16px; display: flex; align-items: center; gap: 12px;
                 border-bottom: 1px solid ${T.border}; }
  .phase-num  { width: 32px; height: 32px; border-radius: 10px; background: rgba(108,99,255,0.2);
                 color: ${T.indigo}; display: flex; align-items: center; justify-content: center;
                 font-size: 14px; font-weight: 800; flex-shrink: 0; }
  .phase-title { font-size: 15px; font-weight: 700; }
  .phase-weeks { font-size: 12px; color: ${T.slate}; font-weight: 500; }
  .phase-body  { padding: 12px 16px; }
  .milestone   { display: flex; align-items: flex-start; gap: 8px; padding: 5px 0;
                  font-size: 13px; color: ${T.text}; }
  .ms-dot { color: ${T.emerald}; font-size: 14px; margin-top: 1px; flex-shrink: 0; }

  /* Chip */
  .chip { display: inline-block; background: rgba(16,185,129,0.12); color: ${T.emerald};
           border: 1px solid rgba(16,185,129,0.3); border-radius: 6px; padding: 3px 8px;
           font-size: 11px; font-weight: 700; margin: 2px; }
  .chip-amber { background: rgba(245,158,11,0.12); color: ${T.amber}; border-color: rgba(245,158,11,0.3); }

  /* Pill badge */
  .badge { padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; gap: 4px; }
  .badge-emerald { background: rgba(16,185,129,0.15); color: ${T.emerald}; }
  .badge-amber   { background: rgba(245,158,11,0.15); color: ${T.amber}; }
  .badge-crimson { background: rgba(239,68,68,0.15); color: ${T.crimson}; }

  /* Proficiency selector */
  .prof-row { display: flex; gap: 6px; }
  .prof-dot { width: 32px; height: 32px; border-radius: 8px; border: 1.5px solid ${T.border};
               background: ${T.navyLit}; cursor: pointer; display: flex; align-items: center;
               justify-content: center; font-size: 12px; font-weight: 700; color: ${T.slate};
               transition: all 0.15s; }
  .prof-dot.active { border-color: ${T.indigo}; background: rgba(108,99,255,0.2); color: ${T.indigo}; }

  /* Onboarding */
  .hero-glow { width: 240px; height: 240px; border-radius: 50%;
                background: radial-gradient(circle, rgba(108,99,255,0.25) 0%, transparent 70%);
                margin: 40px auto 0; display: flex; align-items: center; justify-content: center; }
  .hero-icon { font-size: 80px; animation: float 3s ease-in-out infinite; }
  @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
  .hero-title { font-size: 30px; font-weight: 800; text-align: center; padding: 24px 32px 8px;
                 letter-spacing: -0.5px; line-height: 1.25; }
  .hero-sub   { font-size: 15px; color: ${T.slate}; text-align: center; padding: 0 32px 32px;
                 line-height: 1.6; }

  /* Year picker */
  .year-card { background: ${T.navyMid}; border: 1.5px solid ${T.border}; border-radius: 20px;
                margin: 0 16px 12px; padding: 20px; display: flex; align-items: center; gap: 16px;
                cursor: pointer; transition: all 0.2s; }
  .year-card:hover, .year-card.active { border-color: ${T.indigo}; background: rgba(108,99,255,0.08); }
  .year-icon { font-size: 32px; width: 56px; height: 56px; background: ${T.navyLit};
                border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .year-info { flex: 1; }
  .year-label { font-size: 16px; font-weight: 700; margin-bottom: 4px; }
  .year-desc  { font-size: 13px; color: ${T.slate}; line-height: 1.4; }
  .year-badge { font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 20px; flex-shrink: 0; }

  /* Scroll areas */
  .scroll { overflow-y: auto; flex: 1; padding-bottom: 24px; }
  .scroll::-webkit-scrollbar { width: 0; }

  /* Section label */
  .sec-label { font-size: 12px; font-weight: 700; color: ${T.slate}; letter-spacing: 1px;
                text-transform: uppercase; padding: 8px 24px 12px; }

  /* Divider */
  .divider { height: 1px; background: ${T.border}; margin: 8px 16px 16px; }

  /* Summary box */
  .summary-box { background: rgba(108,99,255,0.08); border: 1px solid rgba(108,99,255,0.25);
                  border-radius: 14px; padding: 14px 16px; margin: 0 16px 16px; }
  .summary-text { font-size: 14px; color: ${T.text}; line-height: 1.6; }

  /* Company tags */
  .companies { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 10px; }
  .company-tag { background: ${T.navyLit}; border: 1px solid ${T.border}; border-radius: 6px;
                  padding: 4px 10px; font-size: 12px; color: ${T.slate}; font-weight: 500; }

  /* Trend badge */
  .trend-up   { color: ${T.emerald}; }
  .trend-flat { color: ${T.amber}; }

  /* Bottom safe area */
  .bottom-safe { height: 32px; }

  /* Score result */
  .score-big { font-size: 72px; font-weight: 800; text-align: center; font-variant-numeric: tabular-nums;
                line-height: 1; padding: 32px 0 8px; }
  .score-label { font-size: 15px; color: ${T.slate}; text-align: center; padding-bottom: 24px; }

  /* Verified skill row */
  .vs-row { display: flex; align-items: center; gap: 8px; padding: 8px 0; border-bottom: 1px solid ${T.border}; }
  .vs-row:last-child { border-bottom: none; }
  .vs-name  { font-size: 13px; font-weight: 600; flex: 1; }
  .vs-arrow { font-size: 12px; color: ${T.slate}; }
  .vs-boost { color: ${T.emerald}; font-size: 12px; font-weight: 700; }
  .vs-same  { color: ${T.slate}; font-size: 12px; }
`;

// ── Mock API Data ─────────────────────────────────────────────────────────────
const SKILLS_BY_CAT = {
  "Programming": ["Python","JavaScript","TypeScript","Java","C++","Go","Rust","Kotlin","SQL","R"],
  "Frontend":    ["React","Vue.js","Angular","Next.js","HTML/CSS","GraphQL"],
  "Backend":     ["Node.js","Django","FastAPI","Spring Boot","Flask","REST APIs","Microservices"],
  "ML / AI":     ["Machine Learning","Deep Learning","NLP","Computer Vision","TensorFlow","PyTorch","Scikit-learn"],
  "Data":        ["Pandas","Data Analysis","Statistics","Power BI","Tableau","Data Visualization"],
  "DevOps":      ["Docker","Kubernetes","CI/CD","Linux","Terraform","AWS","Azure","GCP"],
  "Mobile":      ["Flutter","React Native","Android (Java)","iOS (Swift)"],
  "Database":    ["PostgreSQL","MongoDB","Redis","MySQL"],
  "Other":       ["Cybersecurity","Blockchain","Git","System Design","Agile/Scrum"],
};

const ALL_SKILLS = Object.values(SKILLS_BY_CAT).flat();

const MOCK_PREDICTIONS = {
  "ML Engineer":     { conf:91.8, match:45.8, d3:9.7, d5:9.9, sal:18, trend:"growing", companies:["Google","Sarvam AI","Microsoft","Amazon","Krutrim"], color:T.indigo },
  "NLP Engineer":    { conf:4.2,  match:41.7, d3:9.6, d5:9.9, sal:20, trend:"growing", companies:["OpenAI","Sarvam AI","Google","AI4Bharat"],              color:"#A78BFA" },
  "Data Scientist":  { conf:2.1,  match:30.8, d3:9.5, d5:9.8, sal:14, trend:"growing", companies:["Amazon","Google","PhonePe","McKinsey","Ola"],             color:"#34D399" },
  "CV Engineer":     { conf:1.3,  match:25.0, d3:9.2, d5:9.5, sal:18, trend:"growing", companies:["Samsung R&D","Intel","Qualcomm","Jio"],                    color:"#60A5FA" },
  "DevOps Engineer": { conf:0.6,  match:12.0, d3:9.0, d5:8.7, sal:12.5, trend:"stable", companies:["Netflix","Uber","Meesho","ShareChat"],                   color:"#F97316" },
};

const MOCK_GAPS = {
  "ML Engineer": [
    { skill:"TensorFlow",   priority:"critical",    cur:0, need:4, gap:4, wk:32 },
    { skill:"Scikit-learn", priority:"recommended", cur:0, need:3, gap:3, wk:18 },
    { skill:"AWS",          priority:"recommended", cur:2, need:3, gap:1, wk:6  },
    { skill:"Kubernetes",   priority:"optional",    cur:0, need:2, gap:2, wk:16 },
    { skill:"NLP",          priority:"optional",    cur:0, need:2, gap:2, wk:20 },
  ],
  "NLP Engineer": [
    { skill:"NLP",          priority:"critical",    cur:0, need:5, gap:5, wk:50 },
    { skill:"TensorFlow",   priority:"recommended", cur:0, need:3, gap:3, wk:24 },
    { skill:"Hugging Face", priority:"recommended", cur:0, need:3, gap:3, wk:12 },
  ],
};

const QUIZ_QUESTIONS = [
  { id:"q1", skill:"Python", diff:1,
    q:"What is the output of: print(type([]))?",
    opts:["<class 'list'>","<class 'array'>","<class 'tuple'>","None"], ans:0,
    exp:"[] is a list literal — type() returns <class 'list'>." },
  { id:"q2", skill:"Data Structures", diff:1,
    q:"What is the time complexity of accessing an array element by index?",
    opts:["O(log n)","O(n)","O(1)","O(n²)"], ans:2,
    exp:"Array index access is constant time — O(1)." },
  { id:"q3", skill:"JavaScript", diff:2,
    q:"What does '===' check in JavaScript?",
    opts:["Value only","Value + type","Reference","Type only"], ans:1,
    exp:"=== is strict equality — it checks both value AND type." },
  { id:"q4", skill:"Machine Learning", diff:2,
    q:"What is overfitting?",
    opts:["Poor training accuracy","Memorising training data, failing on new data","Slow training","Missing normalisation"], ans:1,
    exp:"Overfitting: model learns noise in training data and fails to generalise." },
  { id:"q5", skill:"General", diff:1,
    q:"What does REST stand for?",
    opts:["Real Entity State Transfer","Representational State Transfer","Remote Execution Service Template","None"], ans:1,
    exp:"REST = Representational State Transfer — an architectural style for APIs." },
  { id:"q6", skill:"SQL", diff:1,
    q:"Which clause filters rows AFTER grouping?",
    opts:["WHERE","ORDER BY","HAVING","GROUP BY"], ans:2,
    exp:"HAVING filters after GROUP BY; WHERE filters before aggregation." },
];

const ROADMAP = [
  { ph:1, title:"Programming Fundamentals", weeks:"1–4", skills:["Python","Git","Data Structures","Algorithms"],
    milestones:["Write a working CRUD app in Python","Solve 20 LeetCode Easy problems","Push to GitHub every day"] },
  { ph:2, title:"Web & Database Basics", weeks:"5–8", skills:["JavaScript","HTML/CSS","SQL","REST APIs"],
    milestones:["Build a personal portfolio website","Write 10 SQL queries on real data","Consume a public API"] },
  { ph:3, title:"Pick a Specialisation", weeks:"9–12", skills:["ML / DevOps / Full Stack / Mobile"],
    milestones:["Build one end-to-end mini project","Deploy it online (Vercel / Railway)","Re-take the assessment"] },
];

// ── SVG Radial Ring ───────────────────────────────────────────────────────────
function RadialRing({ value, size = 140, color = T.indigo, label }) {
  const r    = (size - 16) / 2;
  const circ = 2 * Math.PI * r;
  const fill = (value / 100) * circ;
  return (
    <div className="ring-wrap">
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke={T.navyLit} strokeWidth="10" />
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth="10"
          strokeDasharray={`${fill} ${circ}`}
          strokeLinecap="round"
          style={{ transform:"rotate(-90deg)", transformOrigin:"50% 50%", transition:"stroke-dasharray 0.8s ease" }} />
        <text x="50%" y="50%" textAnchor="middle" dy="0.35em"
          fill={T.white} fontSize="26" fontWeight="800" fontFamily="Inter">
          {Math.round(value)}%
        </text>
      </svg>
      {label && <div className="ring-label">{label}</div>}
    </div>
  );
}

// ── Level Bars ────────────────────────────────────────────────────────────────
function LevelBars({ current, needed, color }) {
  return (
    <div className="lvl-bars">
      {[1,2,3,4,5].map(i => (
        <div key={i} className="lvl-bar" style={{
          background: i <= current ? color || T.indigo :
                      i <= needed  ? T.border : T.navyLit,
          opacity: i <= needed ? 1 : 0.4,
        }} />
      ))}
    </div>
  );
}

// ── Confidence Bar ────────────────────────────────────────────────────────────
function ConfBar({ pct, color }) {
  return (
    <div className="conf-track">
      <div className="conf-fill" style={{ width: `${pct}%`, background: color || T.indigo }} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// SCREENS
// ══════════════════════════════════════════════════════════════════════════════

// 1. Onboarding ────────────────────────────────────────────────────────────────
function OnboardingScreen({ onStart }) {
  return (
    <div className="screen" style={{ justifyContent:"space-between" }}>
      <div style={{ flex:1 }}>
        <div className="hero-glow">
          <div className="hero-icon">🎯</div>
        </div>
        <div className="hero-title">Predict your career before it happens</div>
        <div className="hero-sub">
          Enter your skills, take a quick assessment, and get AI-powered job role
          predictions backed by live market demand data.
        </div>

        <div style={{ padding:"0 24px", display:"flex", flexDirection:"column", gap:"10px" }}>
          {[
            ["⚡", "Instant predictions","XGBoost + Random Forest ensemble"],
            ["📊", "Market demand","3-year and 5-year growth forecasts"],
            ["🗺️", "Skill gap maps","Prioritised learning roadmaps"],
          ].map(([icon, title, desc]) => (
            <div key={title} style={{ display:"flex", alignItems:"center", gap:"14px",
              background:T.navyMid, border:`1px solid ${T.border}`, borderRadius:12, padding:"12px 14px" }}>
              <div style={{ fontSize:24 }}>{icon}</div>
              <div>
                <div style={{ fontWeight:700, fontSize:14 }}>{title}</div>
                <div style={{ color:T.slate, fontSize:12, marginTop:2 }}>{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding:"16px 0 0" }}>
        <button className="btn-primary" onClick={onStart}>Get Started →</button>
        <div style={{ textAlign:"center", color:T.slate, fontSize:12, padding:"12px 0 32px" }}>
          Free · No sign-up required
        </div>
      </div>
    </div>
  );
}

// 2. Year Selector ────────────────────────────────────────────────────────────
function YearScreen({ onSelect, onBack }) {
  const years = [
    { y:4, icon:"🎓", label:"4th Year (Final)", desc:"Direct skill mapping — no quiz needed", badge:"Senior", bc:T.emerald },
    { y:3, icon:"📚", label:"3rd Year", desc:"Quiz-verified skill assessment + prediction", badge:"Junior", bc:T.amber },
    { y:2, icon:"💡", label:"2nd Year", desc:"Quiz-verified skill assessment + prediction", badge:"Junior", bc:T.amber },
    { y:1, icon:"🌱", label:"1st Year", desc:"Foundation roadmap if quiz score < 50%",     badge:"Junior", bc:T.amber },
  ];
  return (
    <div className="screen">
      <div className="header">
        <div className="back-btn" onClick={onBack}>←</div>
        <div className="screen-title">Select your year</div>
      </div>
      <div className="sec-label">Academic year</div>
      <div className="scroll">
        {years.map(({ y, icon, label, desc, badge, bc }) => (
          <div key={y} className="year-card" onClick={() => onSelect(y)}>
            <div className="year-icon">{icon}</div>
            <div className="year-info">
              <div className="year-label">{label}</div>
              <div className="year-desc">{desc}</div>
            </div>
            <div className="year-badge badge" style={{ background:`${bc}22`, color:bc }}>{badge}</div>
          </div>
        ))}
        <div className="bottom-safe" />
      </div>
    </div>
  );
}

// 3. Skill Picker ─────────────────────────────────────────────────────────────
function SkillScreen({ year, onNext, onBack }) {
  const [selected, setSelected] = useState({});   // {skill: proficiency}
  const [activeSkill, setActiveSkill] = useState(null);
  const [expanded, setExpanded] = useState("Programming");

  const toggle = (skill) => {
    if (selected[skill]) {
      const next = {...selected}; delete next[skill];
      setSelected(next); if (activeSkill === skill) setActiveSkill(null);
    } else {
      setSelected({...selected, [skill]: 3});
      setActiveSkill(skill);
    }
  };
  const setProf = (skill, p) => setSelected({...selected, [skill]: p});

  const count = Object.keys(selected).length;
  const profLabels = ["","Beginner","Basic","Intermediate","Advanced","Expert"];

  return (
    <div className="screen">
      <div className="header">
        <div className="back-btn" onClick={onBack}>←</div>
        <div>
          <div className="screen-title">Pick your skills</div>
          <div style={{ fontSize:12, color:T.slate }}>Year {year} · {count} selected</div>
        </div>
      </div>

      <div className="scroll">
        {/* Active skill proficiency adjuster */}
        {activeSkill && (
          <div className="card" style={{ borderColor:T.indigo }}>
            <div style={{ fontSize:13, color:T.slate, marginBottom:8, fontWeight:600 }}>
              {activeSkill} — set your level
            </div>
            <div className="prof-row">
              {[1,2,3,4,5].map(p => (
                <div key={p} className={`prof-dot${selected[activeSkill]>=p?" active":""}`}
                  onClick={() => setProf(activeSkill, p)}
                  title={profLabels[p]}>
                  {p}
                </div>
              ))}
              <div style={{ marginLeft:8, fontSize:13, fontWeight:600, color:T.indigo,
                alignSelf:"center" }}>{profLabels[selected[activeSkill]]}</div>
            </div>
          </div>
        )}

        {/* Selected chips */}
        {count > 0 && (
          <div style={{ padding:"0 16px 8px" }}>
            <div style={{ fontSize:12, color:T.slate, marginBottom:8, fontWeight:600 }}>
              SELECTED ({count})
            </div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {Object.entries(selected).map(([sk, lv]) => (
                <div key={sk} className="chip" style={{ cursor:"pointer" }}
                  onClick={() => setActiveSkill(sk)}>
                  {sk} · {lv}★
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category sections */}
        {Object.entries(SKILLS_BY_CAT).map(([cat, skills]) => (
          <div key={cat}>
            <div className="sec-label" style={{ cursor:"pointer", display:"flex", justifyContent:"space-between",
              paddingRight:24 }} onClick={() => setExpanded(expanded===cat?null:cat)}>
              <span>{cat}</span><span>{expanded===cat?"▲":"▼"}</span>
            </div>
            {expanded === cat && (
              <div className="tag-wrap">
                {skills.map(sk => (
                  <div key={sk} className={`tag ${selected[sk]?"tag-selected":"tag-default"}`}
                    onClick={() => toggle(sk)}>
                    {selected[sk] && <span style={{ fontSize:10 }}>{"★".repeat(selected[sk])}</span>}
                    {sk}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
        <div className="bottom-safe" />
      </div>

      <button className="btn-primary" disabled={count < 2}
        onClick={() => onNext(selected)}>
        {count < 2 ? `Select at least 2 skills` : `Continue with ${count} skills →`}
      </button>
    </div>
  );
}

// 4. Quiz Screen ──────────────────────────────────────────────────────────────
function QuizScreen({ skills, year, onDone, onBack }) {
  const [qi, setQi]         = useState(0);
  const [chosen, setChosen] = useState(null);
  const [revealed, setReveal] = useState(false);
  const [answers, setAnswers] = useState([]);

  const q     = QUIZ_QUESTIONS[qi];
  const total = QUIZ_QUESTIONS.length;

  const pick = (idx) => {
    if (revealed) return;
    setChosen(idx);
  };

  const confirm = () => {
    if (chosen === null) return;
    setReveal(true);
  };

  const next = () => {
    const correct = chosen === q.ans;
    const newAnswers = [...answers, {
      question_id: q.id, skill: q.skill, selected: chosen, correct, difficulty: q.diff
    }];
    if (qi + 1 >= total) {
      const score = Math.round(newAnswers.filter(a=>a.correct).length / total * 100);
      onDone(newAnswers, score);
    } else {
      setAnswers(newAnswers);
      setQi(qi+1); setChosen(null); setReveal(false);
    }
  };

  const pct = ((qi) / total) * 100;

  return (
    <div className="screen">
      <div className="header">
        <div className="back-btn" onClick={onBack}>←</div>
        <div>
          <div className="screen-title">Technical Quiz</div>
          <div style={{ fontSize:12, color:T.slate }}>Question {qi+1} of {total}</div>
        </div>
        <div style={{ marginLeft:"auto", background:T.navyMid, border:`1px solid ${T.border}`,
          borderRadius:10, padding:"6px 12px", fontSize:13, fontWeight:700 }}>
          {qi}/{total} ✓
        </div>
      </div>

      <div className="progress-track">
        <div className="progress-fill" style={{ width:`${pct}%` }} />
      </div>

      <div style={{ padding:"4px 0 8px" }}>
        <div style={{ display:"flex", gap:6, padding:"0 24px 16px", alignItems:"center" }}>
          <div className="chip chip-amber">{q.skill}</div>
          <div style={{ color:T.slate, fontSize:12 }}>{"★".repeat(q.diff)} difficulty</div>
        </div>
        <div className="q-text">{q.q}</div>
      </div>

      <div className="scroll">
        {q.opts.map((opt, idx) => {
          let cls = "option";
          if (revealed) {
            if (idx === q.ans)  cls += " correct";
            else if (idx === chosen) cls += " wrong";
          } else if (idx === chosen) cls += " selected";
          return (
            <div key={idx} className={cls} onClick={() => pick(idx)}>
              <span style={{ color:T.slate, marginRight:8, fontWeight:700 }}>
                {["A","B","C","D"][idx]}.
              </span>
              {opt}
            </div>
          );
        })}

        {revealed && (
          <div style={{ margin:"4px 16px 0", padding:"12px 14px",
            background:"rgba(16,185,129,0.08)", borderRadius:12,
            border:`1px solid rgba(16,185,129,0.25)`, fontSize:13, color:T.text, lineHeight:1.6 }}>
            <span style={{ color:T.emerald, fontWeight:700 }}>Explanation: </span>{q.exp}
          </div>
        )}
        <div className="bottom-safe" />
      </div>

      {!revealed ? (
        <button className="btn-primary" disabled={chosen===null} onClick={confirm}>
          Confirm Answer
        </button>
      ) : (
        <button className="btn-primary" onClick={next}
          style={{ background: qi+1>=total ? T.emerald : T.indigo }}>
          {qi+1 >= total ? "See my results →" : "Next Question →"}
        </button>
      )}
    </div>
  );
}

// 5. Results Screen ───────────────────────────────────────────────────────────
function ResultsScreen({ skills, year, quizAnswers, quizScore, onBack, onRestart }) {
  const [expanded, setExpanded] = useState(null);
  const isSenior   = year === 4;
  const quizPassed = quizScore >= 50;

  // Compute verified skills (quiz-adjusted)
  const verifiedSkills = isSenior ? skills : (() => {
    const v = {...skills};
    const bySkill = {};
    quizAnswers.forEach(a => {
      if (!bySkill[a.skill]) bySkill[a.skill] = {c:0,t:0};
      bySkill[a.skill].t++;
      if (a.correct) bySkill[a.skill].c++;
    });
    Object.entries(bySkill).forEach(([sk, {c,t}]) => {
      const acc = c/t;
      if (acc >= 0.8 && v[sk]) v[sk] = Math.min(5, v[sk]+1);
      else if (acc < 0.5 && v[sk]) v[sk] = Math.max(1, v[sk]-1);
    });
    return v;
  })();

  const predictions = Object.entries(MOCK_PREDICTIONS).map(([role,d],i) => ({
    rank:i+1, role, ...d, gap: MOCK_GAPS[role] || []
  }));
  const top = predictions[0];

  // Roadmap for failed juniors
  if (!isSenior && !quizPassed) {
    return (
      <div className="screen">
        <div className="header">
          <div className="back-btn" onClick={onBack}>←</div>
          <div className="screen-title">Your Roadmap</div>
        </div>

        <div className="scroll">
          <div style={{ padding:"8px 24px 0", textAlign:"center" }}>
            <div className="score-big" style={{ color:T.amber }}>{quizScore}%</div>
            <div className="score-label">Quiz score — Build your foundation first</div>
            <div style={{ fontSize:14, color:T.text, lineHeight:1.7, padding:"0 8px 16px" }}>
              No worries — every expert started here. Follow this 12-week plan,
              then re-take the assessment to unlock full predictions.
            </div>
          </div>

          <div className="sec-label">12-WEEK FOUNDATION PLAN</div>

          {ROADMAP.map(ph => (
            <div key={ph.ph} className="phase-card">
              <div className="phase-head">
                <div className="phase-num">{ph.ph}</div>
                <div style={{ flex:1 }}>
                  <div className="phase-title">{ph.title}</div>
                  <div className="phase-weeks">Weeks {ph.weeks} · 2h/day</div>
                </div>
              </div>
              <div className="phase-body">
                <div style={{ display:"flex", flexWrap:"wrap", gap:4, marginBottom:10 }}>
                  {ph.skills.map(s => <span key={s} className="chip">{s}</span>)}
                </div>
                {ph.milestones.map(m => (
                  <div key={m} className="milestone">
                    <span className="ms-dot">✓</span>
                    <span>{m}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="card" style={{ borderColor:T.indigo, margin:"0 16px 12px" }}>
            <div style={{ fontSize:12, color:T.indigo, fontWeight:700, marginBottom:8 }}>
              DAILY SCHEDULE
            </div>
            {[["Morning","30 min — Review yesterday's concept"],
              ["Afternoon","60 min — Hands-on coding & project work"],
              ["Evening","30 min — Watch one lecture or read docs"],
              ["Weekend","3 hrs — Build something. Ship it."]].map(([t,d]) => (
              <div key={t} style={{ display:"flex", gap:12, padding:"6px 0",
                borderBottom:`1px solid ${T.border}`, alignItems:"flex-start" }}>
                <div style={{ fontSize:12, fontWeight:700, color:T.slate, width:72, flexShrink:0 }}>{t}</div>
                <div style={{ fontSize:13, color:T.text }}>{d}</div>
              </div>
            ))}
          </div>

          <div style={{ margin:"0 16px 12px", padding:"14px", background:"rgba(108,99,255,0.08)",
            border:`1px solid rgba(108,99,255,0.2)`, borderRadius:14, fontSize:14,
            color:T.text, lineHeight:1.7, textAlign:"center" }}>
            💬 Consistency beats intensity. 2 hours every day for 12 weeks = 168 hours
            of focused practice — enough to break into tech.
          </div>

          <button className="btn-primary" onClick={onRestart}
            style={{ background:T.emerald }}>Retake in 12 Weeks →</button>
          <div className="bottom-safe" />
        </div>
      </div>
    );
  }

  // Full predictions
  return (
    <div className="screen">
      <div className="header">
        <div className="back-btn" onClick={onBack}>←</div>
        <div>
          <div className="screen-title">Your Predictions</div>
          <div style={{ fontSize:12, color:T.slate }}>
            {isSenior ? "Senior flow" : `Junior — quiz ${quizScore}% ✓`}
          </div>
        </div>
      </div>

      <div className="scroll">
        {/* Readiness ring */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-around",
          padding:"8px 16px 16px" }}>
          <RadialRing value={top.conf} label="ML Confidence" color={T.indigo} />
          <RadialRing value={top.match} label="Skill Match" color={T.emerald} />
        </div>

        {/* Summary */}
        {!isSenior && (
          <div style={{ margin:"0 16px 12px" }}>
            <div style={{ fontSize:12, color:T.slate, fontWeight:700, marginBottom:8 }}>
              QUIZ-VERIFIED SKILLS
            </div>
            <div className="card card-sm">
              {Object.entries(verifiedSkills).slice(0,6).map(([sk,lv]) => {
                const orig = skills[sk] || 0;
                const boosted = lv > orig;
                return (
                  <div key={sk} className="vs-row">
                    <span className="vs-name">{sk}</span>
                    <LevelBars current={orig} needed={5} color={T.border} />
                    <span className="vs-arrow">→</span>
                    <LevelBars current={lv} needed={5} color={T.indigo} />
                    {boosted
                      ? <span className="vs-boost">+{lv-orig}</span>
                      : <span className="vs-same">—</span>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="sec-label">ROLE PREDICTIONS</div>

        {predictions.map(pred => {
          const isOpen = expanded === pred.role;
          const rankColors = [T.indigo, "#A78BFA", T.emerald, T.amber, T.slate];
          const rc = rankColors[pred.rank-1] || T.slate;

          return (
            <div key={pred.role}
              className={`pred-card${isOpen?" expanded":""}`}
              onClick={() => setExpanded(isOpen ? null : pred.role)}>
              <div className="pred-header">
                <div className="pred-rank" style={{ background:`${rc}22`, color:rc }}>
                  #{pred.rank}
                </div>
                <div className="pred-role">{pred.role}</div>
                <div className="pred-conf" style={{ color:rc }}>{pred.conf}%</div>
                <div style={{ marginLeft:8, fontSize:14, color:T.slate }}>{isOpen?"▲":"▼"}</div>
              </div>

              <ConfBar pct={pred.conf} color={rc} />

              {isOpen && (
                <div className="pred-body">
                  {/* Market stats */}
                  <div className="market-row">
                    <div className="market-item">
                      <div className="market-val" style={{ color:T.emerald }}>{pred.match}%</div>
                      <div className="market-key">Skill match</div>
                    </div>
                    <div className="market-item">
                      <div className="market-val" style={{ color:T.indigo }}>{pred.d3}/10</div>
                      <div className="market-key">Demand 3yr</div>
                    </div>
                    <div className="market-item">
                      <div className="market-val" style={{ color:T.indigo }}>{pred.d5}/10</div>
                      <div className="market-key">Demand 5yr</div>
                    </div>
                    <div className="market-item">
                      <div className="market-val" style={{ color:T.amber }}>₹{pred.sal}L</div>
                      <div className="market-key">Avg salary</div>
                    </div>
                  </div>

                  {/* Trend */}
                  <div style={{ display:"flex", alignItems:"center", gap:8, margin:"12px 0 8px" }}>
                    <span className={`badge badge-${pred.trend==="growing"?"emerald":"amber"}`}>
                      {pred.trend==="growing"?"↑ Growing":"→ Stable"}
                    </span>
                    <span style={{ fontSize:12, color:T.slate }}>market trajectory</span>
                  </div>

                  {/* Companies */}
                  {pred.companies?.length > 0 && (
                    <>
                      <div style={{ fontSize:12, color:T.slate, fontWeight:600, marginBottom:6 }}>
                        TOP HIRING COMPANIES
                      </div>
                      <div className="companies">
                        {pred.companies.map(c => <div key={c} className="company-tag">{c}</div>)}
                      </div>
                    </>
                  )}

                  {/* Skill gap */}
                  {pred.gap?.length > 0 && (
                    <>
                      <div style={{ fontSize:12, color:T.slate, fontWeight:600,
                        margin:"14px 0 8px" }}>SKILL GAPS TO CLOSE</div>
                      {pred.gap.map(g => {
                        const gc = g.priority==="critical"?T.crimson:g.priority==="recommended"?T.amber:T.emerald;
                        return (
                          <div key={g.skill} className="gap-item">
                            <div className="gap-dot" style={{ background:gc }} />
                            <div style={{ flex:1 }}>
                              <div className="gap-skill">{g.skill}</div>
                              <div style={{ display:"flex", gap:8, alignItems:"center", marginTop:3 }}>
                                <LevelBars current={g.cur} needed={g.need} color={gc} />
                                <span style={{ fontSize:11, color:T.slate }}>
                                  level {g.cur}→{g.need}
                                </span>
                              </div>
                            </div>
                            <div className="gap-wk">~{g.wk}wk</div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}

        <button className="btn-primary" onClick={onRestart}
          style={{ margin:"12px 16px 0", width:"calc(100% - 32px)" }}>
          Start New Prediction
        </button>
        <div className="bottom-safe" />
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
// APP ROUTER
// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [screen, setScreen]       = useState("onboard");
  const [year,   setYear]         = useState(null);
  const [skills, setSkills]       = useState({});
  const [quizAnswers, setQA]      = useState([]);
  const [quizScore,   setQS]      = useState(0);

  const go = (s) => setScreen(s);

  return (
    <>
      <style>{css}</style>
      <div style={{ background:"#060d1a", minHeight:"100vh", display:"flex",
        alignItems:"center", justifyContent:"center", padding:"40px 20px" }}>
        <div className="app">
          {screen === "onboard" && (
            <OnboardingScreen onStart={() => go("year")} />
          )}
          {screen === "year" && (
            <YearScreen
              onBack={() => go("onboard")}
              onSelect={y => { setYear(y); go("skills"); }}
            />
          )}
          {screen === "skills" && (
            <SkillScreen
              year={year}
              onBack={() => go("year")}
              onNext={sel => {
                setSkills(sel);
                go(year === 4 ? "results" : "quiz");
              }}
            />
          )}
          {screen === "quiz" && (
            <QuizScreen
              skills={skills} year={year}
              onBack={() => go("skills")}
              onDone={(ans, score) => {
                setQA(ans); setQS(score);
                go("results");
              }}
            />
          )}
          {screen === "results" && (
            <ResultsScreen
              skills={skills} year={year}
              quizAnswers={quizAnswers} quizScore={quizScore}
              onBack={() => go(year===4?"skills":"quiz")}
              onRestart={() => {
                setSkills({}); setQA([]); setQS(0); setYear(null);
                go("onboard");
              }}
            />
          )}
        </div>
      </div>
    </>
  );
}
