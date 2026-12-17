import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import simulationData from '../../data/simulation.json';

export default function SimulationPage() {
  const { label, note, runs, nearest, ours, byHour } = simulationData;

  const avgDelta = nearest.avgMinToDefinitive - ours.avgMinToDefinitive;
  const transferReductionPct = Math.round(
    ((nearest.secondTransferPct - ours.secondTransferPct) / nearest.secondTransferPct) * 100
  );

  const timeComparisonData = [
    { policy: 'Nearest hospital', minutes: nearest.avgMinToDefinitive },
    { policy: 'Golden Hour', minutes: ours.avgMinToDefinitive },
  ];

  const transferComparisonData = [
    { policy: 'Nearest hospital', pct: nearest.secondTransferPct },
    { policy: 'Golden Hour', pct: ours.secondTransferPct },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-brand/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-brand">
            {label} — Illustrative
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-navy">
            <span className="relative inline-block">
              <span className="absolute -left-1.5 top-1 h-2.5 w-2.5 rounded-full bg-alert/30" />
              <span className="relative">Simulation</span>
            </span>{' '}
            Results
          </h1>
          <p className="mt-1 text-sm text-navy/70">{note}</p>
        </div>
      </div>

      {/* Full-width brand-blue stat cards */}
      <section className="rounded-xl2 bg-brand p-6 text-white shadow-card sm:p-8">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-white/80">
            {label} impact across {runs} synthetic monsoon-evening runs
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white/10 p-5">
            <p className="font-display text-3xl font-bold text-teal">-{avgDelta} min</p>
            <p className="mt-1 text-sm text-white/90">
              Faster average time to definitive care ({nearest.avgMinToDefinitive} → {ours.avgMinToDefinitive} min)
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-5">
            <p className="font-display text-3xl font-bold text-teal">
              {nearest.secondTransferPct}% → {ours.secondTransferPct}%
            </p>
            <p className="mt-1 text-sm text-white/90">
              Patients needing a second transfer (-{transferReductionPct}% relative)
            </p>
          </div>
          <div className="rounded-xl bg-white/10 p-5">
            <p className="font-display text-3xl font-bold text-white">{runs}</p>
            <p className="mt-1 text-sm text-white/90">
              Simulated runs (illustrative only)
            </p>
          </div>
        </div>
      </section>

      {/* Bar charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl2 bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-navy">
            Average minutes to definitive care ({label})
          </h2>
          <p className="mt-1 text-xs text-navy/60">Lower is better</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="policy" tick={{ fontSize: 12 }} />
                <YAxis unit=" min" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="minutes" fill="#3765E0" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl2 bg-white p-6 shadow-card">
          <h2 className="font-display text-lg font-bold text-navy">
            Patients needing a second transfer ({label})
          </h2>
          <p className="mt-1 text-xs text-navy/60">Percentage of cases refused after arrival</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={transferComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="policy" tick={{ fontSize: 12 }} />
                <YAxis unit="%" tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="pct" fill="#22D3CF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Line chart by hour */}
      <section className="rounded-xl2 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-navy">
          Expected time to treatment by hour of day ({label})
        </h2>
        <p className="mt-1 text-xs text-navy/60">Monsoon evening peak comparison</p>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={byHour}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="hour" tick={{ fontSize: 12 }} />
              <YAxis unit=" min" tick={{ fontSize: 12 }} domain={[45, 85]} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="nearest"
                name="Nearest hospital"
                stroke="#64748B"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="ours"
                name="Golden Hour"
                stroke="#3765E0"
                strokeWidth={3}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* How we simulated this */}
      <section className="rounded-xl2 bg-white p-6 shadow-card space-y-2">
        <h2 className="font-display text-lg font-bold text-navy">How we simulated this</h2>
        <p className="text-sm text-navy/75">
          Synthetic monsoon-evening incidents are sampled by ward and hour across Mumbai, with hospital readiness drawn from the same historical priors used in the engine across {runs} runs.
        </p>
        <p className="text-xs font-semibold text-navy/60">
          Illustrative until the full simulation runs. These are simulated figures, not real clinical trial results.
        </p>
      </section>
    </div>
  );
}
