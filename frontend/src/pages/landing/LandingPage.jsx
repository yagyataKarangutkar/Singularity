import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { useStore } from '../../store/index.js';
import { buildCustomEmergency } from '../../utils/emergencyBuilder.js';
import { useLenisGsap } from '../../hooks/useLenisGsap.js';
import AmbulanceHeroScene from '../../components/landing/AmbulanceHeroScene.jsx';
import ProblemSection from '../../components/landing/ProblemSection.jsx';
import HowItWorksSection from '../../components/landing/HowItWorksSection.jsx';
import NeverWaitsSection from '../../components/landing/NeverWaitsSection.jsx';
import IntelligenceAndImpactSection from '../../components/landing/IntelligenceAndImpactSection.jsx';
import ScenariosAndFaqSection from '../../components/landing/ScenariosAndFaqSection.jsx';

export default function LandingPage() {
  const navigate = useNavigate();
  const setEmergency = useStore((s) => s.setEmergency);

  const rootRef = useRef(null);
  const heroScrollRef = useRef(0);

  const [formOpen, setFormOpen] = useState(false);
  const [condition, setCondition] = useState('STEMI');
  const [location, setLocation] = useState('Kurla (W)');
  const [timeOfDay, setTimeOfDay] = useState('19:00');
  const [formError, setFormError] = useState(null);

  useLenisGsap(rootRef, heroScrollRef);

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
      {/* FULL-SCREEN 3D HERO ENVIRONMENT (edge-to-edge, no boxed card) */}
      <section className="gh-hero-section relative flex min-h-[100svh] w-full items-center pt-16">
        <AmbulanceHeroScene scrollProgressRef={heroScrollRef} />

        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-12 sm:py-16">
          <div className="max-w-lg space-y-5 text-white">
            <p className="gh-hero-stagger text-[11px] font-semibold uppercase tracking-[0.18em] text-teal">
              Mumbai Emergency Routing · Simulated Prototype
            </p>

            <h1 className="gh-hero-stagger font-display text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
              Right hospital.
              <br />
              <span className="text-teal">Right time.</span>
            </h1>

            <p className="gh-hero-stagger font-display text-lg font-medium text-white/95 sm:text-xl">
              Not just the nearest. The one that&apos;s ready.
            </p>

            <p className="gh-hero-stagger text-sm leading-relaxed text-white/75">
              Capability, readiness and travel time — considered together.
            </p>

            {/* Primary CTA + expandable compact floating emergency form */}
            <div className="gh-hero-stagger pt-2">
              {!formOpen ? (
                <button
                  type="button"
                  onClick={() => setFormOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-teal px-6 py-3.5 text-sm font-semibold text-navy shadow-lg transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                >
                  Find a hospital
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <form
                  onSubmit={handleHeroSubmit}
                  className="max-w-md rounded-xl2 border border-white/15 bg-navy/85 p-3.5 text-white shadow-2xl backdrop-blur-md space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-teal">
                      Start simulated emergency
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setFormOpen(false);
                        setFormError(null);
                      }}
                      aria-label="Close emergency form"
                      className="rounded-lg p-1 text-white/60 hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-12">
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value)}
                      aria-label="Condition"
                      className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-2 text-xs font-medium text-white focus:border-teal focus:bg-navy focus:outline-none sm:col-span-5"
                    >
                      <option value="STEMI" className="text-navy">
                        Suspected STEMI
                      </option>
                      <option value="STROKE" className="text-navy">
                        Acute Stroke
                      </option>
                      <option value="HEAD_TRAUMA" className="text-navy">
                        Head Trauma
                      </option>
                    </select>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      aria-label="Location"
                      placeholder="Kurla (W), BKC, Dadar..."
                      className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-2 text-xs text-white placeholder:text-white/50 focus:border-teal focus:bg-navy focus:outline-none sm:col-span-4"
                    />
                    <input
                      type="text"
                      value={timeOfDay}
                      onChange={(e) => setTimeOfDay(e.target.value)}
                      aria-label="Time of day"
                      placeholder="19:00"
                      className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-2 text-xs text-white placeholder:text-white/50 focus:border-teal focus:bg-navy focus:outline-none sm:col-span-3"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs font-medium text-alert">
                      {formError}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] text-white/55">
                      Mumbai zones: Kurla (W), BKC, Sion Circle, Dadar
                    </span>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-teal px-4 py-2 text-xs font-semibold text-navy transition hover:opacity-90"
                    >
                      Find hospital
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Subtle bottom-right contextual indicator inside hero */}
        <div className="pointer-events-none absolute bottom-5 right-5 z-10 hidden items-center gap-2 rounded-full border border-white/15 bg-navy/65 px-3.5 py-1.5 text-[11px] font-medium text-white/85 backdrop-blur-sm sm:inline-flex">
          <span className="h-2 w-2 rounded-full bg-teal" />
          Simulated 3D Scene · Plan B pre-computed
        </div>
      </section>

      {/* STORYTELLING SECTIONS BELOW HERO */}
      <ProblemSection />
      <HowItWorksSection />
      <NeverWaitsSection />
      <IntelligenceAndImpactSection />
      <ScenariosAndFaqSection />
    </div>
  );
}
