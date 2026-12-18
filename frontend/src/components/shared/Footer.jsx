import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin, ShieldCheck, X } from 'lucide-react';
import RealVsSimulated from './RealVsSimulated.jsx';
import SimulatedBadge from './SimulatedBadge.jsx';

const PLATFORM_LINKS = [
  { label: 'How It Works', to: '/#how-it-works' },
  { label: 'Simulation Charts', to: '/simulation' },
  { label: 'Switch Roles', to: '/login' },
];

const WORKFLOW_LINKS = [
  { label: 'Ambulance Crew', to: '/crew/new-emergency' },
  { label: 'Hospital ED Beacon', to: '/hospital/dashboard' },
  { label: 'Dispatch Supervisor', to: '/dispatch' },
  { label: 'Family Tracking', to: '/family/demo-token' },
];

export default function Footer() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <footer className="border-t border-[#292825] bg-[#171717] text-[#FFFCF7]">
        <div className="mx-auto max-w-[1400px] px-6 pb-8 pt-14 lg:px-10 lg:pt-16">
          {/* Main editorial footer grid */}
          <div className="grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {/* Brand & summary */}
            <div className="space-y-4 sm:col-span-2 lg:col-span-5">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-[-0.02em] text-[#FFFCF7]"
                >
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-[5px] bg-[#E8590C] text-[#FFFCF7]">
                    <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden="true">
                      <path d="M6.5 2h3v4.5H14v3H9.5V14h-3V9.5H2v-3h4.5z" fill="currentColor" />
                    </svg>
                  </span>
                  <span>Golden Hour</span>
                </Link>
                <SimulatedBadge variant="dark" />
              </div>

              <p className="max-w-sm text-sm leading-relaxed text-[#858078]">
                Readiness-based ambulance routing for Mumbai — sending every patient to the hospital that&apos;s prepared to treat them, not merely nearest.
              </p>

              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#EAE4DA]/80">
                <MapPin className="h-3.5 w-3.5 text-[#E8590C]" />
                <span>Mumbai, India · Plan B pre-computed before departure</span>
              </div>
            </div>

            {/* Platform navigation */}
            <div className="space-y-3 sm:col-span-1 lg:col-span-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#858078]">
                Platform
              </p>
              <ul className="space-y-2.5 text-sm">
                {PLATFORM_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-[#EAE4DA]/85 transition hover:text-[#E8590C]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Role workflows */}
            <div className="space-y-3 sm:col-span-1 lg:col-span-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#858078]">
                Workflows
              </p>
              <ul className="space-y-2.5 text-sm">
                {WORKFLOW_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      className="text-[#EAE4DA]/85 transition hover:text-[#E8590C]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Data honesty & audit modal trigger */}
            <div className="space-y-3 sm:col-span-2 lg:col-span-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#858078]">
                Prototype Transparency
              </p>
              <p className="text-xs leading-relaxed text-[#858078]">
                Street routes use OpenStreetMap / OSRM geometry; readiness beacons, refusal events, and simulation figures are synthetic prototype data.
              </p>
              <button
                type="button"
                onClick={() => setShowModal(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#3A3833] bg-[#292825] px-4 py-2.5 text-xs font-semibold text-[#FFFCF7] transition hover:border-[#E8590C] hover:text-[#E8590C]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#E8590C]" />
                <span>Real vs simulated data</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Bottom hairline bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#292825] pt-6 text-xs text-[#858078]">
            <p>
              Golden Hour · Expected-time emergency routing prototype · Not for live clinical dispatch.
            </p>
            <p className="break-words font-mono text-[11px] text-[#858078]">
              E[T] = ETA(P80) + p·D + (1 − p)·(R + backup)
            </p>
          </div>
        </div>
      </footer>

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Real vs simulated data"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#DDD5CA] bg-[#F6F1EA] p-6 text-[#171717] shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#171717]">
                Real vs simulated data
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-[#65615B] hover:bg-[#FFFCF7] hover:text-[#171717]"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <RealVsSimulated />
          </div>
        </div>
      )}
    </>
  );
}
