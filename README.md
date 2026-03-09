# Pathfinder

**A Degree Requirement-Aware Exploration Planner for Interdisciplinary Graduate Students**

MIT Architecture graduate students have three semesters to explore before thesis. They face a structural tension between the richness of opportunity and the tools available to navigate it. Pathfinder helps them plan across their full degree arc.

## What It Does

- **Onboarding** — Select your program (SMArchS Urbanism or Computation) and starting semester
- **Interest Tagging** — Two-axis system: subject interests + skills to develop
- **Course Explorer** — Browse real MIT Architecture, DUSP, and EECS courses sorted by fit
- **3-Semester Planning Grid** — Drag-and-drop courses across semesters
- **Simulation Engine** — See ripple effects: overload warnings, scheduling conflicts, missing requirements
- **Degree Progress Tracker** — Real-time checklist of required courses and elective counts
- **Plan Comparison** — Save named plan versions and compare side-by-side

## The "Aha" Moment

Move a course from Fall to Spring, and Pathfinder shows you it's only been offered in Fall — plus your remaining semesters become overloaded. That visibility is what nothing else provides.

## Tech Stack

- React 18
- Vite
- No external UI libraries (custom components)
- Dummy data based on real MIT course catalog

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Build for Production

```bash
npm run build
```

Output goes to the `dist/` folder.

---

*Built for 15.785 Intro to Product Management, MIT Sloan*
*Oz Fishman · Group 17*
