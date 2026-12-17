export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-soft py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 space-y-14">
        <div className="gh-reveal max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">
            How it works
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            <span className="relative inline-block">
              <span className="absolute -left-2 top-1.5 h-3 w-3 rounded-full bg-alert/35" />
              <span className="relative">Three</span>
            </span>{' '}
            decisions. One better destination.
          </h2>
        </div>

        {/* Horizontal 3-stage storytelling progression */}
        <div className="gh-steps-wrap relative">
          <div
            className="gh-step-line pointer-events-none absolute left-8 right-8 top-24 hidden h-0.5 bg-gradient-to-r from-brand via-teal to-brand/40 lg:block"
            aria-hidden="true"
          />

          <div className="grid gap-10 lg:grid-cols-3">
            {/* Stage 1 — Filter */}
            <div className="gh-step-item space-y-5">
              <div className="overflow-hidden rounded-2xl border border-navy/10 bg-white p-4 shadow-card">
                <svg viewBox="0 0 320 150" className="w-full" aria-hidden="true">
                  <rect width="320" height="150" rx="10" fill="#F3F8FD" />
                  {/* 4 hospital rows -> 1 filtered out */}
                  <g transform="translate(18, 18)">
                    <rect width="128" height="22" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
                    <circle cx="14" cy="11" r="4" fill="#16A34A" />
                    <text x="26" y="15" fontSize="10" fontWeight="600" fill="#020B22">24×7 Cath Lab</text>
                  </g>
                  <g transform="translate(18, 48)">
                    <rect width="128" height="22" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
                    <circle cx="14" cy="11" r="4" fill="#16A34A" />
                    <text x="26" y="15" fontSize="10" fontWeight="600" fill="#020B22">CT + Thrombolysis</text>
                  </g>
                  <g transform="translate(18, 78)" opacity="0.45">
                    <rect width="128" height="22" rx="6" fill="#FEE2E2" stroke="#F0605D" />
                    <circle cx="14" cy="11" r="4" fill="#F0605D" />
                    <text x="26" y="15" fontSize="10" fontWeight="600" fill="#991B1B">No Cath Lab (out)</text>
                  </g>
                  <g transform="translate(18, 108)">
                    <rect width="128" height="22" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
                    <circle cx="14" cy="11" r="4" fill="#16A34A" />
                    <text x="26" y="15" fontSize="10" fontWeight="600" fill="#020B22">Neuro + OT</text>
                  </g>
                  {/* Funnel / gate arrow */}
                  <path d="M162 75 H198" stroke="#3765E0" strokeWidth="2.5" strokeLinecap="round" />
                  <polygon points="196,69 208,75 196,81" fill="#3765E0" />
                  <rect x="214" y="34" width="88" height="82" rx="12" fill="#3765E0" />
                  <text x="258" y="68" textAnchor="middle" fontSize="20" fontWeight="700" fill="#22D3CF">
                    7 / 10
                  </text>
                  <text x="258" y="88" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF">
                    Capable STEMI
                  </text>
                  <text x="258" y="102" textAnchor="middle" fontSize="9" fill="#DBEAFE">
                    Rules table v0.1
                  </text>
                </svg>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-brand">
                  Stage 1 — Filter
                </span>
                <h3 className="font-display text-xl font-bold text-navy">
                  Capability gate first
                </h3>
                <p className="text-sm text-navy/70">
                  Only hospitals with the required capabilities qualify.
                </p>
              </div>
            </div>

            {/* Stage 2 — Rank */}
            <div className="gh-step-item space-y-5">
              <div className="overflow-hidden rounded-2xl border border-navy/10 bg-white p-4 shadow-card">
                <svg viewBox="0 0 320 150" className="w-full" aria-hidden="true">
                  <rect width="320" height="150" rx="10" fill="#0B193B" />
                  {/* Changing route paths */}
                  <path d="M30 118 Q105 90 165 42" fill="none" stroke="#F5A524" strokeWidth="2.5" strokeDasharray="5 5" />
                  <path d="M30 118 Q140 120 265 46" fill="none" stroke="#22D3CF" strokeWidth="4" strokeLinecap="round" />
                  <circle cx="30" cy="118" r="6" fill="#22D3CF" />
                  <circle cx="165" cy="42" r="6" fill="#F5A524" />
                  <circle cx="265" cy="46" r="7" fill="#3765E0" stroke="#22D3CF" strokeWidth="2.5" />

                  {/* Expected-time comparison bars */}
                  <g transform="translate(135, 86)">
                    <rect width="166" height="48" rx="8" fill="#132654" />
                    <text x="10" y="19" fontSize="10" fontWeight="700" fill="#22D3CF">
                      B: 59.5 min E[T]
                    </text>
                    <rect x="10" y="25" width="112" height="5" rx="2.5" fill="#22D3CF" />
                    <text x="10" y="42" fontSize="9" fill="#CBD5E1">
                      A: 63.0 min · C: 65.7 min
                    </text>
                  </g>
                </svg>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-brand">
                  Stage 2 — Rank
                </span>
                <h3 className="font-display text-xl font-bold text-navy">
                  Lowest expected time wins
                </h3>
                <p className="text-sm text-navy/70">
                  Rank by expected time to definitive care.
                </p>
              </div>
            </div>

            {/* Stage 3 — Plan B */}
            <div className="gh-step-item space-y-5">
              <div className="overflow-hidden rounded-2xl border border-navy/10 bg-white p-4 shadow-card">
                <svg viewBox="0 0 320 150" className="w-full" aria-hidden="true">
                  <rect width="320" height="150" rx="10" fill="#F3F8FD" />
                  {/* Branching routes */}
                  <path d="M36 95 Q115 95 155 48 L255 42" fill="none" stroke="#3765E0" strokeWidth="4" strokeLinecap="round" />
                  <path d="M155 48 Q195 104 258 108" fill="none" stroke="#22D3CF" strokeWidth="3.5" strokeDasharray="7 6" strokeLinecap="round" />

                  <circle cx="36" cy="95" r="7" fill="#020B22" />
                  <circle cx="255" cy="42" r="8" fill="#3765E0" />
                  <circle cx="258" cy="108" r="8" fill="#22D3CF" />

                  <rect x="195" y="14" width="96" height="20" rx="10" fill="#3765E0" />
                  <text x="243" y="28" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#FFFFFF">
                    Plan A · Chembur
                  </text>

                  <rect x="188" y="120" width="110" height="20" rx="10" fill="#020B22" />
                  <text x="243" y="134" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#22D3CF">
                    Plan B · Sion ready
                  </text>
                </svg>
              </div>
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-brand">
                  Stage 3 — Plan B
                </span>
                <h3 className="font-display text-xl font-bold text-navy">
                  One-tap fallback ready
                </h3>
                <p className="text-sm text-navy/70">
                  A backup is ready before the first hospital declines.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
