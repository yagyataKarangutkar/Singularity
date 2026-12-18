import { useEffect, useState } from 'react';
import { Bell, CheckCircle2, PhoneCall, ShieldAlert } from 'lucide-react';

export default function NeverWaitsSection() {
  const [stageIndex, setStageIndex] = useState(0);

  // Sequences: 0 = Heads-up + moving, 1 = Ready response, 2 = Can't take + Plan B activated
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (prefersReducedMotion) return undefined;

    const timer = setInterval(() => {
      setStageIndex((prev) => (prev + 1) % 3);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const progressX = stageIndex === 0 ? 110 : stageIndex === 1 ? 235 : 340;

  return (
    <section className="gh-reveal bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 space-y-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl space-y-3">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-brand">
              <Bell className="h-3.5 w-3.5" />
              Non-blocking pre-alerts
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              The ambulance keeps moving.
            </h2>
            <p className="text-sm leading-relaxed text-navy/70">
              Hospitals respond while the ambulance keeps moving. Ready confirms the team; Can&apos;t take flips immediately to Plan B; 90 seconds of silence triggers a simulated IVR call.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { idx: 0, label: '1. Heads-up en route' },
              { idx: 1, label: '2. Ready' },
              { idx: 2, label: "3. Can't take → Plan B" },
            ].map((item) => (
              <button
                key={item.idx}
                type="button"
                onClick={() => setStageIndex(item.idx)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  stageIndex === item.idx
                    ? item.idx === 2
                      ? 'bg-alert text-white'
                      : 'bg-brand text-white'
                    : 'bg-soft text-navy/70 hover:bg-brand/10'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Large visual road + hospital pre-alert sequence */}
        <div className="overflow-hidden rounded-2xl border border-navy/10 bg-soft text-navy shadow-card">
          <svg
            viewBox="0 0 920 260"
            className="w-full"
            role="img"
            aria-label="Animated sequence of ambulance travelling along road while hospital responds to pre-alert"
          >
            <rect width="920" height="260" fill="#EAF2FC" />
            {/* Daylight city silhouette */}
            <g fill="#CBD8EC">
              <rect x="40" y="75" width="70" height="105" />
              <rect x="130" y="95" width="55" height="85" />
              <rect x="210" y="65" width="85" height="115" />
              <rect x="330" y="88" width="60" height="92" />
            </g>

            {/* Road */}
            <rect x="0" y="180" width="920" height="80" fill="#3B495E" />
            <line
              x1="20"
              y1="220"
              x2="900"
              y2="220"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeDasharray="24 18"
              opacity="0.85"
            />

            {/* Plan A Hospital (Chembur) */}
            <g transform="translate(650, 56)">
              <rect width="120" height="124" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              <rect width="120" height="14" rx="4" fill="#3765E0" />
              <rect x="42" y="82" width="36" height="42" fill={stageIndex === 2 ? '#F0605D' : '#22D3CF'} opacity="0.85" />
              <text x="60" y="38" textAnchor="middle" fontSize="10" fontWeight="700" fill="#020B22">
                Plan A · Chembur
              </text>
              <text x="60" y="54" textAnchor="middle" fontSize="9.5" fontWeight="600" fill={stageIndex === 2 ? '#F0605D' : '#16A34A'}>
                {stageIndex === 0 ? 'Pre-alert sent' : stageIndex === 1 ? 'Ready ✓' : "Can't take ✕"}
              </text>
            </g>

            {/* Plan B Hospital (Sion) */}
            <g transform="translate(790, 74)" opacity={stageIndex === 2 ? 1 : 0.75}>
              <rect width="108" height="106" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              <rect width="108" height="12" rx="4" fill="#22D3CF" />
              <text x="54" y="36" textAnchor="middle" fontSize="10" fontWeight="700" fill="#020B22">
                Plan B · Sion
              </text>
              <text x="54" y="52" textAnchor="middle" fontSize="9" fontWeight="600" fill="#3765E0">
                {stageIndex === 2 ? 'Stage-2 active!' : 'Standby backup'}
              </text>
            </g>

            {/* Signal wave from moving ambulance to hospital */}
            <path
              d={`M ${progressX + 90} 150 Q 490 60 650 96`}
              fill="none"
              stroke={stageIndex === 2 ? '#F0605D' : '#3765E0'}
              strokeWidth="2.5"
              strokeDasharray="6 6"
            />
            {stageIndex === 2 && (
              <path
                d={`M ${progressX + 90} 150 Q 560 32 790 105`}
                fill="none"
                stroke="#22D3CF"
                strokeWidth="3"
              />
            )}

            {/* Moving Ambulance */}
            <g
              transform={`translate(${progressX}, 136)`}
              style={{ transition: 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            >
              <rect x="0" y="10" width="96" height="46" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              <path d="M96 22h26l14 14v20H96z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
              <rect x="0" y="36" width="136" height="8" fill="#3765E0" />
              <rect x="42" y="4" width="18" height="6" rx="2" fill="#F0605D" />
              <circle cx="28" cy="58" r="10" fill="#020B22" stroke="#CBD5E1" strokeWidth="2" />
              <circle cx="110" cy="58" r="10" fill="#020B22" stroke="#CBD5E1" strokeWidth="2" />
            </g>
          </svg>

          {/* Status footer strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-navy/10 bg-white px-6 py-4 text-xs">
            <div className="flex items-center gap-2.5">
              {stageIndex === 0 && (
                <>
                  <PhoneCall className="h-4 w-4 text-brand" />
                  <span>Stage-1 Heads-up delivered · 90s simulated IVR fallback armed while moving</span>
                </>
              )}
              {stageIndex === 1 && (
                <>
                  <CheckCircle2 className="h-4 w-4 text-ok" />
                  <span>Hospital tapped Ready · ED cath lab team preparing before arrival</span>
                </>
              )}
              {stageIndex === 2 && (
                <>
                  <ShieldAlert className="h-4 w-4 text-alert" />
                  <span>Plan A tapped Can&apos;t take · 1-tap switch activates Plan B with Stage-2 ATMIST</span>
                </>
              )}
            </div>
            <span className="font-semibold text-brand">Simulated pre-alert flow</span>
          </div>
        </div>
      </div>
    </section>
  );
}
