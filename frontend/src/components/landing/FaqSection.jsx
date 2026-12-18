import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import corridorPhoto from '../../assets/hospital-corridor.webp';
import SplitText from '../reactbits/SplitText.jsx';

const FAQS = [
  {
    q: 'What if the hospital lies?',
    a: 'Self-reported readiness decays with age and is cross-checked against historical handover outcomes. Stale or unconfirmed hospitals lose confidence automatically.',
  },
  {
    q: 'What if there is no signal?',
    a: 'Crews can fall back to cached rankings and queued pre-alerts; if a hospital does not reply within 90 seconds, a simulated IVR call triggers while the ambulance keeps moving.',
  },
  {
    q: 'What if all hospitals look full?',
    a: 'When top-3 confidence drops below 50%, the screen surfaces all three options with confidence bars and a human dispatch coordinator steps in.',
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="relative overflow-hidden border-t border-[#0E0F12]/10 bg-[#EAE5DE] py-24 text-[#0E0F12] sm:py-32">
      {/* Soft-focus hospital corridor photograph softly blended on the left */}
      <img
        src={corridorPhoto}
        alt=""
        width={759}
        height={340}
        loading="lazy"
        aria-hidden="true"
        className="gh-parallax-img pointer-events-none absolute inset-0 h-full w-full object-cover object-left opacity-30"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(246,241,234,0.82) 0%, rgba(246,241,234,0.95) 50%, rgba(246,241,234,0.98) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
            FAQ
          </p>
          <h2 className="font-display text-[clamp(34px,4vw,52px)] font-bold uppercase leading-[1.0] tracking-[-0.02em] text-[#0E0F12]">
            <SplitText
              text={'COMMON QUESTIONS.\nCLEAR ANSWERS.'}
              triggerOnScroll
              stagger={0.05}
            />
          </h2>
          <p className="max-w-sm text-sm leading-relaxed text-[#191A1D]/75">
            Understand how Golden Hour responds when hospital data is stale, roads are blocked or connections fail.
          </p>
        </div>

        <div className="divide-y divide-[#0E0F12]/15 border-y border-[#0E0F12]/15 lg:col-span-7">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-lg font-semibold text-[#0E0F12]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#E8590C] transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="pr-8 text-sm leading-relaxed text-[#191A1D]/80">
                      {item.a}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
