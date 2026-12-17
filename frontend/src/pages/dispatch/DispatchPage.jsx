import { AlertTriangle, CheckCircle2, Radio } from 'lucide-react';
import { useStore } from '../../store/index.js';

export default function DispatchPage() {
  const incidents = useStore((s) => s.incidents);
  const emergency = useStore((s) => s.emergency);
  const ranking = useStore((s) => s.ranking);
  const planAId = useStore((s) => s.planAId);
  const refusalCount = useStore((s) => s.refusalCount);
  const alert = useStore((s) => s.alert);
  const dispatcherTakeover = useStore((s) => s.dispatcherTakeover);
  const incidentEvents = useStore((s) => s.incidentEvents);
  const takeoverDispatch = useStore((s) => s.takeoverDispatch);

  const takenOver = Boolean(dispatcherTakeover?.active);

  const planA = ranking.find((h) => h.hospitalId === planAId) || ranking[0];

  const liveRows = emergency
    ? [
        {
          id: 'demo_active',
          conditionCode: emergency.conditionCode,
          area: emergency.location?.label || 'Kurla',
          hospitalName: planA?.name || 'Routing...',
          etaMin: planA?.etaP80 ?? '--',
          status:
            takenOver
              ? 'Coordinator takeover active'
              : alert.status === 'accepted'
                ? 'Pre-alert accepted'
                : alert.status === 'declined'
                  ? 'Declined — switching'
                  : alert.status === 'silent'
                    ? 'No reply — simulated IVR fallback'
                    : alert.status === 'sent'
                      ? `Stage-${alert.stage} pre-alert sent`
                      : 'Active',
          refusals: refusalCount,
          isDemo: true,
        },
        ...incidents,
      ]
    : incidents;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">
            <span className="relative inline-block">
              <span className="absolute -left-1.5 top-1 h-2.5 w-2.5 rounded-full bg-alert/30" />
              <span className="relative">Dispatch</span>
            </span>{' '}
            Supervisor Feed
          </h1>
          <p className="mt-1 text-sm text-navy/70">
            Live overview of active ambulance routes and refusal escalations.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-card">
          <Radio className="h-3.5 w-3.5 text-brand" />
          {liveRows.length} active cases
        </span>
      </div>

      {refusalCount >= 2 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl2 border-2 border-alert bg-alert/10 p-4">
          <div className="flex items-center gap-3 text-navy">
            <AlertTriangle className="h-5 w-5 shrink-0 text-alert" />
            <div>
              <p className="font-display text-sm font-bold text-alert">
                Second refusal for this patient: coordinator, step in
              </p>
              <p className="text-xs text-navy/75">
                {emergency?.title || 'Active demo patient'} has been refused {refusalCount} times.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => takeoverDispatch('Dispatch Coordinator')}
            disabled={takenOver}
            className="rounded-xl bg-alert px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-60"
          >
            {takenOver ? 'Coordinator assigned' : 'Take over'}
          </button>
        </div>
      )}

      {alert.status === 'silent' && (
        <div className="flex items-center gap-2 rounded-xl border border-brand/30 bg-brand/10 px-4 py-2.5 text-xs font-semibold text-navy">
          Hospital did not reply within 90 s — simulated IVR fallback triggered; ambulance keeps moving.
        </div>
      )}

      {takenOver && (
        <div className="flex items-center gap-2 rounded-xl bg-ok/10 px-4 py-2.5 text-xs font-semibold text-ok">
          <CheckCircle2 className="h-4 w-4" />
          Coordinator takeover active ({dispatcherTakeover.by}) — recorded in incident event history.
        </div>
      )}

      <div className="overflow-x-auto rounded-xl2 bg-white shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-navy/10 bg-soft/70 text-xs uppercase text-navy/60">
            <tr>
              <th className="px-4 py-3 font-semibold">Case</th>
              <th className="px-4 py-3 font-semibold">Condition</th>
              <th className="px-4 py-3 font-semibold">Pickup Area</th>
              <th className="px-4 py-3 font-semibold">Destination</th>
              <th className="px-4 py-3 font-semibold">ETA</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Refusals</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10">
            {liveRows.map((row) => (
              <tr key={row.id} className={row.isDemo ? 'bg-brand/[0.04]' : ''}>
                <td className="px-4 py-3 font-semibold text-navy">
                  {row.isDemo ? 'Active Demo' : row.id}
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-brand">
                  {row.conditionCode.replace('_', ' ')}
                </td>
                <td className="px-4 py-3 text-navy/80">{row.area}</td>
                <td className="px-4 py-3 text-navy">{row.hospitalName}</td>
                <td className="px-4 py-3 font-medium text-navy">{row.etaMin} min</td>
                <td className="px-4 py-3 text-xs font-medium text-navy/75">{row.status}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      row.refusals >= 2
                        ? 'bg-alert/15 text-alert'
                        : 'bg-soft text-navy/70'
                    }`}
                  >
                    {row.refusals}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {incidentEvents.length > 0 && (
        <section className="rounded-xl2 bg-white p-5 shadow-card space-y-2">
          <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-navy/60">
            Incident event history
          </h2>
          <ul className="space-y-1 text-xs text-navy/75">
            {incidentEvents.map((ev, idx) => (
              <li key={`${ev.type}-${idx}`}>
                <span className="font-semibold text-navy">{ev.type}</span>
                {ev.hospitalId ? ` · ${ev.hospitalId}` : ''}
                {ev.reasonCode || ev.reason ? ` (${ev.reasonCode || ev.reason})` : ''}
                {ev.by ? ` · by ${ev.by}` : ''}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
