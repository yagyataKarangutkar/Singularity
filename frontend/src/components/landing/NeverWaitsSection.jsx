import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, PhoneCall, ShieldAlert } from 'lucide-react';
import sealinkPhoto from '../../assets/ambulance-sealink.webp';
import SplitText from '../reactbits/SplitText.jsx';
import { useStore } from '../../store/index.js';

const PREALERT_TIMELINE = [
  {
    num: '01',
    key: 'sent',
    title: 'Heads-up en route',
    statusLabel: 'On Route · Pre-alert sent',
    detail: 'Stage-1 condition & ETA stream to the ED while the crew keeps driving.',
    icon: PhoneCall,
  },
  {
    num: '02',
    key: 'accepted',
    title: 'Hospital ready',
    statusLabel: 'Ready · Cath lab prepped',
    detail: 'Receiving team confirms readiness before arrival; zero dwell at the gate.',
    icon: CheckCircle2,
  },
  {
    num: '03',
    key: 'declined',
    title: 'Backup destination activated',
    statusLabel: "Can't take · Plan B live",
    detail: 'If Plan A declines, Stage-2 ATMIST switches to Plan B in one tap.',
    icon: ShieldAlert,
  },
];

export default function NeverWaitsSection() {
  const storeAlert = useStore((s) => s.alert);
  const [activeIdx, setActiveIdx] = useState(0);

  // Sync with live store alert if user has started an emergency; otherwise cycle subtly
  useEffect(() => {
    if (storeAlert?.status === 'accepted') {
      setActiveIdx(1);
      return undefined;
    }
    if (storeAlert?.status === 'declined') {
      setActiveIdx(2);
      return undefined;
    }
    if (storeAlert?.status === 'sent') {
      setActiveIdx(0);
      return undefined;
    }

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced) return undefined;

    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % 3);
    }, 3400);
    return () => clearInterval(timer);
  }, [storeAlert?.status]);

  const current = PREALERT_TIMELINE[activeIdx];
  const CurrentIcon = current.icon;

  return (
    <section className="relative overflow-hidden bg-[#EAE5DE] py-24 text-[#0E0F12] sm:py-32">
      <div className="mx-auto max-w-6xl px-5 space-y-12">
        {/* Large photographic feature banner with Bandra-Worli Sea Link ambulance */}
        <div className="gh-clip-reveal relative overflow-hidden rounded-[24px] border border-[#0E0F12]/10 bg-[#191A1D]">
          <img
            src={sealinkPhoto}
            alt="Ambulance driving across Bandra-Worli Sea Link in Mumbai"
            width={759}
            height={324}
            loading="lazy"
            className="gh-parallax-img h-[380px] w-full object-cover object-center sm:h-[440px]"
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(246,241,234,0.95) 0%, rgba(246,241,234,0.78) 42%, rgba(14,15,18,0.12) 100%)',
            }}
            aria-hidden="true"
          />

          <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
                Non-blocking pre-alerts
              </span>

              <div className="inline-flex items-center gap-2 rounded-full bg-[#0E0F12]/85 px-4 py-1.5 text-xs font-semibold text-[#F6F1EA] backdrop-blur-sm">
                <CurrentIcon className="h-3.5 w-3.5 text-[#E8590C]" />
                <span>{current.statusLabel}</span>
              </div>
            </div>

            <div className="max-w-lg space-y-4">
              <h2 className="font-display text-[clamp(36px,4.5vw,58px)] font-bold uppercase leading-[0.98] tracking-[-0.02em] text-[#0E0F12]">
                <SplitText
                  text={'THE AMBULANCE\nKEEPS MOVING.'}
                  triggerOnScroll
                  stagger={0.05}
                />
              </h2>
              <p className="text-base leading-relaxed text-[#191A1D]/80">
                Hospitals respond while the ambulance keeps moving. Decisions happen without delaying the journey.
              </p>
              <Link
                to="/crew/navigation"
                className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E8590C] hover:underline"
              >
                Open Crew Navigation
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Clean 3-stage horizontal timeline */}
        <div className="gh-stagger-group relative">
          <div className="gh-draw-line pointer-events-none mb-6 hidden h-px w-full bg-[#0E0F12]/15 md:block" />
          <div className="grid gap-6 md:grid-cols-3">
            {PREALERT_TIMELINE.map((stage, idx) => {
              const isActive = activeIdx === idx;
              return (
                <button
                  key={stage.num}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={`gh-stagger-item group border-t-2 pt-4 text-left transition ${
                    isActive
                      ? 'border-[#E8590C]'
                      : 'border-[#0E0F12]/15 hover:border-[#0E0F12]/40'
                  }`}
                >
                  <div className="flex items-baseline justify-between">
                    <span
                      className={`font-display text-sm font-bold uppercase tracking-wider ${
                        isActive ? 'text-[#E8590C]' : 'text-[#8A8D93]'
                      }`}
                    >
                      {stage.num} — {stage.title}
                    </span>
                    {isActive && (
                      <span className="h-2 w-2 rounded-full bg-[#E8590C]" />
                    )}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#191A1D]/75">
                    {stage.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
