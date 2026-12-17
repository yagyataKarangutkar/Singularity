import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, ChevronDown, HeartPulse, Brain, ShieldAlert } from 'lucide-react';
import scenariosData from '../../data/scenarios.json';
import { useStore } from '../../store/index.js';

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

const SCENARIO_VISUALS = {
  STEMI: {
    icon: HeartPulse,
    bg: 'from-[#0B1B3E] to-[#193A7A]',
    accent: '#22D3CF',
    path: 'M20 74 Q75 68 125 38 T215 24',
    sublabel: '24×7 Cath Lab · Monsoon flood +3 min',
  },
  STROKE: {
    icon: Brain,
    bg: 'from-[#102652] to-[#1F4B8E]',
    accent: '#3765E0',
    path: 'M25 28 Q95 72 155 48 T215 62',
    sublabel: 'CT + Thrombolysis · BKC afternoon',
  },
  HEAD_TRAUMA: {
    icon: ShieldAlert,
    bg: 'from-[#081530] to-[#162C5C]',
    accent: '#F0605D',
    path: 'M20 62 Q95 22 155 58 T215 30',
    sublabel: 'Neurosurgery + OT · Sion night RTA',
  },
};

export default function ScenariosAndFaqSection() {
  const navigate = useNavigate();
  const setEmergency = useStore((s) => s.setEmergency);
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const scenarios = scenariosData.scenarios || [];

  return (
    <>
      {/* SECTION 5 — DEMO SCENARIOS */}
      <section className="gh-reveal bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-brand">
                Simulated Mumbai presets
              </p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
                Explore real-world-style scenarios.
              </h2>
            </div>
            <Link to="/simulation" className="text-xs font-semibold text-brand hover:underline">
              Compare policies in Simulation →
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {scenarios.map((s, idx) => {
              const vis = SCENARIO_VISUALS[s.conditionCode] || SCENARIO_VISUALS.STEMI;
              const Icon = vis.icon;
              const isSelected = activeScenarioIdx === idx;
              return (
                <div
                  key={s.id}
                  onClick={() => setActiveScenarioIdx(idx)}
                  className={`group cursor-pointer overflow-hidden rounded-2xl border bg-white transition ${
                    isSelected
                      ? 'border-brand ring-2 ring-brand/30 shadow-card'
                      : 'border-navy/10 hover:border-brand/40'
                  }`}
                >
                  {/* Distinct route mini-visual per scenario */}
                  <div className={`relative h-36 bg-gradient-to-br ${vis.bg} p-4 text-white`}>
                    <svg viewBox="0 0 240 90" className="h-full w-full" aria-hidden="true">
                      <path
                        d={vis.path}
                        fill="none"
                        stroke={vis.accent}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                      <circle cx="22" cy="65" r="5" fill="#FFFFFF" />
                      <circle cx="215" cy="28" r="6" fill={vis.accent} stroke="#FFFFFF" strokeWidth="2" />
                    </svg>
                    <div className="absolute left-4 top-3 flex items-center gap-1.5 text-[11px] font-semibold text-white/90">
                      <Icon className="h-3.5 w-3.5" />
                      {s.conditionCode.replace('_', ' ')} · {s.location.label}
                    </div>
                  </div>

                  <div className="space-y-3 p-5">
                    <p className="font-display text-base font-bold text-navy">{s.title}</p>
                    <p className="text-xs text-navy/60">{vis.sublabel}</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEmergency(s.id);
                        navigate('/crew/recommendations');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand transition group-hover:translate-x-0.5 hover:underline"
                    >
                      <Activity className="h-3.5 w-3.5" />
                      Run this scenario
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 6 — FAQ ACCORDION */}
      <section className="gh-reveal border-t border-navy/5 bg-soft py-20">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">
              Failure modes &amp; trust
            </p>
            <h2 className="font-display text-3xl font-bold text-navy">
              Frequently asked questions
            </h2>
            <p className="text-sm text-navy/65">
              How Golden Hour degrades safely when feeds are stale, offline, or at capacity.
            </p>
          </div>

          <div className="divide-y divide-navy/10 border-y border-navy/10 lg:col-span-8">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-base font-semibold text-navy">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-brand transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 pr-8 text-sm leading-relaxed text-navy/75">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7 — FINAL CTA */}
      <section className="relative overflow-hidden bg-[#06112B] py-20 text-white">
        <svg
          viewBox="0 0 1200 320"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
          aria-hidden="true"
        >
          <rect x="780" y="50" width="300" height="270" fill="#132A5E" />
          <rect x="780" y="50" width="300" height="18" fill="#3765E0" />
          <rect x="880" y="190" width="90" height="130" fill="#22D3CF" opacity="0.45" />
          <path d="M1015 85h14v14h14v14h-14v14h-14v-14h-14v-14h14z" fill="#F0605D" />
          <path d="M0 280 Q420 265 890 285" fill="none" stroke="#22D3CF" strokeWidth="3" strokeDasharray="16 14" />
        </svg>

        <div className="relative mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 sm:flex-row sm:items-center">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal">
              Simulated Mumbai Emergency Prototype
            </p>
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Every minute matters.
            </h2>
            <p className="text-base text-white/80">
              Help the ambulance reach the hospital that&apos;s ready.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/crew/new-emergency"
              className="inline-flex items-center gap-2 rounded-xl bg-teal px-6 py-3.5 text-sm font-semibold text-navy shadow-sm transition hover:opacity-90"
            >
              Explore Golden Hour
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center rounded-xl border border-white/25 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Switch Roles
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
