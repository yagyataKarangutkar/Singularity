import { useNavigate } from 'react-router-dom';
import { Ambulance, Building2, Radio, Users } from 'lucide-react';
import { useStore } from '../../store/index.js';

const ROLES = [
  {
    id: 'crew',
    title: 'Ambulance Crew',
    description:
      'Log an emergency, compare expected-time hospital rankings, and navigate with Plan B ready.',
    to: '/crew/new-emergency',
    icon: Ambulance,
  },
  {
    id: 'hospital',
    title: 'Hospital ED / Beacon',
    description:
      'Confirm 6 readiness toggles and respond to incoming pre-alerts in one tap.',
    to: '/hospital/dashboard',
    icon: Building2,
  },
  {
    id: 'dispatch',
    title: 'Dispatch Coordinator',
    description:
      'Monitor live incidents and step in if a patient receives a second refusal.',
    to: '/dispatch',
    icon: Radio,
  },
  {
    id: 'family',
    title: 'Family View',
    description:
      'See destination hospital, ETA, and ED reception contact with no clinical details.',
    to: '/family/demo-token',
    icon: Users,
  },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const setRole = useStore((s) => s.setRole);

  const handleSelect = (role) => {
    setRole(role.id);
    navigate(role.to);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-6">
      <div className="space-y-2 text-center">
        <span className="inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
          Prototype Access
        </span>
        <h1 className="font-display text-3xl font-bold tracking-[-0.02em] text-[#171717]">
          Choose a prototype role
        </h1>
        <p className="text-sm text-[#65615B]">
          No real authentication — pick any view to test the end-to-end Golden Hour loop.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {ROLES.map((role) => {
          const Icon = role.icon;
          return (
            <button
              key={role.id}
              type="button"
              onClick={() => handleSelect(role)}
              className="group rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-6 text-left shadow-[0_6px_20px_rgba(23,23,23,0.04)] transition hover:-translate-y-0.5 hover:border-[#E8590C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAE4DA] text-[#E8590C] transition group-hover:bg-[#E8590C] group-hover:text-[#FFFCF7]">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-[#171717]">
                {role.title}
              </h2>
              <p className="mt-1.5 text-sm text-[#65615B]">{role.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
