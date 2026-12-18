import { ShieldCheck } from 'lucide-react';
import ConfidenceBar from './ConfidenceBar.jsx';

export default function PlanBPanel({ planB }) {
  if (!planB) return null;

  const readyPct = Math.round((planB.p ?? 0) * 100);

  return (
    <div className="rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-4 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#E8590C]" />
          <span className="text-xs font-semibold uppercase tracking-wide text-[#E8590C]">
            Plan B — Ready before Plan A says no
          </span>
        </div>
        <span className="text-xs font-semibold text-[#171717]">
          {planB.expectedMinutes} min expected
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h4 className="font-display text-base font-semibold text-[#171717]">{planB.name}</h4>
          <p className="text-xs text-[#65615B]">
            {planB.area} · ETA {planB.etaP80} min · {readyPct}% ready
          </p>
        </div>
      </div>

      <div className="mt-3">
        <ConfidenceBar
          confidence={planB.confidence}
          state={planB.state}
          ageMin={planB.ageMin}
        />
      </div>
    </div>
  );
}
