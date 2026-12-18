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
      <div className="rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-8 text-center shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
        <h1 className="font-display text-xl font-bold text-[#171717]">No active navigation</h1>
        <p className="mt-2 text-sm text-[#65615B]">
          Start an emergency and select Plan A before navigating.
        </p>
        <Link
          to="/crew/new-emergency"
          className="mt-4 inline-block rounded-xl bg-[#E8590C] px-5 py-2.5 text-sm font-semibold text-[#FFFCF7] transition hover:bg-[#C94C0B]"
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
      ? 'bg-[#B75B50]/15 text-[#B75B50]'
      : alert.status === 'accepted'
        ? 'bg-[#71836A]/15 text-[#71836A]'
        : 'bg-[#F8E5D9] text-[#E8590C]';

  return (
    <div className="space-y-4">
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between rounded-2xl border border-[#292825] bg-[#171717] px-4 py-3 text-sm font-medium text-[#FFFCF7] shadow-card"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs text-[#EAE4DA]/75 hover:text-[#FFFCF7]"
          >
            Dismiss
          </button>
        </div>
      )}

      {dispatcherTakeover?.active && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#E8590C]/35 bg-[#F8E5D9]/60 px-4 py-3 text-xs font-semibold text-[#171717]">
          <CheckCircle2 className="h-4 w-4 text-[#E8590C]" />
          Dispatcher takeover active ({dispatcherTakeover.by}) — coordinator assisting routing.
        </div>
      )}

      {!planA && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#B75B50] bg-[#B75B50]/10 px-4 py-3 text-sm font-semibold text-[#B75B50]">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          No remaining eligible hospitals — all capable hospitals refused. Dispatch intervention required.
        </div>
      )}

      {routeError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B75B50]/40 bg-[#B75B50]/10 px-4 py-3 text-xs font-medium text-[#B75B50]"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Road-network routing error ({routeError}). Straight-line geometry is disabled to prevent misleading routes.
          </span>
          <button
            type="button"
            onClick={() => setRetryCounter((c) => c + 1)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#B75B50] px-3 py-1.5 text-xs font-semibold text-[#FFFCF7] hover:opacity-90"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry OSRM route
          </button>
        </div>
      )}

      {routeNotice && !toast && (
        <div className="rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] px-4 py-2.5 text-xs font-medium text-[#171717] shadow-[0_4px_12px_rgba(23,23,23,0.03)]">
          {routeNotice}
        </div>
      )}

      {alert.status === 'declined' && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B75B50] bg-[#B75B50]/10 p-4">
          <div className="flex items-center gap-2.5 text-[#171717]">
            <AlertTriangle className="h-5 w-5 shrink-0 text-[#B75B50]" />
            <div>
              <p className="font-display text-sm font-bold">
                Plan A can&apos;t take: switch to Plan B (1 tap)
              </p>
              <p className="text-xs text-[#65615B]">
                {alert.reason ? `Hospital reason: ${alert.reason}` : 'Hospital declined incoming pre-alert.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleSwitchToPlanB('hospital_declined')}
            className="w-full rounded-xl bg-[#B75B50] px-4 py-2 text-sm font-semibold text-[#FFFCF7] shadow-sm transition hover:opacity-90 sm:w-auto"
          >
            Switch to Plan B ({planB?.area || 'backup'})
          </button>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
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
              <div className="pointer-events-none absolute right-3 top-3 z-[500] inline-flex items-center gap-1.5 rounded-full border border-[#DDD5CA] bg-[#FFFCF7]/95 px-3 py-1 text-xs font-semibold text-[#171717] shadow-sm">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E8590C]" />
                Calculating OSRM road route...
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 px-1 text-xs text-[#65615B]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-5 rounded-full bg-[#E8590C]" /> Plan A route (OSRM road)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-5 border-b-2 border-dashed border-[#292825]" /> Plan B route (OSRM dashed)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-5 rounded bg-[#C18A45]/45" /> Flood delay segment
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1 w-5 border-b-2 border-dashed border-[#B75B50]" /> Road blockage (simulated)
            </span>
          </div>

          {/* Turn-by-turn OSRM navigation instructions */}
          {planAOsrm?.steps?.length > 0 && (
            <section className="space-y-3 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-5 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 font-display text-sm font-bold text-[#171717]">
                  <CornerUpRight className="h-4 w-4 text-[#E8590C]" />
                  Turn-by-turn directions to {planA?.area || 'Plan A'} (OSRM)
                </h2>
                <span className="text-xs font-medium text-[#65615B]">
                  {planAOsrm.distanceKm} km · {planAOsrm.rawDurationMin} min free-flow ({displayedPlanAEta} min Mumbai P80
                  {planAFloodDelay > 0 ? ` incl. +${planAFloodDelay}m delay` : ''})
                  {planAOsrm.isDetour ? ' · Detour active' : ''}
                </span>
              </div>

              <ol className="max-h-56 divide-y divide-[#DDD5CA] overflow-y-auto pr-1 text-xs">
                {planAOsrm.steps.map((step, idx) => (
                  <li key={step.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="text-[#171717]">
                      <span className="mr-2 font-semibold text-[#E8590C]">{idx + 1}.</span>
                      {step.instruction}
                    </span>
                    <span className="shrink-0 font-medium text-[#858078]">{step.distanceText}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          {/* Destination card */}
          <div className="space-y-3 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-5 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#E8590C]">
                <NavIcon className="h-3.5 w-3.5" />
                Active Destination (Plan A)
              </span>
              <span className="font-display text-lg font-bold text-[#171717]">
                {displayedPlanAEta} min
              </span>
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-[#171717]">
                {planA?.name || 'No destination'}
              </h2>
              <p className="text-xs text-[#65615B]">
                {planA?.area}
                {planAOsrm?.distanceKm ? ` · ${planAOsrm.distanceKm} km` : ''}
                {planA ? ` · ${Math.round(planA.p * 100)}% ready` : ''}
              </p>
              {planAFloodDelay > 0 && (
                <p className="mt-1 text-xs font-medium text-[#C18A45]">
                  Includes +{planAFloodDelay} min flood / road-blockage delay
                </p>
              )}
            </div>

            {planB && (
              <div className="rounded-xl bg-[#EAE4DA]/65 p-3 text-xs">
                <span className="font-semibold text-[#65615B]">Plan B ready: </span>
                <span className="font-semibold text-[#171717]">{planB.name}</span>{' '}
                <span className="text-[#65615B]">
                  ({displayedPlanBEta} min{planBOsrm?.distanceKm ? `, ${planBOsrm.distanceKm} km` : ''})
                </span>
              </div>
            )}
          </div>

          {/* Pre-alert & stage card */}
          <div className="space-y-3 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-5 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#65615B]">
                <Bell className="h-3.5 w-3.5 text-[#E8590C]" />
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
                    className={`rounded-lg px-1.5 py-2 text-[11px] font-medium transition sm:px-2 sm:text-xs ${
                      active
                        ? 'bg-[#E8590C] text-[#FFFCF7]'
                        : 'bg-[#EAE4DA]/65 text-[#65615B] hover:bg-[#F8E5D9] hover:text-[#E8590C]'
                    }`}
                  >
                    {s.stage}. {s.label}
                  </button>
                );
              })}
            </div>

            {alert.status === 'silent' && (
              <div className="flex items-center gap-2 rounded-xl border border-[#C18A45]/40 bg-[#C18A45]/10 px-3 py-2 text-xs font-medium text-[#171717]">
                <PhoneCall className="h-4 w-4 text-[#C18A45]" />
                Simulated IVR call triggered after 90 s — ambulance keeps moving
              </div>
            )}

            {alert.status === 'accepted' && (
              <div className="flex items-center gap-2 rounded-xl bg-[#71836A]/15 px-3 py-2 text-xs font-medium text-[#71836A]">
                <CheckCircle2 className="h-4 w-4" />
                Hospital confirmed ready
              </div>
            )}
          </div>

          {/* Actions card */}
          <div className="space-y-3 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-5 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowRefusePicker((prev) => !prev)}
                className="inline-flex min-w-[130px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#B75B50] px-4 py-2.5 text-sm font-semibold text-[#FFFCF7] shadow-sm transition hover:opacity-90"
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
                className="inline-flex min-w-[140px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#DDD5CA] bg-[#FFFCF7] px-3.5 py-2.5 text-xs font-medium text-[#171717] transition hover:bg-[#EAE4DA] sm:flex-none"
              >
                <Route className="h-3.5 w-3.5 text-[#65615B]" />
                Road blocked here
              </button>
            </div>

            {showBlockPicker && (
              <div className="space-y-2 rounded-xl border border-[#DDD5CA] bg-[#EAE4DA]/65 p-3">
                <p className="text-xs font-semibold text-[#171717]">
                  Report simulated road blockage (+12 min &amp; OSRM detour):
                </p>
                <div className="space-y-2">
                  <select
                    value={blockedHospitalId || planAId || ''}
                    onChange={(e) => setBlockedHospitalId(e.target.value)}
                    aria-label="Blocked route hospital"
                    className="w-full rounded-lg border border-[#DDD5CA] bg-[#FFFCF7] px-2.5 py-1.5 text-xs text-[#171717]"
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
                      className="w-full rounded-lg border border-[#DDD5CA] bg-[#FFFCF7] px-2.5 py-1.5 text-xs text-[#171717]"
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
                    className="w-full rounded-lg bg-[#E8590C] px-3 py-1.5 text-xs font-semibold text-[#FFFCF7] hover:bg-[#C94C0B]"
                  >
                    Apply blockage &amp; recalculate road route
                  </button>
                </div>
              </div>
            )}

            {showRefusePicker && (
              <div className="space-y-2 rounded-xl border border-[#B75B50]/35 bg-[#B75B50]/5 p-3">
                <p className="text-xs font-semibold text-[#171717]">
                  One-tap refusal reason (switches to Plan B):
                </p>
                <div className="flex flex-wrap gap-2">
                  {REFUSAL_REASONS.map((r) => (
                    <button
                      key={r.code}
                      type="button"
                      onClick={() => handleSwitchToPlanB(r.code)}
                      className="rounded-lg border border-[#B75B50]/40 bg-[#FFFCF7] px-3 py-1.5 text-xs font-semibold text-[#B75B50] transition hover:bg-[#B75B50] hover:text-[#FFFCF7]"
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
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E8590C] px-4 py-2.5 text-sm font-semibold text-[#FFFCF7] shadow-sm transition hover:bg-[#C94C0B]"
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
