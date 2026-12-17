import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, Tooltip } from 'react-leaflet';
import FloodOverlay from './FloodOverlay.jsx';

export default function MapView({
  incidentLocation,
  hospitals = [],
  planAId,
  planBId,
  routes = {},
  floods = [],
}) {
  const center = incidentLocation
    ? [incidentLocation.lat, incidentLocation.lng]
    : [19.0728, 72.8826];

  const planAHosp = hospitals.find((h) => h.id === planAId);
  const planBHosp = hospitals.find((h) => h.id === planBId);

  const getRoute = (hospital) => {
    if (!hospital) return null;
    if (Array.isArray(routes?.[hospital.id]) && routes[hospital.id].length >= 2) {
      return routes[hospital.id];
    }
    return [center, [hospital.lat, hospital.lng]];
  };

  const planARoute = getRoute(planAHosp);
  const planBRoute = getRoute(planBHosp);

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

        <FloodOverlay floods={floods} />

        {planBRoute && (
          <Polyline
            positions={planBRoute}
            pathOptions={{
              color: '#22D3CF',
              weight: 4,
              dashArray: '8 8',
              opacity: 0.9,
            }}
          />
        )}

        {planARoute && (
          <Polyline
            positions={planARoute}
            pathOptions={{
              color: '#3765E0',
              weight: 5,
              opacity: 0.95,
            }}
          />
        )}

        {incidentLocation && (
          <CircleMarker
            center={center}
            radius={9}
            pathOptions={{
              color: '#020B22',
              fillColor: '#22D3CF',
              fillOpacity: 1,
              weight: 2,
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
              center={[h.lat, h.lng]}
              radius={radius}
              pathOptions={{
                color: '#FFFFFF',
                fillColor: color,
                fillOpacity: isPlanA || isPlanB ? 1 : 0.75,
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
      </MapContainer>
    </div>
  );
}
