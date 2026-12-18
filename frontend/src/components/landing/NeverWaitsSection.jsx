import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Check, CheckCircle2, PhoneCall, Route, ShieldAlert } from 'lucide-react';
import sealinkPhoto from '../../assets/ambulance-sealink.webp';
import hospitalEdPhoto from '../../assets/hospital-ed-ready.jpg';
import mumbaiRoadPhoto from '../../assets/mumbai-road-backup.jpg';
import hospitalsData from '../../data/hospitals.json';
import { useStore } from '../../store/index.js';
import AnimatedContent from '../reactbits/AnimatedContent.jsx';
import BlurText from '../reactbits/BlurText.jsx';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LazyPlanBRealRouteCard = lazy(() => import('./PlanBRealRouteCard.jsx'));

const STAGES = [
  {
    id: 'stage-01',
    num: '01',
    counter: '01 / 03',
    shortLabel: '01 — HEADS-UP',
    headlineLines: ['HEADS-UP', 'EN ROUTE.'],
    copy: 'The journey begins. Patient condition and estimated arrival information reach the hospital while the ambulance keeps moving.',
    statusText: 'PRE-ALERT SENT',
    caption: 'Bandra–Worli Sea Link · Stage-1 en route telemetry',
    ctaTo: '/crew/navigation',
    ctaLabel: 'Open Crew Navigation',
    image: sealinkPhoto,
    imageAlt: 'Mumbai ambulance travelling across Bandra-Worli Sea Link with emergency beacons illuminated',
    imageWidth: 759,
    imageHeight: 324,
    Icon: PhoneCall,
  },
  {
    id: 'stage-02',
    num: '02',
    counter: '02 / 03',
    shortLabel: '02 — READY',
    headlineLines: ['THE HOSPITAL', 'GETS READY.'],
    copy: 'The receiving team confirms its readiness before the ambulance arrives. Treatment preparation begins without delaying the journey.',
    statusText: 'HOSPITAL READY',
    caption: 'Emergency resuscitation bay · Clinicians prepping pre-arrival',
    ctaTo: '/hospital/dashboard',
    ctaLabel: 'Open Hospital ED Beacon',
    image: hospitalEdPhoto,
    imageAlt: 'Emergency department medical team preparing trauma bay and cardiac monitor before ambulance arrival',
    imageWidth: 1408,
    imageHeight: 792,
    Icon: CheckCircle2,
  },
  {
    id: 'stage-03',
    num: '03',
    counter: '03 / 03',
    shortLabel: '03 — PLAN B',
    headlineLines: ['A BACKUP IS', 'ALWAYS READY.'],
    copy: 'If Plan A declines, the pre-computed Plan B is ready. The crew can switch destinations in one step.',
    statusText: 'PLAN B READY',
    caption: 'Mumbai arterial interchange · Plan B OSRM alternative pre-computed',
    ctaTo: '/crew/recommendations',
    ctaLabel: 'Inspect Plan A / Plan B Ranking',
    image: mumbaiRoadPhoto,
    imageAlt: 'Ambulance driving along Mumbai arterial flyover toward illuminated urban hospital with branching ramp',
    imageWidth: 1408,
    imageHeight: 792,
    Icon: ShieldAlert,
  },
];

function findHospitalName(hospitalId, fallback) {
  if (!hospitalId) return fallback;
  const found = (hospitalsData.hospitals || []).find((h) => h.id === hospitalId);
  return found ? found.name : fallback;
}

export default function NeverWaitsSection() {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const progressFillRef = useRef(null);
  const stRef = useRef(null);

  const emergency = useStore((s) => s.emergency);
  const storeAlert = useStore((s) => s.alert);
  const planAId = useStore((s) => s.planAId);
  const planBId = useStore((s) => s.planBId);

  const [scrollStage, setScrollStage] = useState(0);
  const [reducedDesktopStage, setReducedDesktopStage] = useState(0);
  const [isDesktopViewport, setIsDesktopViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [routeMeta, setRouteMeta] = useState({
    planAArea: 'Chembur',
    planBArea: 'Sion',
    planBDistanceKm: null,
    planBMinutes: null,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsDesktopViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const handleRouteMeta = useCallback((meta) => {
    if (meta) setRouteMeta(meta);
  }, []);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

  // Map live Zustand store status accurately (never fabricate accepted/declined states)
  const liveAlertSummary = useMemo(() => {
    const status = storeAlert?.status || 'idle';
    const planAName = findHospitalName(planAId, 'Chembur Heart & Vascular Centre (sim)');
    const planBName = findHospitalName(planBId, 'Sion Trauma & Cardiac Institute (sim)');

    if (!emergency || status === 'idle') {
      return {
        isLiveIncident: false,
        badge: 'Scroll sequence · Illustrative pre-alert walkthrough',
        planAName,
        planBName,
        origin: [19.0728, 72.8826],
        routePlanAId: 'h_kurla_b',
        routePlanBId: 'h_sion_d',
      };
    }

    const statusLabel =
      status === 'accepted'
        ? 'Live sim: Hospital confirmed ready'
        : status === 'declined'
          ? 'Live sim: Plan A declined · Plan B activated'
          : status === 'silent'
            ? 'Live sim: 90s silence · IVR fallback'
            : 'Live sim: Stage-1 pre-alert active';

    return {
      isLiveIncident: true,
      badge: `${emergency.conditionCode} · ${statusLabel}`,
      planAName,
      planBName,
      origin: emergency.location ? [emergency.location.lat, emergency.location.lng] : [19.0728, 72.8826],
      routePlanAId: planAId || 'h_kurla_b',
      routePlanBId: planBId || 'h_sion_d',
    };
  }, [emergency, storeAlert?.status, planAId, planBId]);

  // Sync reduced-motion fallback selector with active store state when emergency runs
  useEffect(() => {
    if (storeAlert?.status === 'accepted') setReducedDesktopStage(1);
    else if (storeAlert?.status === 'declined' || storeAlert?.status === 'silent') setReducedDesktopStage(2);
    else if (storeAlert?.status === 'sent') setReducedDesktopStage(0);
  }, [storeAlert?.status]);

  const handleImageLoaded = useCallback(() => {
    ScrollTrigger.refresh();
  }, []);

  const jumpToStage = useCallback(
    (index) => {
      if (prefersReducedMotion) {
        setReducedDesktopStage(index);
        return;
      }
      const st = stRef.current;
      const labelName = STAGES[index]?.id;
      if (st && labelName) {
        const targetScroll = st.labelToScroll(labelName);
        if (typeof targetScroll === 'number' && !Number.isNaN(targetScroll)) {
          if (window.__ghLenis) {
            window.__ghLenis.scrollTo(targetScroll);
          } else {
            window.scrollTo({ top: targetScroll, behavior: 'smooth' });
          }
          return;
        }
      }
      setReducedDesktopStage(index);
    },
    [prefersReducedMotion]
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const pinEl = pinRef.current;
        if (!pinEl) return undefined;

        // Initial deterministic states before timeline scrub starts
        gsap.set('.nw-photo-layer-1', {
          clipPath: 'inset(0% 0% 0% 0% round 24px)',
          scale: 1.04,
          xPercent: 1.5,
          opacity: 1,
        });
        gsap.set('.nw-photo-layer-2', {
          clipPath: 'inset(0% 0% 0% 100% round 24px)',
          scale: 1.05,
          xPercent: 2.5,
          filter: 'blur(5px)',
          opacity: 1,
        });
        gsap.set('.nw-photo-layer-3', {
          clipPath: 'inset(100% 0% 0% 0% round 24px)',
          scale: 1.05,
          xPercent: 2,
          filter: 'blur(5px)',
          opacity: 1,
        });
        gsap.set('.nw-route-inset', { opacity: 0, y: 18 });

        gsap.set('.nw-copy-1', { opacity: 1, y: 0, filter: 'blur(0px)' });
        gsap.set('.nw-copy-2', { opacity: 0, y: 22, filter: 'blur(8px)' });
        gsap.set('.nw-copy-3', { opacity: 0, y: 22, filter: 'blur(6px)' });
        gsap.set('.nw-copy-3 .nw-stagger-line', { opacity: 0, y: 18 });
        gsap.set('.nw-stage-complete-pill', { scale: 0.96, opacity: 0.85 });

        if (progressFillRef.current) {
          gsap.set(progressFillRef.current, { scaleX: 0.08, transformOrigin: 'left center' });
        }

        // Subtle Stage 01 entrance as user approaches section before pin hits top
        gsap.from('.nw-photo-stage-entrance', {
          clipPath: 'inset(8% 4% 8% 4% round 24px)',
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'clipPath',
          scrollTrigger: {
            trigger: pinEl,
            start: 'top 76%',
            once: true,
          },
        });

        gsap.from('.nw-copy-1 .nw-headline-line', {
          yPercent: 45,
          opacity: 0,
          duration: 0.7,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: pinEl,
            start: 'top 76%',
            once: true,
          },
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinEl,
            start: 'top top',
            end: '+=270%',
            pin: true,
            pinSpacing: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: {
              snapTo: 'labelsDirectional',
              duration: { min: 0.25, max: 0.55 },
              delay: 0.08,
              ease: 'power2.inOut',
            },
            onUpdate: (self) => {
              const p = self.progress;
              const next = p < 0.28 ? 0 : p < 0.72 ? 1 : 2;
              setScrollStage((prev) => (prev === next ? prev : next));
            },
          },
        });

        stRef.current = tl.scrollTrigger;

        // Label 01: active at pin entry
        tl.addLabel('stage-01', 0);

        // Gentle Stage 01 breath before transitioning to Stage 02
        tl.to(
          '.nw-photo-layer-1',
          { scale: 1, xPercent: 0, duration: 0.35, ease: 'power1.out' },
          0
        );
        if (progressFillRef.current) {
          tl.to(
            progressFillRef.current,
            { scaleX: 0.26, duration: 0.35, ease: 'none' },
            0
          );
        }

        // Transition Stage 01 -> Stage 02 (0.35 .. 1.0)
        tl.to(
          '.nw-copy-1',
          { opacity: 0, y: -20, filter: 'blur(6px)', duration: 0.35, ease: 'power2.in' },
          0.35
        );
        tl.to(
          '.nw-photo-layer-1',
          { scale: 1.03, xPercent: -2, opacity: 0.32, duration: 0.55, ease: 'power2.inOut' },
          0.38
        );
        tl.to(
          '.nw-photo-layer-2',
          {
            clipPath: 'inset(0% 0% 0% 0% round 24px)',
            scale: 1,
            xPercent: 0,
            filter: 'blur(0px)',
            duration: 0.62,
            ease: 'power3.inOut',
          },
          0.38
        );
        tl.to(
          '.nw-copy-2',
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.45, ease: 'power2.out' },
          0.55
        );
        if (progressFillRef.current) {
          tl.to(
            progressFillRef.current,
            { scaleX: 0.55, duration: 0.65, ease: 'none' },
            0.35
          );
        }

        // Label 02
        tl.addLabel('stage-02', 1.02);

        // Hold slightly at Stage 02 before transitioning to Stage 03 (1.35 .. 2.0)
        tl.to(
          '.nw-copy-2',
          { opacity: 0, y: -20, filter: 'blur(6px)', duration: 0.35, ease: 'power2.in' },
          1.35
        );
        tl.to(
          '.nw-photo-layer-2',
          { scale: 1.03, xPercent: -2, opacity: 0.32, duration: 0.55, ease: 'power2.inOut' },
          1.38
        );
        tl.to(
          '.nw-photo-layer-3',
          {
            clipPath: 'inset(0% 0% 0% 0% round 24px)',
            scale: 1,
            xPercent: 0,
            filter: 'blur(0px)',
            duration: 0.62,
            ease: 'power3.inOut',
          },
          1.38
        );
        tl.to(
          '.nw-copy-3',
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.35, ease: 'power2.out' },
          1.52
        );
        tl.to(
          '.nw-copy-3 .nw-stagger-line',
          { opacity: 1, y: 0, stagger: 0.1, duration: 0.35, ease: 'power2.out' },
          1.54
        );
        tl.to(
          '.nw-route-inset',
          { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' },
          1.62
        );
        if (progressFillRef.current) {
          tl.to(
            progressFillRef.current,
            { scaleX: 1, duration: 0.65, ease: 'none' },
            1.35
          );
        }

        // Label 03
        tl.addLabel('stage-03', 2.02);

        // Final subtle completion settle before unpinning smoothly
        tl.to(
          '.nw-stage-complete-pill',
          { scale: 1, opacity: 1, duration: 0.3, ease: 'power2.out' },
          2.05
        );
        tl.to(
          '.nw-photo-layer-3',
          { scale: 1.015, duration: 0.35, ease: 'none' },
          2.05
        );

        return () => {
          stRef.current = null;
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [isDesktopViewport] }
  );

  const visibleDesktopStage = prefersReducedMotion ? reducedDesktopStage : scrollStage;

  return (
    <section
      ref={sectionRef}
      id="non-blocking-pre-alerts"
      aria-label="Three-stage non-blocking hospital pre-alert workflow"
      className="relative overflow-x-clip border-t border-[#DDD5CA] bg-[#EAE4DA] text-[#171717]"
    >
      {/* DESKTOP PINNED 100SVH EXPERIENCE (or click-switched static editorial layout under prefers-reduced-motion) */}
      <div className="hidden lg:block">
        <div
          ref={pinRef}
          className="relative flex min-h-[100svh] w-full flex-col justify-between bg-[#EAE4DA] px-6 pb-6 pt-[88px] xl:px-10 xl:pb-8 xl:pt-[92px]"
        >
          {/* Top editorial meta bar */}
          <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-4 border-b border-[#DDD5CA] pb-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-2 w-2 rounded-full bg-[#E8590C]" />
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E8590C]">
                Non-Blocking Pre-Alerts · Scroll Story
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-medium ${
                  liveAlertSummary.isLiveIncident
                    ? 'border-[#E8590C]/40 bg-[#F8E5D9] text-[#171717]'
                    : 'border-[#DDD5CA] bg-[#FFFCF7] text-[#65615B]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    liveAlertSummary.isLiveIncident ? 'bg-[#E8590C]' : 'bg-[#858078]'
                  }`}
                />
                {liveAlertSummary.badge}
              </span>
              <span className="font-display text-xs font-bold tracking-[0.14em] text-[#858078]">
                {STAGES[visibleDesktopStage].counter}
              </span>
            </div>
          </div>

          {/* Center 2-column cinematic composition */}
          <div className="mx-auto my-auto grid w-full max-w-[1400px] flex-1 items-center gap-10 py-6 lg:grid-cols-12 lg:gap-12">
            {/* Left column: synchronized narrative stages stacked in exact spatial box */}
            <div className="relative min-h-[340px] lg:col-span-5">
              {STAGES.map((stage, idx) => {
                const Icon = stage.Icon;
                const copyClass = `nw-copy-${idx + 1}`;
                const isInteractive = visibleDesktopStage === idx;
                const reducedHidden = prefersReducedMotion && reducedDesktopStage !== idx;

                return (
                  <div
                    key={stage.id}
                    className={`${copyClass} ${
                      idx === 0 ? 'relative' : 'absolute inset-0'
                    } flex flex-col justify-center space-y-6 ${
                      reducedHidden ? 'hidden' : ''
                    } ${isInteractive ? 'pointer-events-auto' : 'pointer-events-none'}`}
                    aria-hidden={!isInteractive}
                  >
                    <div className="nw-stagger-line flex items-center gap-3">
                      <span className="font-display text-sm font-bold tracking-[0.18em] text-[#E8590C]">
                        {stage.counter}
                      </span>
                      <span className="h-px w-8 bg-[#DDD5CA]" aria-hidden="true" />
                      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#858078]">
                        {stage.shortLabel}
                      </span>
                    </div>

                    <h2 className="font-display text-[clamp(40px,4.3vw,64px)] font-bold uppercase leading-[0.95] tracking-[-0.03em] text-[#171717]">
                      {stage.headlineLines.map((line) => (
                        <span key={line} className="block overflow-hidden">
                          <span className="nw-headline-line nw-stagger-line block">
                            {line}
                          </span>
                        </span>
                      ))}
                    </h2>

                    <p className="nw-stagger-line max-w-md text-base leading-relaxed text-[#65615B] xl:text-[17px]">
                      {stage.copy}
                    </p>

                    <div className="nw-stagger-line flex flex-wrap items-center gap-4 pt-1">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full bg-[#171717] px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#FFFCF7] ${
                          idx === 2 ? 'nw-stage-complete-pill' : ''
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 text-[#E8590C]" />
                        {stage.statusText}
                      </span>

                      <Link
                        to={stage.ctaTo}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#E8590C] transition hover:text-[#171717]"
                      >
                        {stage.ctaLabel}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {/* Concise Plan A -> Plan B telemetry context for Stage 03 */}
                    {idx === 2 && (
                      <div className="nw-stagger-line border-l-2 border-[#E8590C] pl-3.5 text-xs text-[#65615B]">
                        <p className="font-semibold text-[#171717]">
                          Plan A: {liveAlertSummary.planAName} → Plan B: {liveAlertSummary.planBName}
                        </p>
                        <p className="mt-0.5 text-[#858078]">
                          Actual OSRM street geometry calculated before dispatch departure.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right column: overlapping photographic stage layers occupying one clean frame */}
            <div className="lg:col-span-7">
              <div className="nw-photo-stage-entrance relative h-[52svh] max-h-[540px] min-h-[320px] w-full overflow-hidden rounded-[24px] border border-[#DDD5CA] bg-[#292825] shadow-[0_24px_56px_rgba(23,23,23,0.10)]">
                {STAGES.map((stage, idx) => {
                  const layerClass = `nw-photo-layer-${idx + 1}`;
                  const reducedHidden = prefersReducedMotion && reducedDesktopStage !== idx;

                  return (
                    <div
                      key={stage.id}
                      className={`${layerClass} absolute inset-0 h-full w-full overflow-hidden ${
                        reducedHidden ? 'hidden' : ''
                      }`}
                    >
                      <img
                        src={stage.image}
                        alt={stage.imageAlt}
                        width={stage.imageWidth}
                        height={stage.imageHeight}
                        onLoad={handleImageLoaded}
                        className="h-full w-full object-cover object-center"
                      />

                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(14,15,18,0.06) 45%, rgba(14,15,18,0.72) 100%)',
                        }}
                        aria-hidden="true"
                      />

                      {/* Clean editorial photo caption */}
                      <div
                        className={`pointer-events-none absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 ${
                          idx === 2 ? 'pr-[288px]' : ''
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#171717]/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FFFCF7]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#E8590C]" />
                            {stage.statusText}
                          </span>
                          <p className="text-xs font-medium text-[#FFFCF7]/90">
                            {stage.caption}
                          </p>
                        </div>
                      </div>

                      {/* Stage 03 subtle real OSRM Plan A / Plan B road-route inset */}
                      {idx === 2 && isDesktopViewport && (
                        <div className="nw-route-inset absolute bottom-4 right-4 z-10 w-[268px] overflow-hidden rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-2 shadow-2xl">
                          <div className="mb-1.5 flex items-center justify-between px-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#171717]">
                            <span className="inline-flex items-center gap-1">
                              <Route className="h-3 w-3 text-[#E8590C]" />
                              Plan B Route (OSRM)
                            </span>
                            <span className="text-[#E8590C]">
                              {routeMeta.planBMinutes
                                ? `${routeMeta.planBMinutes}m · ${routeMeta.planBDistanceKm} km`
                                : `${routeMeta.planAArea} → ${routeMeta.planBArea}`}
                            </span>
                          </div>
                          <div className="h-[132px] w-full">
                            <Suspense
                              fallback={
                                <div className="flex h-full w-full items-center justify-center rounded-xl bg-[#EAE5DE] text-[10px] text-[#8A8D93]">
                                  Loading OSRM streets...
                                </div>
                              }
                            >
                              <LazyPlanBRealRouteCard
                                origin={liveAlertSummary.origin}
                                planAId={liveAlertSummary.routePlanAId}
                                planBId={liveAlertSummary.routePlanBId}
                                visible={visibleDesktopStage === 2}
                                onMetaLoaded={handleRouteMeta}
                              />
                            </Suspense>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom 3-stage connected horizontal progress indicator */}
          <div className="mx-auto w-full max-w-[1400px] pt-2">
            <div className="relative h-[2px] w-full overflow-hidden bg-[#DDD5CA]">
              <div
                ref={progressFillRef}
                className="h-full w-full bg-[#E8590C]"
                style={
                  prefersReducedMotion
                    ? {
                        transform: `scaleX(${(reducedDesktopStage + 1) / 3})`,
                        transformOrigin: 'left center',
                      }
                    : undefined
                }
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-6">
              {STAGES.map((stage, idx) => {
                const isActive = visibleDesktopStage === idx;
                const isCompleted = visibleDesktopStage > idx;

                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => jumpToStage(idx)}
                    aria-current={isActive ? 'step' : undefined}
                    className="group flex items-center justify-between gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold transition-colors ${
                          isActive
                            ? 'border-[#E8590C] bg-[#E8590C] text-[#FFFCF7]'
                            : isCompleted
                              ? 'border-[#171717] bg-[#171717] text-[#FFFCF7]'
                              : 'border-[#858078]/55 bg-transparent text-[#858078] group-hover:border-[#171717]'
                        }`}
                      >
                        {isCompleted ? <Check className="h-3 w-3" /> : stage.num}
                      </span>

                      <span
                        className={`font-display text-xs font-bold uppercase tracking-[0.12em] transition-colors sm:text-sm ${
                          isActive
                            ? 'text-[#E8590C]'
                            : isCompleted
                              ? 'text-[#171717]'
                              : 'text-[#858078] group-hover:text-[#171717]'
                        }`}
                      >
                        {stage.shortLabel}
                      </span>
                    </div>

                    <span
                      className={`hidden text-[11px] font-medium xl:inline ${
                        isActive
                          ? 'text-[#171717]'
                          : isCompleted
                            ? 'text-[#65615B]'
                            : 'text-[#858078]/75'
                      }`}
                    >
                      {isActive ? 'Active' : isCompleted ? 'Completed' : 'Upcoming'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET SEQUENTIAL FALLBACK (< 1024px) — zero ScrollTrigger pinning */}
      <div className="mx-auto max-w-2xl space-y-12 px-5 py-16 lg:hidden">
        <div className="space-y-3 border-b border-[#DDD5CA] pb-6">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-[#E8590C]" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
              Non-Blocking Pre-Alerts
            </span>
          </div>
          <h2 className="font-display text-3xl font-bold uppercase leading-[0.98] tracking-[-0.02em] text-[#171717]">
            Three stages while moving.
          </h2>
          <p className="text-xs font-medium text-[#65615B]">{liveAlertSummary.badge}</p>
        </div>

        <div className="space-y-12">
          {STAGES.map((stage, idx) => {
            const Icon = stage.Icon;
            return (
              <AnimatedContent
                key={stage.id}
                distance={28}
                duration={0.65}
                className="space-y-4"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#DDD5CA] bg-[#292825]">
                  <img
                    src={stage.image}
                    alt={stage.imageAlt}
                    width={stage.imageWidth}
                    height={stage.imageHeight}
                    loading="lazy"
                    className="h-full w-full object-cover object-center"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171717]/65 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-[#171717]/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#FFFCF7]">
                    <Icon className="h-3 w-3 text-[#E8590C]" />
                    {stage.statusText}
                  </span>
                </div>

                {idx === 2 && !isDesktopViewport && (
                  <div className="overflow-hidden rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-2.5">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#171717]">
                      <span className="inline-flex items-center gap-1.5">
                        <Route className="h-3.5 w-3.5 text-[#E8590C]" />
                        Plan A → Plan B OSRM Route
                      </span>
                      <span className="text-[#E8590C]">
                        {routeMeta.planAArea} → {routeMeta.planBArea}
                      </span>
                    </div>
                    <div className="h-[160px] w-full">
                      <Suspense
                        fallback={
                          <div className="flex h-full w-full items-center justify-center rounded-xl bg-[#EAE4DA] text-xs text-[#65615B]">
                            Loading OSRM streets...
                          </div>
                        }
                      >
                        <LazyPlanBRealRouteCard
                          origin={liveAlertSummary.origin}
                          planAId={liveAlertSummary.routePlanAId}
                          planBId={liveAlertSummary.routePlanBId}
                          visible
                          onMetaLoaded={handleRouteMeta}
                        />
                      </Suspense>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-[0.14em] text-[#E8590C]">
                    <span>{stage.shortLabel}</span>
                    <span>{stage.counter}</span>
                  </div>
                  <BlurText triggerOnScroll={!prefersReducedMotion}>
                    <h3 className="font-display text-2xl font-bold uppercase leading-[1.0] tracking-[-0.02em] text-[#171717]">
                      {stage.headlineLines.join(' ')}
                    </h3>
                  </BlurText>
                  <p className="text-sm leading-relaxed text-[#65615B]">{stage.copy}</p>
                  <Link
                    to={stage.ctaTo}
                    className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold uppercase tracking-[0.1em] text-[#E8590C]"
                  >
                    {stage.ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </AnimatedContent>
            );
          })}
        </div>
      </div>
    </section>
  );
}
