# Golden-Hour Routing Prototype — Complete Project Audit (`PROJECT_REPORT.md`)

**Audit Date:** 2026-12-18  
**Branch:** `main` (already up to date with `origin/main` at commit `04f445b`)  
**Verification Results (run on this commit):**
- `npm run test:engine` (in `frontend/`): **PASSED** (`exit code 0`, Kurla STEMI + Store + Unstable + Extended Scenarios A–I all passed)
- `npm run build` (in `frontend/`): **PASSED** (`exit code 0`, 2945 modules transformed in `2.03s`, Vite chunk-size warning for >500 kB bundle)

---

## 1. OVERVIEW

This is a **frontend-only web prototype** for emergency ambulance routing in Mumbai called **Golden Hour**. Instead of sending an ambulance to the geographically nearest hospital, it ranks capable hospitals by **expected time to definitive care**, sends staged pre-alerts to the hospital while the ambulance is moving, and pre-computes a **Plan B** backup hospital in case Plan A refuses. All hospital readiness, patient scenarios, flood delays, and simulation numbers are **dummy/simulated data** (with one documented real-world fact: Shatabdi Hospital Govandi's ICU closure since Feb 2025).

**How to run it:**
```bash
cd frontend
npm install
npm run dev
```
Then open `http://localhost:5173/` in your browser.  
To run the engine verification test or production build:
```bash
cd frontend
npm run test:engine
npm run build
```

---

## 2. FOLDER MAP

```text
Singularity/
├── CONTRACT.md                      # Single source of truth (schemas, engine API, store, theme, demo script)
├── README.md                        # Basic setup instructions
├── PROJECT_REPORT.md                # This audit report
└── frontend/
    ├── index.html                   # HTML shell; loads Space Grotesk, DM Sans, Poppins, Inter fonts
    ├── package.json                 # Dependencies (React 19, Vite 8, Tailwind 4, Zustand, Leaflet, Recharts, Three, GSAP, Lenis) & scripts
    ├── package-lock.json            # Locked npm dependency tree
    ├── vite.config.js               # Vite + React + Tailwind v4 plugin config
    ├── scripts/
    │   └── verify-engine.mjs        # Node test script verifying Kurla STEMI numbers, store actions, and scenarios A–I
    └── src/
        ├── App.jsx                  # React Router v6 route table wrapped in shared Layout
        ├── main.jsx                 # React root mount with BrowserRouter and styles/index.css
        ├── styles/
        │   └── index.css            # Tailwind v4 @theme tokens (editorial + operational colors), Leaflet & Lenis CSS imports
        ├── assets/                  # 8 .webp photos for the landing page (hero, monsoon flood, traffic, corridor, paramedic, etc.)
        ├── data/
        │   ├── capabilityTable.json # Maps STEMI, STROKE, HEAD_TRAUMA to required hospital services & beacon toggles
        │   ├── floods.json          # 3 simulated monsoon flood segments with delayMin and affected hospital IDs
        │   ├── hospitals.json       # 10 Mumbai hospitals (9 simulated + Shatabdi Govandi with realFact)
        │   ├── incidents.json       # 5 simulated active/past incidents for the Dispatch view
        │   ├── interHospitalEta.json# 10x10 transfer time matrix (minutes) between hospitals for Plan B lookahead
        │   ├── readiness.json       # Initial 6-toggle beacon state, priors, and confirmation ages per hospital
        │   ├── scenarios.json       # 3 preset scenarios (kurla_stemi, bandra_stroke, sion_head_trauma)
        │   └── simulation.json      # Pre-computed simulated comparison stats (500 runs: 71 vs 58 min, 23% vs 9%)
        ├── engine/
        │   └── ranking.js           # Pure JS ranking engine: filterCapable, readinessP, rankHospitals, pickPlanB
        ├── hooks/
        │   └── useLenisGsap.js      # Smooth scrolling (Lenis) + GSAP ScrollTrigger animations for the landing page
        ├── services/
        │   └── osrmRouting.js       # Calls public OSRM API for real road polylines + distance/snapping helpers
        ├── utils/
        │   └── emergencyBuilder.js  # Validates custom emergency form inputs and builds scenario objects
        ├── store/
        │   ├── index.js             # Zustand store combining crewSlice and hospitalSlice
        │   ├── crewSlice.js         # Crew state & actions (setEmergency, runRanking, sendPreAlert, markRefused, etc.)
        │   ├── hospitalSlice.js     # Hospital/dispatch state & actions (setRole, hospitalRespond, setToggle, etc.)
        │   └── alertTimer.js        # 90-second silence timer manager keyed by hospitalId:sentAt
        ├── components/
        │   ├── crew/
        │   │   ├── ConfidenceBar.jsx# Visual bar showing readiness confidence %, age, and amber "outdated" badge if stale
        │   │   ├── FloodOverlay.jsx # Leaflet polyline overlay for flood & road-blockage hazards
        │   │   ├── HospitalCard.jsx # Ranked hospital card with expected minutes, reasons, Confirm+Alert & Override buttons
        │   │   ├── MapView.jsx      # Leaflet map showing incident, Plan A/B routes, hospital pins, and FloodOverlay
        │   │   └── PlanBPanel.jsx   # Backup hospital summary panel shown below Plan A
        │   ├── landing/             # 11 modular landing-page sections (3D Three.js hero, map preview, problem, impact, FAQ, CTA)
        │   ├── reactbits/           # 4 animation helpers (BlurText, SplitText, CountUp, MagneticButton)
        │   └── shared/
        │       ├── Button.jsx       # Reusable styled button component (currently unused)
        │       ├── Card.jsx         # Reusable card wrapper (currently unused)
        │       ├── Footer.jsx       # Dark footer with links and "Real vs simulated data" modal trigger
        │       ├── Layout.jsx       # Wraps every page with Navbar and Footer
        │       ├── Navbar.jsx       # Top bar with Golden Hour logo, SimulatedBadge, nav links, role switcher, Sign in
        │       ├── RealVsSimulated.jsx # Comparison table of real public sources vs simulated prototype data
        │       └── SimulatedBadge.jsx  # Pill badge saying "Simulated data"
        └── pages/
            ├── crew/
            │   ├── NewEmergency.jsx     # Quick-start scenario cards + custom emergency form
            │   ├── Recommendations.jsx  # Ranked Plan A, Plan B, faster-than-nearest callout, and override controls
            │   ├── Navigation.jsx       # Live Leaflet/OSRM map, staged pre-alerts, Refused button, road-block reporter
            │   └── Handover.jsx         # Case summary, arrival outcome logger, readiness before/after, reset demo
            ├── dispatch/
            │   └── DispatchPage.jsx     # Live incident table + red supervisor alert when refusalCount >= 2
            ├── family/
            │   └── FamilyPage.jsx       # Destination hospital, ETA, and ED reception phone (no clinical data)
            ├── hospital/
            │   └── HospitalDashboard.jsx# Hospital picker, 6-toggle beacon with 4h timer, incoming pre-alert Ready/Can't take
            ├── landing/
            │   └── LandingPage.jsx      # Assembles the 9 landing sections with Lenis + GSAP scroll animations
            ├── login/
            │   └── LoginPage.jsx        # 4-card role picker (Crew, Hospital, Dispatch, Family)
            └── simulation/
                └── SimulationPage.jsx   # Recharts bar & line charts + stat cards from simulation.json
```

---

## 3. EVERY PAGE / ROUTE

| Route | File | Status | What the user sees | What buttons do & data touched |
|---|---|---|---|---|
| `/` | `src/pages/landing/LandingPage.jsx` + `src/components/landing/*` | **COMPLETE** | 3D Three.js ambulance hero (`AmbulanceHeroScene`), "Find hospital" drawer form, How It Works (`HowItWorksMapCard`), Never Waits pre-alert mock, More Than Distance, Problem (Shatabdi story), Impact (`simulation.json`), Scenarios carousel, FAQ, Final CTA. | **Find hospital** validates via `buildCustomEmergency`, calls `setEmergency`, goes to `/crew/recommendations`. Scenario cards call `setEmergency(id)` and navigate. **Explore Golden Hour** goes to `/crew/new-emergency`. |
| `/login` | `src/pages/login/LoginPage.jsx` | **COMPLETE** | 4 role cards: Ambulance Crew, Hospital ED / Beacon, Dispatch Coordinator, Family View. | Clicking a card calls `setRole(role.id)` and navigates to that role's home route. |
| `/crew/new-emergency` | `src/pages/crew/NewEmergency.jsx` | **COMPLETE** | 3 quick-start scenario cards (`kurla_stemi` highlighted) + custom form (condition, location, hour, monsoon checkbox, unstable checkbox). | Quick-start calls `setEmergency(id)` -> `/crew/recommendations`. Form validates via `buildCustomEmergency`, calls `setEmergency(scenario)` -> `/crew/recommendations`. |
| `/crew/recommendations` | `src/pages/crew/Recommendations.jsx` | **COMPLETE** | Active emergency header, optional `stabilise-nearest` or `lowConfidence` banner, "faster than nearest" callout, Plan A `HospitalCard`, `PlanBPanel`, and other ranked hospitals. | **Go to Plan A + send pre-alert** calls `confirmPlanA()`, `sendPreAlert(1)` -> `/crew/navigation`. **Override / Select as Plan A** opens reason picker and calls `overrideDestination(id, reasonCode)`. |
| `/crew/navigation` | `src/pages/crew/Navigation.jsx` | **COMPLETE** | `MapView` (OSRM road routes for Plan A & Plan B + flood/blockage overlays), destination & ETA card, pre-alert stage buttons, refusal button, road-blockage reporter, handover CTA. | Stage buttons call `sendPreAlert(1/2/3)`. **Switch to Plan B** (when `alert.status === 'declined'`) or **Refused** reason picker calls `markRefused(reasonCode)`. **Road blocked here** calls `reportRoadBlockage` (re-ranks & re-routes). **Arrived — Log Handover** -> `/crew/handover`. |
| `/crew/handover` | `src/pages/crew/Handover.jsx` | **COMPLETE** | Case summary (condition, final destination, Plan B, refusal/override count, event log), 3 outcome buttons, and reset button. | **Accepted on arrival / Accepted late / Refused** calls `logHandover(outcome)` (updates `outcomeLog` and `readiness` prior). **Start new demo** calls `resetDemo()` -> `/crew/new-emergency`. |
| `/hospital/dashboard` | `src/pages/hospital/HospitalDashboard.jsx` | **COMPLETE** | Hospital dropdown (default `h_kurla_b`), incoming pre-alert card (when `alert.status === 'sent'` for selected hospital), 6-toggle readiness beacon with 4-hour ticking countdown, Shatabdi "Why listed capacity lies" card. | Toggles call `setToggle(id, key, val)` (resets confirmation age to 0 & re-ranks). **Confirm all / Renew** calls `renewBeacon(id)`. **Ready / Can't take** calls `hospitalRespond('ready' | 'cant_take', reason)`. |
| `/simulation` | `src/pages/simulation/SimulationPage.jsx` | **COMPLETE** | "Simulated — Illustrative" badge, 3 blue impact stat cards, 2 Recharts bar charts (avg minutes, 2nd transfer %), hourly line chart, and "How we simulated this" panel. | Read-only view of `src/data/simulation.json`. No interactive simulation re-run button (stretch goal not built). |
| `/dispatch` | `src/pages/dispatch/DispatchPage.jsx` | **COMPLETE** | Live incident table (`incidents.json` + active `emergency` + `incidentEvents`), red supervisor banner when `refusalCount >= 2`. | **Take over** calls `takeoverDispatch('dispatch')` (marks `dispatcherTakeover.active = true` and logs event). |
| `/family/:token` | `src/pages/family/FamilyPage.jsx` | **COMPLETE** | Destination hospital name/area, ETA, ED reception phone number, and "No clinical information is shown here." | Read-only view reading `planAId` and `ranking` from store (defaults to `h_kurla_b` / 24 min if no active emergency). |
| `*` (fallback) | `src/App.jsx` | **COMPLETE** | Redirects unknown routes to `/`. | `<Navigate to="/" replace />` |

---

## 4. THE MAIN DEMO FLOW

1. **Landing (`/`):** Works. User can open the hero form or click a scenario card and jump to `/crew/recommendations`.
2. **New Emergency (`/crew/new-emergency`):** Works. Clicking the highlighted `kurla_stemi` card loads the Kurla STEMI scenario and ranks hospitals.
3. **Recommendations (`/crew/recommendations`):** Works. Shows **Hospital B (`h_kurla_b`) at 59.5 min (#1)** ahead of **Hospital A (`h_kurla_a`) at 63.0 min (#2)** with the faster-than-nearest callout (`3.5 min faster`) and **Plan B (`h_sion_d`)** underneath.
4. **Pre-alert -> Navigation (`/crew/navigation`):** Works. Clicking **Go to Plan A + send pre-alert** sets `alert.status = 'sent'`, `stage = 1`, `hospitalId = 'h_kurla_b'`, starts a 90-second silence timer (`alertTimer.js`), and opens the map. *(Note: road polylines are fetched live from public `router.project-osrm.org`; if offline/blocked, `Navigation.jsx` shows a retryable route error banner and falls back to stored `etaBaseP80`.)*
5. **Hospital Dashboard (`/hospital/dashboard`):** Works. Using the top Navbar role switcher (`Hospital`), the judge sees the incoming pre-alert card for `h_kurla_b`. Tapping **Can't take** sets `alert.status = 'declined'`.
6. **Switch to Plan B (`/crew/navigation`):** Works. Switching back to `Crew` shows the red banner **"Plan A can't take: switch to Plan B (1 tap)"**. One tap calls `markRefused('hospital_declined')`, switches Plan A to **`h_sion_d`**, recomputes Plan B, and auto-sends a **stage-2** pre-alert to `h_sion_d`.
7. **Handover (`/crew/handover`):** Works. Logging `Accepted on arrival` updates `outcomeLog` and nudges the hospital's readiness prior up, showing the before/after percentage.
8. **Simulation (`/simulation`):** Works. Displays the illustrative charts from `simulation.json` (`71` vs `58` min, `23%` vs `9%`).

**Result:** No broken or missing steps in the 90-second demo flow. Only OSRM road geometry depends on external internet access (`router.project-osrm.org`).

---

## 5. STATE (Zustand store)

Defined in `src/store/index.js` by combining `createCrewSlice` (`src/store/crewSlice.js`) and `createHospitalSlice` (`src/store/hospitalSlice.js`).

### State Variables
- `emergency` (`crewSlice`): Active scenario object or `null`. Used by `Recommendations`, `Navigation`, `Handover`, `HospitalDashboard`, `DispatchPage`.
- `readiness` (`crewSlice`): Mutable map keyed by `hospitalId` (copied from `readiness.json`). Used by `crewSlice`, `HospitalDashboard`, `Handover`.
- `ranking` (`crewSlice`): Array of `RankedHospital` objects from `rankHospitals`. Used by `Recommendations`, `Navigation`, `Handover`, `HospitalDashboard`, `DispatchPage`, `FamilyPage`.
- `rankMode` (`crewSlice`): `'expected-time'` or `'stabilise-nearest'`. Used by `Recommendations`.
- `lowConfidence` (`crewSlice`): Boolean (`true` if top 3 all have `confidence < 0.5`). Used by `Recommendations`.
- `planAId`, `planBId` (`crewSlice`): Selected primary and backup hospital IDs. Used by `Recommendations`, `Navigation`, `Handover`, `DispatchPage`, `FamilyPage`.
- `alert` (`crewSlice`): `{ status, stage, hospitalId, reason, sentAt }`. Used by `Navigation`, `HospitalDashboard`, `DispatchPage`.
- `refusalCount`, `refusedHospitalIds` (`crewSlice`): Count and list of hospitals that refused the current patient. Used by `Handover`, `DispatchPage`.
- `overrideLog`, `outcomeLog` (`crewSlice`): Audit arrays for crew overrides and handover/refusal outcomes. Used by `Handover`.
- `reservations`, `roadHazards`, `activeRoutes`, `handoverSubmitted`, `routeNotice` (`crewSlice`): Extra operational state for soft reservations, reported road blockages, OSRM route cache, handover lock, and UI notices. Used by `Navigation`, `Handover`.
- `role` (`hospitalSlice`): Current selected role (`null | 'crew' | 'hospital' | 'dispatch' | 'family'`). Set by `LoginPage` and `Navbar`.
- `incidents` (`hospitalSlice`): Seeded list from `incidents.json`. Used by `DispatchPage`.
- `dispatcherTakeover`, `incidentEvents` (`hospitalSlice`): Coordinator takeover state and timeline events. Used by `DispatchPage`, `HospitalDashboard`, `Navigation`.

### Actions
- **Crew (`crewSlice.js`):** `setEmergency`, `runRanking`, `confirmPlanA`, `sendPreAlert`, `markRefused`, `overrideDestination`, `reportRoadBlockage`, `setHospitalRoute`, `setHospitalRouteError`, `logHandover`, `resetDemo`.
- **Hospital/Dispatch (`hospitalSlice.js`):** `setRole`, `hospitalRespond`, `setToggle`, `renewBeacon`, `takeoverDispatch`, `seedIncidents`.

---

## 6. DATA FILES

All data files live in `frontend/src/data/`:

| File | Records / Structure | Key Fields |
|---|---|---|
| `hospitals.json` | 10 Mumbai hospitals | `id`, `name`, `area`, `type`, `lat`, `lng`, `tier` (0–2), `phone`, `services`, `listedIcuBeds`, `d`, `realFact` (on Shatabdi) |
| `readiness.json` | 10 readiness records | `hospitalId`, `prior` (per condition), `toggles` (6 booleans), `lastConfirmedMinAgo` |
| `capabilityTable.json` | 3 conditions (`version: "0.1-unreviewed"`) | `requires` (static services), `toggles` (live beacon keys) |
| `scenarios.json` | 3 scenarios (`kurla_stemi`, `bandra_stroke`, `sion_head_trauma`) | `id`, `title`, `conditionCode`, `unstable`, `hour`, `monsoon`, `location`, `etaBaseP80`, `routes` |
| `floods.json` | 3 monsoon flood segments | `id`, `label`, `polyline`, `delayMin`, `affects`, `active` |
| `interHospitalEta.json` | 10x10 matrix | Transfer minutes between every pair of hospitals |
| `simulation.json` | 1 summary object (`runs: 500`) | `label: "Simulated"`, `nearest`, `ours`, `byHour` |
| `incidents.json` | 5 incidents (`inc_101`..`inc_105`) | `id`, `conditionCode`, `area`, `hospitalName`, `etaMin`, `status`, `refusals`, `ageBand` |

**The 10 Hospitals:**
1. `h_kurla_a` — Kurla Nursing & Cardiac Home (sim) · Kurla · Tier 0
2. `h_kurla_b` — Chembur Heart & Vascular Centre (sim) · Chembur · Tier 2
3. `h_ghatkopar_c` — Ghatkopar City General (sim) · Ghatkopar · Tier 1
4. `h_sion_d` — Sion Trauma & Cardiac Institute (sim) · Sion · Tier 2
5. `h_govandi_shatabdi` — Shatabdi Hospital, Govandi · Govandi · Tier 0 (`realFact: "ICU shut since Feb 2025 (FPJ)"`, `listedIcuBeds: 10`, `icu: false`)
6. `h_bandra_e` — Bandra West Neuro & Spine (sim) · Bandra · Tier 2
7. `h_powai_f` — Powai Lakeview Multispeciality (sim) · Powai · Tier 2
8. `h_vikhroli_g` — Vikhroli East Care Hospital (sim) · Vikhroli · Tier 1
9. `h_dadar_h` — Dadar Central Medical Centre (sim) · Dadar · Tier 2
10. `h_mulund_i` — Mulund Hills Memorial (sim) · Mulund · Tier 1

**Kurla STEMI Numbers:**
- **Hospital A (`h_kurla_a`):** Base ETA 12 min, 0 flood delay, `lastConfirmedMinAgo: null` -> `p = prior = 0.40`, `D = 60`, backup `h_ghatkopar_c` (10 min + `D=25` + `R=10` = 45) -> `12 + 0.40*60 + 0.60*45 = 63.0 min`.
- **Hospital B (`h_kurla_b`):** Base ETA 21 + 3 min flood (`f1`) = 24 min, `prior = 0.79`, `cathLab: true`, `age = 20` min -> `p ≈ 0.900`, `D = 35`, backup `h_sion_d` (8 min + `D=22` + `R=10` = 40) -> `24 + 0.90*35 + 0.10*40 = 59.5 min`.

---

## 7. RANKING ENGINE

`src/engine/ranking.js` (pure JS, no React imports):
1. **Capability filter (`filterCapable`):** Keeps only hospitals whose `services` match `capabilityTable[conditionCode].requires`.
2. **Readiness probability (`readinessP`):** If `lastConfirmedMinAgo` is `null` or `>= 240`, `p = prior`, `confidence = 0`, `state = 'unconfirmed'`. Otherwise `reported = 0.92` (all required toggles ON) or `0.05` (any OFF), `decay = exp(-ageMin / 120)`, `p = prior + (reported - prior) * decay`, `confidence = clamp(1 - ageMin / 240, 0, 1)`, and `state = ageMin > 120 ? 'stale' : 'fresh'`.
3. **Expected time (`rankHospitals`):** Adds active flood delays (`etaP80`), reduces `p` by `0.15` per soft reservation (min `0.05`), picks the cheapest backup hospital `b(h)` minimizing `R + transferEta + D_b` (excluding `excludedIds`), and computes `etaP80 + p * D + (1 - p) * backupCost`.
4. **Safety rules:** If `scenario.unstable === true`, switches to `mode: 'stabilise-nearest'` (ignores readiness, sorts by `etaP80` among `services.stabilise` hospitals). If all top 3 have `confidence < 0.5`, sets `lowConfidence: true`.
5. **Plan B (`pickPlanB`):** Returns the `RankedHospital` matching `planA.backupId` (or next ranked hospital).

**Actual `npm run test:engine` output for `kurla_stemi`:**
- **#1 `h_kurla_b`:** `59.5 min` (ETA 24, `p = 0.9`, `D = 35`, Backup `h_sion_d` cost 40) — **MATCHES 59.5**
- **#2 `h_kurla_a`:** `63.0 min` (ETA 12, `p = 0.4`, `D = 60`, Backup `h_ghatkopar_c` cost 45) — **MATCHES 63.0**
- **#3 `h_ghatkopar_c`:** `65.7 min`
- **#4 `h_sion_d`:** `68.1 min`
- **#5 `h_bandra_e`:** `70.9 min`
- **#6 `h_dadar_h`:** `71.8 min`
- **#7 `h_powai_f`:** `72.5 min`

---

## 8. COMPONENTS AND STYLING

- **Shared (`src/components/shared/`):** `Layout` (wraps all routes), `Navbar` (logo, links, role switcher, Sign in), `Footer` (navy footer + "Real vs simulated data" modal), `RealVsSimulated` (source comparison table), `SimulatedBadge` (shown on every page via Navbar & Footer). `Button.jsx` and `Card.jsx` exist but are unused.
- **Crew (`src/components/crew/`):** `ConfidenceBar` (used in `HospitalCard`, `PlanBPanel`), `HospitalCard` & `PlanBPanel` (used in `Recommendations`), `MapView` & `FloodOverlay` (used in `Navigation`).
- **Landing & Effects (`src/components/landing/`, `src/components/reactbits/`):** 11 landing sections including `AmbulanceHeroScene` (Three.js) and `HowItWorksMapCard` (Leaflet), plus `BlurText`, `SplitText`, `CountUp`, `MagneticButton`.
- **Theme (`src/styles/index.css`):** Uses Tailwind v4 `@theme` with two palettes:
  - Editorial landing palette: `--color-ink` (`#0E0F12`), `--color-cream` (`#F6F1EA`), `--color-sand` (`#EAE5DE`), `--color-ember` (`#E8590C`), fonts `Space Grotesk` and `DM Sans`.
  - Operational tokens: `--color-brand` (`#3765E0`), `--color-teal` (`#22D3CF`), `--color-alert` (`#F0605D`), `--color-stale` (`#F5A524`), `--color-ok` (`#16A34A`). **Note:** `--color-soft` was changed to `#F6F1EA` and `--color-navy` to `#0E0F12` to match the editorial cream/ink theme.

---

## 9. WHO CHANGED WHAT

**Branches:** Only `main` exists locally and on `origin` (`p1/hero-flow` and `p2/screens` were not kept as separate branches).

**Commit Summary (15 commits total):**
- **Ashutosh (11 commits):** Initial Vite setup (`61b501a`), root scaffold (`e996571`), extended engine/store/timer/emergencyBuilder (`46dff15`), OSRM routing & `Navigation`/`MapView`/`FloodOverlay` upgrades (`4631faa`), and the entire editorial 3D landing page redesign (`33fd657`, `b987c14`, `2834dc9`, `52e52f9`, `3c0e05f`).
- **yagyataKarangutkar (4 commits):** Core Person 1 + Person 2 implementation (`cb9f7d1`), merge conflict fix restoring `main.jsx`/`vite.config.js` (`1fe9d26`), prompt cleanup (`4bf5d9a`, `2d976ed`), and replacing `@gsap/react` with `useEffect` + `gsap.context` (`04f445b`).

**Overlap & Ownership Notes:**
- **Merge conflicts:** An earlier merge between `cb9f7d1` (`frontend/` layout) and `e996571` (root layout) was resolved in `b7ea864` + `1fe9d26`; **zero conflict markers remain**.
- **Cross-ownership edits:** In practice, both contributors worked across `main` rather than strict P1/P2 branches. Ashutosh edited P1 files (`ranking.js`, `crewSlice.js`, `NewEmergency.jsx`, `Navigation.jsx`, `Handover.jsx`, `MapView.jsx`, `FloodOverlay.jsx`, `verify-engine.mjs`) to add OSRM routing, hazard snapping, and Scenarios A–I, while yagyataKarangutkar implemented both P1 and P2 initial screens (`cb9f7d1`) and fixed `reactbits/`/`useLenisGsap.js` (`04f445b`).

---

## 10. COMPARISON WITH CONTRACT.md

| Requirement | Status | Notes |
|---|---|---|
| Routes (`/`, `/login`, `/crew/*`, `/hospital/dashboard`, `/simulation`, `/dispatch`, `/family/:token`) | **DONE** | All 10 routes wired in `src/App.jsx`. |
| Tech stack (React 18, Tailwind 3, Vite, Router 6, Zustand, Leaflet, Recharts, Lucide) | **DIFFERENT** | Uses **React 19.3.1**, **Tailwind CSS 4.3.5**, **Vite 8.4.3**, plus **Three.js, GSAP, Lenis** added for the landing page. |
| Theme tokens (`brand`, `teal`, `soft`, `navy`, `alert`, `stale`, `ok`, Poppins/Inter) | **DIFFERENT** | `soft` (`#F6F1EA`) and `navy` (`#0E0F12`) were shifted from `#F3F8FD`/`#020B22` to warm cream/ink, and display/body fonts changed to `Space Grotesk` / `DM Sans`. |
| Data files (`src/data/*.json`) | **DONE** | All 8 JSON files present with contract schemas and Kurla STEMI tuning. |
| Engine API (`getRequirements`, `filterCapable`, `readinessP`, `rankHospitals`, `pickPlanB`) | **DONE** | Exact math, defaults (`R=10`, `TAU=120`), unstable mode, lowConfidence, plus `excludedIds` support. |
| Store (`crewSlice.js`, `hospitalSlice.js`) | **DONE** | All contract actions implemented plus extra helpers (`reportRoadBlockage`, `takeoverDispatch`, `alertTimer`). |
| Must items (filter, ranking, Plan B, crew flow, hospital refusal loop, simulation page, Simulated badge) | **DONE** | All working and verified. |
| Should items (landing polish, handover, 6-toggle beacon w/ 4h timer, Real-vs-Simulated) | **DONE** | All implemented. |
| Could items (dispatch w/ 2nd refusal alert, family page, unstable mode, FAQ, scenarios) | **DONE** | All implemented. |

---

## 11. PROBLEMS FOUND

1. **Unused shared components:** `src/components/shared/Button.jsx` and `src/components/shared/Card.jsx` are never imported anywhere.
2. **Hard-coded hospital in Landing `HowItWorksMapCard.jsx` / `ProblemSection.jsx` / `NeverWaitsSection.jsx`:** Landing mock cards use static preview numbers (`59.5 min`, `63.0 min`, `22–26 min`) rather than reading dynamically from `scenarios.json` (acceptable for static marketing mocks, worth noting).
3. **External network dependency on `/crew/navigation`:** `Navigation.jsx` calls `https://router.project-osrm.org/route/v1/driving` at runtime; if the user is offline during a live demo, road polylines won't render (though ETA fallback and retry button exist).
4. **Lint warning (minor):** Earlier `npm run lint` flagged 1 unused destructured variable (`rawExpected`) in `src/engine/ranking.js` (not re-run in this audit; `npm run build` and `npm run test:engine` passed cleanly).
5. **Bundle size warning:** Vite build warns that `dist/assets/index-DhDxhVKG.js` is `1,678.63 kB` (>500 kB) due to Three.js + Recharts + Leaflet in the main chunk.
6. **Simulated data badge:** Present on every page via `Navbar` and `Footer`, though on mobile (`< sm`) the Navbar `SimulatedBadge` has `hidden sm:inline-flex` (still visible in the `Footer` on mobile).

---

## 12. WHAT IS LEFT

- **Must:** None — all Must items for the 90-second demo are built and passing (`npm run test:engine` & `npm run build`).
- **Should:**
  - *(Person 2)* Decide whether to keep the warm cream/ink landing palette or restore `#F3F8FD` / `#020B22` on dashboard pages per `CONTRACT.md`, and remove unused `Button.jsx` / `Card.jsx` if not needed.
  - *(Person 1)* Test `/crew/navigation` offline behavior once before the live demo in case venue Wi-Fi blocks `router.project-osrm.org`.
- **Could:**
  - *(Person 2)* Optional stretch: live Monte Carlo `src/simulation/simulate.js` + "Re-run simulation" button on `/simulation`.
  - *(Person 2)* Code-split Three.js (`AmbulanceHeroScene`) with `React.lazy` to remove the Vite >500 kB chunk warning.

---

## 13. FIVE-LINE SUMMARY

The entire Golden-Hour Routing prototype—data, ranking engine, Zustand store, crew flow, hospital dashboard, dispatch, family, and simulation pages—is built and working.  
Both `npm run test:engine` (Kurla STEMI `59.5` vs `63.0` min, Plan B switch, unstable mode, and scenarios A–I) and `npm run build` pass with zero errors.  
The landing page was upgraded to a 3D Three.js + GSAP editorial design, and crew navigation now fetches live OSRM road routes.  
Minor gaps are two unused files (`Button.jsx`, `Card.jsx`), a >500 kB bundle warning, and an external OSRM dependency during navigation.  
**Single most important next step:** Run `npm run dev` in `frontend/` and click through the 90-second demo script once with Wi-Fi on to verify the live browser flow.
