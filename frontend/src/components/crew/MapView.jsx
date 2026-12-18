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
    <div className="h-[420px] w-full overflow-hidden rounded-xl2 border border-navy/10 bg-white shadow-card lg:h-[540px]">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom
        className="h-full w-full z-0"
      >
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
                color: '#22D3CF',
                weight: 4.5,
                dashArray: '10 10',
                lineCap: 'round',
                lineJoin: 'round',
                opacity: 0.92,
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
                color: '#3765E0',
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
                color: '#020B22',
                fillColor: '#22D3CF',
                fillOpacity: 1,
                weight: 2.5,
              }}
            >
              <Tooltip permanent direction="top" offset={[0, -8]}>
                <span className="text-xs font-semibold">Incident: {incidentLocation.label}</span>
              </Tooltip>
            </CircleMarker>
          )}

          {hospitals.map((h) => {
            const isPlanA = h.id === planAId;
            const isPlanB = h.id === planBId;
            const color = isPlanA ? '#3765E0' : isPlanB ? '#22D3CF' : '#64748B';
            const radius = isPlanA ? 9 : isPlanB ? 8 : 5;

            return (
              <CircleMarker
                key={h.id}
                pane="markers-pane"
                center={[h.lat, h.lng]}
                radius={radius}
                pathOptions={{
                  color: '#FFFFFF',
                  fillColor: color,
                  fillOpacity: isPlanA || isPlanB ? 1 : 0.78,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-xs">
                    <p className="font-semibold">{h.name}</p>
                    <p className="text-navy/70">{h.area}</p>
                    {isPlanA && <p className="mt-1 font-semibold text-brand">Current Plan A</p>}
                    {isPlanB && <p className="mt-1 font-semibold text-teal">Current Plan B</p>}
                  </div>
                </Popup>
                {(isPlanA || isPlanB) && (
                  <Tooltip permanent direction="right" offset={[8, 0]}>
                    <span className="text-xs font-semibold">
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
