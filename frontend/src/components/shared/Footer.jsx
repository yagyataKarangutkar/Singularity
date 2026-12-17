import { useState } from 'react';
import { X } from 'lucide-react';
import RealVsSimulated from './RealVsSimulated.jsx';
import SimulatedBadge from './SimulatedBadge.jsx';

export default function Footer() {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <footer className="bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <span className="font-display text-base font-bold">
                Golden <span className="text-teal">Hour</span>
              </span>
              <SimulatedBadge className="border-white/20 bg-white/10 text-white" />
            </div>
            <p className="text-xs text-white/65">
              Expected-time emergency routing prototype · All patient, readiness, and outcome data is simulated.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="rounded-xl border border-white/20 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/10"
          >
            Real vs simulated data
          </button>
        </div>
      </footer>

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Real vs simulated data"
        >
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl2 bg-soft p-6 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-navy">
                Real vs simulated data
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-navy/60 hover:bg-white hover:text-navy"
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
