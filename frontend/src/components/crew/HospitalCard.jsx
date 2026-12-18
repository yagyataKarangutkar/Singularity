import { useState } from 'react';
import { CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import ConfidenceBar from './ConfidenceBar.jsx';

const OVERRIDE_REASONS = [
  { code: 'closer_hospital', label: 'Closer hospital preferred' },
  { code: 'crew_judgment', label: 'Clinical / crew judgment' },
  { code: 'patient_request', label: 'Patient / family request' },
  { code: 'road_blocked', label: 'Route or road blocked' },
];

export default function HospitalCard({
  hospital,
  isPlanA = false,
  isNearest = false,
  stabiliseMode = false,
  onConfirmAndAlert,
  onOverride,
}) {
  const [showOverride, setShowOverride] = useState(false);
  const [reasonCode, setReasonCode] = useState(OVERRIDE_REASONS[0].code);

  const readyPct = Math.round((hospital.p ?? 0) * 100);

  const handleOverrideSubmit = () => {
    onOverride?.(hospital.hospitalId, reasonCode);
    setShowOverride(false);
  };

  return (
    <div
      className={`rounded-2xl bg-[#FFFCF7] p-5 shadow-[0_6px_20px_rgba(23,23,23,0.04)] transition ${
        isPlanA
          ? 'border border-[#E8590C] ring-1 ring-[#E8590C]'
          : 'border border-[#DDD5CA]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#EAE4DA] px-2 text-xs font-bold text-[#171717]">
              #{hospital.rank}
            </span>
            {isPlanA && (
              <span className="rounded-full bg-[#F8E5D9] px-2.5 py-0.5 text-xs font-semibold text-[#E8590C]">
                Plan A
              </span>
            )}
            {isNearest && (
              <span className="rounded-full bg-[#EAE4DA] px-2.5 py-0.5 text-xs font-medium text-[#65615B]">
                Nearest
              </span>
            )}
            {hospital.floodDelayMin > 0 && (
              <span className="rounded-full bg-[#C18A45]/15 px-2.5 py-0.5 text-xs font-medium text-[#C18A45]">
                +{hospital.floodDelayMin} min flood delay
              </span>
            )}
          </div>

          <h3 className="font-display text-lg font-semibold text-[#171717]">{hospital.name}</h3>
          <p className="text-xs text-[#65615B]">{hospital.area}</p>
        </div>

        <div className="text-left sm:text-right">
          <div className="font-display text-3xl font-bold text-[#171717]">
            {hospital.expectedMinutes}
            <span className="ml-1 text-sm font-medium text-[#858078]">min</span>
          </div>
          <p className="text-xs text-[#65615B]">
            {stabiliseMode ? 'drive time to stabilise' : 'expected to treatment'}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#EAE4DA]/60 p-3 text-xs sm:grid-cols-3">
        <div className="flex items-center gap-1.5 text-[#171717]">
          <Clock className="h-3.5 w-3.5 text-[#E8590C]" />
          <span>ETA {hospital.etaP80} min</span>
        </div>
        <div className="flex items-center gap-1.5 text-[#171717]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#71836A]" />
          <span className="font-semibold text-[#171717]">{readyPct}% ready</span>
        </div>
        {!stabiliseMode && (
          <div className="col-span-2 text-[#65615B] sm:col-span-1">Door-to-care {hospital.d} min</div>
        )}
      </div>

      <div className="mt-4">
        <ConfidenceBar
          confidence={hospital.confidence}
          state={hospital.state}
          ageMin={hospital.ageMin}
        />
      </div>

      {hospital.reasons?.length > 0 && (
        <div className="mt-4 border-t border-[#DDD5CA] pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#858078]">
            Why this hospital
          </p>
          <ul className="mt-1.5 space-y-1 text-xs text-[#65615B]">
            {hospital.reasons.map((reason, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#E8590C]" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {isPlanA && onConfirmAndAlert && (
          <button
            type="button"
            onClick={onConfirmAndAlert}
            className="w-full rounded-xl bg-[#E8590C] px-4 py-2.5 text-sm font-semibold text-[#FFFCF7] shadow-sm transition hover:bg-[#C94C0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]/40 sm:w-auto"
          >
            Go to Plan A + send pre-alert
          </button>
        )}

        {onOverride && (
          <button
            type="button"
            onClick={() => setShowOverride((prev) => !prev)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#DDD5CA] bg-[#FFFCF7] px-3.5 py-2 text-xs font-medium text-[#171717] transition hover:bg-[#EAE4DA] sm:w-auto"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-[#65615B]" />
            {isPlanA ? 'Override' : 'Select as Plan A'}
          </button>
        )}
      </div>

      {showOverride && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#DDD5CA] bg-[#EAE4DA]/60 p-3">
          <select
            value={reasonCode}
            onChange={(e) => setReasonCode(e.target.value)}
            aria-label="Override reason"
            className="w-full min-w-0 rounded-lg border border-[#DDD5CA] bg-[#FFFCF7] px-2.5 py-1.5 text-xs text-[#171717] sm:w-auto"
          >
            {OVERRIDE_REASONS.map((r) => (
              <option key={r.code} value={r.code}>
                {r.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleOverrideSubmit}
            className="rounded-lg bg-[#E8590C] px-3 py-1.5 text-xs font-semibold text-[#FFFCF7] hover:bg-[#C94C0B]"
          >
            Confirm override
          </button>
          <button
            type="button"
            onClick={() => setShowOverride(false)}
            className="rounded-lg px-2.5 py-1.5 text-xs text-[#65615B] hover:text-[#171717]"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
