# CONTRACT.md — Golden-Hour Routing prototype (PS-01)

> Put this file in the repo root as `CONTRACT.md`. Both people paste it (or point their Antigravity agent at it) before every task.
> It is the single source of truth. If you need to change anything here, change it in a small commit to `main`, add a line to the **Change log** at the bottom, and tell the other person.

---

## 1. What we are building

A **frontend-only prototype** with dummy data. No backend, no database, no real login, no real APIs.

**One-line pitch:** "We send the patient to the hospital most likely to treat them first, warn the team en route, and have Plan B ready before Plan A says no."

**Core idea:** rank hospitals by *expected time to definitive care*, not distance.

```
E[T_h] = ETA_P80_h + p_h * D_h + (1 - p_h) * (R + ETA_h->b(h) + D_b(h))
```

- `ETA_P80_h` — drive time to hospital h (80th percentile), including flood delay
- `p_h` — probability the required resource (cath lab, CT, etc.) is free when we arrive
- `D_h` — door-to-treatment minutes at h
- `R` — time lost at a refusal (default **10 min**)
- `b(h)` — best backup hospital reachable from h (one-step lookahead)

**Rules decide, ML estimates, crew overrides.** In the prototype there is no ML: `p` comes from the readiness data + decay formula below.

### Hard rules (never break)
1. Everything on screen that is fake carries a visible **"Simulated data"** badge.
2. The system **advises, the crew decides**. One-tap override with a reason code.
3. **The ambulance never waits.** Pre-alert is a notification the hospital can veto; the crew keeps driving whatever the reply.
4. Red/coral is for **refusals and alerts only**. Amber is for **stale readiness only**.
5. Copy the reference *style*, not its assets. Illustrations: unDraw / Storyset recoloured to our blue+teal. Icons: Lucide.

---

## 2. Tech stack (fixed)

React 18 + Vite, Tailwind CSS 3, React Router 6, Zustand, react-leaflet (OpenStreetMap tiles, no API key), Recharts, lucide-react. Plain JavaScript (no TypeScript) to keep merges simple.

---

## 3. Repo layout and ownership

```
src/
  data/            P1   hospitals.json, readiness.json, scenarios.json, floods.json,
                        capabilityTable.json, interHospitalEta.json
  data/            P2   simulation.json, incidents.json
  engine/          P1   ranking.js (pure functions, no React)
  store/
    index.js       --   created once by setup, then nobody edits (just composes slices)
    crewSlice.js   P1
    hospitalSlice.js P2
  pages/
    crew/          P1   NewEmergency, Recommendations, Navigation, Handover
    landing/       P2   Landing page
    login/         P2   Role picker
    hospital/      P2   HospitalDashboard
    simulation/    P2   SimulationPage
    dispatch/      P2   (phase 2)
    family/        P2   (phase 2)
  components/
    crew/          P1   HospitalCard, ConfidenceBar, PlanBPanel, MapView, FloodOverlay
    shared/        P2   Navbar, Layout, SimulatedBadge, Footer, Button, Card
  styles/          P2   index.css
scripts/
  verify-engine.mjs   P1
```

**Rules**
- Only edit files you own. Need a change in someone else's file? Ask them (or add it to the Change log).
- Branches: `p1/hero-flow` and `p2/screens`. Merge to `main` at least once an hour. **Pull `main` before starting each new task.**
- Commit small. Never leave `main` broken (`npm run build` must pass before merging).
- Shared components (`components/shared/`) belong to P2. P1 may *use* them but asks P2 for changes.

---

## 4. Theme (Tailwind tokens, already defined at setup)

| Token | Hex | Use |
|---|---|---|
| `brand` | `#3765E0` | primary blue: nav button, full-width impact section, links |
| `teal` | `#22D3CF` | main call-to-action and confirm buttons |
| `soft` | `#F3F8FD` | alternate section / dashboard background (white cards on top) |
| `navy` | `#020B22` | footer, dark text |
| `alert` | `#F0605D` | refusals and alerts ONLY |
| `stale` | `#F5A524` | stale readiness ONLY |
| `ok` | `#16A34A` | confirmed / ready |

Style: light and airy, lots of whitespace, rounded cards (`rounded-xl2`), soft shadows (`shadow-card`), Poppins for headings, Inter for body. A small coral dot behind the first letter of section headings gives the page its personality.

---

## 5. Routes

| Route | Owner | Phase |
|---|---|---|
| `/` landing | P2 | 1 |
| `/login` role picker (Crew / Hospital / Dispatch / Family) | P2 | 1 |
| `/crew/new-emergency` | P1 | 1 |
| `/crew/recommendations` | P1 | 1 |
| `/crew/navigation` | P1 | 1 |
| `/crew/handover` | P1 | 1 |
| `/hospital/dashboard` | P2 | 1 |
| `/simulation` | P2 | 1 |
| `/dispatch` | P2 | 2 |
| `/family/:token` | P2 | 2 |

Skip entirely (mention as roadmap in the pitch): admin dashboard, public finder, transfers flow, offline mode, privacy tables.

---

## 6. Data schemas

All times are minutes. All data is dummy and must be labelled "Simulated" in the UI.
Condition codes: `STEMI`, `STROKE`, `HEAD_TRAUMA`.

### `hospitals.json`
```json
{
  "id": "h_kurla_a",
  "name": "Kurla Nursing & Cardiac Home (sim)",
  "area": "Kurla",
  "type": "private",
  "lat": 19.0726, "lng": 72.8845,
  "tier": 0,
  "phone": "+91 00000 00001",
  "services": {
    "cathLab24x7": true, "ct": true, "thrombolysis": true,
    "neurosurgery": false, "ot": true, "icu": true, "bloodBank": true, "stabilise": true
  },
  "listedIcuBeds": 8,
  "d": { "STEMI": 60, "STROKE": 45, "HEAD_TRAUMA": 70 }
}
```
- `tier` 0..3 = data tier (0 static registry, 1 passive signals, 2 beacon, 3 HIS feed).
- Use clearly fictional names with `(sim)` for all hospitals **except** Shatabdi Hospital, Govandi: its only real fact is that its ICU has been shut since Feb 2025 for lack of doctors (per the brief, source FPJ). Mark it `"realFact": "ICU shut since Feb 2025 (FPJ)"` and keep every other field of it simulated.
- 10 hospitals total across Mumbai (Kurla, Chembur, Ghatkopar, Sion, Govandi, Bandra, Powai, Vikhroli, Dadar, Mulund).

### `capabilityTable.json` (clinician-owned; version it; needs a doctor's sign-off)
```json
{
  "version": "0.1-unreviewed",
  "STEMI":       { "requires": ["cathLab24x7"],            "toggles": ["cathLab"] },
  "STROKE":      { "requires": ["ct", "thrombolysis"],     "toggles": ["ct"] },
  "HEAD_TRAUMA": { "requires": ["neurosurgery", "ot"],     "toggles": ["neurosurgeonOnCall", "oNegBlood"] }
}
```

### `readiness.json`
```json
{
  "hospitalId": "h_kurla_b",
  "prior": { "STEMI": 0.79, "STROKE": 0.6, "HEAD_TRAUMA": 0.5 },
  "toggles": { "icuBeds": true, "ventilator": true, "cathLab": true, "ct": true, "neurosurgeonOnCall": false, "oNegBlood": true },
  "lastConfirmedMinAgo": 20
}
```
- `lastConfirmedMinAgo: null` means never confirmed (unconfirmed) -> `p = prior`.
- 6 beacon toggles exactly: `icuBeds, ventilator, cathLab, ct, neurosurgeonOnCall, oNegBlood`.
- A toggle confirmation **expires after 240 min**. `>= 240` is treated as unconfirmed.

### `scenarios.json`
```json
{
  "id": "kurla_stemi",
  "title": "Suspected STEMI, Kurla, 7 pm, monsoon",
  "conditionCode": "STEMI",
  "unstable": false,
  "hour": 19, "monsoon": true,
  "location": { "label": "Kurla (W)", "lat": 19.0728, "lng": 72.8826 },
  "etaBaseP80": { "h_kurla_a": 12, "h_kurla_b": 21, "...": 0 },
  "routes": { "h_kurla_a": [[19.07,72.88],[19.07,72.884]] }
}
```
3 scenarios: `kurla_stemi` (the demo), one stroke, one head trauma. `routes` = hand-drawn polylines for the map (only needed for hospitals shown on the map).

### `floods.json`
```json
{ "id": "f1", "label": "Kurla station road (simulated flood)", "polyline": [[lat,lng],[lat,lng]], "delayMin": 3, "affects": ["h_kurla_b"], "active": true }
```
Engine adds `delayMin` to `etaBaseP80` for every hospital in `affects` while `active`.

### `interHospitalEta.json`
`{ "h_kurla_a": { "h_kurla_c": 10, ... }, ... }` — minutes from hospital X to hospital Y, used for the backup lookahead.

### `simulation.json` (P2)
```json
{
  "label": "Simulated",
  "note": "Illustrative until the small JS simulation replaces it",
  "runs": 500,
  "nearest": { "avgMinToDefinitive": 71, "secondTransferPct": 23 },
  "ours":    { "avgMinToDefinitive": 58, "secondTransferPct": 9 },
  "byHour": [ { "hour": 17, "nearest": 66, "ours": 55 } ]
}
```
These are placeholders. They must be labelled **"Simulated"** (and "illustrative" while hand-written), never presented as real results.

---

## 7. The Kurla STEMI numbers (this is the demo; the engine must reproduce them)

Hard constraints (ranking output for `kurla_stemi`):

| Hospital | ETA P80 | p | D | Backup cost (R + ETA + D_b) | Expected time |
|---|---|---|---|---|---|
| A — nearest, cath lab **not confirmed** | 12 | 0.40 | 60 | 45 | **63.0** |
| B — confirmed cath lab, 24x7 | 24 (21 base + 3 flood) | 0.90 | 35 | 40 | **59.5** |

Also required:
- A is the geographically nearest capable hospital. **B ranks #1, A ranks #2.**
- Every other capable hospital ranks at 63.5 min or worse.
- Backup of A is hospital C (10 min away, D=25). Backup of B is hospital D (8 min away, D=22).
- **Suggested tuning** (adjust within the hard constraints): C: ETA 22, p 0.15, D 25. D: ETA 35, p 0.60, D 22. Plan B for the demo is D.
- Readiness maths that gives these p values: for B, beacon says cath lab ON (`reported = 0.92`), prior 0.79, age 20 min, decay `exp(-20/120)` -> p ≈ 0.90. A has no confirmation -> `p = prior = 0.40`.

`npm run test:engine` (P1) must print both numbers and fail if they are wrong.

---

## 8. Engine API — `src/engine/ranking.js` (P1; pure JS, no React imports)

```js
getRequirements(conditionCode)                 // -> { requires:[...], toggles:[...] }
filterCapable(hospitals, conditionCode)        // -> hospitals that pass the rule table
readinessP(readinessRec, conditionCode, params)// -> { p, ageMin, confidence, state }
//   decay = exp(-ageMin / TAU)  (TAU default 120)
//   reported = all relevant toggles ON ? 0.92 : any OFF ? 0.05
//   p = prior + (reported - prior) * decay ;  unconfirmed/expired -> p = prior
//   confidence = 1 - ageMin/240 (clamped 0..1); null age -> 0
//   state: 'fresh' | 'stale' (ageMin > 120) | 'unconfirmed'
rankHospitals({ scenario, hospitals, readiness, floods, reservations, params })
//   -> { mode: 'expected-time' | 'stabilise-nearest', lowConfidence: bool, ranking: RankedHospital[] }
pickPlanB(result, planAId)                     // -> RankedHospital (best backup b(planA))
```
`params` default: `{ R: 10, TAU: 120 }`.

`RankedHospital`:
```js
{
  hospitalId, name, area, rank,
  expectedMinutes,        // 1 decimal
  etaP80, floodDelayMin,  // etaP80 already includes flood delay
  p,                      // readiness probability, shown as "85% ready"
  confidence, ageMin, state, // confidence bar + "last confirmed 20 min ago" + amber if stale
  d, backupId, backupCost,
  reasons: ["Cath lab confirmed 20 min ago", "24 min away incl. +3 min flood delay"],
  flags: ["stale" | "unconfirmed" | "flood-route"]
}
```
Safety rules built into `rankHospitals`:
- `scenario.unstable === true` -> `mode: 'stabilise-nearest'`: nearest hospital with `services.stabilise`, ignoring readiness.
- If all top-3 have `confidence < 0.5` -> `lowConfidence: true` (UI shows top 3 with confidence bars, not one confident answer).
- Soft reservation: each reservation in `reservations` lowers that hospital's `p` by 0.15 (min 0.05).

---

## 9. Store (Zustand) — shared state names are fixed

```js
// state
role                 // null | 'crew' | 'hospital' | 'dispatch' | 'family'
emergency            // the active scenario object (copy of a scenario) or null
readiness            // mutable copy of readiness.json (keyed by hospitalId)
ranking              // output of rankHospitals().ranking
rankMode, lowConfidence
planAId, planBId     // hospital ids
alert                // { status: 'idle'|'sent'|'accepted'|'declined'|'silent', stage: 0|1|2|3, hospitalId, reason, sentAt }
refusalCount         // refusals for the current patient
overrideLog          // [{ fromId, toId, reasonCode }]
outcomeLog           // [{ hospitalId, outcome: 'accepted'|'late'|'refused', at }]
incidents            // dispatch list (P2 seeds it, P1's actions append)
```
**Actions owned by P1 (`crewSlice.js`)**
`setEmergency(scenarioId)`, `runRanking()`, `confirmPlanA()`, `sendPreAlert(stage)`, `markRefused(reasonCode)` (logs, bumps `refusalCount`, switches Plan A <- Plan B, recomputes Plan B, auto-sends stage-2 alert), `overrideDestination(hospitalId, reasonCode)`, `logHandover(outcome)`, `resetDemo()`.

**Actions owned by P2 (`hospitalSlice.js`)**
`setRole(role)`, `hospitalRespond(status, reason)` (`'ready'` -> alert.status `accepted`; `'cant_take'` -> `declined`; also supports `'silent'` after 90 s), `setToggle(hospitalId, key, value)` (also sets `lastConfirmedMinAgo = 0` and calls `get().runRanking()` if an emergency is active), `renewBeacon(hospitalId)`, `seedIncidents()`.

When a hospital taps **Can't take**, the crew screen shows a banner "Plan A can't take — switch to Plan B (1 tap)". That tap calls P1's `markRefused`.

---

## 10. The 90-second demo script (everything is built to serve this)

1. Landing page: hero form (condition, location, time) -> **Find hospital**. Shatabdi story panel ("listed capacity lies").
2. `/crew/new-emergency`: suspected STEMI, Kurla, 7 pm, monsoon -> submit.
3. `/crew/recommendations`: ranked cards with expected minutes, "90% ready", "last confirmed 20 min ago", confidence bar. **Nearest hospital A loses to farther B (59.5 vs 63)**, with the reason shown. Plan B (D) shown under Plan A.
4. Pre-alert goes out (stage 1). Switch to `/hospital/dashboard` (role switcher): incoming alert card -> hospital taps **Can't take**.
5. Back on crew: banner "Plan A can't take" -> **one tap** -> `/crew/navigation` switches to Plan B (map shows both routes + flood overlay), stage-2 alert goes to Plan B.
6. `/crew/handover`: log outcome (accepted / late / refused).
7. `/simulation`: bar chart nearest vs ours, labelled **Simulated**.

Failure modes to be able to answer on screen or in the FAQ: "What if the hospital lies? No signal? All hospitals full?"

---

## 11. Priorities (cut from the bottom)

- **Must:** capability filter, expected-time ranking, Plan B, crew screens (new emergency -> recommendations -> navigation), hospital alert + refusal -> Plan B loop, simulation page, "Simulated data" badge everywhere.
- **Should:** landing page polish, handover page, 6-toggle beacon with 4-hour countdown, "why this hospital" explainer, Real-vs-Simulated panel.
- **Could:** dispatch view with supervisor alert on second refusal, family page, unstable-patient mode, FAQ, scenario carousel.

---

## Change log
- (add a line here each time the contract changes: date, who, what)
