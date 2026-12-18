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
      <div className="rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-8 text-center shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
        <h1 className="font-display text-xl font-bold text-[#171717]">No active case to hand over</h1>
        <p className="mt-2 text-sm text-[#65615B]">
          Start a new emergency first to run through routing and handover.
        </p>
        <Link
          to="/crew/new-emergency"
          className="mt-4 inline-block rounded-xl bg-[#E8590C] px-5 py-2.5 text-sm font-semibold text-[#FFFCF7] transition hover:bg-[#C94C0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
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
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
          Arrival Outcome
        </span>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#171717]">Patient Handover</h1>
        <p className="mt-1 text-sm text-[#65615B]">
          Record the arrival outcome so readiness priors update for future crews.
        </p>
      </div>

      {/* Case summary */}
      <section className="space-y-4 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-6 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
        <h2 className="font-display text-lg font-semibold text-[#171717]">Case summary</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-[#EAE4DA]/60 p-3.5">
            <p className="text-xs font-medium text-[#65615B]">Condition</p>
            <p className="mt-1 font-display text-sm font-bold text-[#171717]">
              {conditionCode.replace('_', ' ')}
              {emergency.unstable ? ' (Unstable)' : ''}
            </p>
          </div>
          <div className="rounded-xl bg-[#EAE4DA]/60 p-3.5">
            <p className="text-xs font-medium text-[#65615B]">Final destination</p>
            <p className="mt-1 font-display text-sm font-bold text-[#171717]">
              {finalHosp?.name || 'None'}
            </p>
          </div>
          <div className="rounded-xl bg-[#EAE4DA]/60 p-3.5">
            <p className="text-xs font-medium text-[#65615B]">Plan B backup</p>
            <p className="mt-1 font-display text-sm font-bold text-[#171717]">
              {backupHosp?.name || 'N/A'}
            </p>
          </div>
          <div className="rounded-xl bg-[#EAE4DA]/60 p-3.5">
            <p className="text-xs font-medium text-[#65615B]">Refusals / Overrides</p>
            <p className="mt-1 font-display text-sm font-bold text-[#171717]">
              {refusalCount} refusal(s) · {overrideLog.length} override(s)
            </p>
          </div>
        </div>

        {(outcomeLog.length > 0 || overrideLog.length > 0) && (
          <div className="space-y-1 border-t border-[#DDD5CA] pt-3 text-xs text-[#65615B]">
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
      <section className="space-y-4 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-6 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
        <h2 className="font-display text-lg font-semibold text-[#171717]">Log arrival outcome</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            disabled={handoverSubmitted}
            onClick={() => handleLog('accepted')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E8590C] px-4 py-3 text-sm font-semibold text-[#FFFCF7] shadow-sm transition hover:bg-[#C94C0B] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]/40"
          >
            <CheckCircle2 className="h-4 w-4" />
            Accepted on arrival
          </button>

          <button
            type="button"
            disabled={handoverSubmitted}
            onClick={() => handleLog('late')}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DDD5CA] bg-[#FFFCF7] px-4 py-3 text-sm font-semibold text-[#171717] transition hover:bg-[#EAE4DA] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C18A45]"
          >
            <Clock className="h-4 w-4 text-[#C18A45]" />
            Accepted late
          </button>

          <button
            type="button"
            disabled={handoverSubmitted}
            onClick={() => handleLog('refused')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B75B50] px-4 py-3 text-sm font-semibold text-[#FFFCF7] shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B75B50]"
          >
            <ShieldAlert className="h-4 w-4" />
            Refused
          </button>
        </div>

        {handoverSubmitted && latestHandoverEntry && (
          <div className="rounded-xl border border-[#71836A]/40 bg-[#71836A]/10 p-4 text-sm text-[#171717]">
            <p className="font-display font-semibold text-[#71836A]">
              Outcome logged — simulated learning updated readiness prior in store
            </p>
            <p className="mt-1 text-xs text-[#65615B]">
              {finalHosp?.name} ({conditionCode}) prior:{' '}
              <span className="font-semibold text-[#171717]">
                {Math.round(latestHandoverEntry.beforePrior * 100)}%
              </span>{' '}
              →{' '}
              <span className="font-semibold text-[#171717]">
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
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DDD5CA] bg-[#FFFCF7] px-5 py-2.5 text-sm font-semibold text-[#171717] shadow-[0_4px_12px_rgba(23,23,23,0.03)] transition hover:bg-[#EAE4DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C] sm:w-auto"
        >
          <RotateCcw className="h-4 w-4" />
          Start new demo
        </button>
      </div>
    </div>
  );
}
