import hospitalsData from '../data/hospitals.json' with { type: 'json' };
import readinessData from '../data/readiness.json' with { type: 'json' };
import scenariosData from '../data/scenarios.json' with { type: 'json' };
import floodsData from '../data/floods.json' with { type: 'json' };
import { rankHospitals, pickPlanB } from '../engine/ranking.js';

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

export const initialAlertState = {
  status: 'idle',
  stage: 0,
  hospitalId: null,
  reason: null,
  sentAt: null,
};

export const createCrewSlice = (set, get) => ({
  emergency: null,
  readiness: buildInitialReadiness(),
  ranking: [],
  rankMode: 'expected-time',
  lowConfidence: false,
  planAId: null,
  planBId: null,
  alert: { ...initialAlertState },
  refusalCount: 0,
  overrideLog: [],
  outcomeLog: [],
  reservations: [],

  setEmergency: (scenarioOrId) => {
    const scenario =
      typeof scenarioOrId === 'string'
        ? (scenariosData?.scenarios || []).find((s) => s.id === scenarioOrId)
        : scenarioOrId;

    if (!scenario) return;

    set({
      emergency: {
        ...scenario,
        location: scenario.location ? { ...scenario.location } : undefined,
        etaBaseP80: scenario.etaBaseP80 ? { ...scenario.etaBaseP80 } : {},
        routes: scenario.routes ? { ...scenario.routes } : {},
      },
      alert: { ...initialAlertState },
      refusalCount: 0,
      overrideLog: [],
      reservations: [],
    });

    get().runRanking();
  },

  runRanking: () => {
    const { emergency, readiness, reservations } = get();
    if (!emergency) return;

    const result = rankHospitals({
      scenario: emergency,
      hospitals: hospitalsData.hospitals,
      readiness,
      floods: floodsData.floods,
      reservations,
    });

    const planAId = result.ranking[0]?.hospitalId || null;
    const planBId = planAId ? pickPlanB(result, planAId)?.hospitalId || null : null;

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

  sendPreAlert: (stage) => {
    const { planAId } = get();
    if (!planAId) return;
    set({
      alert: {
        status: 'sent',
        stage,
        hospitalId: planAId,
        reason: null,
        sentAt: Date.now(),
      },
    });
  },

  markRefused: (reasonCode) => {
    const {
      emergency,
      planAId,
      planBId,
      readiness,
      refusalCount,
      outcomeLog,
      reservations,
    } = get();

    if (!planAId) return;

    const conditionCode = emergency?.conditionCode || 'STEMI';
    const nextReservations = [...reservations, planAId];
    const currentRec = readiness[planAId];
    const updatedReadiness = currentRec
      ? {
          ...readiness,
          [planAId]: {
            ...currentRec,
            prior: {
              ...currentRec.prior,
              [conditionCode]: Math.max(
                0.05,
                Number(((currentRec.prior?.[conditionCode] ?? 0.5) - 0.25).toFixed(2))
              ),
            },
          },
        }
      : readiness;

    const nextPlanAId = planBId || null;
    const result = emergency
      ? rankHospitals({
          scenario: emergency,
          hospitals: hospitalsData.hospitals,
          readiness: updatedReadiness,
          floods: floodsData.floods,
          reservations: nextReservations,
        })
      : { ranking: [], mode: 'expected-time', lowConfidence: false };

    const nextPlanBId = nextPlanAId
      ? pickPlanB(result, nextPlanAId)?.hospitalId || null
      : null;

    set({
      readiness: updatedReadiness,
      reservations: nextReservations,
      ranking: result.ranking,
      rankMode: result.mode,
      lowConfidence: result.lowConfidence,
      planAId: nextPlanAId,
      planBId: nextPlanBId,
      refusalCount: refusalCount + 1,
      outcomeLog: [
        ...outcomeLog,
        {
          hospitalId: planAId,
          outcome: 'refused',
          reasonCode: reasonCode || 'unspecified',
          at: Date.now(),
        },
      ],
      alert: nextPlanAId
        ? {
            status: 'sent',
            stage: 2,
            hospitalId: nextPlanAId,
            reason: null,
            sentAt: Date.now(),
          }
        : { ...initialAlertState },
    });
  },

  overrideDestination: (hospitalId, reasonCode) => {
    const { planAId, ranking, overrideLog } = get();
    if (!hospitalId) return;
    const nextPlanBId = pickPlanB({ ranking }, hospitalId)?.hospitalId || null;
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

  logHandover: (outcome) => {
    const { planAId, outcomeLog } = get();
    if (!planAId) return;
    set({
      outcomeLog: [
        ...outcomeLog,
        {
          hospitalId: planAId,
          outcome,
          at: Date.now(),
        },
      ],
    });
  },

  resetDemo: () => {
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
      overrideLog: [],
      outcomeLog: [],
      reservations: [],
    });
  },
});
