import { useEffect } from 'react';
import {
  CircleMarker,
  MapContainer,
  Pane,
  Polyline,
  Popup,
  TileLayer,
  Tooltip,
  useMap,
} from 'react-leaflet';
import FloodOverlay from './FloodOverlay.jsx';

function FitRouteBounds({ planARoute, planBRoute, center }) {
  const map = useMap();

  useEffect(() => {
    const pts = [];
    if (Array.isArray(planARoute) && planARoute.length >= 2) {
      pts.push(...planARoute);
    }
    if (Array.isArray(planBRoute) && planBRoute.length >= 2) {
      pts.push(...planBRoute);
    }
    if (pts.length >= 2) {
      map.fitBounds(pts, { padding: [36, 36], maxZoom: 15, animate: true });
    } else if (center) {
      map.setView(center, 13);
    }
  }, [map, planARoute, planBRoute, center]);

  return null;
}

export default function MapView({
  incidentLocation,
  hospitals = [],
  planAId,
  planBId,
  osrmRoutes = {},
  floods = [],
}) {
  const center = incidentLocation
    ? [incidentLocation.lat, incidentLocation.lng]
    : [19.0728, 72.8826];

  const getRoadCoordinates = (hospitalId) => {
    if (!hospitalId) return null;
    const coords = osrmRoutes?.[hospitalId]?.coordinates;
    if (Array.isArray(coords) && coords.length >= 2) {
      return coords;
    }
    return null;
  };

  const planARoute = getRoadCoordinates(planAId);
  const planBRoute = getRoadCoordinates(planBId);

  return (
    <div className="h-[340px] w-full overflow-hidden rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] shadow-[0_6px_20px_rgba(23,23,23,0.04)] sm:h-[420px] lg:h-[540px]">
      <MapContainer center={center} zoom={13} scrollWheelZoom className="z-0 h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitRouteBounds planARoute={planARoute} planBRoute={planBRoute} center={center} />

        <Pane name="plan-b-pane" style={{ zIndex: 415 }}>
          {planBRoute && (
            <Polyline
              pane="plan-b-pane"
              positions={planBRoute}
              pathOptions={{
                color: '#292825',
                weight: 4.5,
                dashArray: '10 10',
                lineCap: 'round',
                lineJoin: 'round',
                opacity: 0.88,
              }}
            />
          )}
        </Pane>

        <Pane name="plan-a-pane" style={{ zIndex: 425 }}>
          {planARoute && (
            <Polyline
              pane="plan-a-pane"
              positions={planARoute}
              pathOptions={{
                color: '#E8590C',
                weight: 6,
                lineCap: 'round',
                lineJoin: 'round',
                opacity: 0.96,
              }}
            />
          )}
        </Pane>

        <Pane name="hazards-pane" style={{ zIndex: 435 }}>
          <FloodOverlay
            pane="hazards-pane"
            floods={floods}
            planARoute={planARoute}
            planBRoute={planBRoute}
            planAId={planAId}
            planBId={planBId}
          />
        </Pane>

        <Pane name="markers-pane" style={{ zIndex: 620 }}>
          {incidentLocation && (
            <CircleMarker
              pane="markers-pane"
              center={center}
              radius={9}
              pathOptions={{
                color: '#171717',
                fillColor: '#E8590C',
                fillOpacity: 1,
                weight: 2.5,
              }}
            >
              <Tooltip permanent direction="top" offset={[0, -8]}>
                <span className="text-xs font-semibold text-[#171717]">
                  Incident: {incidentLocation.label}
                </span>
              </Tooltip>
            </CircleMarker>
          )}

          {hospitals.map((h) => {
            const isPlanA = h.id === planAId;
            const isPlanB = h.id === planBId;
            const color = isPlanA ? '#E8590C' : isPlanB ? '#292825' : '#858078';
            const radius = isPlanA ? 9 : isPlanB ? 8 : 5;

            return (
              <CircleMarker
                key={h.id}
                pane="markers-pane"
                center={[h.lat, h.lng]}
                radius={radius}
                pathOptions={{
                  color: '#FFFCF7',
                  fillColor: color,
                  fillOpacity: isPlanA || isPlanB ? 1 : 0.78,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-xs text-[#171717]">
                    <p className="font-semibold">{h.name}</p>
                    <p className="text-[#65615B]">{h.area}</p>
                    {isPlanA && <p className="mt-1 font-semibold text-[#E8590C]">Current Plan A</p>}
                    {isPlanB && <p className="mt-1 font-semibold text-[#292825]">Current Plan B</p>}
                  </div>
                </Popup>
                {(isPlanA || isPlanB) && (
                  <Tooltip permanent direction="right" offset={[8, 0]}>
                    <span className="text-xs font-semibold text-[#171717]">
                      {isPlanA ? 'Plan A' : 'Plan B'}: {h.area}
                    </span>
                  </Tooltip>
                )}
              </CircleMarker>
            );
          })}
        </Pane>
      </MapContainer>
    </div>
  );
}
