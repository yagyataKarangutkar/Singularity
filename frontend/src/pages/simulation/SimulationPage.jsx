import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import simulationData from '../../data/simulation.json';
import SimulatedBadge from '../../components/shared/SimulatedBadge.jsx';
import CountUp from '../../components/reactbits/CountUp.jsx';

const CHART_TOOLTIP_STYLE = {
  backgroundColor: '#FFFCF7',
  border: '1px solid #DDD5CA',
  borderRadius: '12px',
  boxShadow: '0 10px 28px rgba(23, 23, 23, 0.08)',
  color: '#171717',
  fontSize: '12px',
};

const POLICY_BAR_COLORS = {
  'Nearest hospital': '#292825',
  'Golden Hour': '#E8590C',
};

export default function SimulationPage() {
  const rootRef = useRef(null);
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

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.sim-stagger', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.08,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="space-y-8">
      {/* Header */}
      <div className="sim-stagger flex flex-wrap items-end justify-between gap-4 border-b border-[#DDD5CA] pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
              {label} · Illustrative Model
            </span>
            <SimulatedBadge />
          </div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#171717] sm:text-4xl">
            Simulation Results
          </h1>
          <p className="max-w-2xl text-sm text-[#65615B]">{note}</p>
        </div>

        <Link
          to="/crew/new-emergency"
          className="inline-flex items-center gap-2 rounded-xl bg-[#E8590C] px-4 py-2.5 text-xs font-semibold text-[#FFFCF7] transition hover:bg-[#C94C0B]"
        >
          Test live Crew routing
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Editorial Warm Summary Surface — replaces bright blue block */}
      <section className="sim-stagger rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-6 shadow-[0_6px_20px_rgba(23,23,23,0.04)] sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#858078]">
            {label} impact across {runs} synthetic monsoon-evening runs
          </p>
          <span className="text-xs font-medium text-[#65615B]">
            Comparison: Nearest Hospital vs Golden Hour
          </span>
        </div>

        <div className="grid divide-y divide-[#DDD5CA] border-t border-[#DDD5CA] pt-6 md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="pb-5 md:pb-0 md:pr-6">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Average time saved
            </p>
            <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#E8590C] lg:text-4xl">
              -<CountUp to={avgDelta} duration={900} /> min
            </p>
            <p className="mt-1.5 text-sm text-[#65615B]">
              Faster average time to definitive care ({nearest.avgMinToDefinitive} → {ours.avgMinToDefinitive} min)
            </p>
          </div>

          <div className="py-5 md:px-6 md:py-0">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Second transfers
            </p>
            <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#171717] lg:text-4xl">
              {nearest.secondTransferPct}% → {ours.secondTransferPct}%
            </p>
            <p className="mt-1.5 text-sm text-[#65615B]">
              Patients needing a second transfer (-{transferReductionPct}% relative)
            </p>
          </div>

          <div className="pt-5 md:pl-6 md:pt-0">
            <p className="text-xs font-medium uppercase tracking-wider text-[#858078]">
              Dataset sample size
            </p>
            <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#171717] lg:text-4xl">
              <CountUp to={runs} duration={900} />
            </p>
            <p className="mt-1.5 text-sm text-[#65615B]">
              Simulated runs (illustrative only)
            </p>
          </div>
        </div>
      </section>

      {/* Bar charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="sim-stagger rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-6 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#171717]">
                Average minutes to definitive care ({label})
              </h2>
              <p className="mt-0.5 text-xs text-[#65615B]">Lower is better</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-[#65615B]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#292825]" /> Nearest
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#E8590C]" /> Golden Hour
              </span>
            </div>
          </div>

          <div className="mt-5 h-56 w-full sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeComparisonData} barSize={56}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DED4" vertical={false} />
                <XAxis
                  dataKey="policy"
                  tick={{ fill: '#77716A', fontSize: 12 }}
                  axisLine={{ stroke: '#E5DED4' }}
                  tickLine={false}
                />
                <YAxis
                  unit=" min"
                  tick={{ fill: '#77716A', fontSize: 12 }}
                  axisLine={{ stroke: '#E5DED4' }}
                  tickLine={false}
                />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} cursor={{ fill: '#F6F1EA' }} />
                <Bar dataKey="minutes" name="Minutes to definitive care" radius={[8, 8, 0, 0]}>
                  {timeComparisonData.map((entry) => (
                    <Cell
                      key={entry.policy}
                      fill={POLICY_BAR_COLORS[entry.policy] || '#E8590C'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="sim-stagger rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-6 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#171717]">
                Patients needing a second transfer ({label})
              </h2>
              <p className="mt-0.5 text-xs text-[#65615B]">Percentage of cases refused after arrival</p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-[#65615B]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#B8AA98]" /> Nearest
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#E8590C]" /> Golden Hour
              </span>
            </div>
          </div>

          <div className="mt-5 h-56 w-full sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={transferComparisonData} barSize={56}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DED4" vertical={false} />
                <XAxis
                  dataKey="policy"
                  tick={{ fill: '#77716A', fontSize: 12 }}
                  axisLine={{ stroke: '#E5DED4' }}
                  tickLine={false}
                />
                <YAxis
                  unit="%"
                  tick={{ fill: '#77716A', fontSize: 12 }}
                  axisLine={{ stroke: '#E5DED4' }}
                  tickLine={false}
                />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} cursor={{ fill: '#F6F1EA' }} />
                <Bar dataKey="pct" name="Second-transfer rate (%)" radius={[8, 8, 0, 0]}>
                  {transferComparisonData.map((entry) => (
                    <Cell
                      key={entry.policy}
                      fill={entry.policy === 'Golden Hour' ? '#E8590C' : '#B8AA98'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Line chart by hour */}
      <section className="sim-stagger rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-6 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
        <h2 className="font-display text-lg font-bold text-[#171717]">
          Expected time to treatment by hour of day ({label})
        </h2>
        <p className="mt-1 text-xs text-[#65615B]">Monsoon evening peak comparison</p>
        <div className="mt-5 h-64 w-full sm:h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={byHour}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5DED4" vertical={false} />
              <XAxis
                dataKey="hour"
                tick={{ fill: '#77716A', fontSize: 12 }}
                axisLine={{ stroke: '#E5DED4' }}
                tickLine={false}
              />
              <YAxis
                unit=" min"
                tick={{ fill: '#77716A', fontSize: 12 }}
                axisLine={{ stroke: '#E5DED4' }}
                tickLine={false}
                domain={[45, 85]}
              />
              <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: '12px', color: '#65615B', paddingTop: '8px' }} />
              <Line
                type="monotone"
                dataKey="nearest"
                name="Nearest hospital"
                stroke="#292825"
                strokeWidth={2.25}
                strokeDasharray="5 4"
                dot={{ r: 3.5, fill: '#292825', strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="ours"
                name="Golden Hour"
                stroke="#E8590C"
                strokeWidth={3}
                dot={{ r: 4, fill: '#E8590C', strokeWidth: 0 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* How we simulated this */}
      <section className="sim-stagger space-y-2 rounded-2xl border border-[#DDD5CA] bg-[#EAE4DA]/65 p-6">
        <h2 className="font-display text-lg font-bold text-[#171717]">How we simulated this</h2>
        <p className="text-sm leading-relaxed text-[#65615B]">
          Synthetic monsoon-evening incidents are sampled by ward and hour across Mumbai, with hospital readiness drawn from the same historical priors used in the engine across {runs} runs.
        </p>
        <p className="text-xs font-semibold text-[#858078]">
          Illustrative until the full simulation runs. These are simulated figures, not real clinical trial results.
        </p>
      </section>
    </div>
  );
}
