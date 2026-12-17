import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Info, AlertCircle } from 'lucide-react';
import { useStore } from '../../store/index.js';
import HospitalCard from '../../components/crew/HospitalCard.jsx';
import PlanBPanel from '../../components/crew/PlanBPanel.jsx';

export default function Recommendations() {
  const navigate = useNavigate();
  const emergency = useStore((s) => s.emergency);
  const ranking = useStore((s) => s.ranking);
  const rankMode = useStore((s) => s.rankMode);
  const lowConfidence = useStore((s) => s.lowConfidence);
  const planAId = useStore((s) => s.planAId);
  const planBId = useStore((s) => s.planBId);
  const confirmPlanA = useStore((s) => s.confirmPlanA);
  const sendPreAlert = useStore((s) => s.sendPreAlert);
  const overrideDestination = useStore((s) => s.overrideDestination);

  if (!emergency) {
    return (
      <div className="rounded-xl2 bg-white p-8 text-center shadow-card">
        <h1 className="font-display text-xl font-bold text-navy">No active emergency</h1>
        <p className="mt-2 text-sm text-navy/70">
          Start a new emergency to see ranked hospital recommendations.
        </p>
        <Link
          to="/crew/new-emergency"
          className="mt-4 inline-block rounded-xl bg-teal px-5 py-2.5 text-sm font-semibold text-navy"
        >
          Go to New Emergency
        </Link>
      </div>
    );
  }

  const planA = ranking.find((h) => h.hospitalId === planAId) || ranking[0];
  const planB = ranking.find((h) => h.hospitalId === planBId) || null;
  const others = ranking.filter((h) => h.hospitalId !== planA?.hospitalId);

  const nearest =
    ranking.length > 0
      ? ranking.reduce((best, h) => (h.etaP80 < best.etaP80 ? h : best), ranking[0])
      : null;

  const showFasterCallout =
    rankMode === 'expected-time' &&
    planA &&
    nearest &&
    nearest.hospitalId !== planA.hospitalId;

  const timeSaved = showFasterCallout
    ? (nearest.expectedMinutes - planA.expectedMinutes).toFixed(1)
    : null;

  const handleConfirmAndAlert = () => {
    confirmPlanA();
    sendPreAlert(1);
    navigate('/crew/navigation');
  };

  const handleOverride = (hospitalId, reasonCode) => {
    overrideDestination(hospitalId, reasonCode);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/crew/new-emergency"
            className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Change emergency details
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold text-navy">
            Recommended Hospitals
          </h1>
          <p className="text-sm text-navy/70">{emergency.title}</p>
        </div>

        <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-card">
          {emergency.conditionCode.replace('_', ' ')} · {ranking.length} capable
        </span>
      </div>

      {rankMode === 'stabilise-nearest' && (
        <div className="flex items-start gap-3 rounded-xl2 border border-brand/30 bg-brand/10 p-4 text-sm text-navy">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <div>
            <p className="font-display font-semibold">
              Unstable patient: nearest hospital able to stabilise
            </p>
            <p className="mt-0.5 text-xs text-navy/75">
              Readiness weighting is bypassed; hospitals are sorted strictly by shortest drive time.
            </p>
          </div>
        </div>
      )}

      {lowConfidence && (
        <div className="flex items-start gap-3 rounded-xl2 border border-stale/40 bg-stale/10 p-4 text-sm text-navy">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-stale" />
          <div>
            <p className="font-display font-semibold">
              Low readiness confidence across top 3 hospitals
            </p>
            <p className="mt-0.5 text-xs text-navy/75">
              None of the top 3 options have recent confirmations. Review the top 3 confidence bars below before committing.
            </p>
          </div>
        </div>
      )}

      {showFasterCallout && (
        <div className="flex items-start gap-3 rounded-xl2 border border-brand/25 bg-white p-4 shadow-card">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <p className="text-sm text-navy">
            Nearest hospital is <span className="font-semibold">{nearest.name}</span> ({nearest.expectedMinutes} min expected).{' '}
            <span className="font-semibold text-brand">{planA.name}</span> is{' '}
            <span className="font-semibold">{timeSaved} min faster</span> in expected time to treatment.
          </p>
        </div>
      )}

      {planA && (
        <div className="space-y-3">
          <HospitalCard
            hospital={planA}
            isPlanA
            isNearest={nearest?.hospitalId === planA.hospitalId}
            stabiliseMode={rankMode === 'stabilise-nearest'}
            onConfirmAndAlert={handleConfirmAndAlert}
            onOverride={handleOverride}
          />
          <PlanBPanel planB={planB} />
        </div>
      )}

      {others.length > 0 && (
        <section className="space-y-3 pt-2">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-navy/60">
            Other ranked hospitals
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {others.map((hospital) => (
              <HospitalCard
                key={hospital.hospitalId}
                hospital={hospital}
                isPlanA={false}
                isNearest={nearest?.hospitalId === hospital.hospitalId}
                stabiliseMode={rankMode === 'stabilise-nearest'}
                onOverride={handleOverride}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
