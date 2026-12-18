const ROWS = [
  {
    component: 'Hospital list and claimed services',
    real: 'OSM, ABDM Health Facility Registry, BMC open data',
    simulated: 'Gaps filled by hand',
  },
  {
    component: 'Road network and base travel time',
    real: 'OSM / OSRM',
    simulated: 'None, in the full product',
  },
  {
    component: 'Rainfall and flood hotspots',
    real: 'BMC weather stations archive, mumbaiflood.in',
    simulated: 'Flood events for the demo',
  },
  {
    component: 'Traffic',
    real: 'TomTom index, aggregate',
    simulated: 'Hourly speed multipliers',
  },
  {
    component: 'Bed / specialist / equipment readiness',
    real: 'None',
    simulated: 'Beacon feed with a published JSON schema',
  },
  {
    component: 'Incidents and outcomes',
    real: 'None',
    simulated: 'Synthetic calls',
  },
];

export default function RealVsSimulated() {
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7]">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[#EAE4DA] text-[#65615B]">
            <tr>
              <th className="px-4 py-3 font-semibold">Component</th>
              <th className="px-4 py-3 font-semibold">Real (public)</th>
              <th className="px-4 py-3 font-semibold">Simulated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#DDD5CA] text-[#171717]">
            {ROWS.map((row) => (
              <tr key={row.component}>
                <td className="px-4 py-3 font-medium">{row.component}</td>
                <td className="px-4 py-3 text-[#65615B]">{row.real}</td>
                <td className="px-4 py-3 text-[#65615B]">{row.simulated}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs font-semibold text-[#65615B]">
        Everything in this prototype is dummy data.
      </p>
    </div>
  );
}
