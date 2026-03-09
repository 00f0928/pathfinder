import { useState, useCallback, useMemo, useRef } from "react";

// ============================================================
// DATA
// ============================================================
const PROGRAMS = {
  urbanism: {
    id: "urbanism",
    name: "SMArchS Urbanism",
    abbrev: "URB",
    requiredCourses: ["4.221", "4.163J", "4.228", "4.241J", "4.288"],
    electivesNeeded: 5,
    semesters: 4,
    thesisSemester: 4,
    crossDepts: ["DUSP"],
  },
  computation: {
    id: "computation",
    name: "SMArchS Computation",
    abbrev: "COMP",
    requiredCourses: ["4.221", "4.580", "4.587", "4.588"],
    electivesNeeded: 6,
    semesters: 4,
    thesisSemester: 4,
    crossDepts: ["EECS"],
  },
};

const INTEREST_SUBJECTS = [
  "Urban Design", "Housing & Informal Settlements", "Climate & Resilience",
  "Infrastructure Systems", "Islamic Architecture", "Territorial Urbanism",
  "Computation & Fabrication", "History & Theory", "Material Systems",
  "Public Space & Landscape", "Machine Learning & AI", "Data Systems",
];

const INTEREST_SKILLS = [
  "Computational Design", "GIS & Spatial Analysis", "Architectural Representation",
  "Critical Writing", "Physical Prototyping", "Data Visualization",
  "Parametric Modeling", "Field Research Methods", "Policy Analysis",
  "Digital Fabrication", "Programming (Python)", "Machine Learning",
];

// avail: "every" = offered consistently, "most" = 3 of last 4, "irregular" = skips years, "rare" = 1-2 of last 4
const ALL_COURSES = [
  // ── REQUIRED ──
  { id: "4.221", name: "SMArchS Colloquium", units: 3, type: "required", programs: ["urbanism", "computation"], offered: ["fall"], category: "Core", dept: "ARCH", avail: "every", description: "Discourse across SMArchS discipline groups. Interdisciplinary thinking and debate.", skills: ["Critical Writing"], subjects: ["History & Theory"] },
  { id: "4.163J", name: "Urban Design Studio", units: 21, type: "required", programs: ["urbanism"], offered: ["spring", "fall"], category: "Studio", dept: "ARCH", avail: "most", description: "Design of urban environments. Strategies for change in large areas of cities over time.", skills: ["GIS & Spatial Analysis", "Architectural Representation"], subjects: ["Urban Design", "Public Space & Landscape"], note: "May be offered 1st spring instead" },
  { id: "4.228", name: "Contemporary Urbanism Proseminar", units: 12, type: "required", programs: ["urbanism"], offered: ["spring"], category: "Seminar", dept: "ARCH", avail: "every", description: "Critical introduction to contemporary positions in urbanism for researching and designing territories.", skills: ["Critical Writing", "Field Research Methods"], subjects: ["Territorial Urbanism", "Urban Design"] },
  { id: "4.241J", name: "The Making of Cities", units: 12, type: "required", programs: ["urbanism"], offered: ["fall"], category: "Lecture", dept: "ARCH", avail: "every", description: "Physical and social structure of cities and ways they can be changed.", skills: ["Critical Writing", "Policy Analysis"], subjects: ["Urban Design", "History & Theory"], crossList: "11.301J" },
  { id: "4.288", name: "SMArchS Thesis Prep", units: 12, type: "required", programs: ["urbanism", "computation"], offered: ["fall", "spring"], category: "Thesis", dept: "ARCH", avail: "every", description: "Select thesis topic, define method of approach, and prepare thesis proposal.", skills: [], subjects: [] },
  { id: "4.580", name: "Inquiry into Computation & Design", units: 12, type: "required", programs: ["computation"], offered: ["fall"], category: "Seminar", dept: "ARCH", avail: "every", description: "Foundational inquiry into computational methods and design thinking.", skills: ["Computational Design", "Parametric Modeling"], subjects: ["Computation & Fabrication"] },
  { id: "4.587", name: "SMArchS-COMP Pre-Thesis Prep", units: 6, type: "required", programs: ["computation"], offered: ["spring"], category: "Thesis", dept: "ARCH", avail: "every", description: "Pre-thesis preparation specific to computation track.", skills: ["Computational Design"], subjects: ["Computation & Fabrication"] },
  { id: "4.588", name: "SMArchS-COMP Thesis Prep", units: 6, type: "required", programs: ["computation"], offered: ["fall"], category: "Thesis", dept: "ARCH", avail: "every", description: "Thesis preparation for computation concentration.", skills: ["Computational Design"], subjects: ["Computation & Fabrication"] },

  // ── ARCH ELECTIVES ──
  { id: "4.154", name: "Architecture Design Studio", units: 21, type: "elective", programs: ["urbanism", "computation"], offered: ["fall", "spring"], category: "Studio", dept: "ARCH", avail: "every", description: "Advanced investigations in architectural design across contexts and international sites.", skills: ["Architectural Representation", "Physical Prototyping"], subjects: ["Urban Design", "Material Systems"] },
  { id: "4.163", name: "Urban Design Studio II", units: 21, type: "elective", programs: ["urbanism"], offered: ["spring"], category: "Studio", dept: "ARCH", avail: "most", description: "Advanced urban design studio exploring city-scale strategies and housing systems.", skills: ["GIS & Spatial Analysis", "Architectural Representation"], subjects: ["Urban Design", "Housing & Informal Settlements"] },
  { id: "4.233", name: "Mapping and Territorial Agency", units: 12, type: "elective", programs: ["urbanism", "computation"], offered: ["fall"], category: "Seminar", dept: "ARCH", avail: "irregular", description: "Spatializes large technological systems of energy. Ecology, politics, and aesthetics.", skills: ["GIS & Spatial Analysis", "Data Visualization"], subjects: ["Territorial Urbanism", "Infrastructure Systems", "Climate & Resilience"], crossList: "11.348J", instructor: "R. Ghosn" },
  { id: "4.247", name: "Techniques of the Urban Observer", units: 12, type: "elective", programs: ["urbanism"], offered: ["spring"], category: "Workshop", dept: "ARCH", avail: "irregular", description: "Field research methods for urban observation and documentation.", skills: ["Field Research Methods", "Architectural Representation"], subjects: ["Urban Design", "Territorial Urbanism"] },
  { id: "4.130", name: "Theory + Methodologies", units: 12, type: "elective", programs: ["urbanism", "computation"], offered: ["fall"], category: "Seminar", dept: "ARCH", avail: "every", description: "Foundational seminar on architectural theory and research methodologies.", skills: ["Critical Writing"], subjects: ["History & Theory"] },
  { id: "4.661", name: "Theory & Method in Architecture & Art", units: 12, type: "elective", programs: ["urbanism", "computation"], offered: ["fall", "spring"], category: "Lecture", dept: "ARCH", avail: "every", description: "Study of architectural and art theory and methodology.", skills: ["Critical Writing"], subjects: ["History & Theory"] },
  { id: "4.621", name: "Orientalism, Colonialism + Representation", units: 12, type: "elective", programs: ["urbanism", "computation"], offered: ["spring"], category: "Seminar", dept: "ARCH", avail: "irregular", description: "Examines representation, colonialism, and orientalism in architecture.", skills: ["Critical Writing"], subjects: ["Islamic Architecture", "History & Theory"], note: "Take when offered" },
  { id: "4.401", name: "Environmental Technologies in Buildings", units: 12, type: "elective", programs: ["urbanism", "computation"], offered: ["spring"], category: "Lecture", dept: "ARCH", avail: "every", description: "Thermal and luminous behavior of buildings. Analysis techniques for comfortable environments.", skills: ["Data Visualization", "Computational Design"], subjects: ["Climate & Resilience", "Material Systems"], crossList: "1.564J" },
  { id: "4.481", name: "Building Technology Seminar", units: 3, type: "elective", programs: ["urbanism", "computation"], offered: ["fall"], category: "Seminar", dept: "ARCH", avail: "every", description: "Building technology research seminar.", skills: ["Computational Design"], subjects: ["Material Systems", "Climate & Resilience"] },
  { id: "4.500", name: "Design Computation: Intelligence in Architecture", units: 12, type: "elective", programs: ["computation"], offered: ["fall"], category: "Lecture", dept: "ARCH", avail: "most", description: "Computational approaches to architectural design and intelligence.", skills: ["Computational Design", "Parametric Modeling"], subjects: ["Computation & Fabrication"] },
  { id: "4.552", name: "Digital Design Fabrication", units: 12, type: "elective", programs: ["computation", "urbanism"], offered: ["spring"], category: "Workshop", dept: "ARCH", avail: "most", description: "Hands-on exploration of digital fabrication tools and techniques.", skills: ["Digital Fabrication", "Physical Prototyping", "Computational Design"], subjects: ["Computation & Fabrication", "Material Systems"] },
  { id: "4.S67", name: "Special Subject: Computational Design", units: 12, type: "elective", programs: ["computation", "urbanism"], offered: ["spring"], category: "Seminar", dept: "ARCH", avail: "rare", description: "Advanced topics in computational design methods. Topics vary by semester.", skills: ["Computational Design", "Parametric Modeling", "Data Visualization"], subjects: ["Computation & Fabrication"] },
  { id: "4.324", name: "Artist, Architect, Tinkerer, Engineer", units: 12, type: "elective", programs: ["urbanism", "computation"], offered: ["fall"], category: "Seminar", dept: "ARCH", avail: "irregular", description: "Connecting arts and sciences. Collaborative projects across disciplines.", skills: ["Physical Prototyping", "Critical Writing"], subjects: ["Material Systems", "History & Theory"] },

  // ── DUSP (Cross-reg for Urbanism) ──
  { id: "11.301J", name: "Urban Design & Development", units: 12, type: "elective", programs: ["urbanism"], offered: ["spring"], category: "Lecture", dept: "DUSP", avail: "most", description: "Significant thinkers in urban form, 20th-century American city design, global urban design.", skills: ["Critical Writing", "Policy Analysis"], subjects: ["Urban Design", "History & Theory"] },
  { id: "11.302J", name: "Urban Design Politics", units: 12, type: "elective", programs: ["urbanism"], offered: ["spring"], category: "Seminar", dept: "DUSP", avail: "most", description: "Politics and governance dimensions of urban design practice.", skills: ["Policy Analysis", "Critical Writing"], subjects: ["Urban Design", "Public Space & Landscape"] },
  { id: "11.309J", name: "Sensing Place: Photography as Inquiry", units: 12, type: "elective", programs: ["urbanism"], offered: ["fall"], category: "Seminar", dept: "DUSP", avail: "rare", description: "Photography as a means of exploring and understanding urban places.", skills: ["Field Research Methods", "Architectural Representation"], subjects: ["Urban Design", "Public Space & Landscape"], note: "Not offered 2025-26" },
  { id: "11.315J", name: "Disaster Resilience by Design", units: 9, type: "elective", programs: ["urbanism"], offered: ["fall"], category: "Seminar", dept: "DUSP", avail: "most", description: "Natural hazards and environmental design. Risk, vulnerability, and resilience.", skills: ["GIS & Spatial Analysis", "Policy Analysis"], subjects: ["Climate & Resilience", "Infrastructure Systems"], instructor: "M. Mazereeuw" },
  { id: "11.016J", name: "The Once and Future City", units: 12, type: "elective", programs: ["urbanism"], offered: ["fall"], category: "Lecture", dept: "DUSP", avail: "rare", description: "Evolving structure of cities, dynamic shaping processes, significance of urban history.", skills: ["Critical Writing", "Field Research Methods"], subjects: ["Urban Design", "History & Theory"], note: "Not offered regularly" },
  { id: "11.188", name: "Urban Planning & Social Science Lab", units: 12, type: "elective", programs: ["urbanism"], offered: ["fall"], category: "Lecture", dept: "DUSP", avail: "every", description: "Methods for urban planning research: surveys, interviews, spatial analysis, and GIS.", skills: ["GIS & Spatial Analysis", "Field Research Methods", "Data Visualization"], subjects: ["Urban Design", "Infrastructure Systems"] },
  { id: "11.350", name: "Sustainable Cities", units: 12, type: "elective", programs: ["urbanism"], offered: ["spring"], category: "Seminar", dept: "DUSP", avail: "most", description: "Environmental planning and sustainability in urban contexts. Policy frameworks.", skills: ["Policy Analysis", "Critical Writing"], subjects: ["Climate & Resilience", "Infrastructure Systems"] },
  { id: "11.360", name: "Community Growth & Land Use Planning", units: 12, type: "elective", programs: ["urbanism"], offered: ["fall"], category: "Lecture", dept: "DUSP", avail: "every", description: "Fundamentals of land use regulation, zoning, and community development planning.", skills: ["Policy Analysis"], subjects: ["Urban Design", "Housing & Informal Settlements"] },
  { id: "11.439", name: "Revitalizing Urban Main Streets", units: 12, type: "elective", programs: ["urbanism"], offered: ["spring"], category: "Workshop", dept: "DUSP", avail: "irregular", description: "Practicum on commercial district revitalization. Field-based client project.", skills: ["Field Research Methods", "Policy Analysis"], subjects: ["Urban Design", "Public Space & Landscape"] },

  // ── EECS (Cross-reg for Computation) ──
  { id: "6.100A", name: "Intro to CS Programming (Python)", units: 12, type: "elective", programs: ["computation"], offered: ["fall", "spring"], category: "Lecture", dept: "EECS", avail: "every", description: "Introduction to computational thinking and programming using Python.", skills: ["Programming (Python)", "Computational Design"], subjects: ["Computation & Fabrication", "Data Systems"] },
  { id: "6.100B", name: "Intro to Computational Thinking & Data Science", units: 12, type: "elective", programs: ["computation"], offered: ["fall", "spring"], category: "Lecture", dept: "EECS", avail: "every", description: "Computational methods for data analysis, simulation, and optimization.", skills: ["Programming (Python)", "Data Visualization", "Machine Learning"], subjects: ["Data Systems", "Computation & Fabrication"] },
  { id: "6.390", name: "Introduction to Machine Learning", units: 12, type: "elective", programs: ["computation"], offered: ["fall", "spring"], category: "Lecture", dept: "EECS", avail: "every", description: "Principles and algorithms of machine learning. Classification, regression, clustering.", skills: ["Machine Learning", "Programming (Python)", "Data Visualization"], subjects: ["Machine Learning & AI", "Data Systems"] },
  { id: "6.810", name: "Engineering Interactive Technologies", units: 12, type: "elective", programs: ["computation"], offered: ["fall"], category: "Lecture", dept: "EECS", avail: "irregular", description: "Design and engineering of interactive systems. Hardware and software prototyping.", skills: ["Physical Prototyping", "Computational Design", "Programming (Python)"], subjects: ["Computation & Fabrication"] },
  { id: "6.860", name: "Statistical Learning Theory", units: 12, type: "elective", programs: ["computation"], offered: ["fall"], category: "Lecture", dept: "EECS", avail: "most", description: "Mathematical foundations of machine learning. Statistical estimation and optimization.", skills: ["Machine Learning", "Data Visualization"], subjects: ["Machine Learning & AI", "Data Systems"] },
  { id: "6.S898", name: "Deep Learning", units: 12, type: "elective", programs: ["computation"], offered: ["spring"], category: "Seminar", dept: "EECS", avail: "rare", description: "Neural network architectures, training methods, and applications.", skills: ["Machine Learning", "Programming (Python)"], subjects: ["Machine Learning & AI", "Computation & Fabrication"], note: "Special subject — varies by term" },
  { id: "6.837", name: "Computer Graphics", units: 12, type: "elective", programs: ["computation"], offered: ["fall"], category: "Lecture", dept: "EECS", avail: "most", description: "Algorithms for 3D rendering, modeling, and animation.", skills: ["Computational Design", "Parametric Modeling", "Programming (Python)"], subjects: ["Computation & Fabrication"] },
];

const SEMESTER_LABELS = ["Fall Year 1", "Spring Year 1", "Fall Year 2", "Spring Year 2 (Thesis)"];
const DEPT_COLORS = {
  ARCH: { bg: "#22D3A720", text: "#22D3A7", label: "Architecture" },
  DUSP: { bg: "#A78BFA20", text: "#A78BFA", label: "DUSP" },
  EECS: { bg: "#F59E0B20", text: "#F59E0B", label: "EECS" },
};

// ============================================================
// UTILITIES
// ============================================================
function getSemesterSeason(i) { return i % 2 === 0 ? "fall" : "spring"; }
function isOffered(c, i) { return c.offered.includes(getSemesterSeason(i)); }

function computeRipple(plan, program) {
  const w = [], inf = [];
  const prog = PROGRAMS[program];
  plan.forEach((cs, i) => {
    const u = cs.reduce((s, c) => s + c.units, 0);
    if (u > 48) w.push({ msg: `Sem ${i+1}: ${u} units — exceeds 48u max`, type: "danger" });
    else if (u > 36) inf.push({ msg: `Sem ${i+1}: ${u} units — heavy load`, type: "warning" });
    cs.forEach(c => { if (!isOffered(c, i)) w.push({ msg: `${c.id} is ${c.offered.join("/")}-only — placed in ${getSemesterSeason(i)}`, type: "danger" }); });
  });
  const placed = plan.flat().map(c => c.id);
  const missing = prog.requiredCourses.filter(id => !placed.includes(id));
  if (missing.length) inf.push({ msg: `Missing required: ${missing.join(", ")}`, type: "info" });
  if (plan[3]?.filter(c => c.category !== "Thesis").length > 1) w.push({ msg: "Thesis semester has multiple non-thesis courses", type: "warning" });
  plan.flat().forEach(c => { if (c.note) inf.push({ msg: `${c.id}: ${c.note}`, type: "info" }); });
  return { warnings: w, info: inf };
}

function getProgress(plan, program, done) {
  const prog = PROGRAMS[program];
  const all = [...plan.flat().map(c => c.id), ...done];
  const reqDone = prog.requiredCourses.filter(id => all.includes(id));
  const elPlaced = plan.flat().filter(c => c.type === "elective").length;
  const elDone = done.filter(id => { const c = ALL_COURSES.find(x => x.id === id); return c?.type === "elective"; }).length;
  const totalEl = elPlaced + elDone;
  return {
    reqFulfilled: reqDone.length, reqTotal: prog.requiredCourses.length,
    reqDetails: prog.requiredCourses.map(id => ({ id, done: all.includes(id), name: ALL_COURSES.find(c => c.id === id)?.name || id })),
    electivesPlaced: totalEl, electivesNeeded: prog.electivesNeeded,
    isComplete: reqDone.length === prog.requiredCourses.length && totalEl >= prog.electivesNeeded,
  };
}

// ============================================================
// PALETTE + STYLE HELPERS
// ============================================================
const P = {
  bg: "#0B1120", surface: "#131B2E", surfaceLight: "#1A2540",
  accent: "#22D3A7", danger: "#F87171", warning: "#FBBF24", infoBlue: "#60A5FA",
  text: "#E2E8F0", textDim: "#94A3B8", textMuted: "#64748B",
  border: "#1E293B", borderLight: "#334155",
};
const h2s = { fontSize: 26, fontWeight: 700, color: P.text, marginBottom: 8, fontFamily: "'DM Serif Display', serif" };
const Lbl = ({ children }) => <div style={{ color: P.textDim, fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>{children}</div>;
const chip = (on, big) => ({ flex: big ? 1 : undefined, padding: big ? "16px 14px" : "8px 16px", borderRadius: 8, border: `1.5px solid ${on ? P.accent : P.borderLight}`, background: on ? `${P.accent}15` : P.surface, color: on ? P.accent : P.textDim, cursor: "pointer", fontSize: big ? 15 : 13, fontWeight: 600, transition: "all .15s" });
const pill = (on, col) => ({ padding: "7px 14px", borderRadius: 20, border: `1.5px solid ${on ? col : P.borderLight}`, background: on ? `${col}18` : "transparent", color: on ? col : P.textDim, cursor: "pointer", fontSize: 12, transition: "all .15s" });
const prim = { padding: "13px 28px", borderRadius: 10, border: "none", background: P.accent, color: P.bg, cursor: "pointer", fontSize: 15, fontWeight: 700, width: "100%", transition: "all .2s" };
const smBtn = (col) => ({ padding: "3px 9px", borderRadius: 6, border: `1px solid ${col}40`, background: "transparent", color: col, cursor: "pointer", fontSize: 11, fontWeight: 600 });
const tinyF = (on) => ({ padding: "4px 10px", borderRadius: 5, border: `1px solid ${on ? P.accent : P.borderLight}`, background: on ? `${P.accent}15` : "transparent", color: on ? P.accent : P.textMuted, cursor: "pointer", fontSize: 11 });

// ============================================================
// COMPONENTS
// ============================================================
function OnboardingStep({ onComplete }) {
  const [prog, setProg] = useState(null);
  const [sem, setSem] = useState(0);
  const [done, setDone] = useState([]);
  const reqC = prog ? ALL_COURSES.filter(c => c.programs.includes(prog) && c.type === "required") : [];
  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <h2 style={h2s}>Welcome to Pathfinder</h2>
      <p style={{ color: P.textDim, marginBottom: 32, lineHeight: 1.6 }}>Set up your degree plan in about 30 seconds.</p>
      <div style={{ marginBottom: 32 }}><Lbl>Select your program</Lbl>
        <div style={{ display: "flex", gap: 12 }}>{Object.values(PROGRAMS).map(p => <button key={p.id} onClick={() => setProg(p.id)} style={chip(prog === p.id, true)}>{p.name}</button>)}</div>
      </div>
      {prog && <div style={{ marginBottom: 32 }}><Lbl>Starting semester</Lbl>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{SEMESTER_LABELS.slice(0, 3).map((l, i) => <button key={i} onClick={() => setSem(i)} style={chip(sem === i, false)}>{l}</button>)}</div>
      </div>}
      {prog && sem > 0 && <div style={{ marginBottom: 32 }}><Lbl>Courses completed</Lbl>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{reqC.map(c => <button key={c.id} onClick={() => setDone(p => p.includes(c.id) ? p.filter(x => x !== c.id) : [...p, c.id])} style={chip(done.includes(c.id), false)}>{c.id} {c.name}</button>)}</div>
      </div>}
      {prog && <button onClick={() => onComplete({ program: prog, currentSem: sem, completedCourses: done })} style={prim}>Continue →</button>}
    </div>
  );
}

function InterestStep({ onComplete }) {
  const [subs, setSubs] = useState([]);
  const [skills, setSkills] = useState([]);
  const tog = (l, sl, v) => sl(p => p.includes(v) ? p.filter(x => x !== v) : [...p, v]);
  const ok = subs.length > 0 || skills.length > 0;
  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      <h2 style={h2s}>What interests you?</h2>
      <p style={{ color: P.textDim, marginBottom: 32, lineHeight: 1.6 }}>Tag subject interests and skills you want to develop.</p>
      <div style={{ marginBottom: 32 }}><Lbl>Subject Interests</Lbl>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{INTEREST_SUBJECTS.map(s => <button key={s} onClick={() => tog(subs, setSubs, s)} style={pill(subs.includes(s), P.accent)}>{s}</button>)}</div>
      </div>
      <div style={{ marginBottom: 32 }}><Lbl>Skills to Develop</Lbl>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{INTEREST_SKILLS.map(s => <button key={s} onClick={() => tog(skills, setSkills, s)} style={pill(skills.includes(s), P.infoBlue)}>{s}</button>)}</div>
      </div>
      <button onClick={() => onComplete({ subjects: subs, skills })} disabled={!ok} style={{ ...prim, opacity: ok ? 1 : .4, cursor: ok ? "pointer" : "default" }}>Continue →</button>
    </div>
  );
}

function CourseCard({ course, onAdd, compact, onRemove, showFit, interests, onDragStart }) {
  const fit = useMemo(() => {
    if (!interests || !showFit) return 0;
    let s = 0;
    (course.subjects||[]).forEach(x => { if (interests.subjects.includes(x)) s++; });
    (course.skills||[]).forEach(x => { if (interests.skills.includes(x)) s++; });
    return s;
  }, [course, interests, showFit]);
  const dc = DEPT_COLORS[course.dept] || DEPT_COLORS.ARCH;
  return (
    <div draggable={!!onDragStart} onDragStart={e => { e.dataTransfer.effectAllowed = "move"; onDragStart(e); }}
      style={{ padding: compact ? "9px 11px" : "13px 15px", borderRadius: 10, background: P.surfaceLight, border: `1px solid ${P.border}`, cursor: onDragStart ? "grab" : "default", transition: "border .15s" }}
      onMouseOver={e => e.currentTarget.style.borderColor = P.accent} onMouseOut={e => e.currentTarget.style.borderColor = P.border}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 3, flexWrap: "wrap" }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: dc.text, fontFamily: "'JetBrains Mono', monospace" }}>{course.id}</span>
            <span style={{ fontSize: 9, color: P.textMuted, background: P.surface, padding: "1px 5px", borderRadius: 3 }}>{course.units}u</span>
            <span style={{ fontSize: 8, padding: "1px 4px", borderRadius: 3, background: dc.bg, color: dc.text, fontWeight: 600 }}>{course.dept}</span>
            {course.type === "required" && <span style={{ fontSize: 8, color: P.warning, fontWeight: 700 }}>REQ</span>}
          </div>
          <div style={{ fontSize: compact ? 12 : 13, fontWeight: 600, color: P.text, lineHeight: 1.3, marginBottom: compact ? 0 : 5 }}>{course.name}</div>
          {!compact && <>
            <div style={{ fontSize: 11, color: P.textMuted, marginBottom: 5, lineHeight: 1.4 }}>{course.description}</div>
            <div style={{ display: "flex", gap: 3, flexWrap: "wrap", alignItems: "center" }}>
              {course.offered.map(s => <span key={s} style={{ fontSize: 9, padding: "1px 5px", borderRadius: 3, background: s==="fall"?"#F59E0B20":"#3B82F620", color: s==="fall"?"#F59E0B":"#3B82F6" }}>{s}</span>)}
              {course.crossList && <span style={{ fontSize: 9, padding: "1px 5px", borderRadius: 3, background: "#8B5CF620", color: "#8B5CF6" }}>={course.crossList}</span>}
              {course.avail && course.avail !== "every" && <span style={{ fontSize: 9, padding: "1px 5px", borderRadius: 3, background: course.avail==="rare"?"#F8717120":course.avail==="irregular"?"#FBBF2420":"#22D3A710", color: course.avail==="rare"?P.danger:course.avail==="irregular"?P.warning:P.accent }}>{course.avail==="rare"?"⚠ Rarely offered":course.avail==="irregular"?"↻ Irregular":"✓ Most years"}</span>}
            </div>
          </>}
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3 }}>
          {showFit && fit > 0 && <span style={{ fontSize: 10, color: P.accent, fontWeight: 700 }}>{"●".repeat(Math.min(fit, 4))}</span>}
          {onAdd && <button onClick={() => onAdd(course)} style={smBtn(P.accent)}>+ Add</button>}
          {onRemove && <button onClick={() => onRemove(course)} style={smBtn(P.danger)}>✕</button>}
        </div>
      </div>
    </div>
  );
}

function ExplorePanel({ program, interests, onAdd, placed }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("all");
  const courses = useMemo(() => {
    let cs = ALL_COURSES.filter(c => c.programs.includes(program));
    if (filter === "required") cs = cs.filter(c => c.type === "required");
    if (filter === "elective") cs = cs.filter(c => c.type === "elective");
    if (filter === "matched") cs = cs.filter(c => (c.subjects||[]).some(s => interests.subjects.includes(s)) || (c.skills||[]).some(s => interests.skills.includes(s)));
    if (dept !== "all") cs = cs.filter(c => c.dept === dept);
    if (search) { const q = search.toLowerCase(); cs = cs.filter(c => c.id.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)); }
    const all = [...interests.subjects, ...interests.skills];
    cs.sort((a, b) => {
      const sa = [...(a.subjects||[]),...(a.skills||[])].filter(s => all.includes(s)).length;
      const sb = [...(b.subjects||[]),...(b.skills||[])].filter(s => all.includes(s)).length;
      return sb - sa;
    });
    return cs;
  }, [program, filter, search, interests, dept]);
  const depts = useMemo(() => {
    const ds = [...new Set(ALL_COURSES.filter(c => c.programs.includes(program)).map(c => c.dept))];
    return [{ k: "all", l: "All Depts" }, ...ds.map(d => ({ k: d, l: DEPT_COLORS[d]?.label || d }))];
  }, [program]);
  return (
    <div>
      <h3 style={{ fontSize: 17, fontWeight: 700, color: P.text, marginBottom: 4, fontFamily: "'DM Serif Display', serif" }}>Explore Courses</h3>
      <p style={{ color: P.textDim, marginBottom: 14, fontSize: 12 }}>Sorted by interest fit. Add to plan or drag to a semester.</p>
      <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..."
        style={{ width: "100%", padding: "7px 11px", borderRadius: 7, border: `1px solid ${P.borderLight}`, background: P.surface, color: P.text, fontSize: 12, marginBottom: 8, outline: "none", boxSizing: "border-box" }} />
      <div style={{ display: "flex", gap: 5, marginBottom: 6, flexWrap: "wrap" }}>
        {[{ k: "all", l: "All" }, { k: "required", l: "Required" }, { k: "elective", l: "Elective" }, { k: "matched", l: "Best Match" }].map(f => <button key={f.k} onClick={() => setFilter(f.k)} style={tinyF(filter === f.k)}>{f.l}</button>)}
      </div>
      <div style={{ display: "flex", gap: 5, marginBottom: 12, flexWrap: "wrap" }}>
        {depts.map(d => <button key={d.k} onClick={() => setDept(d.k)} style={tinyF(dept === d.k)}>{d.l}</button>)}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7, maxHeight: "calc(100vh - 360px)", overflowY: "auto", paddingRight: 3 }}>
        {courses.map(c => <CourseCard key={c.id} course={c} onAdd={placed.includes(c.id) ? undefined : onAdd} showFit interests={interests} />)}
        {courses.length === 0 && <div style={{ color: P.textMuted, padding: 20, textAlign: "center", fontSize: 12 }}>No courses match.</div>}
      </div>
    </div>
  );
}

function DegreeTracker({ progress }) {
  const pct = Math.round(((progress.reqFulfilled + Math.min(progress.electivesPlaced, progress.electivesNeeded)) / (progress.reqTotal + progress.electivesNeeded)) * 100);
  return (
    <div style={{ padding: 14, background: P.surface, borderRadius: 12, border: `1px solid ${P.border}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: P.text }}>Degree Progress</h3>
        <span style={{ fontSize: 20, fontWeight: 700, color: progress.isComplete ? P.accent : P.textDim }}>{pct}%</span>
      </div>
      <div style={{ height: 5, borderRadius: 3, background: P.surfaceLight, marginBottom: 12, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, borderRadius: 3, background: progress.isComplete ? P.accent : `linear-gradient(90deg, ${P.accent}, ${P.infoBlue})`, transition: "width .4s" }} />
      </div>
      <div style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 10, color: P.textMuted, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 5 }}>Required ({progress.reqFulfilled}/{progress.reqTotal})</div>
        {progress.reqDetails.map(r => (
          <div key={r.id} style={{ display: "flex", alignItems: "center", gap: 5, padding: "2px 0", fontSize: 11 }}>
            <span style={{ color: r.done ? P.accent : P.textMuted }}>{r.done ? "✓" : "○"}</span>
            <span style={{ color: r.done ? P.textDim : P.text, fontFamily: "'JetBrains Mono', monospace", fontSize: 10 }}>{r.id}</span>
            <span style={{ color: r.done ? P.textMuted : P.textDim, fontSize: 11 }}>{r.name}</span>
          </div>
        ))}
      </div>
      <div>
        <div style={{ fontSize: 10, color: P.textMuted, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>Electives ({Math.min(progress.electivesPlaced, progress.electivesNeeded)}/{progress.electivesNeeded})</div>
        <div style={{ display: "flex", gap: 3 }}>
          {Array.from({ length: progress.electivesNeeded }).map((_, i) => <div key={i} style={{ width: 18, height: 5, borderRadius: 2, background: i < progress.electivesPlaced ? P.accent : P.surfaceLight, transition: "background .3s" }} />)}
        </div>
      </div>
    </div>
  );
}

function TrajectoryPanel({ plan, interests }) {
  const courses = plan.flat();
  if (courses.length === 0) return null;
  // Count subject and skill coverage
  const subCounts = {};
  const skillCounts = {};
  courses.forEach(c => {
    (c.subjects||[]).forEach(s => { subCounts[s] = (subCounts[s]||0) + 1; });
    (c.skills||[]).forEach(s => { skillCounts[s] = (skillCounts[s]||0) + 1; });
  });
  const topSubs = Object.entries(subCounts).sort((a,b) => b[1]-a[1]).slice(0, 5);
  const topSkills = Object.entries(skillCounts).sort((a,b) => b[1]-a[1]).slice(0, 5);
  const maxSub = topSubs[0]?.[1] || 1;
  const maxSkill = topSkills[0]?.[1] || 1;
  // Availability risks
  const risks = courses.filter(c => c.avail === "rare" || c.avail === "irregular");
  // Narrative
  const primary = topSubs.slice(0, 2).map(([s]) => s).join(" + ");
  const primarySkill = topSkills[0]?.[0] || "";

  return (
    <div style={{ padding: 14, background: P.surface, borderRadius: 12, border: `1px solid ${P.border}`, marginTop: 12 }}>
      <h3 style={{ fontSize: 13, fontWeight: 700, color: P.text, marginBottom: 10 }}>🧭 Your Trajectory</h3>
      {primary && <div style={{ fontSize: 12, color: P.accent, marginBottom: 10, lineHeight: 1.5, padding: "8px 10px", background: `${P.accent}08`, borderRadius: 8 }}>
        Your plan is building toward <strong>{primary}</strong>{primarySkill ? ` with a focus on ${primarySkill}` : ""}.
      </div>}
      <div style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 10, color: P.textMuted, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 5 }}>Subject Coverage</div>
        {topSubs.map(([s, n]) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
            <div style={{ width: 80, fontSize: 10, color: interests.subjects.includes(s) ? P.accent : P.textDim, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flexShrink: 0 }}>{s}</div>
            <div style={{ flex: 1, height: 4, borderRadius: 2, background: P.surfaceLight, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${(n/maxSub)*100}%`, borderRadius: 2, background: interests.subjects.includes(s) ? P.accent : P.textMuted, transition: "width .3s" }} />
            </div>
            <span style={{ fontSize: 9, color: P.textMuted, width: 12, textAlign: "right" }}>{n}</span>
          </div>
        ))}
      </div>
      <div style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 10, color: P.textMuted, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 5 }}>Skill Development</div>
        {topSkills.map(([s, n]) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
            <div style={{ width: 80, fontSize: 10, color: interests.skills.includes(s) ? P.infoBlue : P.textDim, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flexShrink: 0 }}>{s}</div>
            <div style={{ flex: 1, height: 4, borderRadius: 2, background: P.surfaceLight, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${(n/maxSkill)*100}%`, borderRadius: 2, background: interests.skills.includes(s) ? P.infoBlue : P.textMuted, transition: "width .3s" }} />
            </div>
            <span style={{ fontSize: 9, color: P.textMuted, width: 12, textAlign: "right" }}>{n}</span>
          </div>
        ))}
      </div>
      {risks.length > 0 && <div>
        <div style={{ fontSize: 10, color: P.textMuted, textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 5 }}>Availability Risks</div>
        {risks.map(c => (
          <div key={c.id} style={{ fontSize: 11, color: c.avail === "rare" ? P.danger : P.warning, padding: "2px 0" }}>
            {c.avail === "rare" ? "⚠" : "↻"} {c.id} — {c.avail === "rare" ? "rarely offered, don't defer" : "irregular schedule, verify before deferring"}
          </div>
        ))}
      </div>}
    </div>
  );
}

function SemCol({ idx, courses, onRemove, onDrop, isThesis, dragRef }) {
  const [over, setOver] = useState(false);
  const u = courses.reduce((s, c) => s + c.units, 0);
  const ssn = getSemesterSeason(idx);
  return (
    <div onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={e => { e.preventDefault(); setOver(false); if (dragRef.current) { onDrop(dragRef.current, idx); dragRef.current = null; } }}
      style={{ flex: 1, minWidth: 170, padding: 12, borderRadius: 12, background: over ? `${P.accent}10` : P.surface, border: `1.5px solid ${over ? P.accent : P.border}`, transition: "all .15s", display: "flex", flexDirection: "column", gap: 7 }}>
      <div>
        <div style={{ fontSize: 12, fontWeight: 700, color: P.text }}>{SEMESTER_LABELS[idx]}</div>
        <div style={{ display: "flex", gap: 6, marginTop: 2 }}>
          <span style={{ fontSize: 9, color: ssn === "fall" ? "#F59E0B" : "#3B82F6", fontWeight: 600 }}>{ssn.toUpperCase()}</span>
          <span style={{ fontSize: 9, color: u > 48 ? P.danger : u > 36 ? P.warning : P.textMuted, fontWeight: 600 }}>{u}u</span>
        </div>
        {isThesis && <span style={{ fontSize: 8, color: P.warning, fontWeight: 700 }}>THESIS</span>}
      </div>
      {courses.map(c => <CourseCard key={c.id} course={c} compact onRemove={onRemove} onDragStart={() => { dragRef.current = c; }} />)}
      {courses.length === 0 && <div style={{ padding: "18px 8px", textAlign: "center", color: P.textMuted, fontSize: 11, border: `1px dashed ${P.borderLight}`, borderRadius: 8 }}>Drop courses here</div>}
    </div>
  );
}

function PlanBuilder({ program, interests, plan, setPlan, completed }) {
  const dragRef = useRef(null);
  const prog = PROGRAMS[program];
  const move = useCallback((c, to) => setPlan(p => { const n = p.map(s => s.filter(x => x.id !== c.id)); n[to] = [...n[to], c]; return n; }), [setPlan]);
  const remove = useCallback((c) => setPlan(p => p.map(s => s.filter(x => x.id !== c.id))), [setPlan]);
  const add = useCallback((c) => { const ss = [0,1,2,3].filter(i => isOffered(c, i)); move(c, ss.find(i => i < 3) ?? ss[0] ?? 0); }, [move]);
  const drop = useCallback((c, i) => { move(c, i); dragRef.current = null; }, [move]);
  const fx = useMemo(() => computeRipple(plan, program), [plan, program]);
  const pr = useMemo(() => getProgress(plan, program, completed), [plan, program, completed]);
  const ids = useMemo(() => plan.flat().map(c => c.id), [plan]);

  return (
    <div style={{ display: "flex", gap: 18, height: "100%" }}>
      <div style={{ width: 320, flexShrink: 0, overflowY: "auto" }}>
        <ExplorePanel program={program} interests={interests} onAdd={add} placed={ids} />
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
        <div>
          <h2 style={{ ...h2s, marginBottom: 2 }}>Your 3-Semester Plan</h2>
          <p style={{ color: P.textDim, fontSize: 12 }}>Drag courses between semesters to see ripple effects.</p>
        </div>
        <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 4 }}>
          {plan.map((cs, i) => <SemCol key={i} idx={i} courses={cs} onRemove={remove} onDrop={drop} isThesis={i === prog.thesisSemester - 1} dragRef={dragRef} />)}
        </div>
        <div style={{ padding: 12, background: P.surface, borderRadius: 12, border: `1px solid ${P.border}` }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: P.text, marginBottom: 8 }}>⚡ Ripple Effects</h3>
          {fx.warnings.length === 0 && fx.info.length === 0 && <div style={{ color: P.accent, fontSize: 12 }}>✓ Plan looks balanced.</div>}
          {fx.warnings.map((w, i) => <div key={`w${i}`} style={{ padding: "5px 9px", borderRadius: 7, background: w.type === "danger" ? "#F8717115" : "#FBBF2415", marginBottom: 3, fontSize: 11, color: w.type === "danger" ? P.danger : P.warning }}>⚠ {w.msg}</div>)}
          {fx.info.map((w, i) => <div key={`i${i}`} style={{ padding: "5px 9px", borderRadius: 7, background: `${P.infoBlue}10`, marginBottom: 3, fontSize: 11, color: P.infoBlue }}>ℹ {w.msg}</div>)}
        </div>
      </div>
      <div style={{ width: 220, flexShrink: 0 }}>
        <DegreeTracker progress={pr} />
        <TrajectoryPanel plan={plan} interests={interests} />
      </div>
    </div>
  );
}

function ComparePlans({ plans, names, onRename }) {
  if (plans.length < 2) return <div style={{ textAlign: "center", padding: 60, color: P.textDim }}><p style={{ fontSize: 15, marginBottom: 6 }}>Save at least 2 plan versions to compare.</p><p style={{ fontSize: 12 }}>Use "Save Version" in the Plan view.</p></div>;

  // Compute profile per plan
  const profiles = plans.map(plan => {
    const cs = plan.flat();
    const subs = {}, skills = {};
    cs.forEach(c => {
      (c.subjects||[]).forEach(s => { subs[s] = (subs[s]||0) + 1; });
      (c.skills||[]).forEach(s => { skills[s] = (skills[s]||0) + 1; });
    });
    const topSubs = Object.entries(subs).sort((a,b) => b[1]-a[1]).slice(0, 3).map(([s]) => s);
    const topSkills = Object.entries(skills).sort((a,b) => b[1]-a[1]).slice(0, 3).map(([s]) => s);
    const risks = cs.filter(c => c.avail === "rare" || c.avail === "irregular").length;
    const maxSem = Math.max(...plan.map(s => s.reduce((sum, c) => sum + c.units, 0)));
    return { topSubs, topSkills, risks, maxSem, units: cs.reduce((s,c) => s+c.units, 0), count: cs.length };
  });

  return (
    <div>
      <h2 style={h2s}>Compare Plans</h2>
      {/* Tradeoff summary */}
      <div style={{ padding: 14, background: P.surface, borderRadius: 12, border: `1px solid ${P.border}`, marginBottom: 16 }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: P.text, marginBottom: 10 }}>⚖️ Tradeoff Summary</h3>
        <div style={{ display: "flex", gap: 12 }}>
          {profiles.map((p, i) => (
            <div key={i} style={{ flex: 1, padding: 10, background: P.surfaceLight, borderRadius: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: P.accent, marginBottom: 6 }}>{names[i]}</div>
              <div style={{ fontSize: 11, color: P.text, marginBottom: 4 }}>Emphasizes: <span style={{ color: P.accent }}>{p.topSubs.join(", ") || "—"}</span></div>
              <div style={{ fontSize: 11, color: P.text, marginBottom: 4 }}>Builds: <span style={{ color: P.infoBlue }}>{p.topSkills.join(", ") || "—"}</span></div>
              <div style={{ fontSize: 11, color: p.risks > 2 ? P.warning : P.textDim }}>{p.risks} availability risk{p.risks !== 1 ? "s" : ""}</div>
              <div style={{ fontSize: 11, color: p.maxSem > 48 ? P.danger : P.textDim }}>Peak load: {p.maxSem}u</div>
            </div>
          ))}
        </div>
      </div>
      {/* Side-by-side course lists */}
      <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 8 }}>
        {plans.map((plan, pi) => (
          <div key={pi} style={{ flex: 1, minWidth: 250, padding: 14, borderRadius: 12, background: P.surface, border: `1px solid ${P.border}` }}>
            <input value={names[pi]} onChange={e => onRename(pi, e.target.value)}
              style={{ fontSize: 15, fontWeight: 700, color: P.accent, background: "transparent", border: "none", borderBottom: `1px solid ${P.borderLight}`, outline: "none", width: "100%", marginBottom: 8, padding: "2px 0", fontFamily: "'DM Serif Display', serif" }} />
            <div style={{ fontSize: 11, color: P.textDim, marginBottom: 8 }}>{profiles[pi].units}u · {profiles[pi].count} courses</div>
            {plan.map((sem, si) => (
              <div key={si} style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: P.textMuted, marginBottom: 2 }}>{SEMESTER_LABELS[si]}</div>
                {sem.map(c => <div key={c.id} style={{ fontSize: 11, color: P.text, padding: "1px 0" }}><span style={{ color: DEPT_COLORS[c.dept]?.text || P.accent, fontFamily: "'JetBrains Mono', monospace", fontSize: 9, marginRight: 4 }}>{c.id}</span>{c.name}</div>)}
                {sem.length === 0 && <div style={{ fontSize: 10, color: P.textMuted }}>—</div>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================
// APP
// ============================================================
export default function App() {
  const [step, setStep] = useState("onboarding");
  const [ob, setOb] = useState(null);
  const [interests, setInterests] = useState({ subjects: [], skills: [] });
  const [plan, setPlan] = useState([[], [], [], []]);
  const [saved, setSaved] = useState([]);
  const [names, setNames] = useState([]);

  const onOb = (d) => {
    setOb(d);
    const prog = PROGRAMS[d.program]; const np = [[], [], [], []];
    ALL_COURSES.filter(c => prog.requiredCourses.includes(c.id) && !d.completedCourses.includes(c.id)).forEach(c => {
      const map = { "4.221": 0, "4.163J": 1, "4.228": 1, "4.241J": 0, "4.288": 2, "4.580": 0, "4.587": 1, "4.588": 2 };
      const i = map[c.id] ?? ([0,1,2].find(i => isOffered(c, i)) ?? 0);
      np[i].push(c);
    });
    setPlan(np); setStep("interests");
  };

  const savePlan = () => {
    const def = `Plan ${String.fromCharCode(65 + saved.length)}`;
    const n = prompt("Name this plan version:", def) || def;
    setSaved(p => [...p, plan.map(s => [...s])]); setNames(p => [...p, n]);
  };

  const rename = (i, v) => setNames(p => { const n = [...p]; n[i] = v; return n; });

  const nav = [{ k: "onboarding", l: "Setup", i: "⚙" }, { k: "interests", l: "Interests", i: "◎" }, { k: "planner", l: "Plan", i: "▦" }, { k: "compare", l: "Compare", i: "⇄" }];
  const can = (k) => k === "onboarding" || ((k === "interests" || k === "planner") && !!ob) || (k === "compare" && saved.length > 0);

  return (
    <div style={{ minHeight: "100vh", background: P.bg, color: P.text, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=JetBrains+Mono:wght@400;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; } ::-webkit-scrollbar-track { background: transparent; } ::-webkit-scrollbar-thumb { background: ${P.borderLight}; border-radius: 3px; }
        body { background: ${P.bg}; }
      `}</style>
      <header style={{ padding: "11px 22px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${P.border}`, background: `${P.surface}DD`, backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 28, height: 28, borderRadius: 7, background: `linear-gradient(135deg, ${P.accent}, ${P.infoBlue})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, color: P.bg, fontWeight: 700 }}>◈</div>
          <span style={{ fontSize: 17, fontWeight: 700, fontFamily: "'DM Serif Display', serif" }}>Pathfinder</span>
          {ob && <span style={{ fontSize: 10, color: P.textMuted, padding: "2px 7px", background: P.surfaceLight, borderRadius: 4 }}>{PROGRAMS[ob.program]?.name}</span>}
        </div>
        <nav style={{ display: "flex", gap: 2 }}>
          {nav.map(n => <button key={n.k} onClick={() => can(n.k) && setStep(n.k)} style={{ padding: "6px 13px", borderRadius: 6, border: "none", background: step === n.k ? P.surfaceLight : "transparent", color: step === n.k ? P.accent : can(n.k) ? P.textDim : P.textMuted, cursor: can(n.k) ? "pointer" : "default", fontSize: 11, fontWeight: 600, opacity: can(n.k) ? 1 : .4 }}>{n.i} {n.l}</button>)}
        </nav>
        <div style={{ width: 120, textAlign: "right" }}>
          {step === "planner" && <button onClick={savePlan} style={{ padding: "6px 14px", borderRadius: 6, border: `1px solid ${P.accent}`, background: "transparent", color: P.accent, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>💾 Save Version</button>}
        </div>
      </header>
      <main style={{ padding: step === "planner" ? "18px 18px" : "36px 26px", maxWidth: step === "planner" ? "100%" : 1200, margin: "0 auto", animation: "fadeIn .35s ease" }}>
        {step === "onboarding" && <OnboardingStep onComplete={onOb} />}
        {step === "interests" && <InterestStep onComplete={d => { setInterests(d); setStep("planner"); }} />}
        {step === "planner" && ob && <PlanBuilder program={ob.program} interests={interests} plan={plan} setPlan={setPlan} completed={ob.completedCourses} />}
        {step === "compare" && <ComparePlans plans={saved} names={names} onRename={rename} />}
      </main>
    </div>
  );
}
