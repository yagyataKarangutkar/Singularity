import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { fetchOsrmRoutes } from '../../services/osrmRouting.js';
import hospitalsData from '../../data/hospitals.json';

const DEFAULT_ORIGIN = [19.0728, 72.8826]; // Kurla (W)
const DEFAULT_PLAN_A_ID = 'h_kurla_b'; // Chembur Heart & Vascular Centre (sim)
const DEFAULT_PLAN_B_ID = 'h_sion_d'; // Sion Trauma & Cardiac Institute (sim)

function FitBothRoutes({ origin, coordsA, coordsB, visible }) {
  const map = useMap();

  useEffect(() => {
    const allPts = [
      origin,
      ...(Array.isArray(coordsA) ? coordsA : []),
      ...(Array.isArray(coordsB) ? coordsB : []),
    ].filter(Boolean);

    if (allPts.length >= 2) {
      map.invalidateSize({ animate: false });
      map.fitBounds(allPts, { padding: [26, 26], maxZoom: 13, animate: false });
    }
  }, [map, origin, coordsA, coordsB, visible]);

  return null;
}

export default function PlanBRealRouteCard({
  origin = DEFAULT_ORIGIN,
  planAId = DEFAULT_PLAN_A_ID,
  planBId = DEFAULT_PLAN_B_ID,
  visible = true,
  onMetaLoaded,
}) {
  const [routeA, setRouteA] = useState(null);
  const [routeB, setRouteB] = useState(null);
  const [error, setError] = useState(null);

  const hospList = hospitalsData.hospitals || [];
  const hospA = hospList.find((h) => h.id === planAId) || hospList.find((h) => h.id === DEFAULT_PLAN_A_ID);
  const hospB = hospList.find((h) => h.id === planBId) || hospList.find((h) => h.id === DEFAULT_PLAN_B_ID);

  useEffect(() => {
    if (!hospA || !hospB) return undefined;
    const controller = new AbortController();

    Promise.allSettled([
      fetchOsrmRoutes({
        origin,
        destination: [hospA.lat, hospA.lng],
        alternatives: false,
        hour: 19,
        monsoon: true,
        destinationLabel: hospA.name,
        signal: controller.signal,
      }),
      fetchOsrmRoutes({
        origin,
        destination: [hospB.lat, hospB.lng],
        alternatives: false,
        hour: 19,
        monsoon: true,
        destinationLabel: hospB.name,
        signal: controller.signal,
      }),
    ]).then(([resA, resB]) => {
      if (controller.signal.aborted) return;

      const parsedA = resA.status === 'fulfilled' ? resA.value?.[0] : null;
      const parsedB = resB.status === 'fulfilled' ? resB.value?.[0] : null;

      setRouteA(parsedA);
      setRouteB(parsedB);

      if (!parsedA && !parsedB) {
        setError('OSRM alternative route unavailable');
      } else {
        setError(null);
        onMetaLoaded?.({
          planAArea: hospA.area,
          planBArea: hospB.area,
          planBDistanceKm: parsedB?.distanceKm ?? null,
          planBMinutes: parsedB?.estimatedMinutes ?? null,
        });
      }
    });

    return () => controller.abort();
  }, [origin, hospA, hospB, onMetaLoaded]);

  return (
    <div className="gh-editorial-map relative h-full w-full overflow-hidden rounded-2xl border border-[#DDD5CA] bg-[#EAE4DA]">
      <style>{`
        .gh-editorial-map .leaflet-tile-pane {
          filter: grayscale(0.92) brightness(1.06) contrast(0.9) sepia(0.08);
        }
      `}</style>
      <MapContainer
        center={origin}
        zoom={12}
        zoomControl={false}
        attributionControl={false}
        scrollWheelZoom={false}
        dragging={false}
        doubleClickZoom={false}
        className="h-full w-full z-0"
      >
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />

        <FitBothRoutes
          origin={origin}
          coordsA={routeA?.coordinates}
          coordsB={routeB?.coordinates}
          visible={visible}
        />

        {routeA?.coordinates?.length >= 2 && (
          <Polyline
            positions={routeA.coordinates}
            pathOptions={{
              color: '#292825',
              weight: 3,
              opacity: 0.72,
              dashArray: '6 6',
              lineCap: 'round',
              lineJoin: 'round',
            }}
          />
        )}

        {routeB?.coordinates?.length >= 2 && (
          <>
            <Polyline
              positions={routeB.coordinates}
              pathOptions={{
                color: '#171717',
                weight: 6,
                opacity: 0.16,
                lineCap: 'round',
                lineJoin: 'round',
              }}
            />
            <Polyline
              positions={routeB.coordinates}
              pathOptions={{
                color: '#E8590C',
                weight: 4,
                opacity: 0.96,
                lineCap: 'round',
                lineJoin: 'round',
              }}
            />
          </>
        )}

        <CircleMarker
          center={origin}
          radius={5}
          pathOptions={{ color: '#FFFCF7', weight: 2, fillColor: '#171717', fillOpacity: 1 }}
        >
          <Tooltip direction="top" offset={[0, -6]} opacity={0.9}>
            Ambulance origin
          </Tooltip>
        </CircleMarker>

        {hospA && routeA?.coordinates?.length >= 2 && (
          <CircleMarker
            center={[hospA.lat, hospA.lng]}
            radius={5}
            pathOptions={{ color: '#FFFCF7', weight: 1.5, fillColor: '#292825', fillOpacity: 0.9 }}
          >
            <Tooltip direction="top" offset={[0, -6]} opacity={0.9}>
              Plan A declined ({hospA.area})
            </Tooltip>
          </CircleMarker>
        )}

        {hospB && routeB?.coordinates?.length >= 2 && (
          <CircleMarker
            center={[hospB.lat, hospB.lng]}
            radius={6}
            pathOptions={{ color: '#FFFCF7', weight: 2, fillColor: '#E8590C', fillOpacity: 1 }}
          >
            <Tooltip direction="right" offset={[6, 0]} opacity={0.95}>
              Plan B active ({hospB.area})
            </Tooltip>
          </CircleMarker>
        )}
      </MapContainer>

      {error && (
        <div className="absolute inset-0 z-[450] flex items-center justify-center bg-[#F6F1EA]/90 px-4 text-center text-[11px] font-medium text-[#171717]">
          {error} — straight-line fallback disabled.
        </div>
      )}
    </div>
  );
}
