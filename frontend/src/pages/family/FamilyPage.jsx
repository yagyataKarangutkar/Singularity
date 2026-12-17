import { useParams } from 'react-router-dom';
import { Building2, Clock, Lock, Phone } from 'lucide-react';
import hospitalsData from '../../data/hospitals.json';
import { useStore } from '../../store/index.js';

export default function FamilyPage() {
  const { token } = useParams();
  const planAId = useStore((s) => s.planAId);
  const ranking = useStore((s) => s.ranking);

  const hospitals = hospitalsData.hospitals || [];
  const targetHospital =
    hospitals.find((h) => h.id === planAId) ||
    hospitals.find((h) => h.id === 'h_kurla_b') ||
    hospitals[0];

  const ranked = ranking.find((h) => h.hospitalId === targetHospital?.id);
  const etaMin = ranked?.etaP80 ?? 24;

  return (
    <div className="mx-auto max-w-xl py-6">
      <div className="rounded-xl2 bg-white p-6 shadow-card space-y-6 sm:p-8">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            Live family link · {token}
          </p>
          <h1 className="font-display text-2xl font-bold text-navy">
            Ambulance Destination
          </h1>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-soft p-4">
            <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
            <div>
              <p className="text-xs font-medium text-navy/60">Destination hospital</p>
              <p className="font-display text-lg font-bold text-navy">
                {targetHospital?.name}
              </p>
              <p className="text-xs text-navy/65">{targetHospital?.area}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl bg-soft p-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <div>
                <p className="text-xs font-medium text-navy/60">Estimated arrival</p>
                <p className="font-display text-lg font-bold text-navy">{etaMin} min</p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-soft p-4">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
              <div>
                <p className="text-xs font-medium text-navy/60">ED reception</p>
                <p className="font-display text-base font-bold text-navy">
                  {targetHospital?.phone}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-navy/10 pt-4 text-xs text-navy/65">
          <Lock className="h-3.5 w-3.5 text-brand" />
          <span>No clinical information is shown here.</span>
        </div>
      </div>
    </div>
  );
}
