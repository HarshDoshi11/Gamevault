---
phase: 1
plan: 1
wave: 1
---

# Plan 1.1: Setup & Theming Foundation

## Objective
Scaffold the Vite React app, setup the design system (CSS/Tailwind), and build the main layout shell with the dark space theme.

## Context
- .gsd/SPEC.md
- .gsd/ROADMAP.md

## Tasks

<task type="auto">
  <name>Initialize React App & Dependencies</name>
  <files>package.json, tailwind.config.js, postcss.config.js, vite.config.ts</files>
  <action>
    - Ensure a new Vite React app is initialized in the current directory (`.` if possible, or build into it). Since this is a brownfield with `vault.html`, we might need to overwrite or integrate. It's best to init a new vite project in a temp folder and move the files, or run `npm create vite@latest . -- --template react-ts`.
    - Install TailwindCSS and configure it.
    - Install `lucide-react` for icons.
  </action>
  <verify>npm run build should complete without errors</verify>
  <done>React project is fully initialized with Tailwind support</done>
</task>

<task type="auto">
  <name>Setup Dark Space Theme Context</name>
  <files>src/index.css, src/App.tsx</files>
  <action>
    - Add dark space theme variables to `index.css` (deep blacks, neon purples/blues, glassmorphism borders).
    - Add base styles (body background).
    - Clear out the default Vite App.tsx template and set up a basic container.
  </action>
  <verify>npm run dev is runnable and page shows dark background</verify>
  <done>Global CSS variables are defined and applied</done>
</task>

<task type="auto">
  <name>Build Main Layout Shell</name>
  <files>src/components/Layout.tsx, src/components/Sidebar.tsx, src/App.tsx</files>
  <action>
    - Create a Layout component with a Sidebar and a main content area.
    - Sidebar should contain navigation items: Library, Playing, Completed, Dropped, Backlog, Wishlist.
    - Implement responsive behavior (sidebar collapses on mobile).
  </action>
  <verify>Component structure exists and renders without errors</verify>
  <done>Layout shell is visible with working navigation links</done>
</task>

## Success Criteria
- [ ] React Vite app runs successfully on `npm run dev`.
- [ ] Tailwind CSS is correctly parsing utility classes.
- [ ] The dark space theme is visually apparent on the global layout.
- [ ] The sidebar navigation is rendered and structured.
