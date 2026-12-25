# EKAGRA SADHANA (एकाग्र साधना)
### *Your Dedication. Your Growth.*
> **Smart Student Productivity & Academic Management Platform**  
> *EdTech · Productivity Engineering · Web & Full-Stack Development*

---

## 📌 Project Architecture

The **Ekagra Sadhana** project at `C:\ekagra-sadhana` is architected as a hybrid, professional EdTech platform supporting both:
1. **Next.js 16 + React 19 + TypeScript**: Modern, type-safe component-driven architecture (`.tsx`, `.ts`, `.css`).
2. **Vanilla Client-Side Web Application**: Standalone, zero-dependency offline version (`.html`, `.js`, `.css`).

---

## 📂 Codebase File Map

```
C:\ekagra-sadhana\
│
├── types/
│   └── index.ts                # TypeScript data models (User, Task, Subject, Planner, Focus)
│
├── lib/
│   ├── storage.ts              # LocalStorage persistence, demo accounts, export/import (.ts)
│   └── audio.ts                # Web Audio API 136.1 Hz Om drone & harmonic chime synthesizer (.ts)
│
├── components/
│   ├── AuthPortal.tsx          # Sign In / Sign Up portal with 1-click Demo Student access (.tsx)
│   ├── Sidebar.tsx             # Navigation sidebar with golden logo emblem & dynamic badges (.tsx)
│   ├── Header.tsx              # Sticky header with greeting, theme switcher, & profile menu (.tsx)
│   ├── DashboardTab.tsx        # Daily wisdom, urgent deadlines, & attendance compliance (.tsx)
│   ├── TasksTab.tsx            # Assignment CRUD, deadline sorting, & multi-parameter filters (.tsx)
│   ├── AttendanceTab.tsx       # Real-time percentage, consecutive classes needed, & safe bunks (.tsx)
│   ├── FocusTab.tsx            # Pomodoro timer with circular SVG countdown & ॐ Om Sound Engine (.tsx)
│   ├── PlannerTab.tsx          # Daily & weekly study planner time-blocking (.tsx)
│   ├── AnalyticsTab.tsx        # Pragati Analytics (study trends, task doughnuts, benchmarks) (.tsx)
│   ├── SettingsTab.tsx         # User preferences, attendance targets, JSON backup/restore (.tsx)
│   └── Modals.tsx              # Task, Subject, Planner, & Student Profile modals (.tsx)
│
├── app/
│   ├── layout.tsx              # Root HTML layout with metadata & favicon (.tsx)
│   ├── page.tsx                # Master app page assembling all components & state (.tsx)
│   └── globals.css             # Complete design system with light/dark variables (.css)
│
├── public/
│   ├── logo.webp               # Official circular emblem (golden lotus, student, flame)
│   └── static/                 # Standalone offline HTML/JS/CSS version
│       ├── index.html          # Standalone HTML entrypoint (.html)
│       ├── css/style.css       # Complete design stylesheet (.css)
│       ├── assets/logo.webp    # Logo asset
│       └── js/                 # Vanilla JavaScript modules (.js)
│           ├── storage.js
│           ├── audio.js
│           ├── auth.js
│           ├── tasks.js
│           ├── attendance.js
│           ├── timer.js
│           ├── planner.js
│           ├── analytics.js
│           └── app.js
│
├── index.html                  # Quick-launch redirector to the static web app (.html)
├── package.json                # Project dependencies & npm scripts
├── tsconfig.json               # TypeScript compiler configuration
└── README.md                   # Complete documentation
```

---

## 🌟 Key Features

### 1. 🎨 Official Brand Logo
- Uses the golden circular emblem featuring the meditating student, open book, and flame.
- Displayed on the browser favicon, sidebar branding, login hero card, and profile menu.

### 2. 🔐 Log In & Sign Up Portal
- **Dual-mode interface**: Toggle between **Sign In** and **Create Account**.
- **Student Profile**: Full Name, University/College (*KIIT University*), Course (*B.Tech CSE*), Semester, Target Attendance %, Email, Password.
- **⚡ 1-Click Demo Student Access**: Instant login as **Aditya Sharma** with pre-populated subjects, attendance records, and pending tasks.
- **Session Persistence**: Stored client-side via `localStorage`.

### 3. ॐ Sacred Om Sound Engine (136.1 Hz)
- Synthesizes the authentic **136.1 Hz Cosmic Om / Sadja frequency** using the **Web Audio API** (zero external MP3/audio files, works 100% offline).
- Multi-harmonic depth: 68.05 Hz sub-bass + throat formant filtering simulating the "A-U-M" resonant throat acoustics.
- Prominent **Start / Stop Button**: `ॐ Start Om Sound` with an animated pulsing golden ring (`@keyframes omPulse`).
- Animated 5-bar soundwave visualizer that dances during active resonance.
- 3 acoustic presets: Continuous Drone, Meditative A-U-M Swells (8-second breathing cycles), and Tibetan Singing Bowl.
- Auto-sync: automatically plays during Pomodoro focus sprints and pauses during breaks.

### 4. 🎓 Predictive Attendance & Safe Bunk Calculator
- **Classes Needed Formula**: When attendance $< \text{Target } T$ ($0.75$):
  $$\text{Classes Needed} = \left\lceil \frac{T \times \text{Total} - \text{Attended}}{1 - T} \right\rceil$$
- **Safe Bunks Formula**: When attendance $\ge T$:
  $$\text{Safe Bunks} = \left\lfloor \frac{\text{Attended} - T \times \text{Total}}{T} \right\rfloor$$
- `+1 Present`, `+1 Absent`, and `Undo` buttons for each subject.

### 5. ⏱️ Ekagra Pomodoro Focus Timer
- 25m Focus, 5m Short Break, 15m Long Break cycles.
- Circular SVG countdown ring with tabular-numeric display.
- Subject tagging: logs study minutes to courses.
- Synthesized 528 Hz bell chime on completion.

### 6. 📅 Daily & Weekly Study Planner
- Time-block scheduling (e.g. `10:00 – 11:30`) with assigned subjects and study goals.
- Day-of-the-week switcher (Mon–Sun) with progress tracking.

### 7. 📈 Pragati Analytics
- 7-day study hours bar chart.
- Task status breakdown doughnut chart (Completed, Pending, Overdue).
- Subject attendance vs. benchmark target line.
- Consistency streak tracker.

---

## 💻 How to Run the Application

### Option A: Next.js + React + TypeScript Mode (`.tsx`, `.ts`)
```powershell
cd "C:\ekagra-sadhana"
cmd /c npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.

### Option B: Standalone HTML + JS Mode (`.html`, `.js`)
Double-click [`C:\ekagra-sadhana\public\static\index.html`](file:///C:/ekagra-sadhana/public/static/index.html) or [`C:\ekagra-sadhana\index.html`](file:///C:/ekagra-sadhana/index.html) to run immediately in Chrome, Edge, or Firefox without any server or terminal!
