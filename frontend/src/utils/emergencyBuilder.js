import hospitalsData from '../data/hospitals.json' with { type: 'json' };
import interHospitalEta from '../data/interHospitalEta.json' with { type: 'json' };
import scenariosData from '../data/scenarios.json' with { type: 'json' };

const CONDITION_LABELS = {
  STEMI: 'Suspected STEMI',
  STROKE: 'Acute Stroke',
  HEAD_TRAUMA: 'Head Trauma',
};

const LOCATION_ALIASES = {
  'kurla (w)': { scenarioId: 'kurla_stemi' },
  kurla: { anchorId: 'h_kurla_a', label: 'Kurla' },
  bkc: { scenarioId: 'bandra_stroke' },
  'bandra-kurla complex': { scenarioId: 'bandra_stroke' },
  'sion circle': { scenarioId: 'sion_head_trauma' },
};

export const SUPPORTED_LOCATIONS = [
  'Kurla (W)',
  'BKC',
  'Sion Circle',
  ...(hospitalsData.hospitals || []).map((h) => h.area),
].filter((val, idx, arr) => arr.indexOf(val) === idx);

function buildEtaFromAnchor(anchorId) {
  const row = interHospitalEta[anchorId];
  if (!row) return null;
  const etaBaseP80 = { [anchorId]: 4 };
  for (const h of hospitalsData.hospitals || []) {
    if (h.id !== anchorId && typeof row[h.id] === 'number') {
      etaBaseP80[h.id] = row[h.id] + 4;
    }
  }
  return etaBaseP80;
}

export function parseHourInput(rawTime) {
  if (typeof rawTime === 'number' && Number.isInteger(rawTime) && rawTime >= 0 && rawTime <= 23) {
    return rawTime;
  }
  const str = String(rawTime ?? '').trim();
  if (/^\d{1,2}$/.test(str)) {
    const h = Number(str);
    return h >= 0 && h <= 23 ? h : null;
  }
  const match = /^(\d{1,2}):(\d{2})$/.exec(str);
  if (match) {
    const h = Number(match[1]);
    const m = Number(match[2]);
    return h >= 0 && h <= 23 && m >= 0 && m <= 59 ? h : null;
  }
  return null;
}

/**
 * Build a validated emergency scenario from user inputs without silently falling
 * back to Kurla STEMI coordinates or ETAs for unsupported locations.
 */
export function buildCustomEmergency({
  conditionCode,
  locationLabel,
  hour,
  monsoon = true,
  unstable = false,
}) {
  if (!CONDITION_LABELS[conditionCode]) {
    return { error: `Unsupported condition code: ${conditionCode}` };
  }

  const trimmedLocation = String(locationLabel || '').trim();
  if (!trimmedLocation) {
    return { error: 'Please enter a pickup location in Mumbai.' };
  }

  const parsedHour = parseHourInput(hour);
  if (parsedHour === null) {
    return { error: 'Please enter a valid hour (0–23) or time (HH:MM).' };
  }

  const scenarios = scenariosData.scenarios || [];
  const hospitals = hospitalsData.hospitals || [];
  const normalized = trimmedLocation.toLowerCase();

  // 1. Exact preset scenario match (condition + location) preserves exact preset routes/ETAs
  const exactPreset = scenarios.find(
    (s) =>
      s.conditionCode === conditionCode &&
      s.location?.label?.toLowerCase() === normalized
  );
  if (exactPreset && Boolean(unstable) === Boolean(exactPreset.unstable)) {
    return {
      scenario: {
        ...exactPreset,
        hour: parsedHour,
        monsoon: Boolean(monsoon),
        unstable: Boolean(unstable),
        title: `${CONDITION_LABELS[conditionCode]}, ${exactPreset.location.label}, ${String(parsedHour).padStart(2, '0')}:00${monsoon ? ', monsoon' : ''}`,
      },
    };
  }

  // 2. Match a known preset location (reusing that location's real coords & road ETA table, not Kurla's)
  const alias = LOCATION_ALIASES[normalized];
  if (alias?.scenarioId) {
    const locPreset = scenarios.find((s) => s.id === alias.scenarioId);
    if (locPreset) {
      return {
        scenario: {
          ...locPreset,
          id: `custom_${conditionCode.toLowerCase()}_${locPreset.id}`,
          title: `${CONDITION_LABELS[conditionCode]}, ${locPreset.location.label}, ${String(parsedHour).padStart(2, '0')}:00${monsoon ? ', monsoon' : ''}`,
          conditionCode,
          unstable: Boolean(unstable),
          hour: parsedHour,
          monsoon: Boolean(monsoon),
        },
      };
    }
  }

  // 3. Match a supported Mumbai area from hospitals.json + interHospitalEta.json
  const areaHospital = hospitals.find((h) => h.area.toLowerCase() === normalized);
  if (areaHospital) {
    const etaBaseP80 = buildEtaFromAnchor(areaHospital.id);
    if (!etaBaseP80) {
      return { error: `No ETA matrix available for ${areaHospital.area}.` };
    }
    return {
      scenario: {
        id: `custom_${conditionCode.toLowerCase()}_${areaHospital.area.toLowerCase()}`,
        title: `${CONDITION_LABELS[conditionCode]}, ${areaHospital.area}, ${String(parsedHour).padStart(2, '0')}:00${monsoon ? ', monsoon' : ''}`,
        conditionCode,
        unstable: Boolean(unstable),
        hour: parsedHour,
        monsoon: Boolean(monsoon),
        location: {
          label: areaHospital.area,
          lat: areaHospital.lat,
          lng: areaHospital.lng,
        },
        etaBaseP80,
        routes: {},
      },
    };
  }

  return {
    error: `Location "${trimmedLocation}" is outside supported Mumbai pilot zones (${SUPPORTED_LOCATIONS.join(', ')}). No valid ETA data is available.`,
  };
}
