import { CircleMarker, Polyline, Tooltip } from 'react-leaflet';
import { snapHazardToRoute } from '../../services/osrmRouting.js';

export default function FloodOverlay({
  floods = [],
  planARoute = null,
  planBRoute = null,
  planAId = null,
  planBId = null,
  pane = 'overlayPane',
}) {
  const activeFloods = floods.filter((f) => f.active !== false);

  return (
    <>
      {activeFloods.map((flood) => {
        const isBlockage = Boolean(flood.simulated);
        const affectsPlanA = planAId && Array.isArray(flood.affects) && flood.affects.includes(planAId);
        const affectsPlanB = planBId && Array.isArray(flood.affects) && flood.affects.includes(planBId);
        const targetRoute = affectsPlanA ? planARoute : affectsPlanB ? planBRoute : planARoute;
        const snappedPositions = snapHazardToRoute(flood, targetRoute);

        return (
          <div key={flood.id}>
            {Array.isArray(snappedPositions) && snappedPositions.length >= 2 && (
              <Polyline
                pane={pane}
                positions={snappedPositions}
                pathOptions={{
                  color: isBlockage ? '#F0605D' : '#3765E0',
                  weight: isBlockage ? 8 : 10,
                  lineCap: 'round',
                  lineJoin: 'round',
                  dashArray: isBlockage ? '6 8' : undefined,
                  opacity: isBlockage ? 0.9 : 0.4,
                }}
              >
                <Tooltip sticky>
                  <div className="text-xs font-medium">
                    {flood.label} (+{flood.delayMin} min)
                  </div>
                </Tooltip>
              </Polyline>
            )}

            {isBlockage && Array.isArray(flood.blockedPoint) && (
              <CircleMarker
                center={flood.blockedPoint}
                radius={7}
                pathOptions={{
                  color: '#FFFFFF',
                  fillColor: '#F0605D',
                  fillOpacity: 1,
                  weight: 2,
                }}
              >
                <Tooltip direction="top" offset={[0, -6]}>
                  <span className="text-xs font-semibold text-alert">
                    Blocked: {flood.label}
                  </span>
                </Tooltip>
              </CircleMarker>
            )}
          </div>
        );
      })}
    </>
  );
}
