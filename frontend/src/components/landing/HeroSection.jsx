import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../../store/index.js';
import { buildCustomEmergency } from '../../utils/emergencyBuilder.js';
import SplitText from '../reactbits/SplitText.jsx';
import MagneticButton from '../reactbits/MagneticButton.jsx';
import AmbulanceHeroScene from './AmbulanceHeroScene.jsx';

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
      window.__ghLenis.scrollTo(el, { offset: -64 });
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
    <section className="gh-hero-section relative flex min-h-[94svh] w-full items-center overflow-hidden bg-[#0E0F12] pt-20 text-[#F6F1EA] lg:min-h-[100svh]">
      {/* Colour-matched 3D dusk ambulance arrival scene (with heroPhoto WebGL fallback) */}
      <AmbulanceHeroScene scrollProgressRef={scrollProgressRef} />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 py-16">
        <div className="max-w-2xl space-y-6">
          <h1 className="font-display text-[clamp(44px,6.4vw,86px)] font-bold uppercase leading-[0.96] tracking-[-0.03em] text-[#F6F1EA]">
            <SplitText
              text={'WHEN EVERY\nSECOND COUNTS.'}
              highlightWord="SECOND"
              highlightClassName="text-[#E8590C]"
              stagger={0.07}
            />
          </h1>

          <p className="gh-hero-fade max-w-md text-lg leading-relaxed text-[#EAE5DE]/90 sm:text-xl">
            Real-time ambulance routing.
            <br />
            Smarter decisions. Safer lives.
          </p>

          {/* Primary actions */}
          <div className="gh-hero-fade flex flex-wrap items-center gap-3 pt-2">
            <MagneticButton
              type="button"
              onClick={() => navigate('/simulation')}
              className="inline-flex items-center gap-2 rounded-full bg-[#F6F1EA] px-6 py-3.5 text-sm font-semibold text-[#0E0F12] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
            >
              <span>Explore Simulation</span>
              <ArrowRight className="h-4 w-4 text-[#E8590C]" />
            </MagneticButton>

            <button
              type="button"
              onClick={scrollToHowItWorks}
              className="inline-flex items-center gap-2 rounded-full border border-[#F6F1EA]/30 px-6 py-3.5 text-sm font-semibold text-[#F6F1EA] transition hover:border-[#F6F1EA] hover:bg-white/10"
            >
              Discover How It Works
            </button>

            <button
              type="button"
              onClick={() => setFormOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8590C]/60 bg-[#E8590C]/15 px-4 py-3 text-xs font-semibold text-[#F6F1EA] transition hover:bg-[#E8590C]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {formOpen ? 'Hide routing form' : 'Test live route'}
            </button>
          </div>

          {/* Expandable live emergency input wired to buildCustomEmergency */}
          {formOpen && (
            <form
              onSubmit={handleSubmit}
              className="max-w-lg rounded-2xl border border-white/15 bg-[#191A1D]/95 p-4 text-[#F6F1EA] shadow-2xl space-y-3"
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
                  className="rounded-md p-1 text-[#8A8D93] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-12">
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  aria-label="Condition"
                  className="rounded-xl border border-white/15 bg-[#0E0F12] px-3 py-2.5 text-xs font-medium text-[#F6F1EA] focus:border-[#E8590C] focus:outline-none sm:col-span-5"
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
                  className="rounded-xl border border-white/15 bg-[#0E0F12] px-3 py-2.5 text-xs text-[#F6F1EA] placeholder:text-[#8A8D93] focus:border-[#E8590C] focus:outline-none sm:col-span-4"
                />
                <input
                  type="text"
                  value={timeOfDay}
                  onChange={(e) => setTimeOfDay(e.target.value)}
                  aria-label="Time of day"
                  placeholder="19:00"
                  className="rounded-xl border border-white/15 bg-[#0E0F12] px-3 py-2.5 text-xs text-[#F6F1EA] placeholder:text-[#8A8D93] focus:border-[#E8590C] focus:outline-none sm:col-span-3"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-medium text-[#E8590C]">
                  {formError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-[#8A8D93]">
                  Mumbai zones: Kurla (W), BKC, Sion Circle, Dadar
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#E8590C] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                >
                  Find hospital
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          )}

          <div className="gh-hero-fade flex items-center gap-2 pt-4 text-xs font-medium text-[#EAE5DE]/80">
            <span className="inline-flex h-2 w-2 rounded-full bg-[#E8590C]" />
            <MapPin className="h-3.5 w-3.5 text-[#E8590C]" />
            <span>Mumbai, India · Emergency Response Prototype</span>
          </div>
        </div>
      </div>
    </section>
  );
}
