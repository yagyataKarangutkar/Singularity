import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  CornerUpRight,
  Loader2,
  Navigation as NavIcon,
  PhoneCall,
  RefreshCw,
  Route,
  ShieldAlert,
} from 'lucide-react';
import hospitalsData from '../../data/hospitals.json';
import floodsData from '../../data/floods.json';
import { useStore } from '../../store/index.js';
import MapView from '../../components/crew/MapView.jsx';
import { fetchAvoidanceOsrmRoute, fetchOsrmRoutes } from '../../services/osrmRouting.js';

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
  const activeRoutes = useStore((s) => s.activeRoutes);
  const routeNotice = useStore((s) => s.routeNotice);
  const dispatcherTakeover = useStore((s) => s.dispatcherTakeover);
  const sendPreAlert = useStore((s) => s.sendPreAlert);
  const markRefused = useStore((s) => s.markRefused);
  const reportRoadBlockage = useStore((s) => s.reportRoadBlockage);
  const setHospitalRoute = useStore((s) => s.setHospitalRoute);
  const setHospitalRouteError = useStore((s) => s.setHospitalRouteError);

  const [showRefusePicker, setShowRefusePicker] = useState(false);
  const [showBlockPicker, setShowBlockPicker] = useState(false);
  const [blockedHospitalId, setBlockedHospitalId] = useState('');
  const [blockedStepIdx, setBlockedStepIdx] = useState(0);
  const [routeLoading, setRouteLoading] = useState(false);
  const [retryCounter, setRetryCounter] = useState(0);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const hospitals = hospitalsData.hospitals || [];
  const floods = floodsData.floods || [];

  const activeHazards = useMemo(
    () => [...(emergency?.monsoon !== false ? floods : []), ...(roadHazards || [])],
    [emergency?.monsoon, floods, roadHazards]
  );

  // Fetch genuine road-network OSRM routes for Plan A and Plan B
  const loadOsrmRoutes = useCallback(
    async (signal) => {
      if (!emergency?.location) return;
      const origin = [emergency.location.lat, emergency.location.lng];
      const targets = [planAId, planBId].filter(Boolean);
      if (targets.length === 0) return;

      setRouteLoading(true);
      await Promise.all(
        targets.map(async (hospId) => {
          const hosp = hospitals.find((h) => h.id === hospId);
          if (!hosp) return;

          const destination = [hosp.lat, hosp.lng];
          const blockedPoints = (roadHazards || [])
            .filter(
              (hz) =>
                hz.active !== false &&
                Array.isArray(hz.affects) &&
                hz.affects.includes(hospId) &&
                Array.isArray(hz.blockedPoint)
            )
            .map((hz) => hz.blockedPoint);

          try {
            let selectedRoute;
            if (blockedPoints.length > 0) {
              selectedRoute = await fetchAvoidanceOsrmRoute({
                origin,
                destination,
                blockedPoints,
                hour: emergency.hour,
                monsoon: emergency.monsoon !== false,
                destinationLabel: hosp.name,
                signal,
              });
            } else {
              const routes = await fetchOsrmRoutes({
                origin,
                destination,
                alternatives: true,
                hour: emergency.hour,
                monsoon: emergency.monsoon !== false,
                destinationLabel: hosp.name,
                signal,
              });
              // For Plan B, pick an alternative if different corridor exists and same target; otherwise primary road route
              selectedRoute = routes[0];
            }

            if (!signal?.aborted && selectedRoute) {
              setHospitalRoute(hospId, selectedRoute);
            }
          } catch (err) {
            if (!signal?.aborted) {
              setHospitalRouteError(hospId, err?.message || 'OSRM routing unavailable');
            }
          }
        })
      );
      if (!signal?.aborted) {
        setRouteLoading(false);
      }
    },
    [
      emergency?.location,
      emergency?.hour,
      emergency?.monsoon,
      planAId,
      planBId,
      roadHazards,
      hospitals,
      setHospitalRoute,
      setHospitalRouteError,
    ]
  );

  useEffect(() => {
    const controller = new AbortController();
    loadOsrmRoutes(controller.signal);
    return () => controller.abort();
  }, [loadOsrmRoutes, retryCounter]);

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

  const planA = ranking.find((h) => h.hospitalId === planAId) || null;
  const planB = ranking.find((h) => h.hospitalId === planBId) || null;

  const planAOsrm = planAId ? activeRoutes?.[planAId] : null;
  const planBOsrm = planBId ? activeRoutes?.[planBId] : null;
  const routeError = planAOsrm?.error || planBOsrm?.error || null;

  const planAFloodDelay = activeHazards
    .filter((hz) => hz.active !== false && Array.isArray(hz.affects) && hz.affects.includes(planAId))
    .reduce((acc, hz) => acc + Number(hz.delayMin || 0), 0);

  const planBFloodDelay = activeHazards
    .filter((hz) => hz.active !== false && Array.isArray(hz.affects) && hz.affects.includes(planBId))
    .reduce((acc, hz) => acc + Number(hz.delayMin || 0), 0);

  const displayedPlanAEta = planAOsrm?.estimatedMinutes
    ? planAOsrm.estimatedMinutes + planAFloodDelay
    : planA?.etaP80 ?? '--';

  const displayedPlanBEta = planBOsrm?.estimatedMinutes
    ? planBOsrm.estimatedMinutes + planBFloodDelay
    : planB?.etaP80 ?? '--';

  const blockCandidateSteps = (planAOsrm?.steps || []).filter(
    (s) => s.location && s.maneuverType !== 'arrive'
  );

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
    const chosenStep =
      targetId === planAId && blockCandidateSteps[blockedStepIdx]
        ? blockCandidateSteps[blockedStepIdx]
        : null;

    const res = reportRoadBlockage({
      affectsHospitalId: targetId,
      blockedPoint: chosenStep?.location || null,
      label: chosenStep?.roadName
        ? `Blocked road: ${chosenStep.roadName}`
        : `Simulated road blockage on ${targetHosp?.area || targetId} route`,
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

      {routeError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl2 border border-alert/40 bg-alert/10 px-4 py-3 text-xs font-medium text-alert"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Road-network routing error ({routeError}). Straight-line geometry is disabled to prevent misleading routes.
          </span>
          <button
            type="button"
            onClick={() => setRetryCounter((c) => c + 1)}
            className="inline-flex items-center gap-1 rounded-lg bg-alert px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry OSRM route
          </button>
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
        <div className="lg:col-span-2 space-y-3">
          <div className="relative">
            <MapView
              incidentLocation={emergency.location}
              hospitals={hospitals}
              planAId={planAId}
              planBId={planBId}
              osrmRoutes={activeRoutes}
              floods={activeHazards}
            />
            {routeLoading && (
              <div className="pointer-events-none absolute right-3 top-3 z-[500] inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy shadow-card">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-brand" />
                Calculating OSRM road route...
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 px-1 text-xs text-navy/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-5 rounded-full bg-brand" /> Plan A route (OSRM road)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-5 border-b-2 border-dashed border-teal" /> Plan B route (OSRM dashed)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-5 rounded bg-brand/35" /> Flood delay segment
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-5 border-b-2 border-dashed border-alert" /> Road blockage (simulated)
            </span>
          </div>

          {/* Turn-by-turn OSRM navigation instructions */}
          {planAOsrm?.steps?.length > 0 && (
            <section className="rounded-xl2 bg-white p-5 shadow-card space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 font-display text-sm font-bold text-navy">
                  <CornerUpRight className="h-4 w-4 text-brand" />
                  Turn-by-turn directions to {planA?.area || 'Plan A'} (OSRM)
                </h2>
                <span className="text-xs font-medium text-navy/65">
                  {planAOsrm.distanceKm} km · {planAOsrm.rawDurationMin} min free-flow ({displayedPlanAEta} min Mumbai P80
                  {planAFloodDelay > 0 ? ` incl. +${planAFloodDelay}m delay` : ''})
                  {planAOsrm.isDetour ? ' · Detour active' : ''}
                </span>
              </div>

              <ol className="max-h-56 divide-y divide-navy/10 overflow-y-auto pr-1 text-xs">
                {planAOsrm.steps.map((step, idx) => (
                  <li key={step.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="text-navy">
                      <span className="mr-2 font-semibold text-brand">{idx + 1}.</span>
                      {step.instruction}
                    </span>
                    <span className="shrink-0 font-medium text-navy/60">{step.distanceText}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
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
                {displayedPlanAEta} min
              </span>
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-navy">
                {planA?.name || 'No destination'}
              </h2>
              <p className="text-xs text-navy/60">
                {planA?.area}
                {planAOsrm?.distanceKm ? ` · ${planAOsrm.distanceKm} km` : ''}
                {planA ? ` · ${Math.round(planA.p * 100)}% ready` : ''}
              </p>
              {planAFloodDelay > 0 && (
                <p className="mt-1 text-xs font-medium text-brand">
                  Includes +{planAFloodDelay} min flood / road-blockage delay
                </p>
              )}
            </div>

            {planB && (
              <div className="rounded-xl bg-soft p-3 text-xs">
                <span className="font-semibold text-navy/70">Plan B ready: </span>
                <span className="font-semibold text-navy">{planB.name}</span>{' '}
                <span className="text-navy/60">
                  ({displayedPlanBEta} min{planBOsrm?.distanceKm ? `, ${planBOsrm.distanceKm} km` : ''})
                </span>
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
                  setBlockedStepIdx(Math.floor(blockCandidateSteps.length / 2));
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
                  Report simulated road blockage (+12 min &amp; OSRM detour):
                </p>
                <div className="space-y-2">
                  <select
                    value={blockedHospitalId || planAId || ''}
                    onChange={(e) => setBlockedHospitalId(e.target.value)}
                    aria-label="Blocked route hospital"
                    className="w-full rounded-lg border border-navy/15 bg-white px-2.5 py-1.5 text-xs text-navy"
                  >
                    {ranking.map((h) => (
                      <option key={h.hospitalId} value={h.hospitalId}>
                        Route to {h.area} ({h.etaP80} min)
                      </option>
                    ))}
                  </select>

                  {blockedHospitalId === planAId && blockCandidateSteps.length > 0 && (
                    <select
                      value={blockedStepIdx}
                      onChange={(e) => setBlockedStepIdx(Number(e.target.value))}
                      aria-label="Blocked road segment"
                      className="w-full rounded-lg border border-navy/15 bg-white px-2.5 py-1.5 text-xs text-navy"
                    >
                      {blockCandidateSteps.map((st, idx) => (
                        <option key={st.id} value={idx}>
                          Near: {st.roadName} ({st.distanceText})
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    onClick={handleRoadBlocked}
                    className="w-full rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                  >
                    Apply blockage &amp; recalculate road route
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
