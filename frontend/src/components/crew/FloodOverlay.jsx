import { Polyline, Tooltip } from 'react-leaflet';

export default function FloodOverlay({ floods = [] }) {
  const activeFloods = floods.filter((f) => f.active !== false && Array.isArray(f.polyline));

  return (
    <>
      {activeFloods.map((flood) => {
        const isBlockage = Boolean(flood.simulated);
        return (
          <Polyline
            key={flood.id}
            positions={flood.polyline}
            pathOptions={{
              color: isBlockage ? '#F0605D' : '#3765E0',
              weight: isBlockage ? 8 : 10,
              dashArray: isBlockage ? '6 6' : undefined,
              opacity: isBlockage ? 0.85 : 0.35,
            }}
          >
            <Tooltip sticky>
              <div className="text-xs font-medium">
                {flood.label} (+{flood.delayMin} min)
              </div>
            </Tooltip>
          </Polyline>
        );
      })}
    </>
  );
}
