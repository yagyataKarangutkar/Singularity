import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, RotateCcw, ShieldAlert } from 'lucide-react';
import { useStore } from '../../store/index.js';
import { readinessP } from '../../engine/ranking.js';

export default function Handover() {
  const navigate = useNavigate();
  const emergency = useStore((s) => s.emergency);
  const ranking = useStore((s) => s.ranking);
  const readiness = useStore((s) => s.readiness);
  const planAId = useStore((s) => s.planAId);
  const planBId = useStore((s) => s.planBId);
  const refusalCount = useStore((s) => s.refusalCount);
  const overrideLog = useStore((s) => s.overrideLog);
  const outcomeLog = useStore((s) => s.outcomeLog);
  const handoverSubmitted = useStore((s) => s.handoverSubmitted);
  const logHandover = useStore((s) => s.logHandover);
  const resetDemo = useStore((s) => s.resetDemo);

  if (!emergency) {
    return (
      <div className="rounded-xl2 bg-white p-8 text-center shadow-card">
        <h1 className="font-display text-xl font-bold text-navy">No active case to hand over</h1>
        <p className="mt-2 text-sm text-navy/70">
          Start a new emergency first to run through routing and handover.
        </p>
        <Link
          to="/crew/new-emergency"
          className="mt-4 inline-block rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          Go to New Emergency
        </Link>
      </div>
    );
  }

  const finalHosp = ranking.find((h) => h.hospitalId === planAId) || ranking[0];
  const backupHosp = ranking.find((h) => h.hospitalId === planBId) || null;
  const conditionCode = emergency.conditionCode || 'STEMI';
  const currentRec = readiness[finalHosp?.hospitalId];
  const currentP = currentRec
    ? readinessP(currentRec, conditionCode).p
    : finalHosp?.p ?? 0.5;

  const latestHandoverEntry = [...outcomeLog]
    .reverse()
    .find((entry) => entry.hospitalId === finalHosp?.hospitalId && entry.simulatedLearning);

  const handleLog = (outcome) => {
    logHandover(outcome);
  };

  const handleReset = () => {
    resetDemo();
    navigate('/crew/new-emergency');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">
          <span className="relative inline-block">
            <span className="absolute -left-1.5 top-1 h-2.5 w-2.5 rounded-full bg-alert/30" />
            <span className="relative">Patient</span>
          </span>{' '}
          Handover
        </h1>
        <p className="mt-1 text-sm text-navy/70">
          Record the arrival outcome so readiness priors update for future crews.
        </p>
      </div>

      {/* Case summary */}
      <section className="rounded-xl2 bg-white p-6 shadow-card space-y-4">
        <h2 className="font-display text-lg font-semibold text-navy">Case summary</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-soft p-3.5">
            <p className="text-xs font-medium text-navy/60">Condition</p>
            <p className="mt-1 font-display text-sm font-bold text-navy">
              {conditionCode.replace('_', ' ')}
              {emergency.unstable ? ' (Unstable)' : ''}
            </p>
          </div>
          <div className="rounded-xl bg-soft p-3.5">
            <p className="text-xs font-medium text-navy/60">Final destination</p>
            <p className="mt-1 font-display text-sm font-bold text-navy">
              {finalHosp?.name || 'None'}
            </p>
          </div>
          <div className="rounded-xl bg-soft p-3.5">
            <p className="text-xs font-medium text-navy/60">Plan B backup</p>
            <p className="mt-1 font-display text-sm font-bold text-navy">
              {backupHosp?.name || 'N/A'}
            </p>
          </div>
          <div className="rounded-xl bg-soft p-3.5">
            <p className="text-xs font-medium text-navy/60">Refusals / Overrides</p>
            <p className="mt-1 font-display text-sm font-bold text-navy">
              {refusalCount} refusal(s) · {overrideLog.length} override(s)
            </p>
          </div>
        </div>

        {(outcomeLog.length > 0 || overrideLog.length > 0) && (
          <div className="border-t border-navy/10 pt-3 text-xs text-navy/70 space-y-1">
            {overrideLog.map((entry, idx) => (
              <p key={`ov-${idx}`}>
                Override: {entry.fromId} → {entry.toId} ({entry.reasonCode})
              </p>
            ))}
            {outcomeLog.map((entry, idx) => (
              <p key={`out-${idx}`}>
                Event logged: {entry.hospitalId} — {entry.outcome}
                {entry.reasonCode ? ` (${entry.reasonCode})` : ''}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* Outcome buttons */}
      <section className="rounded-xl2 bg-white p-6 shadow-card space-y-4">
        <h2 className="font-display text-lg font-semibold text-navy">Log arrival outcome</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            disabled={handoverSubmitted}
            onClick={() => handleLog('accepted')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal px-4 py-3 text-sm font-semibold text-navy shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
          >
            <CheckCircle2 className="h-4 w-4" />
            Accepted on arrival
          </button>

          <button
            type="button"
            disabled={handoverSubmitted}
            onClick={() => handleLog('late')}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-navy/15 bg-soft px-4 py-3 text-sm font-semibold text-navy transition hover:bg-brand/10 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Clock className="h-4 w-4 text-brand" />
            Accepted late
          </button>

          <button
            type="button"
            disabled={handoverSubmitted}
            onClick={() => handleLog('refused')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-alert px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-alert"
          >
            <ShieldAlert className="h-4 w-4" />
            Refused
          </button>
        </div>

        {handoverSubmitted && latestHandoverEntry && (
          <div className="rounded-xl border border-ok/30 bg-ok/5 p-4 text-sm text-navy">
            <p className="font-display font-semibold text-ok">
              Outcome logged — simulated learning updated readiness prior in store
            </p>
            <p className="mt-1 text-xs text-navy/75">
              {finalHosp?.name} ({conditionCode}) prior:{' '}
              <span className="font-semibold">
                {Math.round(latestHandoverEntry.beforePrior * 100)}%
              </span>{' '}
              →{' '}
              <span className="font-semibold">
                {Math.round(latestHandoverEntry.afterPrior * 100)}%
              </span>{' '}
              (effective readiness now {Math.round(currentP * 100)}%, rules-based prototype update)
            </p>
          </div>
        )}
      </section>

      <div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-xl border border-navy/20 bg-white px-5 py-2.5 text-sm font-semibold text-navy shadow-card transition hover:bg-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          <RotateCcw className="h-4 w-4" />
          Start new demo
        </button>
      </div>
    </div>
  );
}
