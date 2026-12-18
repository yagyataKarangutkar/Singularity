import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { fetchOsrmRoutes } from '../../services/osrmRouting.js';

const KURLA_WEST = [19.0728, 72.8826];
const CHEMBUR_HOSPITAL = [19.0522, 72.9005];

function RoadRouteOverlay({
  routeCoords,
  startDraw,
  reducedMotion,
  routeDone,
  onRouteComplete,
}) {
  const map = useMap();
  const [points, setPoints] = useState([]);

  useEffect(() => {
    if (!Array.isArray(routeCoords) || routeCoords.length < 2) {
      setPoints([]);
      return undefined;
    }

    const project = () => {
      const projected = routeCoords.map((latLng) => {
        const pt = map.latLngToContainerPoint(latLng);
        return [Math.round(pt.x * 10) / 10, Math.round(pt.y * 10) / 10];
      });
      setPoints(projected);
    };

    project();
    map.fitBounds(routeCoords, { padding: [46, 46], maxZoom: 14, animate: false });
    map.on('move zoom viewreset resize', project);
    return () => {
      map.off('move zoom viewreset resize', project);
    };
  }, [map, routeCoords]);

  useEffect(() => {
    if (reducedMotion || !startDraw || routeDone || points.length < 2) return undefined;
    const timer = setTimeout(() => {
      onRouteComplete?.();
    }, 1820);
    return () => clearTimeout(timer);
  }, [startDraw, reducedMotion, routeDone, points.length, onRouteComplete]);

  if (points.length < 2) return null;

  const pathD = points
    .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${x} ${y}`)
    .join(' ');
  const incidentPt = points[0];
  const hospitalPt = points[points.length - 1];

  return (
    <svg
      className="pointer-events-none absolute inset-0 z-[450] h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <path
        d={pathD}
        fill="none"
        stroke="rgba(14,15,18,0.14)"
        strokeWidth={7}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d={pathD}
        fill="none"
        stroke="#E8590C"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        style={{
          strokeDasharray: 1,
          strokeDashoffset: reducedMotion || startDraw ? 0 : 1,
          transition: reducedMotion ? 'none' : 'stroke-dashoffset 1800ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      />

      {/* Incident pin */}
      <g transform={`translate(${incidentPt[0]}, ${incidentPt[1]})`}>
        {!reducedMotion && (
          <circle
            r={13}
            fill="#E8590C"
            opacity={0.28}
            className="animate-ping"
            style={{ transformOrigin: 'center', animationDuration: '2.2s' }}
          />
        )}
        <circle r={7} fill="#E8590C" stroke="#FFFCF7" strokeWidth={2.5} />
      </g>

      {/* Hospital pin ("H") */}
      <g
        transform={`translate(${hospitalPt[0]}, ${hospitalPt[1]})`}
        style={{
          opacity: reducedMotion || routeDone ? 1 : 0,
          transition: 'opacity 400ms ease-out',
        }}
      >
        <circle r={15} fill="#171717" stroke="#FFFCF7" strokeWidth={2.5} />
        <text
          x={0}
          y={4.5}
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="12"
          fontWeight="700"
          fontFamily="Space Grotesk, Inter, sans-serif"
        >
          H
        </text>
      </g>
    </svg>
  );
}

export default function HowItWorksMapCard({
  startDraw = false,
  reducedMotion = false,
  routeDone = false,
  onRouteComplete,
  onMetaLoaded,
}) {
  const [routeCoords, setRouteCoords] = useState(null);
  const [routeError, setRouteError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchOsrmRoutes({
      origin: KURLA_WEST,
      destination: CHEMBUR_HOSPITAL,
      alternatives: false,
      hour: 19,
      monsoon: true,
      destinationLabel: 'Chembur Heart & Vascular Centre (sim)',
      signal: controller.signal,
    })
      .then((routes) => {
        if (!controller.signal.aborted && routes[0]) {
          setRouteCoords(routes[0].coordinates);
          onMetaLoaded?.({
            distanceKm: routes[0].distanceKm,
            minutes: routes[0].estimatedMinutes + 3,
          });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setRouteError(err?.message || 'OSRM route unavailable');
        }
      });
    return () => controller.abort();
  }, [onMetaLoaded]);

  return (
    <div className="gh-editorial-map relative h-full w-full">
      <style>{`
        .gh-editorial-map .leaflet-tile-pane {
          filter: grayscale(0.92) brightness(1.08) contrast(0.88) sepia(0.08);
        }
      `}</style>
      <MapContainer
        center={[19.0625, 72.8915]}
        zoom={13}
        zoomControl={false}
        attributionControl={false}
        scrollWheelZoom={false}
        dragging={false}
        doubleClickZoom={false}
        className="h-full w-full z-0"
      >
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {routeCoords && (
          <RoadRouteOverlay
            routeCoords={routeCoords}
            startDraw={startDraw}
            reducedMotion={reducedMotion}
            routeDone={routeDone}
            onRouteComplete={onRouteComplete}
          />
        )}
      </MapContainer>

      {routeError && (
        <div className="absolute inset-x-4 top-16 z-[500] rounded-xl border border-[#B75B50]/40 bg-[#FFFCF7]/95 px-3 py-2 text-[11px] font-medium text-[#171717]">
          OSRM street route unavailable ({routeError}) — straight-line fallback disabled.
        </div>
      )}
    </div>
  );
}
