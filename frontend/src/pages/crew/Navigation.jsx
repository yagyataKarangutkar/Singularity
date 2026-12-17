import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Navigation as NavIcon,
  PhoneCall,
  Route,
  ShieldAlert,
} from 'lucide-react';
import hospitalsData from '../../data/hospitals.json';
import floodsData from '../../data/floods.json';
import { useStore } from '../../store/index.js';
import MapView from '../../components/crew/MapView.jsx';

const STAGES = [
  { stage: 1, label: 'Heads-up' },
  { stage: 2, label: 'ATMIST' },
  { stage: 3, label: 'Updates' },
];

const REFUSAL_REASONS = [
  { code: 'no_bed', label: 'No bed' },
  { code: 'no_specialist', label: 'No specialist' },
  { code: 'no_equipment', label: 'No equipment' },
];

export default function Navigation() {
  const navigate = useNavigate();
  const emergency = useStore((s) => s.emergency);
  const ranking = useStore((s) => s.ranking);
  const planAId = useStore((s) => s.planAId);
  const planBId = useStore((s) => s.planBId);
  const alert = useStore((s) => s.alert);
  const roadHazards = useStore((s) => s.roadHazards);
  const routeNotice = useStore((s) => s.routeNotice);
  const dispatcherTakeover = useStore((s) => s.dispatcherTakeover);
  const sendPreAlert = useStore((s) => s.sendPreAlert);
  const markRefused = useStore((s) => s.markRefused);
  const reportRoadBlockage = useStore((s) => s.reportRoadBlockage);

  const [showRefusePicker, setShowRefusePicker] = useState(false);
  const [showBlockPicker, setShowBlockPicker] = useState(false);
  const [blockedHospitalId, setBlockedHospitalId] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!emergency) {
    return (
      <div className="rounded-xl2 bg-white p-8 text-center shadow-card">
        <h1 className="font-display text-xl font-bold text-navy">No active navigation</h1>
        <p className="mt-2 text-sm text-navy/70">
          Start an emergency and select Plan A before navigating.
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

  const hospitals = hospitalsData.hospitals || [];
  const floods = floodsData.floods || [];
  const activeHazards = [
    ...(emergency.monsoon !== false ? floods : []),
    ...(roadHazards || []),
  ];
  const planA = ranking.find((h) => h.hospitalId === planAId) || null;
  const planB = ranking.find((h) => h.hospitalId === planBId) || null;

  const handleSwitchToPlanB = (reasonCode) => {
    const nextHospitalName = planB?.name || 'Plan B';
    markRefused(reasonCode);
    setShowRefusePicker(false);
    setToast(
      planB
        ? `Stage-2 pre-alert sent to ${nextHospitalName}`
        : 'Refusal logged — no remaining eligible hospitals; dispatch alerted'
    );
  };

  const handleRoadBlocked = () => {
    const targetId = blockedHospitalId || planAId;
    if (!targetId) return;
    const targetHosp = hospitals.find((h) => h.id === targetId);
    const res = reportRoadBlockage({
      affectsHospitalId: targetId,
      label: `Simulated road blockage on ${targetHosp?.area || targetId} route`,
      delayMin: 12,
    });
    setShowBlockPicker(false);
    if (res?.notice) {
      setToast(res.notice);
    }
  };

  const statusBadgeClass =
    alert.status === 'declined'
      ? 'bg-alert/15 text-alert'
      : alert.status === 'accepted'
        ? 'bg-ok/15 text-ok'
        : 'bg-brand/10 text-brand';

  return (
    <div className="space-y-4">
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between rounded-xl2 border border-brand/25 bg-navy px-4 py-3 text-sm font-medium text-white shadow-card"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs text-white/70 hover:text-white"
          >
            Dismiss
          </button>
        </div>
      )}

      {dispatcherTakeover?.active && (
        <div className="flex items-center gap-2 rounded-xl2 border border-brand/30 bg-brand/10 px-4 py-3 text-xs font-semibold text-navy">
          <CheckCircle2 className="h-4 w-4 text-brand" />
          Dispatcher takeover active ({dispatcherTakeover.by}) — coordinator assisting routing.
        </div>
      )}

      {!planA && (
        <div className="flex items-center gap-2 rounded-xl2 border border-alert bg-alert/10 px-4 py-3 text-sm font-semibold text-alert">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          No remaining eligible hospitals — all capable hospitals refused. Dispatch intervention required.
        </div>
      )}

      {routeNotice && !toast && (
        <div className="rounded-xl2 border border-brand/25 bg-white px-4 py-2.5 text-xs font-medium text-navy shadow-card">
          {routeNotice}
        </div>
      )}

      {alert.status === 'declined' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl2 border border-alert bg-alert/10 p-4">
          <div className="flex items-center gap-2.5 text-navy">
            <AlertTriangle className="h-5 w-5 shrink-0 text-alert" />
            <div>
              <p className="font-display text-sm font-bold">
                Plan A can&apos;t take: switch to Plan B (1 tap)
              </p>
              <p className="text-xs text-navy/75">
                {alert.reason ? `Hospital reason: ${alert.reason}` : 'Hospital declined incoming pre-alert.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleSwitchToPlanB('hospital_declined')}
            className="rounded-xl bg-alert px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
          >
            Switch to Plan B ({planB?.area || 'backup'})
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-2">
          <MapView
            incidentLocation={emergency.location}
            hospitals={hospitals}
            planAId={planAId}
            planBId={planBId}
            routes={emergency.routes}
            floods={activeHazards}
          />
          <div className="flex flex-wrap items-center gap-4 px-1 text-xs text-navy/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-5 rounded bg-brand" /> Plan A route
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-5 border-b-2 border-dashed border-teal" /> Plan B route (dashed)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-5 rounded bg-brand/35" /> Flood delay segment
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-5 border-b-2 border-dashed border-alert" /> Road blockage (simulated)
            </span>
          </div>
        </div>

        <aside className="space-y-4">
          {/* Destination card */}
          <div className="rounded-xl2 bg-white p-5 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand">
                <NavIcon className="h-3.5 w-3.5" />
                Active Destination (Plan A)
              </span>
              <span className="font-display text-lg font-bold text-navy">
                {planA?.etaP80 ?? '--'} min
              </span>
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-navy">
                {planA?.name || 'No destination'}
              </h2>
              <p className="text-xs text-navy/60">
                {planA?.area} · {planA ? `${Math.round(planA.p * 100)}% ready` : ''}
              </p>
            </div>

            {planB && (
              <div className="rounded-xl bg-soft p-3 text-xs">
                <span className="font-semibold text-navy/70">Plan B ready: </span>
                <span className="font-semibold text-navy">{planB.name}</span>{' '}
                <span className="text-navy/60">({planB.etaP80} min)</span>
              </div>
            )}
          </div>

          {/* Pre-alert & stage card */}
          <div className="rounded-xl2 bg-white p-5 shadow-card space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy/60">
                <Bell className="h-3.5 w-3.5 text-brand" />
                Pre-alert status
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusBadgeClass}`}>
                {alert.status}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {STAGES.map((s) => {
                const active = alert.stage >= s.stage && alert.status !== 'idle';
                return (
                  <button
                    key={s.stage}
                    type="button"
                    onClick={() => sendPreAlert(s.stage)}
                    className={`rounded-lg px-2 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-brand text-white'
                        : 'bg-soft text-navy/60 hover:bg-brand/10 hover:text-brand'
                    }`}
                  >
                    {s.stage}. {s.label}
                  </button>
                );
              })}
            </div>

            {alert.status === 'silent' && (
              <div className="flex items-center gap-2 rounded-xl border border-brand/25 bg-brand/10 px-3 py-2 text-xs font-medium text-navy">
                <PhoneCall className="h-4 w-4 text-brand" />
                Simulated IVR call triggered after 90 s — ambulance keeps moving
              </div>
            )}

            {alert.status === 'accepted' && (
              <div className="flex items-center gap-2 rounded-xl bg-ok/10 px-3 py-2 text-xs font-medium text-ok">
                <CheckCircle2 className="h-4 w-4" />
                Hospital confirmed ready
              </div>
            )}
          </div>

          {/* Actions card */}
          <div className="rounded-xl2 bg-white p-5 shadow-card space-y-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowRefusePicker((prev) => !prev)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-alert px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
              >
                <ShieldAlert className="h-4 w-4" />
                Refused
              </button>

              <button
                type="button"
                onClick={() => {
                  setBlockedHospitalId(planAId || '');
                  setShowBlockPicker((prev) => !prev);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-navy/15 bg-white px-3.5 py-2.5 text-xs font-medium text-navy hover:bg-soft"
              >
                <Route className="h-3.5 w-3.5" />
                Road blocked here
              </button>
            </div>

            {showBlockPicker && (
              <div className="space-y-2 rounded-xl border border-brand/25 bg-soft p-3">
                <p className="text-xs font-semibold text-navy">
                  Report simulated road blockage (+12 min delay):
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={blockedHospitalId || planAId || ''}
                    onChange={(e) => setBlockedHospitalId(e.target.value)}
                    aria-label="Blocked route hospital"
                    className="rounded-lg border border-navy/15 bg-white px-2.5 py-1.5 text-xs text-navy"
                  >
                    {ranking.map((h) => (
                      <option key={h.hospitalId} value={h.hospitalId}>
                        Route to {h.area} ({h.etaP80} min)
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleRoadBlocked}
                    className="rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                  >
                    Apply blockage &amp; re-rank
                  </button>
                </div>
              </div>
            )}

            {showRefusePicker && (
              <div className="space-y-2 rounded-xl border border-alert/30 bg-alert/5 p-3">
                <p className="text-xs font-semibold text-navy">
                  One-tap refusal reason (switches to Plan B):
                </p>
                <div className="flex flex-wrap gap-2">
                  {REFUSAL_REASONS.map((r) => (
                    <button
                      key={r.code}
                      type="button"
                      onClick={() => handleSwitchToPlanB(r.code)}
                      className="rounded-lg border border-alert/30 bg-white px-3 py-1.5 text-xs font-semibold text-alert hover:bg-alert hover:text-white transition"
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate('/crew/handover')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-navy shadow-sm transition hover:opacity-90"
            >
              Arrived — Log Handover
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
