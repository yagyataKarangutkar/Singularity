import assert from 'node:assert/strict';
import hospitalsData from '../src/data/hospitals.json' with { type: 'json' };
import readinessData from '../src/data/readiness.json' with { type: 'json' };
import scenariosData from '../src/data/scenarios.json' with { type: 'json' };
import floodsData from '../src/data/floods.json' with { type: 'json' };
import { rankHospitals, pickPlanB } from '../src/engine/ranking.js';
import { createCrewSlice } from '../src/store/crewSlice.js';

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
