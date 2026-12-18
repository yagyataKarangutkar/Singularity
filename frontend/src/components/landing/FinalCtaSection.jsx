import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import paramedicPhoto from '../../assets/paramedic-portrait.webp';
import SplitText from '../reactbits/SplitText.jsx';
import MagneticButton from '../reactbits/MagneticButton.jsx';

export default function FinalCtaSection() {
  return (
    <section className="relative overflow-hidden bg-[#0E0F12] py-24 text-[#F6F1EA] sm:py-32">
      {/* Paramedic looking toward Mumbai skyline */}
      <img
        src={paramedicPhoto}
        alt="Mumbai paramedic looking toward the city skyline"
        width={759}
        height={340}
        loading="lazy"
        className="gh-parallax-img pointer-events-none absolute inset-0 h-full w-full object-cover object-right"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(14,15,18,0.94) 0%, rgba(14,15,18,0.75) 48%, rgba(14,15,18,0.22) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5">
        <div className="max-w-xl space-y-6">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
            Simulation Mode · Mumbai Prototype
          </span>

          <h2 className="font-display text-[clamp(40px,5.2vw,72px)] font-bold uppercase leading-[0.96] tracking-[-0.03em] text-[#F6F1EA]">
            <SplitText
              text={'EVERY MINUTE\nMATTERS.'}
              triggerOnScroll
              stagger={0.06}
            />
          </h2>

          <p className="text-base leading-relaxed text-[#EAE5DE]/85 sm:text-lg">
            Help the ambulance reach the hospital that&apos;s ready.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <MagneticButton
              as={Link}
              to="/crew/new-emergency"
              className="inline-flex items-center gap-2 rounded-full bg-[#E8590C] px-6 py-3.5 text-sm font-semibold text-white hover:opacity-95"
            >
              <span>Explore Golden Hour</span>
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>

            <Link
              to="/login"
              className="inline-flex items-center rounded-full border border-[#F6F1EA]/30 px-6 py-3.5 text-sm font-semibold text-[#F6F1EA] transition hover:border-[#F6F1EA] hover:bg-white/10"
            >
              Switch Roles
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
