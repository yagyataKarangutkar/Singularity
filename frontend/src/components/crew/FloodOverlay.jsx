import { Polyline, Tooltip } from 'react-leaflet';

export default function FloodOverlay({ floods = [] }) {
  const activeFloods = floods.filter((f) => f.active !== false && Array.isArray(f.polyline));

  return (
    <>
      {activeFloods.map((flood) => (
        <Polyline
          key={flood.id}
          positions={flood.polyline}
          pathOptions={{
            color: '#3765E0',
            weight: 10,
            opacity: 0.35,
          }}
        >
          <Tooltip sticky>
            <div className="text-xs font-medium">
              {flood.label} (+{flood.delayMin} min)
            </div>
          </Tooltip>
        </Polyline>
      ))}
    </>
  );
}
