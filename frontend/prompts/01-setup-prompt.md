# 01 — Setup prompt (one person runs this, once, ~20 minutes)

**Who:** Person 1 runs this first and pushes to GitHub. Person 2 clones when it is pushed.
**While waiting, Person 2:** reads `CONTRACT.md`, collects 4-5 illustrations from unDraw / Storyset (recolour to blue `#3765E0` + teal `#22D3CF`), and writes the landing page copy.

**Before you start:** create an empty GitHub repo, copy `CONTRACT.md` into a new local folder, open that folder in Antigravity.

---

## Paste this into the Antigravity agent

```
Read CONTRACT.md in this folder fully. It is the source of truth. Your task is ONLY the project setup, nothing else. Do not build any real screens or logic.

1. Create a Vite + React 18 project in the current folder (plain JavaScript, not TypeScript).
2. Install: tailwindcss@3 postcss autoprefixer, react-router-dom@6, zustand, leaflet, react-leaflet@4, recharts, lucide-react.
3. Configure Tailwind with the exact colour tokens, fonts and shadows from section 4 of CONTRACT.md (brand, teal, soft, navy, alert, stale, ok; Poppins for headings, Inter for body; rounded-xl2; shadow-card). Load the two Google fonts in index.html. Add leaflet's CSS import.
4. Create the exact folder layout from section 3 of CONTRACT.md, including empty placeholder files where a file is expected.
5. Create src/store/index.js that composes two slices with Zustand: crewSlice (src/store/crewSlice.js) and hospitalSlice (src/store/hospitalSlice.js). Put the full state shape from section 9 in the slices with sensible initial values, and stub EVERY action listed in section 9 as an empty function with a TODO comment, using the exact names. Do not implement them.
6. Create React Router routes for every route in section 5. Each page is a placeholder component showing its route name in a card. Wrap all pages in a placeholder Layout (src/components/shared/Layout.jsx) with a simple Navbar, a role switcher (Crew / Hospital / Dispatch / Family / Simulation) that navigates to the matching route, and a visible "Simulated data" badge (src/components/shared/SimulatedBadge.jsx) shown on every page.
7. Add an npm script "test:engine": "node scripts/verify-engine.mjs" and a placeholder scripts/verify-engine.mjs that prints "engine test not written yet".
8. Add a .gitignore (node_modules, dist), a short README with "npm install && npm run dev", and make sure `npm run dev` and `npm run build` both pass.
9. Initialise git, commit as "setup: scaffold, theme, routes, store stubs", create branch names p1/hero-flow and p2/screens from that commit, and push main plus both branches to the remote I give you.

Do not add any feature, data or styling beyond what is listed.
```

---

## When it finishes (both people, 5 minutes)

- [ ] `npm install && npm run dev` opens, every route shows a placeholder, the role switcher moves between them
- [ ] Person 1 checks out `p1/hero-flow`, Person 2 checks out `p2/screens`
- [ ] Both read section 3 (ownership) once more. Then start `02` and `03`.
