import capabilityTable from '../data/capabilityTable.json' with { type: 'json' };
import interHospitalEta from '../data/interHospitalEta.json' with { type: 'json' };

const DEFAULT_PARAMS = {
  R: 10,
  TAU: 120,
  EXPIRY_MIN: 240,
};

const TOGGLE_LABELS = {
  cathLab: 'Cath lab',
  ct: 'CT scanner',
  neurosurgeonOnCall: 'Neurosurgeon on call',
  oNegBlood: 'O-negative blood',
  icuBeds: 'ICU beds',
  ventilator: 'Ventilator',
};

function unwrapArray(input, key) {
  if (Array.isArray(input)) return input;
  if (input && Array.isArray(input[key])) return input[key];
  return [];
}

function normalizeReadinessMap(readiness) {
  if (!readiness) return {};
  if (Array.isArray(readiness)) {
    return Object.fromEntries(readiness.map((rec) => [rec.hospitalId, rec]));
  }
  if (Array.isArray(readiness.readiness)) {
    return Object.fromEntries(readiness.readiness.map((rec) => [rec.hospitalId, rec]));
  }
  return readiness;
}

function countReservations(reservations, hospitalId) {
  if (!reservations) return 0;
  if (Array.isArray(reservations)) {
    return reservations.filter((item) =>
      typeof item === 'string' ? item === hospitalId : item?.hospitalId === hospitalId
    ).length;
  }
  if (typeof reservations === 'object') {
    return Number(reservations[hospitalId] || 0);
  }
  return 0;
}

function computeFloodDelay(hospitalId, floods) {
  const list = unwrapArray(floods, 'floods');
  let delay = 0;
  for (const flood of list) {
    if (flood?.active && Array.isArray(flood.affects) && flood.affects.includes(hospitalId)) {
      delay += Number(flood.delayMin || 0);
    }
  }
  return delay;
}

function buildReasons({
  conditionCode,
  readinessInfo,
  readinessRec,
  etaP80,
  floodDelayMin,
  d,
  reservationCount,
  stabiliseOnly,
}) {
  const reasons = [];

  if (stabiliseOnly) {
    reasons.push('Nearest hospital able to stabilise an unstable patient');
  } else {
    const { toggles: requiredToggles } = getRequirements(conditionCode);
    const primaryLabel = TOGGLE_LABELS[requiredToggles[0]] || 'Required resource';
    const allTogglesOn =
      readinessRec?.toggles &&
      requiredToggles.every((key) => Boolean(readinessRec.toggles[key]));

    if (readinessInfo.state === 'unconfirmed') {
      reasons.push(`${primaryLabel} not confirmed (using baseline ${Math.round(readinessInfo.p * 100)}%)`);
    } else if (!allTogglesOn) {
      reasons.push(`${primaryLabel} reported unavailable ${readinessInfo.ageMin} min ago`);
    } else if (readinessInfo.state === 'stale') {
      reasons.push(`${primaryLabel} confirmed ${readinessInfo.ageMin} min ago (outdated)`);
    } else {
      reasons.push(`${primaryLabel} confirmed ${readinessInfo.ageMin} min ago`);
    }
  }

  if (floodDelayMin > 0) {
    reasons.push(`${etaP80} min away incl. +${floodDelayMin} min flood delay`);
  } else {
    reasons.push(`${etaP80} min drive time`);
  }

  if (!stabiliseOnly) {
    reasons.push(`${d} min door-to-treatment`);
  }

  if (reservationCount > 0) {
    reasons.push(`Soft-reserved by ${reservationCount} active ambulance(s)`);
  }

  return reasons;
}

function buildFlags({ readinessInfo, floodDelayMin }) {
  const flags = [];
  if (readinessInfo.state === 'stale') flags.push('stale');
  if (readinessInfo.state === 'unconfirmed') flags.push('unconfirmed');
  if (floodDelayMin > 0) flags.push('flood-route');
  return flags;
}

export function getRequirements(conditionCode) {
  const entry = capabilityTable[conditionCode];
  if (!entry) {
    return { requires: [], toggles: [] };
  }
  return {
    requires: [...(entry.requires || [])],
    toggles: [...(entry.toggles || [])],
  };
}

export function filterCapable(hospitals, conditionCode) {
  const list = unwrapArray(hospitals, 'hospitals');
  const { requires } = getRequirements(conditionCode);
  return list.filter((hospital) =>
    requires.every((serviceKey) => Boolean(hospital?.services?.[serviceKey]))
  );
}

export function readinessP(readinessRec, conditionCode, params = {}) {
  const { TAU, EXPIRY_MIN } = { ...DEFAULT_PARAMS, ...params };
  const prior = Number(readinessRec?.prior?.[conditionCode] ?? 0.5);
  const ageMin = readinessRec?.lastConfirmedMinAgo;

  if (ageMin === null || ageMin === undefined || Number.isNaN(Number(ageMin)) || ageMin >= EXPIRY_MIN) {
    return {
      p: prior,
      ageMin: ageMin === undefined ? null : ageMin,
      confidence: 0,
      state: 'unconfirmed',
    };
  }

  const numericAge = Math.max(0, Number(ageMin));
  const { toggles } = getRequirements(conditionCode);
  const allOn =
    toggles.length > 0
      ? toggles.every((key) => Boolean(readinessRec?.toggles?.[key]))
      : true;
  const reported = allOn ? 0.92 : 0.05;
  const decay = Math.exp(-numericAge / TAU);
  const p = prior + (reported - prior) * decay;
  const confidence = Math.max(0, Math.min(1, 1 - numericAge / EXPIRY_MIN));
  const state = numericAge > TAU ? 'stale' : 'fresh';

  return {
    p,
    ageMin: numericAge,
    confidence,
    state,
  };
}

export function rankHospitals({
  scenario,
  hospitals,
  readiness,
  floods = [],
  reservations = [],
  excludedIds = [],
  params = {},
}) {
  const mergedParams = { ...DEFAULT_PARAMS, ...params };
  const { R } = mergedParams;
  const excludedSet = new Set(excludedIds || []);
  const hospitalList = unwrapArray(hospitals, 'hospitals').filter(
    (h) => !excludedSet.has(h.id)
  );
  const readinessMap = normalizeReadinessMap(readiness);
  const conditionCode = scenario?.conditionCode || 'STEMI';

  if (scenario?.unstable === true) {
    const stabiliseCapable = hospitalList.filter((h) => Boolean(h?.services?.stabilise));
    const scored = stabiliseCapable.map((hospital) => {
      const floodDelayMin = computeFloodDelay(hospital.id, floods);
      const baseEta = Number(scenario?.etaBaseP80?.[hospital.id] ?? 999);
      const etaP80 = baseEta + floodDelayMin;
      const rec = readinessMap[hospital.id];
      const readinessInfo = readinessP(rec, conditionCode, mergedParams);
      const d = Number(hospital?.d?.[conditionCode] ?? 60);

      return {
        hospitalId: hospital.id,
        name: hospital.name,
        area: hospital.area,
        rank: 0,
        expectedMinutes: Math.round(etaP80 * 10) / 10,
        etaP80,
        floodDelayMin,
        p: readinessInfo.p,
        confidence: readinessInfo.confidence,
        ageMin: readinessInfo.ageMin,
        state: readinessInfo.state,
        d,
        backupId: null,
        backupCost: 0,
        reasons: buildReasons({
          conditionCode,
          readinessInfo,
          readinessRec: rec,
          etaP80,
          floodDelayMin,
          d,
          reservationCount: 0,
          stabiliseOnly: true,
        }),
        flags: buildFlags({ readinessInfo, floodDelayMin }),
      };
    });

    scored.sort((a, b) => a.etaP80 - b.etaP80);
    const ranking = scored.map((item, idx) => ({ ...item, rank: idx + 1 }));

    return {
      mode: 'stabilise-nearest',
      lowConfidence: false,
      ranking,
    };
  }

  const capable = filterCapable(hospitalList, conditionCode);

  const precomputed = capable.map((hospital) => {
    const rec = readinessMap[hospital.id];
    const baseReadiness = readinessP(rec, conditionCode, mergedParams);
    const reservationCount = countReservations(reservations, hospital.id);
    const adjustedP =
      reservationCount > 0
        ? Math.max(0.05, baseReadiness.p - 0.15 * reservationCount)
        : baseReadiness.p;

    const readinessInfo = {
      ...baseReadiness,
      p: adjustedP,
    };

    const floodDelayMin = computeFloodDelay(hospital.id, floods);
    const baseEta = Number(scenario?.etaBaseP80?.[hospital.id] ?? 999);
    const etaP80 = baseEta + floodDelayMin;
    const d = Number(hospital?.d?.[conditionCode] ?? 60);

    let bestBackupId = null;
    let bestBackupCost = Infinity;

    for (const candidate of capable) {
      if (candidate.id === hospital.id) continue;
      const transferEta = Number(interHospitalEta?.[hospital.id]?.[candidate.id] ?? 999);
      const candidateD = Number(candidate?.d?.[conditionCode] ?? 60);
      const cost = R + transferEta + candidateD;
      if (cost < bestBackupCost) {
        bestBackupCost = cost;
        bestBackupId = candidate.id;
      }
    }

    if (bestBackupId === null) {
      bestBackupCost = R + 60;
    }

    const rawExpected =
      etaP80 + readinessInfo.p * d + (1 - readinessInfo.p) * bestBackupCost;

    return {
      hospitalId: hospital.id,
      name: hospital.name,
      area: hospital.area,
      rank: 0,
      expectedMinutes: Math.round(rawExpected * 10) / 10,
      rawExpected,
      etaP80,
      floodDelayMin,
      p: readinessInfo.p,
      confidence: readinessInfo.confidence,
      ageMin: readinessInfo.ageMin,
      state: readinessInfo.state,
      d,
      backupId: bestBackupId,
      backupCost: bestBackupCost,
      reasons: buildReasons({
        conditionCode,
        readinessInfo,
        readinessRec: rec,
        etaP80,
        floodDelayMin,
        d,
        reservationCount,
        stabiliseOnly: false,
      }),
      flags: buildFlags({ readinessInfo, floodDelayMin }),
    };
  });

  precomputed.sort((a, b) => a.rawExpected - b.rawExpected || a.etaP80 - b.etaP80);

  const ranking = precomputed.map(({ rawExpected: _rawExpected, ...rest }, idx) => ({
    ...rest,
    rank: idx + 1,
  }));

  const top3 = ranking.slice(0, 3);
  const lowConfidence = top3.length > 0 && top3.every((h) => h.confidence < 0.5);

  return {
    mode: 'expected-time',
    lowConfidence,
    ranking,
  };
}

export function pickPlanB(result, planAId, excludedIds = []) {
  const excludedSet = new Set(excludedIds || []);
  const ranking = (result?.ranking || []).filter(
    (h) => !excludedSet.has(h.hospitalId)
  );
  if (ranking.length === 0) return null;

  const planA = ranking.find((h) => h.hospitalId === planAId);
  if (planA?.backupId && !excludedSet.has(planA.backupId)) {
    const backup = ranking.find((h) => h.hospitalId === planA.backupId);
    if (backup) return backup;
  }

  return ranking.find((h) => h.hospitalId !== planAId) || null;
}
