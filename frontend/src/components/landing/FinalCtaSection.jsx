import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import paramedicPhoto from '../../assets/paramedic-portrait.webp';
import SplitText from '../reactbits/SplitText.jsx';
import MagneticButton from '../reactbits/MagneticButton.jsx';

export default function FinalCtaSection() {
  return (
    <section className="border-t border-[#DDD5CA] bg-[#F6F1EA] py-24 text-[#171717] sm:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-6">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
            Simulation Mode · Mumbai Prototype
          </span>

          <h2 className="font-display text-[clamp(40px,5vw,70px)] font-bold uppercase leading-[0.96] tracking-[-0.03em] text-[#171717]">
            <SplitText text={'EVERY MINUTE\nMATTERS.'} triggerOnScroll stagger={0.06} />
          </h2>

          <p className="max-w-md text-base leading-relaxed text-[#65615B] sm:text-lg">
            Help the ambulance reach the hospital that&apos;s ready.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <MagneticButton
              as={Link}
              to="/crew/new-emergency"
              className="inline-flex items-center gap-2 rounded-full bg-[#E8590C] px-6 py-3.5 text-sm font-semibold text-[#FFFCF7] shadow-[0_8px_20px_rgba(232,89,12,0.18)] transition hover:bg-[#C94C0B]"
            >
              <span>Explore Golden Hour</span>
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>

            <Link
              to="/login"
              className="inline-flex items-center rounded-full border border-[#DDD5CA] bg-[#FFFCF7] px-6 py-3.5 text-sm font-semibold text-[#171717] transition hover:bg-[#EAE4DA]"
            >
              Switch Roles
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="gh-clip-reveal relative aspect-[16/10] w-full overflow-hidden rounded-[24px] border border-[#DDD5CA] bg-[#EAE4DA] shadow-[0_20px_50px_rgba(23,23,23,0.08)]">
            <img
              src={paramedicPhoto}
              alt="Mumbai paramedic looking toward the city skyline"
              width={759}
              height={340}
              loading="lazy"
              className="gh-parallax-img h-full w-full object-cover object-right"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(23,23,23,0.02) 55%, rgba(23,23,23,0.45) 100%)',
              }}
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute bottom-4 left-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#DDD5CA] bg-[#FFFCF7]/95 px-3 py-1 text-[11px] font-semibold text-[#171717]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E8590C]" />
                Mumbai Emergency Corridor · Ready-First Routing
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
