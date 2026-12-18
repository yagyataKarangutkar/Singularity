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
      <div className="space-y-6 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-6 shadow-[0_6px_20px_rgba(23,23,23,0.04)] sm:p-8">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#E8590C]">
            Live family link · {token}
          </p>
          <h1 className="font-display text-2xl font-bold text-[#171717]">
            Ambulance Destination
          </h1>
        </div>

        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-[#EAE4DA]/65 p-4">
            <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#E8590C]" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#65615B]">Destination hospital</p>
              <p className="break-words font-display text-lg font-bold text-[#171717]">
                {targetHospital?.name}
              </p>
              <p className="text-xs text-[#65615B]">{targetHospital?.area}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl bg-[#EAE4DA]/65 p-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E8590C]" />
              <div>
                <p className="text-xs font-medium text-[#65615B]">Estimated arrival</p>
                <p className="font-display text-lg font-bold text-[#171717]">{etaMin} min</p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#EAE4DA]/65 p-4">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#E8590C]" />
              <div>
                <p className="text-xs font-medium text-[#65615B]">ED reception</p>
                <p className="font-display text-base font-bold text-[#171717]">
                  {targetHospital?.phone}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-[#DDD5CA] pt-4 text-xs text-[#65615B]">
          <Lock className="h-3.5 w-3.5 text-[#E8590C]" />
          <span>No clinical information is shown here.</span>
        </div>
      </div>
    </div>
  );
}
