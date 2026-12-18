import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import hospitalsData from '../../data/hospitals.json';
import readinessData from '../../data/readiness.json';
import scenariosData from '../../data/scenarios.json';
import floodsData from '../../data/floods.json';
import { rankHospitals, pickPlanB } from '../../engine/ranking.js';
import SplitText from '../reactbits/SplitText.jsx';
import BlurText from '../reactbits/BlurText.jsx';
import CountUp from '../reactbits/CountUp.jsx';
import SimulatedBadge from '../shared/SimulatedBadge.jsx';

export default function ProblemSection() {
  const comparison = useMemo(() => {
    const kurlaStemi = (scenariosData.scenarios || []).find((s) => s.id === 'kurla_stemi');
    if (!kurlaStemi) return null;

    const result = rankHospitals({
      scenario: kurlaStemi,
      hospitals: hospitalsData.hospitals,
      readiness: readinessData.readiness,
      floods: floodsData.floods,
      reservations: [],
    });

    const planA = result.ranking[0];
    const nearest = result.ranking.reduce(
      (best, h) => (h.etaP80 < best.etaP80 ? h : best),
      result.ranking[0]
    );
    const planB = planA ? pickPlanB(result, planA.hospitalId) : null;
    const shatabdi = (hospitalsData.hospitals || []).find(
      (h) => h.id === 'h_govandi_shatabdi'
    );

    return { planA, nearest, planB, shatabdi };
  }, []);

  if (!comparison?.planA || !comparison?.nearest) return null;

  const { planA, nearest, planB, shatabdi } = comparison;
  const saved = (nearest.expectedMinutes - planA.expectedMinutes).toFixed(1);

  return (
    <section className="border-t border-[#DDD5CA] bg-[#EAE4DA] py-24 text-[#171717] sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-14 px-5 lg:grid-cols-12 lg:items-start">
        {/* Left editorial thesis */}
        <div className="space-y-6 lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
              Distance vs Expected Time
            </span>
            <SimulatedBadge className="bg-[#FFFCF7]" />
          </div>

          <h2 className="font-display text-[clamp(34px,4vw,54px)] font-bold uppercase leading-[1.0] tracking-[-0.02em] text-[#171717]">
            <SplitText
              text={"THE NEAREST HOSPITAL\nISN'T ALWAYS THE\nRIGHT ONE."}
              triggerOnScroll
              stagger={0.05}
            />
          </h2>

          <BlurText className="text-sm leading-relaxed text-[#65615B]">
            &ldquo;A cardiac patient in Govandi is taken to a hospital whose ICU has been shut since February 2025.&rdquo;
          </BlurText>

          {shatabdi && (
            <div className="border-l-2 border-[#E8590C] pl-4 text-xs text-[#65615B]">
              <p className="font-semibold text-[#171717]">{shatabdi.name}</p>
              <p>{shatabdi.realFact} — excluded by capability filtering before ranking.</p>
            </div>
          )}

          <Link
            to="/crew/new-emergency"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#E8590C] transition hover:text-[#C94C0B] hover:underline"
          >
            Run live ranking in Crew Flow
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Right decision-support comparison (live from rankHospitals) */}
        <div className="gh-stagger-group space-y-6 lg:col-span-7">
          {/* #1 Recommended Plan A */}
          <div className="gh-stagger-item rounded-[20px] border border-[#DDD5CA] bg-[#FFFCF7] p-6 shadow-[0_12px_32px_rgba(23,23,23,0.05)] sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#DDD5CA] pb-5">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#E8590C]">
                  <span className="h-2 w-2 rounded-full bg-[#E8590C]" />
                  Rank #{planA.rank} · Plan A Recommended
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-[#171717]">
                  {planA.name}
                </h3>
                <p className="text-xs text-[#65615B]">
                  24×7 Cath Lab · Confirmed {planA.ageMin} min ago
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="font-display text-4xl font-bold tracking-tight text-[#171717] sm:text-5xl">
                  <CountUp to={planA.expectedMinutes} decimals={1} />{' '}
                  <span className="text-base font-medium text-[#858078]">min</span>
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E8590C]">
                  {saved} min faster E[T]
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
              <div>
                <p className="text-[#858078]">Drive ETA (P80)</p>
                <p className="mt-0.5 font-display text-base font-bold text-[#171717]">
                  {planA.etaP80} min
                </p>
                <p className="text-[11px] text-[#65615B]">incl. +{planA.floodDelayMin}m flood</p>
              </div>
              <div>
                <p className="text-[#858078]">Readiness (p)</p>
                <p className="mt-0.5 font-display text-base font-bold text-[#171717]">
                  <CountUp to={Math.round(planA.p * 100)} suffix="%" />
                </p>
                <p className="text-[11px] text-[#71836A]">fresh beacon</p>
              </div>
              <div>
                <p className="text-[#858078]">Door-to-care</p>
                <p className="mt-0.5 font-display text-base font-bold text-[#171717]">
                  {planA.d} min
                </p>
              </div>
              <div>
                <p className="text-[#858078]">Backup (Plan B)</p>
                <p className="mt-0.5 font-display text-base font-bold text-[#171717]">
                  {planB?.area || 'Sion'}
                </p>
                <p className="text-[11px] text-[#65615B]">cost {planA.backupCost} min</p>
              </div>
            </div>
          </div>

          {/* #2 Nearest (Higher Expected Time) */}
          <div className="gh-stagger-item rounded-[20px] border border-[#DDD5CA] bg-[#F6F1EA] p-6 sm:p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#DDD5CA] pb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#858078]">
                  Rank #{nearest.rank} · Nearest by distance
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-[#171717]">
                  {nearest.name}
                </h3>
                <p className="text-xs text-[#65615B]">
                  Cath lab unconfirmed · Falls back to prior probability
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="font-display text-4xl font-bold tracking-tight text-[#65615B] sm:text-5xl">
                  <CountUp to={nearest.expectedMinutes} decimals={1} />{' '}
                  <span className="text-base font-medium text-[#858078]">min</span>
                </p>
                <p className="text-[11px] text-[#858078]">expected time</p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
              <div>
                <p className="text-[#858078]">Drive ETA (P80)</p>
                <p className="mt-0.5 font-display text-base font-bold text-[#171717]">
                  {nearest.etaP80} min
                </p>
              </div>
              <div>
                <p className="text-[#858078]">Readiness (p)</p>
                <p className="mt-0.5 font-display text-base font-bold text-[#E8590C]">
                  {Math.round(nearest.p * 100)}%
                </p>
                <p className="text-[11px] text-[#858078]">unconfirmed</p>
              </div>
              <div>
                <p className="text-[#858078]">Door-to-care</p>
                <p className="mt-0.5 font-display text-base font-bold text-[#171717]">
                  {nearest.d} min
                </p>
              </div>
              <div>
                <p className="text-[#858078]">Refusal backup cost</p>
                <p className="mt-0.5 font-display text-base font-bold text-[#171717]">
                  {nearest.backupCost} min
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
