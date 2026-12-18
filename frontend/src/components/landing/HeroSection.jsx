import { lazy, Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../../store/index.js';
import { buildCustomEmergency } from '../../utils/emergencyBuilder.js';
import SplitText from '../reactbits/SplitText.jsx';
import MagneticButton from '../reactbits/MagneticButton.jsx';

const LazyAmbulanceHeroScene = lazy(() => import('./AmbulanceHeroScene.jsx'));

export default function HeroSection({ scrollProgressRef }) {
  const navigate = useNavigate();
  const setEmergency = useStore((s) => s.setEmergency);

  const [formOpen, setFormOpen] = useState(false);
  const [condition, setCondition] = useState('STEMI');
  const [location, setLocation] = useState('Kurla (W)');
  const [timeOfDay, setTimeOfDay] = useState('19:00');
  const [formError, setFormError] = useState(null);

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (!el) return;
    if (window.__ghLenis) {
      window.__ghLenis.scrollTo(el, { offset: -72 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = buildCustomEmergency({
      conditionCode: condition,
      locationLabel: location,
      hour: timeOfDay,
      monsoon: true,
      unstable: false,
    });
    if (res.error) {
      setFormError(res.error);
      return;
    }
    setFormError(null);
    setEmergency(res.scenario);
    navigate('/crew/recommendations');
  };

  return (
    <section className="gh-hero-section relative flex min-h-[calc(100svh-72px)] w-full items-start overflow-hidden bg-[#F6F1EA] pb-56 pt-10 text-[#171717] sm:pb-64 sm:pt-14 lg:min-h-[calc(100svh-78px)] lg:items-center lg:py-20">
      {/* Seamless full-viewport warm-ivory daylight 3D ambulance arrival animation */}
      <Suspense fallback={<div className="absolute inset-0 bg-[#F6F1EA]" aria-hidden="true" />}>
        <LazyAmbulanceHeroScene scrollProgressRef={scrollProgressRef} />
      </Suspense>

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-5 sm:px-6 lg:px-8 xl:px-10">
        <div className="max-w-xl space-y-5 sm:space-y-6">
          <div className="gh-hero-fade inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#65615B] sm:text-xs sm:tracking-[0.14em]">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#E8590C]" />
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E8590C]" />
            <span>Mumbai, India · Emergency Response Prototype</span>
          </div>

          <h1 className="font-display text-[clamp(36px,9.2vw,82px)] font-bold uppercase leading-[0.95] tracking-[-0.03em] text-[#171717] lg:text-[clamp(52px,5.6vw,82px)]">
            <SplitText
              text={'WHEN EVERY\nSECOND COUNTS.'}
              highlightWord="SECOND"
              highlightClassName="text-[#E8590C]"
              stagger={0.07}
            />
          </h1>

          <p className="gh-hero-fade max-w-md text-lg leading-relaxed text-[#65615B] sm:text-xl">
            Real-time ambulance routing.
            <br />
            Smarter decisions. Safer lives.
          </p>

          {/* Balanced CTA hierarchy on light ivory canvas */}
          <div className="gh-hero-fade flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3">
            <MagneticButton
              type="button"
              onClick={() => navigate('/simulation')}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E8590C] px-6 py-3.5 text-sm font-semibold text-[#FFFCF7] shadow-[0_8px_20px_rgba(232,89,12,0.18)] transition hover:bg-[#C94C0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C] sm:w-auto"
            >
              <span>Explore Simulation</span>
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>

            <button
              type="button"
              onClick={scrollToHowItWorks}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#DDD5CA] bg-[#FFFCF7]/95 px-5 py-3 text-xs font-semibold text-[#171717] transition hover:bg-[#EAE4DA] sm:flex-none sm:px-6 sm:py-3.5 sm:text-sm"
            >
              Discover How It Works
            </button>

            <button
              type="button"
              onClick={() => setFormOpen((prev) => !prev)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DDD5CA] bg-[#FFFCF7]/90 px-4 py-3 text-xs font-semibold text-[#65615B] transition hover:border-[#171717]/40 hover:bg-[#EAE4DA]/70 hover:text-[#171717]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#E8590C]" />
              {formOpen ? 'Hide form' : 'Test live route'}
            </button>
          </div>

          {/* Expandable live dispatch input wired to buildCustomEmergency */}
          {formOpen && (
            <form
              onSubmit={handleSubmit}
              className="max-w-lg space-y-3 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-4 text-[#171717] shadow-[0_14px_34px_rgba(23,23,23,0.08)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E8590C]">
                  Simulated Dispatch Input
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setFormOpen(false);
                    setFormError(null);
                  }}
                  aria-label="Close emergency form"
                  className="rounded-md p-1 text-[#858078] hover:text-[#171717]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-12">
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  aria-label="Condition"
                  className="rounded-xl border border-[#DDD5CA] bg-[#F6F1EA] px-3 py-2.5 text-xs font-medium text-[#171717] focus:border-[#E8590C] focus:bg-[#FFFCF7] focus:outline-none sm:col-span-5"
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
                  placeholder="Kurla (W), BKC, Dadar..."
                  className="rounded-xl border border-[#DDD5CA] bg-[#F6F1EA] px-3 py-2.5 text-xs text-[#171717] placeholder:text-[#858078] focus:border-[#E8590C] focus:bg-[#FFFCF7] focus:outline-none sm:col-span-4"
                />
                <input
                  type="text"
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value)}
                  aria-label="Time of day"
                  placeholder="19:00"
                  className="rounded-xl border border-[#DDD5CA] bg-[#F6F1EA] px-3 py-2.5 text-xs text-[#171717] placeholder:text-[#858078] focus:border-[#E8590C] focus:bg-[#FFFCF7] focus:outline-none sm:col-span-3"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-[#B75B50]">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[#858078]">
                  Mumbai zones: Kurla (W), BKC, Sion Circle, Dadar
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E8590C] px-4 py-2 text-xs font-semibold text-[#FFFCF7] transition hover:bg-[#C94C0B]"
                >
                  Find hospital
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Restrained bottom-right simulated indicator over light 3D scene */}
      <div className="pointer-events-none absolute bottom-5 right-6 z-10 hidden sm:block lg:right-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#DDD5CA] bg-[#FFFCF7]/95 px-3.5 py-1.5 text-[11px] font-semibold text-[#171717] shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E8590C]" />
          Simulated 3D Scene · Plan B pre-computed
        </span>
      </div>
    </section>
  );
}
