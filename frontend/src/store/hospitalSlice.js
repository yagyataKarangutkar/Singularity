import incidentsData from '../data/incidents.json' with { type: 'json' };
import { cancelSilenceTimer } from './alertTimer.js';

export const createHospitalSlice = (set, get) => ({
  role: null,
  incidents: incidentsData?.incidents || [],
  dispatcherTakeover: null,
  incidentEvents: [],

  setRole: (role) => {
    set({ role });
  },

  hospitalRespond: (status, reason = null) => {
    const { alert, incidentEvents = [] } = get();
    if (!alert) return;

    if (alert.hospitalId && alert.sentAt) {
      cancelSilenceTimer(`${alert.hospitalId}:${alert.sentAt}`);
    }

    const mappedStatus =
      status === 'ready'
        ? 'accepted'
        : status === 'cant_take'
          ? 'declined'
          : status === 'silent'
            ? 'silent'
            : alert.status;

    set({
      alert: {
        ...alert,
        status: mappedStatus,
        reason: status === 'ready' ? null : reason || alert.reason,
      },
      incidentEvents: [
        ...incidentEvents,
        {
          type: `hospital_${mappedStatus}`,
          hospitalId: alert.hospitalId,
          reason: status === 'ready' ? null : reason || alert.reason,
          at: Date.now(),
        },
      ],
    });
  },

  setToggle: (hospitalId, key, value) => {
    const { readiness, emergency, runRanking } = get();
    const rec = readiness[hospitalId];
    if (!rec) return;

    set({
      readiness: {
        ...readiness,
        [hospitalId]: {
          ...rec,
          toggles: {
            ...rec.toggles,
            [key]: value,
          },
          lastConfirmedMinAgo: 0,
        },
      },
    });

    if (emergency && typeof runRanking === 'function') {
      runRanking();
    }
  },

  renewBeacon: (hospitalId) => {
    const { readiness, emergency, runRanking } = get();
    const rec = readiness[hospitalId];
    if (!rec) return;

    set({
      readiness: {
        ...readiness,
        [hospitalId]: {
          ...rec,
          lastConfirmedMinAgo: 0,
        },
      },
    });

    if (emergency && typeof runRanking === 'function') {
      runRanking();
    }
  },

  takeoverDispatch: (by = null) => {
    const { dispatcherTakeover, role, planAId, refusalCount, incidentEvents = [] } = get();
    if (dispatcherTakeover?.active) return dispatcherTakeover;

    const takeover = {
      active: true,
      by: by || role || 'dispatch',
      hospitalId: planAId,
      refusalCount,
      at: Date.now(),
    };

    set({
      dispatcherTakeover: takeover,
      incidentEvents: [
        ...incidentEvents,
        {
          type: 'dispatcher_takeover',
          by: takeover.by,
          hospitalId: planAId,
          refusalCount,
          at: takeover.at,
        },
      ],
    });

    return takeover;
  },

  seedIncidents: () => {
    set({ incidents: [...(incidentsData?.incidents || [])] });
  },
});
