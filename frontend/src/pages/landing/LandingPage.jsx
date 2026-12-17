import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  CloudRain,
  Filter,
  HelpCircle,
  Navigation as NavIcon,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import simulationData from '../../data/simulation.json';
import scenariosData from '../../data/scenarios.json';
import { useStore } from '../../store/index.js';
import { buildCustomEmergency } from '../../utils/emergencyBuilder.js';
import AmbulanceHeroScene from '../../components/landing/AmbulanceHeroScene.jsx';
import { useLenisGsap } from '../../hooks/useLenisGsap.js';

const FAQS = [
  {
    q: 'What if the hospital lies?',
    a: 'Self-reported readiness decays with age and is cross-checked against historical handover outcomes. Stale or unconfirmed hospitals lose confidence automatically.',
  },
  {
    q: 'What if there is no signal?',
    a: 'Crews can fall back to cached rankings and queued pre-alerts; if a hospital does not reply within 90 seconds, a simulated IVR call triggers while the ambulance keeps moving.',
  },
  {
    q: 'What if all hospitals look full?',
    a: 'When top-3 confidence drops below 50%, the screen surfaces all three options with confidence bars and a human dispatch coordinator steps in.',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const setEmergency = useStore((s) => s.setEmergency);

  const rootRef = useRef(null);
  const heroScrollRef = useRef(0);

  const [condition, setCondition] = useState('STEMI');
  const [location, setLocation] = useState('Kurla (W)');
  const [timeOfDay, setTimeOfDay] = useState('19:00');
  const [formError, setFormError] = useState(null);
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const [preAlertDemoState, setPreAlertDemoState] = useState('ready');

  useLenisGsap(rootRef, heroScrollRef);

  // Subtle automatic alternation in the "Ambulance never waits" visual demo
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReducedMotion) return undefined;

    const timer = setInterval(() => {
      setPreAlertDemoState((prev) => (prev === 'ready' ? 'cant_take' : 'ready'));
    }, 3600);
    return () => clearInterval(timer);
  }, []);

  const scenarios = scenariosData.scenarios || [];
  const avgSaved =
    simulationData.nearest.avgMinToDefinitive - simulationData.ours.avgMinToDefinitive;

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    const result = buildCustomEmergency({
      conditionCode: condition,
      locationLabel: location,
      hour: timeOfDay,
      monsoon: true,
      unstable: false,
    });
    if (result.error) {
      setFormError(result.error);
      return;
    }
    setFormError(null);
    setEmergency(result.scenario);
    navigate('/crew/recommendations');
  };

  return (
    <div ref={rootRef} className="overflow-x-clip bg-soft text-navy">
      {/* SECTION 1 — HERO */}
      <section className="gh-hero-section relative border-b border-navy/5 bg-gradient-to-b from-white via-soft/70 to-soft">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 sm:py-12 lg:min-h-[calc(100vh-64px)] lg:grid-cols-12 lg:gap-10 lg:py-10">
          {/* Left column: message + refined floating emergency input */}
          <div className="space-y-6 lg:col-span-5">
            <div className="gh-hero-stagger inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white px-3.5 py-1.5 text-xs font-semibold text-brand shadow-sm">
              <span className="h-2 w-2 rounded-full bg-teal" />
              Mumbai Emergency Routing · Simulated Prototype
            </div>

            <h1 className="gh-hero-stagger font-display text-3xl font-bold leading-[1.12] tracking-tight text-navy sm:text-4xl lg:text-[2.75rem]">
              Send every patient to the hospital that&apos;s{' '}
              <span className="text-brand">ready</span>, not just nearest.
            </h1>

            <p className="gh-hero-stagger text-base leading-relaxed text-navy/75">
              Golden Hour ranks capable hospitals by expected time to definitive care, sends staged pre-alerts en route, and keeps Plan B ready before Plan A says no.
            </p>

            {/* Compact floating emergency panel */}
            <form
              onSubmit={handleHeroSubmit}
              className="gh-hero-stagger rounded-xl2 border border-navy/10 bg-white p-3.5 shadow-card"
            >
              <div className="grid gap-2.5 sm:grid-cols-12">
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  aria-label="Condition"
                  className="rounded-xl border border-navy/15 bg-soft px-3 py-2.5 text-sm font-medium text-navy focus:border-brand focus:bg-white focus:outline-none sm:col-span-5"
                >
                  <option value="STEMI">Suspected STEMI</option>
                  <option value="STROKE">Acute Stroke</option>
                  <option value="HEAD_TRAUMA">Head Trauma</option>
                </select>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  aria-label="Location"
                  placeholder="Mumbai area"
                  className="rounded-xl border border-navy/15 bg-soft px-3 py-2.5 text-sm text-navy focus:border-brand focus:bg-white focus:outline-none sm:col-span-4"
                />
                <input
                  type="text"
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value)}
                  aria-label="Time of day"
                  placeholder="19:00"
                  className="rounded-xl border border-navy/15 bg-soft px-3 py-2.5 text-sm text-navy focus:border-brand focus:bg-white focus:outline-none sm:col-span-3"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[11px] font-medium text-navy/55">
                  Try: Kurla (W), BKC, Sion Circle, Dadar
                </span>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-navy shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal sm:w-auto"
                >
                  Find hospital
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>

            {formError && (
              <p role="alert" className="text-xs font-medium text-alert">
                {formError}
              </p>
            )}
          </div>

          {/* Right column: 3D Ambulance & Hospital Scene */}
          <div className="gh-hero-stagger lg:col-span-7">
            <AmbulanceHeroScene scrollProgressRef={heroScrollRef} />
          </div>
        </div>
      </section>

      {/* SECTION 2 — THE PROBLEM */}
      <section className="gh-reveal mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">
              Why distance is the wrong metric
            </p>
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
              <span className="relative inline-block">
                <span className="absolute -left-2 top-1 h-3 w-3 rounded-full bg-alert/35" />
                <span className="relative">Listed</span>
              </span>{' '}
              capacity lies in an emergency.
            </h2>
            <p className="text-base leading-relaxed text-navy/75">
              &ldquo;A cardiac patient in Govandi is taken to a hospital whose ICU has been shut since February 2025.&rdquo;
            </p>
            <p className="text-xs text-navy/55">
              Source: Free Press Journal, via our research brief (Shatabdi Hospital, Govandi).
            </p>
          </div>

          <div className="space-y-3 border-l-2 border-brand/25 pl-6 lg:col-span-6">
            <div className="flex items-baseline justify-between gap-4 border-b border-navy/10 pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">
                  #2 Nearest · Unconfirmed
                </p>
                <p className="font-display text-base font-bold text-navy">
                  Hospital A (12 min drive)
                </p>
                <p className="text-xs text-navy/65">
                  Cath lab unconfirmed · 40% prior · 60 min door-to-care
                </p>
              </div>
              <span className="font-display text-2xl font-bold text-navy/65">63.0 min</span>
            </div>

            <div className="flex items-baseline justify-between gap-4 pt-1">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-brand">
                  #1 Recommended · Plan A
                </p>
                <p className="font-display text-base font-bold text-navy">
                  Hospital B (24 min incl. +3 min flood)
                </p>
                <p className="text-xs text-navy/65">
                  Cath lab confirmed 20 min ago · 90% ready · 35 min door-to-care
                </p>
              </div>
              <span className="font-display text-2xl font-bold text-brand">59.5 min</span>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — HOW GOLDEN HOUR WORKS */}
      <section id="how-it-works" className="border-y border-navy/5 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 space-y-10">
          <div className="gh-reveal max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">
              Expected-time architecture
            </p>
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
              <span className="relative inline-block">
                <span className="absolute -left-2 top-1 h-3 w-3 rounded-full bg-alert/35" />
                <span className="relative">How</span>
              </span>{' '}
              Golden Hour decides
            </h2>
          </div>

          <div className="gh-steps-wrap relative">
            <div
              className="gh-step-line pointer-events-none absolute left-6 right-6 top-6 hidden h-0.5 bg-gradient-to-r from-brand via-teal to-brand/40 md:block"
              aria-hidden="true"
            />
            <div className="grid gap-8 md:grid-cols-3">
              {[
                {
                  icon: Filter,
                  step: '01',
                  title: 'Filter by capability',
                  text: 'Clinical rule table removes hospitals lacking 24×7 specialty equipment before any score is computed.',
                },
                {
                  icon: TrendingUp,
                  step: '02',
                  title: 'Rank by expected time',
                  text: 'Combines flood-adjusted P80 drive time, decaying readiness probability, and door-to-treatment minutes.',
                },
                {
                  icon: ShieldCheck,
                  step: '03',
                  title: 'Pre-compute Plan B',
                  text: 'Finds the fastest reachable backup hospital before departure so a refusal switches in one tap.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.step} className="gh-step-item relative space-y-3 pt-1">
                    <div className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-soft text-brand ring-4 ring-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-wider text-brand">
                      Step {item.step}
                    </p>
                    <h3 className="font-display text-lg font-bold text-navy">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-navy/70">{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — THE AMBULANCE NEVER WAITS */}
      <section className="gh-reveal mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="grid items-center gap-10 rounded-xl2 bg-white p-6 shadow-card sm:p-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-brand">
              <Bell className="h-3.5 w-3.5" />
              Staged pre-alert
            </span>
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
              The ambulance never waits.
            </h2>
            <p className="text-sm leading-relaxed text-navy/75">
              Heads-up, ATMIST, and ETA updates stream while the crew drives. The hospital can tap Ready or Can&apos;t take — either way, the vehicle stays in motion and Plan B activates in one tap.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPreAlertDemoState('ready')}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  preAlertDemoState === 'ready'
                    ? 'bg-teal text-navy shadow-sm'
                    : 'bg-soft text-navy/70 hover:bg-teal/20'
                }`}
              >
                Preview: Ready
              </button>
              <button
                type="button"
                onClick={() => setPreAlertDemoState('cant_take')}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                  preAlertDemoState === 'cant_take'
                    ? 'bg-alert text-white shadow-sm'
                    : 'bg-soft text-navy/70 hover:bg-alert/15'
                }`}
              >
                Preview: Can&apos;t take → Plan B
              </button>
            </div>
          </div>

          <div className="space-y-4 rounded-xl2 border border-navy/10 bg-soft p-5 lg:col-span-6">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-brand">
                <NavIcon className="h-3.5 w-3.5" />
                Ambulance in motion (never blocked)
              </span>
              <span className="font-semibold text-navy/60">Simulated</span>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-semibold">
              <span className="rounded-full bg-brand px-2.5 py-1 text-white">1. Heads-up</span>
              <span className="rounded-full bg-brand px-2.5 py-1 text-white">2. ATMIST</span>
              <span className="rounded-full bg-white px-2.5 py-1 text-navy/60">3. Updates</span>
            </div>

            {preAlertDemoState === 'ready' ? (
              <div className="rounded-xl border border-ok/30 bg-white p-4 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-ok">Hospital Ready</span>
                  <span className="text-xs font-semibold text-navy/60">ETA 24 min</span>
                </div>
                <p className="mt-1 font-display text-sm font-bold text-navy">
                  Chembur Heart &amp; Vascular Centre (sim) confirmed cath lab team.
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-alert/40 bg-white p-4 transition-all">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-alert">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Can&apos;t take · Switching to Plan B
                  </span>
                  <span className="text-xs font-semibold text-navy/60">1 tap</span>
                </div>
                <p className="mt-1 font-display text-sm font-bold text-navy">
                  Stage-2 pre-alert automatically sent to Sion Trauma &amp; Cardiac (sim).
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 5 — WHAT MAKES THE RECOMMENDATION DIFFERENT + IMPACT */}
      <section className="border-y border-navy/5 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 space-y-12">
          <div className="gh-reveal max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">
              Built for Mumbai&apos;s golden hour
            </p>
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
              <span className="relative inline-block">
                <span className="absolute -left-2 top-1 h-3 w-3 rounded-full bg-alert/35" />
                <span className="relative">Transparent</span>
              </span>{' '}
              math, human authority
            </h2>
          </div>

          <div className="gh-features-grid grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Clock,
                title: 'Decaying readiness confidence',
                text: 'Confirmations decay exponentially over 120 min and expire at 240 min.',
              },
              {
                icon: CloudRain,
                title: 'Flood-aware ETA',
                text: 'Monsoon waterlogging and road-blockage delays add directly to P80 drive time.',
              },
              {
                icon: ShieldCheck,
                title: 'Plan B pre-computation',
                text: 'Every option prices in refusal penalty R and transfer time to its best backup.',
              },
              {
                icon: CheckCircle2,
                title: 'Crew override authority',
                text: 'Rules advise, crew decides — one-tap override with reason codes.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="gh-feature-item space-y-2.5 border-t-2 border-brand/20 pt-4">
                  <Icon className="h-5 w-5 text-brand" />
                  <h3 className="font-display text-base font-bold text-navy">{item.title}</h3>
                  <p className="text-xs leading-relaxed text-navy/70">{item.text}</p>
                </div>
              );
            })}
          </div>

          {/* Brand-blue simulated impact strip */}
          <div className="gh-reveal rounded-xl2 bg-brand p-6 text-white shadow-card sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-xl font-bold">
                Simulated monsoon-evening impact
              </h3>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                {simulationData.label} ({simulationData.runs} runs · illustrative)
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div className="rounded-xl bg-white/10 p-5">
                <p className="font-display text-3xl font-bold text-teal">-{avgSaved} min</p>
                <p className="mt-1 text-sm text-white/90">
                  Average time to definitive care ({simulationData.nearest.avgMinToDefinitive} →{' '}
                  {simulationData.ours.avgMinToDefinitive} min)
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-5">
                <p className="font-display text-3xl font-bold text-teal">
                  {simulationData.nearest.secondTransferPct}% →{' '}
                  {simulationData.ours.secondTransferPct}%
                </p>
                <p className="mt-1 text-sm text-white/90">
                  Patients requiring a second transfer
                </p>
              </div>
              <div className="rounded-xl bg-white/10 p-5">
                <p className="font-display text-3xl font-bold text-white">1 tap</p>
                <p className="mt-1 text-sm text-white/90">
                  Switch from Plan A to pre-computed Plan B on refusal
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6 — DEMO SCENARIOS */}
      <section className="gh-reveal mx-auto max-w-6xl px-4 py-16 sm:py-20 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">
              Interactive presets
            </p>
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
              Demo scenarios
            </h2>
          </div>
          <Link to="/simulation" className="text-xs font-semibold text-brand hover:underline">
            View simulation charts →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {scenarios.map((s, idx) => (
            <div
              key={s.id}
              onClick={() => setActiveScenarioIdx(idx)}
              className={`cursor-pointer rounded-xl2 bg-white p-5 shadow-card transition ${
                activeScenarioIdx === idx
                  ? 'ring-2 ring-brand'
                  : 'border border-navy/10 hover:border-brand/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                  <Activity className="h-3.5 w-3.5" />
                  {s.conditionCode.replace('_', ' ')}
                </span>
                <span className="text-xs text-navy/60">{s.location.label}</span>
              </div>
              <p className="mt-2.5 font-display text-base font-bold text-navy">{s.title}</p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setEmergency(s.id);
                  navigate('/crew/recommendations');
                }}
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
              >
                Run this scenario
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 7 — FAQ */}
      <section className="gh-reveal border-t border-navy/5 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 space-y-6">
          <h2 className="font-display text-2xl font-bold text-navy">
            Frequently asked questions
          </h2>
          <div className="grid gap-6 md:grid-cols-3">
            {FAQS.map((item) => (
              <div key={item.q} className="space-y-2 border-t border-navy/10 pt-4">
                <div className="flex items-start gap-2">
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <h3 className="font-display text-sm font-bold text-navy">{item.q}</h3>
                </div>
                <p className="text-xs leading-relaxed text-navy/75">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8 — FINAL CTA */}
      <section className="bg-navy py-14 text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold">
              Ready to test the 90-second routing loop?
            </h2>
            <p className="text-sm text-white/75">
              All data is simulated. Switch freely between Crew, Hospital, Dispatch, and Family views.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/crew/new-emergency"
              className="inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-3 text-sm font-semibold text-navy transition hover:opacity-90"
            >
              Launch Crew Flow
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/simulation"
              className="inline-flex items-center rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Explore Simulation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
