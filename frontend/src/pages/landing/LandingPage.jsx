import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  CloudRain,
  Filter,
  HelpCircle,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import simulationData from '../../data/simulation.json';
import scenariosData from '../../data/scenarios.json';
import { useStore } from '../../store/index.js';
import { buildCustomEmergency } from '../../utils/emergencyBuilder.js';

const FAQS = [
  {
    q: 'What if the hospital lies?',
    a: 'Self-reported readiness decays with age and is cross-checked against historical handover outcomes. Stale or unconfirmed hospitals lose confidence automatically.',
  },
  {
    q: 'What if there is no signal?',
    a: 'Crews can fall back to cached rankings and queued pre-alerts; if a hospital does not reply within 90 seconds, an IVR call triggers while the ambulance keeps moving.',
  },
  {
    q: 'What if all hospitals look full?',
    a: 'When top-3 confidence drops below 50%, the screen surfaces all three options with confidence bars and a human dispatch coordinator steps in.',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const setEmergency = useStore((s) => s.setEmergency);

  const [condition, setCondition] = useState('STEMI');
  const [location, setLocation] = useState('Kurla (W)');
  const [timeOfDay, setTimeOfDay] = useState('19:00');
  const [formError, setFormError] = useState(null);
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);

  const scenarios = scenariosData.scenarios || [];
  const avgSaved = simulationData.nearest.avgMinToDefinitive - simulationData.ours.avgMinToDefinitive;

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
    <div className="space-y-16 pb-16">
      {/* 1. Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <h1 className="font-display text-3xl font-bold leading-tight text-navy sm:text-4xl lg:text-5xl">
              Send every patient to the hospital that&apos;s{' '}
              <span className="text-brand">ready</span>, not just nearest
            </h1>
            <p className="text-base text-navy/75">
              Golden Hour ranks capable hospitals by expected time to definitive care, sends staged pre-alerts en route, and keeps Plan B ready before Plan A says no.
            </p>

            <form
              onSubmit={handleHeroSubmit}
              className="grid gap-3 rounded-xl2 bg-white p-4 shadow-card sm:grid-cols-4"
            >
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                aria-label="Condition"
                className="rounded-xl border border-navy/15 bg-soft px-3 py-2.5 text-sm font-medium text-navy"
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
                className="rounded-xl border border-navy/15 bg-soft px-3 py-2.5 text-sm text-navy"
              />
              <input
                type="text"
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(e.target.value)}
                aria-label="Time of day"
                className="rounded-xl border border-navy/15 bg-soft px-3 py-2.5 text-sm text-navy"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-navy shadow-sm transition hover:opacity-90"
              >
                Find hospital
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            {formError && (
              <p role="alert" className="text-xs font-medium text-alert">
                {formError}
              </p>
            )}
          </div>

          {/* Preview card */}
          <div className="rounded-xl2 bg-white p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                Kurla STEMI demo preview
              </span>
              <span className="text-xs font-semibold text-ok">B is farther but faster</span>
            </div>

            <div className="rounded-xl border-2 border-brand bg-soft/60 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-brand">#1 Plan A</span>
                  <h2 className="font-display text-base font-bold text-navy">
                    Hospital B — Confirmed cath lab
                  </h2>
                </div>
                <span className="font-display text-2xl font-bold text-navy">59.5 min</span>
              </div>
              <p className="text-xs text-navy/70">24 min drive (+3 min flood) · 90% ready · confirmed 20 min ago</p>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                <div className="h-full w-[92%] rounded-full bg-brand" />
              </div>
            </div>

            <div className="rounded-xl border border-navy/10 bg-white p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-navy/60">#2 Nearest</span>
                  <h3 className="font-display text-sm font-semibold text-navy">
                    Hospital A — Cath lab unconfirmed
                  </h3>
                </div>
                <span className="font-display text-xl font-bold text-navy">63.0 min</span>
              </div>
              <p className="text-xs text-navy/65">12 min drive · 40% prior readiness · never confirmed</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Human story strip */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="rounded-xl2 border border-navy/10 bg-white p-6 shadow-card sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            Why listed capacity lies
          </p>
          <p className="mt-2 font-display text-lg font-semibold text-navy sm:text-xl">
            &ldquo;A cardiac patient in Govandi is taken to a hospital whose ICU has been shut since February 2025.&rdquo;
          </p>
          <p className="mt-2 text-xs text-navy/60">
            Source: per Free Press Journal, via our research brief.
          </p>
        </div>
      </section>

      {/* 3. How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 space-y-6">
        <h2 className="font-display text-2xl font-bold text-navy">
          <span className="relative inline-block">
            <span className="absolute -left-1.5 top-1 h-2.5 w-2.5 rounded-full bg-alert/30" />
            <span className="relative">How</span>
          </span>{' '}
          it works
        </h2>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Filter,
              title: '1. Filter',
              text: 'Rule table filters out hospitals without the required 24×7 specialty equipment.',
            },
            {
              icon: TrendingUp,
              title: '2. Rank',
              text: 'Expected-time formula combines flood-aware ETA, decaying readiness probability, and door-to-care.',
            },
            {
              icon: ShieldCheck,
              title: '3. Plan B',
              text: 'A one-step backup is pre-computed before departure; if Plan A declines, switching takes one tap.',
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-xl2 bg-white p-6 shadow-card space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-soft text-brand">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-bold text-navy">{step.title}</h3>
                <p className="text-sm text-navy/75">{step.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Pre-alert mock section */}
      <section className="mx-auto max-w-6xl px-4">
        <div className="grid items-center gap-8 rounded-xl2 bg-white p-6 shadow-card md:grid-cols-2 sm:p-8">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand">
              <Bell className="h-3.5 w-3.5" />
              Staged pre-alert
            </span>
            <h2 className="font-display text-2xl font-bold text-navy">
              The ambulance never waits
            </h2>
            <p className="text-sm text-navy/75">
              Heads-up, ATMIST, and ETA updates stream while the crew drives. If the receiving ED taps Can&apos;t take, the crew switches to Plan B in one tap.
            </p>
          </div>

          <div className="rounded-xl border border-navy/15 bg-soft p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-alert">Incoming Pre-Alert</span>
              <span className="text-xs font-semibold text-navy">ETA 22–26 min</span>
            </div>
            <p className="font-display text-base font-bold text-navy">
              Suspected STEMI · Chembur Heart &amp; Vascular (sim)
            </p>
            <div className="flex gap-2 pt-1">
              <span className="rounded-lg bg-teal px-4 py-2 text-xs font-semibold text-navy">
                Ready
              </span>
              <span className="rounded-lg bg-alert px-4 py-2 text-xs font-semibold text-white">
                Can&apos;t take
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Full-width brand-blue impact section */}
      <section className="bg-brand py-12 text-white">
        <div className="mx-auto max-w-6xl px-4 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-bold">
              Simulated monsoon-evening impact
            </h2>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              {simulationData.label} ({simulationData.runs} runs)
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div className="rounded-xl2 bg-white/10 p-6">
              <p className="font-display text-3xl font-bold text-teal">-{avgSaved} min</p>
              <p className="mt-1 text-sm text-white/90">
                Average time to definitive care ({simulationData.nearest.avgMinToDefinitive} → {simulationData.ours.avgMinToDefinitive} min)
              </p>
            </div>
            <div className="rounded-xl2 bg-white/10 p-6">
              <p className="font-display text-3xl font-bold text-teal">
                {simulationData.nearest.secondTransferPct}% → {simulationData.ours.secondTransferPct}%
              </p>
              <p className="mt-1 text-sm text-white/90">
                Patients requiring a second transfer
              </p>
            </div>
            <div className="rounded-xl2 bg-white/10 p-6">
              <p className="font-display text-3xl font-bold text-white">1 tap</p>
              <p className="mt-1 text-sm text-white/90">
                Switch from Plan A to pre-computed Plan B on refusal
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Benefits */}
      <section className="mx-auto max-w-6xl px-4 space-y-6">
        <h2 className="font-display text-2xl font-bold text-navy">
          <span className="relative inline-block">
            <span className="absolute -left-1.5 top-1 h-2.5 w-2.5 rounded-full bg-alert/30" />
            <span className="relative">Built</span>
          </span>{' '}
          for Mumbai&apos;s golden hour
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Clock, title: 'Decaying confidence', text: 'Readiness decays smoothly with confirmation age and expires at 4 hours.' },
            { icon: CloudRain, title: 'Flood-aware ETAs', text: 'Active monsoon waterlogging delays are added directly to drive time.' },
            { icon: ShieldCheck, title: 'Plan B pre-computed', text: 'Every recommendation carries its best reachable backup hospital.' },
            { icon: CheckCircle2, title: 'Crew always decides', text: 'One-tap override with reason codes; pre-alerts never block departure.' },
          ].map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="rounded-xl2 bg-white p-5 shadow-card space-y-2">
                <Icon className="h-5 w-5 text-brand" />
                <h3 className="font-display text-base font-bold text-navy">{b.title}</h3>
                <p className="text-xs text-navy/70">{b.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Demo scenarios carousel */}
      <section className="mx-auto max-w-6xl px-4 space-y-4">
        <h2 className="font-display text-2xl font-bold text-navy">Demo scenarios</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {scenarios.map((s, idx) => (
            <div
              key={s.id}
              onClick={() => setActiveScenarioIdx(idx)}
              className={`cursor-pointer rounded-xl2 bg-white p-5 shadow-card transition ${
                activeScenarioIdx === idx ? 'ring-2 ring-brand' : 'border border-navy/10'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand">
                  <Activity className="h-3.5 w-3.5" />
                  {s.conditionCode.replace('_', ' ')}
                </span>
                <span className="text-xs text-navy/60">{s.location.label}</span>
              </div>
              <p className="mt-2 font-display text-base font-bold text-navy">{s.title}</p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setEmergency(s.id);
                  navigate('/crew/recommendations');
                }}
                className="mt-3 text-xs font-semibold text-brand hover:underline"
              >
                Run this scenario →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 8. FAQ */}
      <section className="mx-auto max-w-6xl px-4 space-y-4">
        <h2 className="font-display text-2xl font-bold text-navy">
          Frequently asked questions
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {FAQS.map((item) => (
            <div key={item.q} className="rounded-xl2 bg-white p-5 shadow-card space-y-2">
              <div className="flex items-start gap-2">
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <h3 className="font-display text-sm font-bold text-navy">{item.q}</h3>
              </div>
              <p className="text-xs leading-relaxed text-navy/75">{item.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
