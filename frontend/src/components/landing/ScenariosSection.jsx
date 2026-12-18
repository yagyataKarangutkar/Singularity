import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import scenariosData from '../../data/scenarios.json';
import { useStore } from '../../store/index.js';
import heroPhoto from '../../assets/hero-ambulance.webp';
import hospitalEdPhoto from '../../assets/hospital-ed-ready.jpg';
import trafficPhoto from '../../assets/urban-traffic.webp';
import SplitText from '../reactbits/SplitText.jsx';
import SimulatedBadge from '../shared/SimulatedBadge.jsx';

const SCENARIO_MEDIA = {
  kurla_stemi: {
    image: heroPhoto,
    alt: 'Ambulance responding in Mumbai evening monsoon conditions',
    summary: 'Nearest hospital unconfirmed; farther 24×7 cath lab wins by 3.5 min expected time.',
  },
  bandra_stroke: {
    image: hospitalEdPhoto,
    alt: 'Hospital emergency clinicians preparing acute stroke bay',
    summary: 'Evaluates CT scanner and thrombolysis readiness across Bandra and Sion.',
  },
  sion_head_trauma: {
    image: trafficPhoto,
    alt: 'Mumbai arterial roadway traffic congestion',
    summary: 'Filters strictly for neurosurgery on call, operating theatre, and O-negative blood.',
  },
};

export default function ScenariosSection() {
  const navigate = useNavigate();
  const setEmergency = useStore((s) => s.setEmergency);
  const [selectedId, setSelectedId] = useState('kurla_stemi');

  const scenarios = scenariosData.scenarios || [];

  const handleRun = (e, id) => {
    e.stopPropagation();
    setSelectedId(id);
    setEmergency(id);
    navigate('/crew/recommendations');
  };

  return (
    <section className="border-t border-[#DDD5CA] bg-[#EAE4DA] py-24 text-[#171717] sm:py-32">
      <div className="mx-auto max-w-6xl space-y-12 px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
                Interactive Presets
              </span>
              <SimulatedBadge className="bg-[#FFFCF7]" />
            </div>
            <h2 className="font-display text-[clamp(34px,4.2vw,56px)] font-bold uppercase leading-[1.0] tracking-[-0.02em] text-[#171717]">
              <SplitText
                text={'EXPLORE REAL-WORLD-STYLE\nSCENARIOS.'}
                triggerOnScroll
                stagger={0.05}
              />
            </h2>
          </div>
        </div>

        <div className="gh-stagger-group grid gap-6 md:grid-cols-3">
          {scenarios.map((s) => {
            const media = SCENARIO_MEDIA[s.id] || SCENARIO_MEDIA.kurla_stemi;
            const isSelected = selectedId === s.id;

            return (
              <article
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                className={`gh-stagger-item group cursor-pointer overflow-hidden rounded-[20px] border transition ${
                  isSelected
                    ? 'border-[#E8590C] bg-[#FFFCF7] shadow-[0_14px_34px_rgba(23,23,23,0.06)]'
                    : 'border-[#DDD5CA] bg-[#FFFCF7]/90 hover:border-[#171717]/30'
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAE4DA]">
                  <img
                    src={media.image}
                    alt={media.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171717]/70 via-transparent to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#FFFCF7]">
                    <span>{s.conditionCode.replace('_', ' ')}</span>
                    <span className="text-[#EAE4DA]">{s.location.label}</span>
                  </div>
                </div>

                <div className="space-y-3 p-6">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-[#171717]">
                      {s.title}
                    </h3>
                    {isSelected && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#E8590C]" />
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-[#65615B]">{media.summary}</p>

                  <button
                    type="button"
                    onClick={(e) => handleRun(e, s.id)}
                    className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold uppercase tracking-wider text-[#E8590C] transition group-hover:translate-x-0.5 hover:text-[#C94C0B] hover:underline"
                  >
                    Run this scenario
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
