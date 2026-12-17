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
      className={`rounded-xl2 bg-white p-5 shadow-card transition ${
        isPlanA ? 'ring-2 ring-brand' : 'border border-navy/10'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-soft px-2 text-xs font-bold text-navy">
              #{hospital.rank}
            </span>
            {isPlanA && (
              <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand">
                Plan A
              </span>
            )}
            {isNearest && (
              <span className="rounded-full bg-navy/5 px-2.5 py-0.5 text-xs font-medium text-navy/70">
                Nearest
              </span>
            )}
            {hospital.floodDelayMin > 0 && (
              <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand">
                +{hospital.floodDelayMin} min flood delay
              </span>
            )}
          </div>

          <h3 className="font-display text-lg font-semibold text-navy">{hospital.name}</h3>
          <p className="text-xs text-navy/60">{hospital.area}</p>
        </div>

        <div className="text-right">
          <div className="font-display text-3xl font-bold text-navy">
            {hospital.expectedMinutes}
            <span className="ml-1 text-sm font-medium text-navy/60">min</span>
          </div>
          <p className="text-xs text-navy/60">
            {stabiliseMode ? 'drive time to stabilise' : 'expected to treatment'}
          </p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-soft p-3 text-xs sm:grid-cols-3">
        <div className="flex items-center gap-1.5 text-navy/80">
          <Clock className="h-3.5 w-3.5 text-brand" />
          <span>ETA {hospital.etaP80} min</span>
        </div>
        <div className="flex items-center gap-1.5 text-navy/80">
          <CheckCircle2 className="h-3.5 w-3.5 text-ok" />
          <span className="font-semibold text-navy">{readyPct}% ready</span>
        </div>
        {!stabiliseMode && (
          <div className="text-navy/70">Door-to-care {hospital.d} min</div>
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
        <div className="mt-4 border-t border-navy/10 pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-navy/50">
            Why this hospital
          </p>
          <ul className="mt-1.5 space-y-1 text-xs text-navy/80">
            {hospital.reasons.map((reason, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand" />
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
            className="rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-navy shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-teal/50"
          >
            Go to Plan A + send pre-alert
          </button>
        )}

        {onOverride && (
          <button
            type="button"
            onClick={() => setShowOverride((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-navy/15 bg-white px-3.5 py-2 text-xs font-medium text-navy/80 transition hover:bg-soft"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            {isPlanA ? 'Override' : 'Select as Plan A'}
          </button>
        )}
      </div>

      {showOverride && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-navy/10 bg-soft p-3">
          <select
            value={reasonCode}
            onChange={(e) => setReasonCode(e.target.value)}
            aria-label="Override reason"
            className="rounded-lg border border-navy/15 bg-white px-2.5 py-1.5 text-xs text-navy"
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
            className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
          >
            Confirm override
          </button>
          <button
            type="button"
            onClick={() => setShowOverride(false)}
            className="rounded-lg px-2.5 py-1.5 text-xs text-navy/60 hover:text-navy"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
