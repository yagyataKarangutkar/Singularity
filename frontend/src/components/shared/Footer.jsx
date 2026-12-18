import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import RealVsSimulated from './RealVsSimulated.jsx';
import SimulatedBadge from './SimulatedBadge.jsx';

export default function Footer() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <footer className="border-t border-[#292825] bg-[#171717] text-[#FFFCF7]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-10">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#E8590C] text-[#FFFCF7]">
                <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden="true">
                  <path d="M6.5 2h3v4.5H14v3H9.5V14h-3V9.5H2v-3h4.5z" fill="currentColor" />
                </svg>
              </span>
              <span className="font-display text-base font-bold tracking-tight text-[#FFFCF7]">
                Golden Hour
              </span>
              <SimulatedBadge className="border-[#292825] bg-[#292825] text-[#FFFCF7]" />
            </div>
            <p className="text-xs text-[#858078]">
              Expected-time emergency routing prototype · Mumbai, India · All patient, readiness, and outcome data is simulated.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <Link to="/crew/new-emergency" className="text-[#EAE4DA]/80 transition hover:text-[#E8590C]">
              Crews
            </Link>
            <Link to="/hospital/dashboard" className="text-[#EAE4DA]/80 transition hover:text-[#E8590C]">
              Hospitals
            </Link>
            <Link to="/simulation" className="text-[#EAE4DA]/80 transition hover:text-[#E8590C]">
              Simulation
            </Link>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="rounded-full border border-[#858078]/40 px-4 py-2 text-xs font-semibold text-[#FFFCF7] transition hover:border-[#E8590C] hover:text-[#E8590C]"
            >
              Real vs simulated data
            </button>
          </div>
        </div>
      </footer>

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171717]/70 p-4 backdrop-blur-sm"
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
