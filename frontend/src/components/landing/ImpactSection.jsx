import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import simulationData from '../../data/simulation.json';
import SplitText from '../reactbits/SplitText.jsx';
import CountUp from '../reactbits/CountUp.jsx';
import SimulatedBadge from '../shared/SimulatedBadge.jsx';

export default function ImpactSection() {
  const { label, note, runs, nearest, ours } = simulationData;
  const avgSaved = nearest.avgMinToDefinitive - ours.avgMinToDefinitive;
  const transferDelta = Math.round(
    ((nearest.secondTransferPct - ours.secondTransferPct) / nearest.secondTransferPct) * 100
  );

  return (
    <section className="border-t border-[#DDD5CA] bg-[#FFFCF7] py-24 text-[#171717] sm:py-32">
      <div className="mx-auto max-w-6xl space-y-16 px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
                {label} · {runs} Synthetic Runs
              </span>
              <SimulatedBadge />
            </div>

            <h2 className="font-display text-[clamp(40px,5.2vw,72px)] font-bold uppercase leading-[0.96] tracking-[-0.03em] text-[#171717]">
              <SplitText text={'EVERY MINUTE\nMATTERS.'} triggerOnScroll stagger={0.06} />
            </h2>
          </div>

          <div className="max-w-sm space-y-3">
            <p className="text-xs leading-relaxed text-[#65615B]">
              {note}. Values below compare nearest-hospital routing against expected-time routing across simulated monsoon-evening runs.
            </p>
            <Link
              to="/simulation"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#E8590C] transition hover:text-[#C94C0B] hover:underline"
            >
              Inspect Simulation Charts
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Thin editorial dividers — warm white surface */}
        <div className="gh-stagger-group grid divide-y divide-[#DDD5CA] border-y border-[#DDD5CA] md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="gh-stagger-item py-8 md:pr-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#858078]">
              Average Time Saved (Simulated)
            </p>
            <p className="mt-3 font-display text-5xl font-bold tracking-tight text-[#E8590C] sm:text-6xl">
              -<CountUp to={avgSaved} duration={1100} /> min
            </p>
            <p className="mt-3 text-sm text-[#65615B]">
              {nearest.avgMinToDefinitive} min (nearest) → {ours.avgMinToDefinitive} min (Golden Hour) to definitive care.
            </p>
          </div>

          <div className="gh-stagger-item py-8 md:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#858078]">
              Second-Transfer Reduction (Simulated)
            </p>
            <p className="mt-3 font-display text-5xl font-bold tracking-tight text-[#171717] sm:text-6xl">
              <CountUp
                from={nearest.secondTransferPct}
                to={ours.secondTransferPct}
                suffix="%"
                duration={1200}
              />
            </p>
            <p className="mt-3 text-sm text-[#65615B]">
              Down from {nearest.secondTransferPct}% ({transferDelta}% relative drop in post-arrival refusals).
            </p>
          </div>

          <div className="gh-stagger-item py-8 md:pl-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#858078]">
              Backup Switching
            </p>
            <p className="mt-3 font-display text-5xl font-bold tracking-tight text-[#171717] sm:text-6xl">
              <CountUp from={0} to={1} duration={600} /> tap
            </p>
            <p className="mt-3 text-sm text-[#65615B]">
              Switch from Plan A to pre-computed Plan B and fire Stage-2 pre-alert immediately.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
