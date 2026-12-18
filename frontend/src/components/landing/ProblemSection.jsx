export default function ProblemSection() {
  return (
    <section className="gh-reveal bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 space-y-12">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">
              The problem with distance-only routing
            </p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
              <span className="relative inline-block">
                <span className="absolute -left-2 top-1.5 h-3 w-3 rounded-full bg-alert/35" />
                <span className="relative">The</span>
              </span>{' '}
              nearest hospital isn&apos;t always the right one.
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-navy/70 lg:col-span-5">
            &ldquo;A cardiac patient in Govandi is taken to a hospital whose ICU has been shut since February 2025.&rdquo; Static registries miss live readiness, causing costly second transfers.
          </p>
        </div>

        {/* Wide visual Mumbai urban route comparison */}
        <div className="relative overflow-hidden rounded-2xl border border-navy/10 bg-soft text-navy shadow-card">
          <div className="grid lg:grid-cols-12">
            {/* Large map-like illustration */}
            <div className="relative min-h-[300px] lg:col-span-8">
              <svg
                viewBox="0 0 760 360"
                className="h-full w-full object-cover"
                role="img"
                aria-label="Comparison map between nearest unconfirmed hospital A and confirmed hospital B"
              >
                <defs>
                  <linearGradient id="bgGrid" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#EFF6FF" />
                    <stop offset="100%" stopColor="#E0EEFC" />
                  </linearGradient>
                </defs>
                <rect width="760" height="360" fill="url(#bgGrid)" />

                {/* Subtle Mumbai urban road grid */}
                <g stroke="#BFDBFE" strokeWidth="2" opacity="0.9">
                  <path d="M40 90 H720 M40 185 H720 M40 275 H720" />
                  <path d="M130 25 V335 M295 25 V335 M475 25 V335 M635 25 V335" />
                  <path d="M90 320 L310 185 L520 95 L690 40" strokeWidth="3" />
                </g>

                {/* Flood zone along eastern stretch */}
                <path
                  d="M365 215 Q435 205 495 225"
                  fill="none"
                  stroke="#3765E0"
                  strokeWidth="14"
                  strokeLinecap="round"
                  opacity="0.28"
                />
                <text x="382" y="248" fill="#1E40AF" fontSize="11" fontWeight="600">
                  +3 min monsoon waterlogging (sim)
                </text>

                {/* Route to Nearest Hospital A (unconfirmed) */}
                <path
                  d="M150 245 Q225 180 285 110"
                  fill="none"
                  stroke="#F5A524"
                  strokeWidth="3.5"
                  strokeDasharray="7 7"
                />

                {/* Route to Hospital B (confirmed, Plan A) */}
                <path
                  d="M150 245 Q340 230 580 125"
                  fill="none"
                  stroke="#3765E0"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                {/* Shatabdi Govandi reference pin */}
                <g transform="translate(520, 280)">
                  <circle r="7" fill="#F0605D" opacity="0.25" />
                  <circle r="4" fill="#F0605D" />
                  <text x="12" y="4" fill="#B91C1C" fontSize="11" fontWeight="600">
                    Shatabdi, Govandi · ICU shut Feb 2025 (FPJ)
                  </text>
                </g>

                {/* Ambulance origin */}
                <g transform="translate(150, 245)">
                  <circle r="18" fill="#22D3CF" opacity="0.28" />
                  <circle r="8" fill="#22D3CF" stroke="#020B22" strokeWidth="2.5" />
                  <rect x="-48" y="18" width="96" height="22" rx="11" fill="#FFFFFF" stroke="#CBD5E1" />
                  <text x="0" y="33" textAnchor="middle" fill="#020B22" fontSize="11" fontWeight="600">
                    Kurla (W) · STEMI
                  </text>
                </g>

                {/* Hospital A node */}
                <g transform="translate(285, 110)">
                  <circle r="10" fill="#F5A524" stroke="#FFFFFF" strokeWidth="2.5" />
                  <rect x="-85" y="-58" width="170" height="42" rx="8" fill="#FFFFFF" stroke="#F5A524" strokeWidth="1.5" />
                  <text x="0" y="-40" textAnchor="middle" fill="#B45309" fontSize="11" fontWeight="700">
                    Hospital A · 12 min drive
                  </text>
                  <text x="0" y="-25" textAnchor="middle" fill="#334155" fontSize="10">
                    Cath lab unconfirmed · 63.0 min E[T]
                  </text>
                </g>

                {/* Hospital B node */}
                <g transform="translate(580, 125)">
                  <circle r="20" fill="#3765E0" opacity="0.18" />
                  <circle r="11" fill="#3765E0" stroke="#FFFFFF" strokeWidth="3" />
                  <rect x="-102" y="-62" width="196" height="44" rx="8" fill="#FFFFFF" stroke="#3765E0" strokeWidth="1.5" />
                  <text x="-4" y="-43" textAnchor="middle" fill="#3765E0" fontSize="11" fontWeight="700">
                    #1 Hospital B · 24 min drive
                  </text>
                  <text x="-4" y="-27" textAnchor="middle" fill="#020B22" fontSize="10">
                    Confirmed 20m ago · 59.5 min E[T]
                  </text>
                </g>
              </svg>
            </div>

            {/* Editorial side takeaway */}
            <div className="flex flex-col justify-between border-t border-navy/10 bg-white p-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:p-8">
              <div className="space-y-6">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stale">
                    Nearest ≠ Fastest
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <p className="font-display text-lg font-bold text-navy">Hospital A</p>
                    <p className="font-display text-2xl font-bold text-navy/65">63.0 min</p>
                  </div>
                  <p className="mt-1 text-xs text-navy/70">
                    12 min away, but 40% prior readiness + 60 min door-to-balloon raises refusal risk.
                  </p>
                </div>

                <div className="border-t border-navy/10 pt-5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-brand">
                    Lowest Expected Time
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <p className="font-display text-lg font-bold text-navy">Hospital B</p>
                    <p className="font-display text-2xl font-bold text-brand">59.5 min</p>
                  </div>
                  <p className="mt-1 text-xs text-navy/70">
                    Twice the drive (24 min incl. +3 min flood), but 90% ready with 35 min door-to-balloon.
                  </p>
                </div>
              </div>

              <p className="mt-6 border-t border-navy/10 pt-4 text-[11px] text-navy/55">
                Simulated Kurla STEMI scenario · Source: Free Press Journal (Shatabdi fact only).
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
