import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Hospital, MapPin, Route, Zap, Clock } from 'lucide-react';
import aerialPhoto from '../../assets/how-it-works-aerial.webp';
import SplitText from '../reactbits/SplitText.jsx';
import CountUp from '../reactbits/CountUp.jsx';

const LazyHowItWorksMapCard = lazy(() => import('./HowItWorksMapCard.jsx'));

const STEPS = [
  {
    num: '01',
    title: 'Locate Incident',
    desc: 'Understand the emergency location and patient requirements.',
    Icon: MapPin,
  },
  {
    num: '02',
    title: 'Choose Best Route',
    desc: 'Compare hospital readiness, travel time and road conditions.',
    Icon: Route,
  },
  {
    num: '03',
    title: 'Reach Hospital',
    desc: 'Send pre-alerts and keep the backup destination ready.',
    Icon: Hospital,
  },
];

export default function HowItWorksSection() {
  const sectionRef = useRef(null);
  const [inView, setInView] = useState(false);
  const [routeDone, setRouteDone] = useState(false);
  const [routeMeta, setRouteMeta] = useState({ distanceKm: 5.2, minutes: 24 });

  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;
    if (reducedMotion) {
      setInView(true);
      setRouteDone(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  const handleMetaLoaded = useCallback((meta) => {
    if (meta?.minutes) setRouteMeta(meta);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="relative overflow-hidden border-t border-[#DDD5CA] bg-[#FFFCF7] px-5 py-24 text-[#171717] sm:py-32"
    >
      {/* Aerial Mumbai street photograph softly blended into warm off-white */}
      <img
        src={aerialPhoto}
        alt=""
        width={759}
        height={333}
        loading="lazy"
        aria-hidden="true"
        className="gh-parallax-img pointer-events-none absolute inset-0 h-full w-full object-cover object-right opacity-45"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,252,247,0.97) 0%, rgba(255,252,247,0.90) 48%, rgba(255,252,247,0.45) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-12 lg:gap-12">
        {/* Left editorial column */}
        <div className="space-y-8 lg:col-span-6">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
              How it works
            </p>
            <h2 className="font-display text-[clamp(36px,4.5vw,60px)] font-bold uppercase leading-[1.0] tracking-[-0.02em] text-[#171717]">
              <SplitText
                text={'THREE DECISIONS.\nONE BETTER DESTINATION.'}
                triggerOnScroll
                stagger={0.05}
              />
            </h2>
            <p className="max-w-md text-base leading-relaxed text-[#65615B] sm:text-lg">
              From incident to hospital, we find the safest, fastest and most reliable route.
            </p>
          </div>

          {/* Horizontal editorial process layout */}
          <div className="gh-stagger-group relative pt-2">
            <div
              className="gh-draw-line pointer-events-none absolute left-6 right-6 top-6 hidden h-px bg-[#DDD5CA] sm:block"
              aria-hidden="true"
            />
            <div className="grid gap-8 sm:grid-cols-3 sm:gap-6">
              {STEPS.map((step) => {
                const Icon = step.Icon;
                return (
                  <div key={step.num} className="gh-stagger-item relative space-y-2.5">
                    <div className="flex items-center gap-3">
                      <span className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD5CA] bg-[#F6F1EA] text-[#E8590C]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-display text-2xl font-bold tracking-tight text-[#858078]/65">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#171717]">
                      {step.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#65615B]">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right real Mumbai OSRM map visual */}
        <div className="lg:col-span-6">
          <div className="gh-clip-reveal relative h-[360px] w-full overflow-hidden rounded-[24px] border border-[#DDD5CA] bg-[#FFFCF7] shadow-[0_20px_50px_rgba(23,23,23,0.08)] sm:h-[420px]">
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center bg-[#EAE4DA] text-xs font-medium text-[#65615B]">
                  Loading OSRM Mumbai road network...
                </div>
              }
            >
              <LazyHowItWorksMapCard
                startDraw={inView}
                reducedMotion={Boolean(reducedMotion)}
                routeDone={routeDone}
                onRouteComplete={() => setRouteDone(true)}
                onMetaLoaded={handleMetaLoaded}
              />
            </Suspense>

            <div className="pointer-events-none absolute left-4 top-4 z-[500] inline-flex items-center gap-2 rounded-full border border-[#DDD5CA] bg-[#FFFCF7] px-3.5 py-2 text-xs font-semibold text-[#171717] shadow-sm">
              <Zap className="h-3.5 w-3.5 text-[#E8590C]" />
              <span>OSRM Road Route · {routeMeta.distanceKm} km</span>
            </div>

            <div className="pointer-events-none absolute bottom-4 right-4 z-[500] flex items-center gap-3 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] px-4 py-3 shadow-md">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F8E5D9]">
                <Clock className="h-4 w-4 text-[#E8590C]" />
              </div>
              <div className="leading-tight">
                <p className="font-display text-base font-bold text-[#171717]">
                  ~<CountUp to={routeMeta.minutes} duration={800} /> min
                </p>
                <p className="text-xs font-medium text-[#858078] line-through">63.0 min</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
