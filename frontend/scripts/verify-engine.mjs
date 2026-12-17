import assert from 'node:assert/strict';
import hospitalsData from '../src/data/hospitals.json' with { type: 'json' };
import readinessData from '../src/data/readiness.json' with { type: 'json' };
import scenariosData from '../src/data/scenarios.json' with { type: 'json' };
import floodsData from '../src/data/floods.json' with { type: 'json' };
import { rankHospitals, pickPlanB } from '../src/engine/ranking.js';
import { createCrewSlice } from '../src/store/crewSlice.js';
import { useStore } from '../src/store/index.js';
import { buildCustomEmergency } from '../src/utils/emergencyBuilder.js';

const hospitals = hospitalsData.hospitals;
const readiness = readinessData.readiness;
const scenarios = scenariosData.scenarios;
const floods = floodsData.floods;

const kurlaStemi = scenarios.find((s) => s.id === 'kurla_stemi');
assert(kurlaStemi, 'kurla_stemi scenario must exist');

const result = rankHospitals({
  scenario: kurlaStemi,
  hospitals,
  readiness,
  floods,
  reservations: [],
});

console.log('\n=== Kurla STEMI Ranking ===');
console.table(
  result.ranking.map((h) => ({
    Rank: h.rank,
    ID: h.hospitalId,
    Area: h.area,
    ETA_P80: h.etaP80,
    Flood: h.floodDelayMin,
    p: Number(h.p.toFixed(3)),
    Conf: Number(h.confidence.toFixed(2)),
    State: h.state,
    D: h.d,
    Backup: h.backupId,
    BackupCost: h.backupCost,
    ExpectedMin: h.expectedMinutes,
  }))
);

const hospB = result.ranking.find((h) => h.hospitalId === 'h_kurla_b');
const hospA = result.ranking.find((h) => h.hospitalId === 'h_kurla_a');
const planB = pickPlanB(result, 'h_kurla_b');

assert.equal(hospB?.expectedMinutes, 59.5, `Expected B=59.5, got ${hospB?.expectedMinutes}`);
assert.equal(hospA?.expectedMinutes, 63.0, `Expected A=63.0, got ${hospA?.expectedMinutes}`);
assert.equal(hospB?.rank, 1, `Expected B rank #1, got #${hospB?.rank}`);
assert.equal(hospA?.rank, 2, `Expected A rank #2, got #${hospA?.rank}`);
assert.equal(planB?.hospitalId, 'h_sion_d', `Expected Plan B for B to be h_sion_d, got ${planB?.hospitalId}`);

for (const h of result.ranking) {
  if (h.hospitalId !== 'h_kurla_a' && h.hospitalId !== 'h_kurla_b') {
    assert(
      h.expectedMinutes >= 63.5,
      `Expected ${h.hospitalId} >= 63.5, got ${h.expectedMinutes}`
    );
  }
}

// Flipping B's cathLab toggle to false should make B drop below A
const flippedReadiness = readiness.map((rec) =>
  rec.hospitalId === 'h_kurla_b'
    ? { ...rec, toggles: { ...rec.toggles, cathLab: false } }
    : rec
);
const flippedResult = rankHospitals({
  scenario: kurlaStemi,
  hospitals,
  readiness: flippedReadiness,
  floods,
  reservations: [],
});
const flippedA = flippedResult.ranking.find((h) => h.hospitalId === 'h_kurla_a');
const flippedB = flippedResult.ranking.find((h) => h.hospitalId === 'h_kurla_b');
assert(
  flippedB.rank > flippedA.rank,
  `Expected B (rank ${flippedB.rank}) to drop below A (rank ${flippedA.rank}) when cathLab=false`
);

// Unstable scenario must return mode 'stabilise-nearest'
const unstableScenario = { ...kurlaStemi, unstable: true };
const unstableResult = rankHospitals({
  scenario: unstableScenario,
  hospitals,
  readiness,
  floods,
  reservations: [],
});
assert.equal(
  unstableResult.mode,
  'stabilise-nearest',
  `Expected mode 'stabilise-nearest', got '${unstableResult.mode}'`
);

console.log('All engine assertions passed! (B=59.5 #1, A=63.0 #2, PlanB=h_sion_d, flip & unstable checks OK)\n');

// Store slice check: setEmergency('kurla_stemi') -> markRefused('no_specialist') makes Plan A become hospital D
let storeState = {};
const set = (partial) => {
  const next = typeof partial === 'function' ? partial(storeState) : partial;
  storeState = { ...storeState, ...next };
};
const get = () => storeState;
storeState = createCrewSlice(set, get);

storeState.setEmergency('kurla_stemi');
assert.equal(storeState.planAId, 'h_kurla_b', `Expected initial Plan A h_kurla_b, got ${storeState.planAId}`);
assert.equal(storeState.planBId, 'h_sion_d', `Expected initial Plan B h_sion_d, got ${storeState.planBId}`);

storeState.markRefused('no_specialist');
assert.equal(storeState.planAId, 'h_sion_d', `Expected Plan A after refusal to be h_sion_d, got ${storeState.planAId}`);
assert.equal(storeState.refusalCount, 1, `Expected refusalCount=1, got ${storeState.refusalCount}`);
assert.equal(storeState.alert.stage, 2, `Expected stage-2 auto pre-alert, got stage ${storeState.alert.stage}`);
assert.equal(storeState.alert.hospitalId, 'h_sion_d', `Expected alert sent to h_sion_d, got ${storeState.alert.hospitalId}`);

console.log('Store slice check passed! (setEmergency -> markRefused switches Plan A to h_sion_d with stage-2 alert)\n');

// End-to-end unstable patient flow check via store
storeState.resetDemo();
storeState.setEmergency({ ...kurlaStemi, id: 'kurla_unstable', unstable: true });
assert.equal(storeState.rankMode, 'stabilise-nearest', 'Expected store rankMode to be stabilise-nearest');
assert.equal(storeState.planAId, 'h_kurla_a', `Expected nearest stabilise hospital h_kurla_a, got ${storeState.planAId}`);
console.log('Unstable patient store flow passed! (rankMode=stabilise-nearest, planAId=h_kurla_a)\n');

// === Extended MVP Scenario Suite (Scenarios A-I) ===

// Scenario A & F: Successful emergency -> pre-alert -> accept -> handover updates readiness prior (and prevents duplicate)
useStore.getState().resetDemo();
useStore.getState().setEmergency('kurla_stemi');
let st = useStore.getState();
const initialPrior = st.readiness['h_kurla_b'].prior.STEMI;
st.confirmPlanA();
st.sendPreAlert(1);
st.hospitalRespond('ready');
assert.equal(useStore.getState().alert.status, 'accepted', 'Scenario A: hospital acceptance must set alert.status=accepted');
const handoverRes = useStore.getState().logHandover('accepted');
assert(handoverRes, 'Scenario F: handover must return entry');
assert(
  useStore.getState().readiness['h_kurla_b'].prior.STEMI > initialPrior,
  'Scenario F: accepted handover must increase readiness prior'
);
assert.equal(useStore.getState().logHandover('accepted'), null, 'Scenario F: duplicate handover must be prevented');

// Scenario B & C: 1st & 2nd refusal — refused hospitals never recommended again, 2nd refusal escalates
useStore.getState().resetDemo();
useStore.getState().setEmergency('kurla_stemi');
const firstPlanA = useStore.getState().planAId;
const firstPlanB = useStore.getState().planBId;
useStore.getState().markRefused('no_bed');
st = useStore.getState();
assert.equal(st.planAId, firstPlanB, 'Scenario B: Plan B becomes Plan A');
assert(!st.ranking.some((h) => h.hospitalId === firstPlanA), 'Scenario B: 1st refused hospital excluded');
assert.notEqual(st.planBId, firstPlanA, 'Scenario B: Plan B cannot be 1st refused hospital');

useStore.getState().markRefused('no_specialist');
st = useStore.getState();
assert.equal(st.refusalCount, 2, 'Scenario C: refusalCount must be 2');
assert(st.refusedHospitalIds.includes(firstPlanA) && st.refusedHospitalIds.includes(firstPlanB), 'Scenario C: both refused IDs tracked');
assert(st.planAId !== firstPlanA && st.planAId !== firstPlanB, 'Scenario C: new Plan A must not be either refused hospital');
assert(st.planBId !== firstPlanA && st.planBId !== firstPlanB, 'Scenario C: new Plan B must not loop back to either refused hospital');
assert(!st.ranking.some((h) => st.refusedHospitalIds.includes(h.hospitalId)), 'Scenario C: ranking excludes all refused hospitals');

// Scenario I: Dispatcher takeover in shared store (and duplicate prevention)
const tk1 = useStore.getState().takeoverDispatch('Dispatch Lead');
assert(tk1?.active, 'Scenario I: takeover must activate');
assert.equal(useStore.getState().dispatcherTakeover.by, 'Dispatch Lead');
assert(useStore.getState().incidentEvents.some((e) => e.type === 'dispatcher_takeover'), 'Scenario I: takeover logged in incidentEvents');

// Scenario D & E: Custom emergency & Landing form (non-Kurla location retains its coords/ETAs, unsupported rejected)
const dadarStroke = buildCustomEmergency({
  conditionCode: 'STROKE',
  locationLabel: 'Dadar',
  hour: '14:00',
  monsoon: false,
  unstable: false,
});
assert(dadarStroke.scenario, 'Scenario D/E: Dadar STROKE should build valid scenario');
assert.equal(dadarStroke.scenario.location.label, 'Dadar');
assert.notDeepEqual(dadarStroke.scenario.etaBaseP80, kurlaStemi.etaBaseP80, 'Scenario D: must NOT reuse Kurla ETAs');

const invalidLoc = buildCustomEmergency({
  conditionCode: 'STEMI',
  locationLabel: 'Pune',
  hour: 19,
});
assert(invalidLoc.error, 'Scenario D: unsupported location must return validation error');

// Scenario G: Road blockage adds hazard, updates ETAs, and re-ranks
useStore.getState().resetDemo();
useStore.getState().setEmergency('kurla_stemi');
const preBlockPlanA = useStore.getState().planAId;
const blockRes = useStore.getState().reportRoadBlockage({
  affectsHospitalId: preBlockPlanA,
  label: 'Simulated blockage on Chembur corridor',
  delayMin: 12,
});
st = useStore.getState();
assert.equal(st.roadHazards.length, 1, 'Scenario G: hazard must be recorded in state');
assert(blockRes.destinationChanged, 'Scenario G: +12 min delay on Plan A must trigger reroute');
assert.notEqual(st.planAId, preBlockPlanA, 'Scenario G: Plan A must update when delayed');

// Scenario H: App-level 90s silence timer (controllable timeout test, independent of mounted UI)
useStore.getState().resetDemo();
useStore.getState().setEmergency('kurla_stemi');
useStore.getState().sendPreAlert(1, { timeoutMs: 25 });
await new Promise((resolve) => setTimeout(resolve, 60));
assert.equal(useStore.getState().alert.status, 'silent', 'Scenario H: alert must transition to silent after timeout');
assert.equal(useStore.getState().alert.reason, 'no_reply_90s', 'Scenario H: silent reason recorded');

console.log('All extended Scenarios A-I passed!');
