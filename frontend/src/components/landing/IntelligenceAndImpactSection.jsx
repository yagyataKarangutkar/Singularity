import simulationData from '../../data/simulation.json';

export default function IntelligenceAndImpactSection() {
  const avgSaved =
    simulationData.nearest.avgMinToDefinitive - simulationData.ours.avgMinToDefinitive;

  return (
    <section className="bg-soft py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 space-y-20">
        <div className="gh-reveal max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">
            Built for Mumbai&apos;s golden hour
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">
            <span className="relative inline-block">
              <span className="absolute -left-2 top-1.5 h-3 w-3 rounded-full bg-alert/35" />
              <span className="relative">More</span>
            </span>{' '}
            than distance. More than availability.
          </h2>
        </div>

        {/* 4 distinct alternating visual concepts (NOT 4 identical cards) */}
        <div className="gh-features-grid grid gap-10 lg:grid-cols-2">
          {/* 1. Decaying readiness confidence */}
          <div className="gh-feature-item grid items-center gap-6 border-t border-navy/10 pt-6 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <svg viewBox="0 0 220 130" className="w-full rounded-xl bg-white p-2 shadow-card" aria-hidden="true">
                <path d="M22 105 H200 M22 20 V105" stroke="#CBD5E1" strokeWidth="1.5" />
                <path
                  d="M24 26 Q75 34 115 62 T195 100"
                  fill="none"
                  stroke="#3765E0"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle cx="52" cy="33" r="5" fill="#16A34A" />
                <circle cx="122" cy="67" r="5" fill="#F5A524" />
                <circle cx="188" cy="99" r="5" fill="#F0605D" />
                <text x="40" y="22" fontSize="9" fontWeight="700" fill="#16A34A">20m fresh</text>
                <text x="102" y="54" fontSize="9" fontWeight="700" fill="#F5A524">120m stale</text>
                <text x="148" y="88" fontSize="9" fontWeight="700" fill="#F0605D">240m expired</text>
              </svg>
            </div>
            <div className="space-y-1.5 sm:col-span-7">
              <span className="text-xs font-bold uppercase tracking-wider text-brand">
                01 · Readiness decay
              </span>
              <h3 className="font-display text-lg font-bold text-navy">
                Confidence decays over time
              </h3>
              <p className="text-xs leading-relaxed text-navy/70">
                Six beacon toggles decay exponentially (`exp(-age / 120)`) and expire after 240 minutes, falling back to baseline prior probability.
              </p>
            </div>
          </div>

          {/* 2. Flood-aware travel estimates */}
          <div className="gh-feature-item grid items-center gap-6 border-t border-navy/10 pt-6 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <svg viewBox="0 0 220 130" className="w-full rounded-xl bg-[#0A1838] p-2 shadow-card" aria-hidden="true">
                <path d="M20 96 Q90 88 125 56 T200 32" fill="none" stroke="#94A3B8" strokeWidth="10" strokeLinecap="round" opacity="0.35" />
                <path d="M75 82 Q105 70 132 52" fill="none" stroke="#3765E0" strokeWidth="14" strokeLinecap="round" opacity="0.7" />
                <path d="M20 96 Q90 88 125 56 T200 32" fill="none" stroke="#22D3CF" strokeWidth="3" strokeLinecap="round" />
                <rect x="34" y="18" width="142" height="24" rx="6" fill="#132654" />
                <text x="105" y="34" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#22D3CF">
                  ETA P80: 21 + 3 min flood
                </text>
              </svg>
            </div>
            <div className="space-y-1.5 sm:col-span-7">
              <span className="text-xs font-bold uppercase tracking-wider text-brand">
                02 · Monsoon &amp; blockage delays
              </span>
              <h3 className="font-display text-lg font-bold text-navy">
                Flood-aware travel estimates
              </h3>
              <p className="text-xs leading-relaxed text-navy/70">
                Active monsoon waterlogging and crew-reported road blockages add directly to each affected hospital&apos;s P80 drive time.
              </p>
            </div>
          </div>

          {/* 3. Pre-computed backup hospital */}
          <div className="gh-feature-item grid items-center gap-6 border-t border-navy/10 pt-6 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <svg viewBox="0 0 220 130" className="w-full rounded-xl bg-white p-2 shadow-card" aria-hidden="true">
                <path d="M32 65 H110 L176 34" fill="none" stroke="#3765E0" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M110 65 L176 96" fill="none" stroke="#22D3CF" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" />
                <circle cx="32" cy="65" r="6" fill="#020B22" />
                <circle cx="176" cy="34" r="7" fill="#3765E0" />
                <circle cx="176" cy="96" r="7" fill="#22D3CF" />
                <text x="148" y="22" fontSize="9" fontWeight="700" fill="#3765E0">Plan A</text>
                <text x="128" y="116" fontSize="9" fontWeight="700" fill="#020B22">b(h): R + 8 + 22</text>
              </svg>
            </div>
            <div className="space-y-1.5 sm:col-span-7">
              <span className="text-xs font-bold uppercase tracking-wider text-brand">
                03 · One-step lookahead
              </span>
              <h3 className="font-display text-lg font-bold text-navy">
                Pre-computed backup hospital
              </h3>
              <p className="text-xs leading-relaxed text-navy/70">
                `E[T_h]` prices in refusal penalty `R` plus transfer time to the best non-refused backup `b(h)` before departure.
              </p>
            </div>
          </div>

          {/* 4. Crew decision authority */}
          <div className="gh-feature-item grid items-center gap-6 border-t border-navy/10 pt-6 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <div className="flex h-[130px] flex-col justify-between rounded-xl bg-white p-3.5 shadow-card">
                <div className="flex items-center justify-between text-[10px] font-semibold text-navy/60">
                  <span>Rules advise</span>
                  <span className="rounded-full bg-teal/20 px-2 py-0.5 text-navy">Crew decides</span>
                </div>
                <div className="rounded-lg bg-soft px-2.5 py-1.5 text-[11px] font-semibold text-navy">
                  1-tap override · Reason logged
                </div>
                <div className="flex gap-1.5 text-[9.5px] font-medium text-navy/70">
                  <span className="rounded bg-soft px-2 py-1">Closer</span>
                  <span className="rounded bg-brand px-2 py-1 text-white">Judgment</span>
                  <span className="rounded bg-soft px-2 py-1">Blocked</span>
                </div>
              </div>
            </div>
            <div className="space-y-1.5 sm:col-span-7">
              <span className="text-xs font-bold uppercase tracking-wider text-brand">
                04 · Human-in-the-loop safety
              </span>
              <h3 className="font-display text-lg font-bold text-navy">
                Crew decision authority
              </h3>
              <p className="text-xs leading-relaxed text-navy/70">
                Unstable patients automatically override to the nearest stabilise-capable hospital, and crews can switch destinations in one tap with a reason code.
              </p>
            </div>
          </div>
        </div>

        {/* Simulated Impact Showcase */}
        <div className="gh-reveal rounded-2xl bg-brand p-7 text-white shadow-card sm:p-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-teal">
                {simulationData.label} · {simulationData.runs} synthetic runs
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold">
                Simulated monsoon-evening impact
              </h3>
            </div>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              Illustrative dummy data
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="border-t border-white/20 pt-4">
              <p className="font-display text-4xl font-bold text-teal">-{avgSaved} min</p>
              <p className="mt-1.5 text-sm text-white/90">
                Average time to definitive care ({simulationData.nearest.avgMinToDefinitive} →{' '}
                {simulationData.ours.avgMinToDefinitive} min)
              </p>
            </div>
            <div className="border-t border-white/20 pt-4">
              <p className="font-display text-4xl font-bold text-teal">
                {simulationData.nearest.secondTransferPct}% →{' '}
                {simulationData.ours.secondTransferPct}%
              </p>
              <p className="mt-1.5 text-sm text-white/90">
                Patients requiring a second transfer
              </p>
            </div>
            <div className="border-t border-white/20 pt-4">
              <p className="font-display text-4xl font-bold text-white">1 tap</p>
              <p className="mt-1.5 text-sm text-white/90">
                Switch from Plan A to pre-computed Plan B on refusal
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
