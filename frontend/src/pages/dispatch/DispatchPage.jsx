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
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
            Coordinator Feed
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#171717]">
            Dispatch Supervisor Feed
          </h1>
          <p className="mt-1 text-sm text-[#65615B]">
            Live overview of active ambulance routes and refusal escalations.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD5CA] bg-[#FFFCF7] px-3.5 py-1.5 text-xs font-semibold text-[#171717]">
          <Radio className="h-3.5 w-3.5 text-[#E8590C]" />
          {liveRows.length} active cases
        </span>
      </div>

      {refusalCount >= 2 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#B75B50] bg-[#B75B50]/10 p-4">
          <div className="flex items-center gap-3 text-[#171717]">
            <AlertTriangle className="h-5 w-5 shrink-0 text-[#B75B50]" />
            <div>
              <p className="font-display text-sm font-bold text-[#B75B50]">
                Second refusal for this patient: coordinator, step in
              </p>
              <p className="text-xs text-[#65615B]">
                {emergency?.title || 'Active demo patient'} has been refused {refusalCount} times.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => takeoverDispatch('Dispatch Coordinator')}
            disabled={takenOver}
            className="rounded-xl bg-[#B75B50] px-4 py-2 text-xs font-semibold text-[#FFFCF7] shadow-sm transition hover:opacity-90 disabled:opacity-60"
          >
            {takenOver ? 'Coordinator assigned' : 'Take over'}
          </button>
        </div>
      )}

      {alert.status === 'silent' && (
        <div className="flex items-center gap-2 rounded-xl border border-[#C18A45]/45 bg-[#C18A45]/10 px-4 py-2.5 text-xs font-semibold text-[#171717]">
          Hospital did not reply within 90 s — simulated IVR fallback triggered; ambulance keeps moving.
        </div>
      )}

      {takenOver && (
        <div className="flex items-center gap-2 rounded-xl border border-[#71836A]/40 bg-[#71836A]/10 px-4 py-2.5 text-xs font-semibold text-[#71836A]">
          <CheckCircle2 className="h-4 w-4" />
          Coordinator takeover active ({dispatcherTakeover.by}) — recorded in incident event history.
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#DDD5CA] bg-[#EAE4DA]/65 text-xs uppercase text-[#65615B]">
            <tr className="whitespace-nowrap">
              <th className="px-4 py-3 font-semibold">Case</th>
              <th className="px-4 py-3 font-semibold">Condition</th>
              <th className="px-4 py-3 font-semibold">Pickup Area</th>
              <th className="px-4 py-3 font-semibold">Destination</th>
              <th className="px-4 py-3 font-semibold">ETA</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Refusals</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDD5CA]">
            {liveRows.map((row) => (
              <tr key={row.id} className={row.isDemo ? 'bg-[#F8E5D9]/35' : ''}>
                <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#171717]">
                  {row.isDemo ? 'Active Demo' : row.id}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-[#E8590C]">
                  {row.conditionCode.replace('_', ' ')}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-[#65615B]">{row.area}</td>
                <td className="px-4 py-3 text-[#171717]">{row.hospitalName}</td>
                <td className="whitespace-nowrap px-4 py-3 font-medium text-[#171717]">{row.etaMin} min</td>
                <td className="px-4 py-3 text-xs font-medium text-[#65615B]">{row.status}</td>
                <td className="whitespace-nowrap px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      row.refusals >= 2
                        ? 'bg-[#B75B50]/15 text-[#B75B50]'
                        : 'bg-[#EAE4DA] text-[#65615B]'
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
        <section className="space-y-2 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-5 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
          <h2 className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#858078]">
            Incident event history
          </h2>
          <ul className="space-y-1 text-xs text-[#65615B]">
            {incidentEvents.map((ev, idx) => (
              <li key={`${ev.type}-${idx}`}>
                <span className="font-semibold text-[#171717]">{ev.type}</span>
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
