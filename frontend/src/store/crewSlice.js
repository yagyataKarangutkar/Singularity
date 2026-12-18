import hospitalsData from '../data/hospitals.json' with { type: 'json' };
import readinessData from '../data/readiness.json' with { type: 'json' };
import scenariosData from '../data/scenarios.json' with { type: 'json' };
import floodsData from '../data/floods.json' with { type: 'json' };
import { rankHospitals, pickPlanB } from '../engine/ranking.js';
import { snapHazardToRoute } from '../services/osrmRouting.js';
import {
  DEFAULT_SILENCE_TIMEOUT_MS,
  cancelAllSilenceTimers,
  cancelSilenceTimer,
  scheduleSilenceTimer,
} from './alertTimer.js';

function buildInitialReadiness() {
  const list = readinessData?.readiness || [];
  return Object.fromEntries(
    list.map((rec) => [
      rec.hospitalId,
      {
        ...rec,
        prior: { ...rec.prior },
        toggles: { ...rec.toggles },
      },
    ])
  );
}

function getActiveHazards(emergency, roadHazards) {
  const monsoonFloods =
    emergency?.monsoon !== false ? floodsData.floods || [] : [];
  return [...monsoonFloods, ...(roadHazards || [])];
}

function computeNextPrior(currentPrior, outcome) {
  const base = Number(currentPrior ?? 0.5);
  if (outcome === 'accepted') {
    return Number(Math.min(0.95, base + 0.04).toFixed(2));
  }
  if (outcome === 'late') {
    return Number(Math.max(0.05, base - 0.08).toFixed(2));
  }
  return Number(Math.max(0.05, base - 0.25).toFixed(2));
}

export const initialAlertState = {
  status: 'idle',
  stage: 0,
  hospitalId: null,
  reason: null,
  sentAt: null,
};

export const createCrewSlice = (set, get) => {
  const startAlertWithTimer = (hospitalId, stage, timeoutMs = DEFAULT_SILENCE_TIMEOUT_MS) => {
    const sentAt = Date.now();
    const alertKey = `${hospitalId}:${sentAt}`;

    set({
      alert: {
        status: 'sent',
        stage,
        hospitalId,
        reason: null,
        sentAt,
      },
    });

    scheduleSilenceTimer(
      alertKey,
      () => {
        const current = get().alert;
        if (
          current &&
          current.status === 'sent' &&
          current.hospitalId === hospitalId &&
          current.sentAt === sentAt
        ) {
          if (typeof get().hospitalRespond === 'function') {
            get().hospitalRespond('silent', 'no_reply_90s');
          } else {
            set({
              alert: {
                ...current,
                status: 'silent',
                reason: 'no_reply_90s',
              },
            });
          }
        }
      },
      timeoutMs
    );

    return alertKey;
  };

  return {
    emergency: null,
    readiness: buildInitialReadiness(),
    ranking: [],
    rankMode: 'expected-time',
    lowConfidence: false,
    planAId: null,
    planBId: null,
    alert: { ...initialAlertState },
    refusalCount: 0,
    refusedHospitalIds: [],
    overrideLog: [],
    outcomeLog: [],
    reservations: [],
    roadHazards: [],
    activeRoutes: {},
    handoverSubmitted: false,
    routeNotice: null,

    setEmergency: (scenarioOrId) => {
      const scenario =
        typeof scenarioOrId === 'string'
          ? (scenariosData?.scenarios || []).find((s) => s.id === scenarioOrId)
          : scenarioOrId;

      if (!scenario) return;

      cancelAllSilenceTimers();

      set({
        emergency: {
          ...scenario,
          location: scenario.location ? { ...scenario.location } : undefined,
          etaBaseP80: scenario.etaBaseP80 ? { ...scenario.etaBaseP80 } : {},
          routes: scenario.routes ? { ...scenario.routes } : {},
        },
        alert: { ...initialAlertState },
        refusalCount: 0,
        refusedHospitalIds: [],
        overrideLog: [],
        reservations: [],
        roadHazards: [],
        activeRoutes: {},
        handoverSubmitted: false,
        routeNotice: null,
        dispatcherTakeover: null,
      });

      get().runRanking();
    },

    runRanking: ({ preservePlanAIfClose = false } = {}) => {
      const { emergency, readiness, reservations, refusedHospitalIds, roadHazards, planAId: prevPlanAId } = get();
      if (!emergency) return;

      const result = rankHospitals({
        scenario: emergency,
        hospitals: hospitalsData.hospitals,
        readiness,
        floods: getActiveHazards(emergency, roadHazards),
        reservations,
        excludedIds: refusedHospitalIds,
      });

      let planAId = result.ranking[0]?.hospitalId || null;
      if (preservePlanAIfClose && prevPlanAId) {
        const prevEntry = result.ranking.find((h) => h.hospitalId === prevPlanAId);
        const topEntry = result.ranking[0];
        if (prevEntry && topEntry && prevEntry.expectedMinutes - topEntry.expectedMinutes < 1.0) {
          planAId = prevPlanAId;
        }
      }

      const planBId = planAId
        ? pickPlanB(result, planAId, refusedHospitalIds)?.hospitalId || null
        : null;

      set({
        ranking: result.ranking,
        rankMode: result.mode,
        lowConfidence: result.lowConfidence,
        planAId,
        planBId,
      });
    },

    confirmPlanA: () => {
      const { planAId, alert } = get();
      if (!planAId) return;
      set({
        alert: {
          ...alert,
          stage: 0,
          hospitalId: planAId,
        },
      });
    },

    sendPreAlert: (stage, options = {}) => {
      const { planAId, alert } = get();
      if (!planAId) return null;
      if (alert?.hospitalId && alert?.sentAt) {
        cancelSilenceTimer(`${alert.hospitalId}:${alert.sentAt}`);
      }
      return startAlertWithTimer(planAId, stage, options.timeoutMs ?? DEFAULT_SILENCE_TIMEOUT_MS);
    },

    markRefused: (reasonCode, options = {}) => {
      const {
        emergency,
        planAId,
        planBId,
        readiness,
        refusalCount,
        refusedHospitalIds,
        outcomeLog,
        reservations,
        roadHazards,
        alert,
        incidentEvents = [],
      } = get();

      if (!planAId) return;

      if (alert?.hospitalId && alert?.sentAt) {
        cancelSilenceTimer(`${alert.hospitalId}:${alert.sentAt}`);
      }

      const nextRefusedIds = refusedHospitalIds.includes(planAId)
        ? refusedHospitalIds
        : [...refusedHospitalIds, planAId];

      const conditionCode = emergency?.conditionCode || 'STEMI';
      const currentRec = readiness[planAId];
      const beforePrior = Number(currentRec?.prior?.[conditionCode] ?? 0.5);
      const afterPrior = computeNextPrior(beforePrior, 'refused');

      const updatedReadiness = currentRec
        ? {
            ...readiness,
            [planAId]: {
              ...currentRec,
              prior: {
                ...currentRec.prior,
                [conditionCode]: afterPrior,
              },
            },
          }
        : readiness;

      const result = emergency
        ? rankHospitals({
            scenario: emergency,
            hospitals: hospitalsData.hospitals,
            readiness: updatedReadiness,
            floods: getActiveHazards(emergency, roadHazards),
            reservations,
            excludedIds: nextRefusedIds,
          })
        : { ranking: [], mode: 'expected-time', lowConfidence: false };

      const candidatePlanB =
        planBId && !nextRefusedIds.includes(planBId) ? planBId : null;
      const nextPlanAId = candidatePlanB || result.ranking[0]?.hospitalId || null;
      const nextPlanBId = nextPlanAId
        ? pickPlanB(result, nextPlanAId, nextRefusedIds)?.hospitalId || null
        : null;

      const nextRefusalCount = refusalCount + 1;

      set({
        readiness: updatedReadiness,
        ranking: result.ranking,
        rankMode: result.mode,
        lowConfidence: result.lowConfidence,
        planAId: nextPlanAId,
        planBId: nextPlanBId,
        refusalCount: nextRefusalCount,
        refusedHospitalIds: nextRefusedIds,
        outcomeLog: [
          ...outcomeLog,
          {
            hospitalId: planAId,
            outcome: 'refused',
            reasonCode: reasonCode || 'unspecified',
            conditionCode,
            beforePrior,
            afterPrior,
            simulatedLearning: true,
            at: Date.now(),
          },
        ],
        incidentEvents: [
          ...incidentEvents,
          {
            type: 'refusal',
            hospitalId: planAId,
            reasonCode: reasonCode || 'unspecified',
            refusalCount: nextRefusalCount,
            at: Date.now(),
          },
        ],
      });

      if (nextPlanAId) {
        startAlertWithTimer(nextPlanAId, 2, options.timeoutMs ?? DEFAULT_SILENCE_TIMEOUT_MS);
      } else {
        set({ alert: { ...initialAlertState } });
      }
    },

    overrideDestination: (hospitalId, reasonCode) => {
      const { planAId, ranking, overrideLog, refusedHospitalIds } = get();
      if (!hospitalId || refusedHospitalIds.includes(hospitalId)) return;
      const nextPlanBId =
        pickPlanB({ ranking }, hospitalId, refusedHospitalIds)?.hospitalId || null;
      set({
        planAId: hospitalId,
        planBId: nextPlanBId,
        overrideLog: [
          ...overrideLog,
          {
            fromId: planAId,
            toId: hospitalId,
            reasonCode: reasonCode || 'crew_judgment',
            at: Date.now(),
          },
        ],
      });
    },

    setHospitalRoute: (hospitalId, routeData) => {
      if (!hospitalId) return;
      const { activeRoutes } = get();
      set({
        activeRoutes: {
          ...activeRoutes,
          [hospitalId]: { ...routeData, error: null, loading: false },
        },
      });
    },

    setHospitalRouteError: (hospitalId, errorMessage) => {
      if (!hospitalId) return;
      const { activeRoutes } = get();
      set({
        activeRoutes: {
          ...activeRoutes,
          [hospitalId]: {
            ...activeRoutes[hospitalId],
            coordinates: null,
            steps: [],
            loading: false,
            error: errorMessage || 'Unable to fetch OSRM road route',
          },
        },
      });
    },

    reportRoadBlockage: ({ label, affectsHospitalId, blockedPoint = null, delayMin = 12 } = {}) => {
      const { emergency, planAId, ranking, roadHazards, activeRoutes, incidentEvents = [] } = get();
      if (!emergency) return null;

      const targetHospitalId = affectsHospitalId || planAId;
      if (!targetHospitalId) return null;

      const targetHosp = (hospitalsData.hospitals || []).find((h) => h.id === targetHospitalId);
      const osrmCoords = activeRoutes?.[targetHospitalId]?.coordinates || null;
      const resolvedPoint =
        blockedPoint ||
        (Array.isArray(osrmCoords) && osrmCoords.length >= 2
          ? osrmCoords[Math.floor(osrmCoords.length / 2)]
          : null);

      const polyline = resolvedPoint && osrmCoords
        ? snapHazardToRoute({ blockedPoint: resolvedPoint }, osrmCoords)
        : null;

      const hazard = {
        id: `hazard_${Date.now()}_${roadHazards.length + 1}`,
        label: label || `Simulated road blockage near ${targetHosp?.area || targetHospitalId}`,
        affects: [targetHospitalId],
        blockedPoint: resolvedPoint,
        delayMin: Number(delayMin) || 12,
        polyline,
        active: true,
        simulated: true,
        createdAt: Date.now(),
      };

      const prevPlanAId = planAId;
      const prevPlanA = ranking.find((h) => h.hospitalId === prevPlanAId);

      set({
        roadHazards: [...roadHazards, hazard],
        incidentEvents: [
          ...incidentEvents,
          {
            type: 'road_blockage',
            hazardId: hazard.id,
            affectsHospitalId: targetHospitalId,
            delayMin: hazard.delayMin,
            at: Date.now(),
          },
        ],
      });

      get().runRanking({ preservePlanAIfClose: true });

      const nextState = get();
      const destinationChanged = nextState.planAId !== prevPlanAId;
      const nextPlanA = nextState.ranking.find((h) => h.hospitalId === nextState.planAId);
      const notice = destinationChanged
        ? `Simulated road blockage (+${hazard.delayMin} min) rerouted Plan A from ${prevPlanA?.name || prevPlanAId} to ${nextPlanA?.name || nextState.planAId}.`
        : `Simulated road blockage (+${hazard.delayMin} min) recorded; ${nextPlanA?.name || 'current Plan A'} remains fastest.`;

      set({ routeNotice: notice });
      return { hazard, destinationChanged, notice };
    },

    logHandover: (outcome) => {
      const {
        emergency,
        planAId,
        readiness,
        outcomeLog,
        handoverSubmitted,
        incidentEvents = [],
      } = get();
      if (!planAId || handoverSubmitted) return null;

      const conditionCode = emergency?.conditionCode || 'STEMI';
      const currentRec = readiness[planAId];
      const beforePrior = Number(currentRec?.prior?.[conditionCode] ?? 0.5);
      const afterPrior = computeNextPrior(beforePrior, outcome);

      const updatedReadiness = currentRec
        ? {
            ...readiness,
            [planAId]: {
              ...currentRec,
              prior: {
                ...currentRec.prior,
                [conditionCode]: afterPrior,
              },
            },
          }
        : readiness;

      const entry = {
        hospitalId: planAId,
        outcome,
        conditionCode,
        beforePrior,
        afterPrior,
        simulatedLearning: true,
        at: Date.now(),
      };

      set({
        readiness: updatedReadiness,
        handoverSubmitted: true,
        outcomeLog: [...outcomeLog, entry],
        incidentEvents: [
          ...incidentEvents,
          {
            type: 'handover',
            hospitalId: planAId,
            outcome,
            beforePrior,
            afterPrior,
            at: Date.now(),
          },
        ],
      });

      get().runRanking();
      return entry;
    },

    resetDemo: () => {
      cancelAllSilenceTimers();
      set({
        emergency: null,
        readiness: buildInitialReadiness(),
        ranking: [],
        rankMode: 'expected-time',
        lowConfidence: false,
        planAId: null,
        planBId: null,
        alert: { ...initialAlertState },
        refusalCount: 0,
        refusedHospitalIds: [],
        overrideLog: [],
        outcomeLog: [],
        reservations: [],
        roadHazards: [],
        activeRoutes: {},
        handoverSubmitted: false,
        routeNotice: null,
        dispatcherTakeover: null,
        incidentEvents: [],
      });
    },
  };
};
