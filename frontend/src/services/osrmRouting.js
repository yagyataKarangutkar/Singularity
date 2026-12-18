const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1/driving';

const EARTH_RADIUS_M = 6371000;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceMeters(a, b) {
  if (!a || !b) return Infinity;
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const dLat = lat2 - lat1;
  const dLng = toRad(b[1] - a[1]);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Shortest distance in meters from point P([lat, lng]) to segment AB([lat, lng]).
 */
export function pointToSegmentDistanceMeters(p, a, b) {
  const refLat = toRad((a[0] + b[0]) / 2);
  const cosLat = Math.cos(refLat);
  const ax = toRad(a[1]) * cosLat * EARTH_RADIUS_M;
  const ay = toRad(a[0]) * EARTH_RADIUS_M;
  const bx = toRad(b[1]) * cosLat * EARTH_RADIUS_M;
  const by = toRad(b[0]) * EARTH_RADIUS_M;
  const px = toRad(p[1]) * cosLat * EARTH_RADIUS_M;
  const py = toRad(p[0]) * EARTH_RADIUS_M;

  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  return Math.hypot(px - projX, py - projY);
}

export function minDistanceToRouteMeters(point, coordinates = []) {
  if (!point || !Array.isArray(coordinates) || coordinates.length < 2) return Infinity;
  let minDist = Infinity;
  for (let i = 0; i < coordinates.length - 1; i += 1) {
    const d = pointToSegmentDistanceMeters(point, coordinates[i], coordinates[i + 1]);
    if (d < minDist) minDist = d;
  }
  return minDist;
}

/**
 * Snap a flood or road-blockage hazard onto the nearest contiguous road sub-segment
 * of an OSRM route so overlays sit strictly on real road geometry.
 */
export function snapHazardToRoute(hazard, routeCoordinates) {
  if (!Array.isArray(routeCoordinates) || routeCoordinates.length < 2) {
    return hazard?.polyline || null;
  }

  let anchorPoint = hazard?.blockedPoint;
  if (!anchorPoint && Array.isArray(hazard?.polyline) && hazard.polyline.length > 0) {
    const midIdx = Math.floor(hazard.polyline.length / 2);
    anchorPoint = hazard.polyline[midIdx];
  }
  if (!anchorPoint) return hazard?.polyline || null;

  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < routeCoordinates.length; i += 1) {
    const d = haversineDistanceMeters(anchorPoint, routeCoordinates[i]);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }

  // Only snap onto this route if the hazard is within 1.5 km of the road corridor
  if (bestDist > 1500) {
    return hazard?.polyline || null;
  }

  const span = Math.max(2, Math.min(6, Math.floor(routeCoordinates.length * 0.08)));
  const start = Math.max(0, bestIdx - span);
  const end = Math.min(routeCoordinates.length, bestIdx + span + 1);
  const sliced = routeCoordinates.slice(start, end);
  return sliced.length >= 2 ? sliced : hazard?.polyline || null;
}

export function formatStepDistance(meters) {
  const m = Number(meters || 0);
  if (m >= 1000) return `${(m / 1000).toFixed(1)} km`;
  return `${Math.max(10, Math.round(m / 10) * 10)} m`;
}

export function formatManeuverInstruction(step, destinationLabel) {
  const type = step?.maneuver?.type || 'continue';
  const modifier = step?.maneuver?.modifier || '';
  const road = step?.name || step?.ref || '';
  const roadSuffix = road ? ` onto ${road}` : '';

  if (type === 'depart') {
    return road ? `Start on ${road}` : 'Depart incident location';
  }
  if (type === 'arrive') {
    return destinationLabel ? `Arrive at ${destinationLabel}` : 'Arrive at hospital';
  }
  if (type === 'roundabout' || type === 'rotary') {
    const exit = step?.maneuver?.exit ? ` (take exit ${step.maneuver.exit})` : '';
    return `Enter roundabout${exit}${roadSuffix}`;
  }
  if (type === 'merge') {
    return `Merge ${modifier}${roadSuffix}`.replace(/\s+/g, ' ').trim();
  }
  if (type === 'fork') {
    return `Keep ${modifier || 'straight'} at fork${roadSuffix}`.replace(/\s+/g, ' ').trim();
  }
  if (type === 'new name' || type === 'continue') {
    return road ? `Continue onto ${road}` : `Continue ${modifier || 'straight'}`.trim();
  }
  const modText = modifier ? ` ${modifier}` : '';
  return `${type.charAt(0).toUpperCase() + type.slice(1)}${modText}${roadSuffix}`.trim();
}

function computeMumbaiCongestionFactor(hour = 19, monsoon = true) {
  const h = Number(hour);
  let factor = 1.9;
  if ((h >= 8 && h <= 11) || (h >= 17 && h <= 21)) {
    factor = 2.6;
  } else if (h >= 22 || h <= 5) {
    factor = 1.45;
  }
  if (monsoon) factor *= 1.15;
  return factor;
}

function parseOsrmRoute(route, { hour, monsoon, destinationLabel, isDetour = false }) {
  const coordinates = (route?.geometry?.coordinates || []).map(([lng, lat]) => [lat, lng]);
  const distanceMeters = Number(route?.distance || 0);
  const distanceKm = Number((distanceMeters / 1000).toFixed(1));
  const rawDurationMin = Number(((route?.duration || 0) / 60).toFixed(1));
  const congestionFactor = computeMumbaiCongestionFactor(hour, monsoon);
  const estimatedMinutes = Math.max(2, Math.round(rawDurationMin * congestionFactor));

  const rawSteps = route?.legs?.flatMap((leg) => leg.steps || []) || [];
  const steps = rawSteps.map((step, idx) => ({
    id: `step_${idx}`,
    instruction: formatManeuverInstruction(step, destinationLabel),
    roadName: step?.name || step?.ref || 'Unnamed road',
    distanceMeters: Math.round(step?.distance || 0),
    distanceText: formatStepDistance(step?.distance || 0),
    durationSec: Math.round(step?.duration || 0),
    maneuverType: step?.maneuver?.type || 'continue',
    modifier: step?.maneuver?.modifier || '',
    location: Array.isArray(step?.maneuver?.location)
      ? [step.maneuver.location[1], step.maneuver.location[0]]
      : null,
  }));

  return {
    coordinates,
    distanceMeters,
    distanceKm,
    rawDurationMin,
    estimatedMinutes,
    steps,
    isDetour,
    source: 'osrm',
    fetchedAt: Date.now(),
  };
}

export async function fetchOsrmRoutes({
  origin,
  destination,
  waypoints = [],
  alternatives = true,
  hour = 19,
  monsoon = true,
  destinationLabel = '',
  signal,
}) {
  if (!origin || !destination) {
    throw new Error('Origin and destination coordinates are required for routing.');
  }

  const allPoints = [origin, ...waypoints, destination];
  const coordString = allPoints.map(([lat, lng]) => `${lng},${lat}`).join(';');
  const altParam = waypoints.length === 0 && alternatives ? '3' : 'false';
  const url = `${OSRM_BASE_URL}/${coordString}?overview=full&geometries=geojson&steps=true&alternatives=${altParam}`;

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`OSRM routing error (${response.status})`);
  }

  const data = await response.json();
  if (data.code !== 'Ok' || !Array.isArray(data.routes) || data.routes.length === 0) {
    throw new Error(data.message || `OSRM returned no route (${data.code || 'unknown'})`);
  }

  return data.routes.map((r) =>
    parseOsrmRoute(r, { hour, monsoon, destinationLabel, isDetour: waypoints.length > 0 })
  );
}

/**
 * Compute an OSRM route that avoids a reported road blockage point.
 * 1) Tries OSRM native alternatives=3 for a route clearing blockedPoint by >120m.
 * 2) If OSRM returns only 1 route, probes two perpendicular offset waypoints
 *    snapped to nearby parallel Mumbai streets and selects the valid detour.
 */
export async function fetchAvoidanceOsrmRoute({
  origin,
  destination,
  blockedPoints = [],
  hour = 19,
  monsoon = true,
  destinationLabel = '',
  signal,
}) {
  const candidates = await fetchOsrmRoutes({
    origin,
    destination,
    alternatives: true,
    hour,
    monsoon,
    destinationLabel,
    signal,
  });

  if (!blockedPoints.length) {
    return candidates[0];
  }

  const clearThresholdM = 120;
  const isClear = (route) =>
    blockedPoints.every(
      (bp) => minDistanceToRouteMeters(bp, route.coordinates) > clearThresholdM
    );

  const clearAlt = candidates.find(isClear);
  if (clearAlt) {
    return { ...clearAlt, isDetour: true, avoidedBlockage: true };
  }

  // Probe perpendicular street detours around the latest blocked coordinate
  const latestBlock = blockedPoints[blockedPoints.length - 1];
  const dLat = destination[0] - origin[0];
  const dLng = destination[1] - origin[1];
  const mag = Math.hypot(dLat, dLng) || 1;
  const perpLat = (-dLng / mag) * 0.0055;
  const perpLng = (dLat / mag) * 0.0055;

  const viaCandidates = [
    [latestBlock[0] + perpLat, latestBlock[1] + perpLng],
    [latestBlock[0] - perpLat, latestBlock[1] - perpLng],
  ];

  const detourResults = [];
  for (const via of viaCandidates) {
    try {
      const [detour] = await fetchOsrmRoutes({
        origin,
        destination,
        waypoints: [via],
        alternatives: false,
        hour,
        monsoon,
        destinationLabel,
        signal,
      });
      if (detour) {
        const clearance = Math.min(
          ...blockedPoints.map((bp) => minDistanceToRouteMeters(bp, detour.coordinates))
        );
        detourResults.push({ ...detour, isDetour: true, clearance, avoidedBlockage: clearance > 80 });
      }
    } catch {
      // Ignore failed single via-probe
    }
  }

  const clearDetours = detourResults
    .filter((d) => d.avoidedBlockage)
    .sort((a, b) => a.distanceMeters - b.distanceMeters);

  if (clearDetours.length > 0) {
    return clearDetours[0];
  }

  if (detourResults.length > 0) {
    detourResults.sort((a, b) => b.clearance - a.clearance);
    return detourResults[0];
  }

  return { ...candidates[0], isDetour: false, avoidedBlockage: false };
}
