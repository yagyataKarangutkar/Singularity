import incidentsData from '../data/incidents.json';

export const createHospitalSlice = (set, get) => ({
  role: null,
  incidents: incidentsData?.incidents || [],

  setRole: (role) => {
    set({ role });
  },

  hospitalRespond: (status, reason = null) => {
    const { alert } = get();
    if (!alert) return;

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

  seedIncidents: () => {
    set({ incidents: [...(incidentsData?.incidents || [])] });
  },
});
