export const createCrewSlice = (set, get) => ({
  emergency: null,
  readiness: {},
  ranking: [],
  rankMode: 'expected-time',
  lowConfidence: false,
  planAId: null,
  planBId: null,
  alert: {
    status: 'idle',
    stage: 0,
    hospitalId: null,
    reason: null,
    sentAt: null,
  },
  refusalCount: 0,
  overrideLog: [],
  outcomeLog: [],

  setEmergency: (scenarioId) => {
    // TODO: implement setEmergency
  },
  runRanking: () => {
    // TODO: implement runRanking
  },
  confirmPlanA: () => {
    // TODO: implement confirmPlanA
  },
  sendPreAlert: (stage) => {
    // TODO: implement sendPreAlert
  },
  markRefused: (reasonCode) => {
    // TODO: implement markRefused
  },
  overrideDestination: (hospitalId, reasonCode) => {
    // TODO: implement overrideDestination
  },
  logHandover: (outcome) => {
    // TODO: implement logHandover
  },
  resetDemo: () => {
    // TODO: implement resetDemo
  },
})
