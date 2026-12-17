import { useNavigate } from 'react-router-dom';
import { Ambulance, Building2, Radio, Users } from 'lucide-react';
import { useStore } from '../../store/index.js';

const ROLES = [
  {
    id: 'crew',
    title: 'Ambulance Crew',
    description: 'Log an emergency, compare expected-time hospital rankings, and navigate with Plan B ready.',
    to: '/crew/new-emergency',
    icon: Ambulance,
  },
  {
    id: 'hospital',
    title: 'Hospital ED / Beacon',
    description: 'Confirm 6 readiness toggles and respond to incoming pre-alerts in one tap.',
    to: '/hospital/dashboard',
    icon: Building2,
  },
  {
    id: 'dispatch',
    title: 'Dispatch Coordinator',
    description: 'Monitor live incidents and step in if a patient receives a second refusal.',
    to: '/dispatch',
    icon: Radio,
  },
  {
    id: 'family',
    title: 'Family View',
    description: 'See destination hospital, ETA, and ED reception contact with no clinical details.',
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
    <div className="mx-auto max-w-4xl space-y-6 py-4">
      <div className="text-center">
        <h1 className="font-display text-3xl font-bold text-navy">
          <span className="relative inline-block">
            <span className="absolute -left-2 top-1 h-3 w-3 rounded-full bg-alert/30" />
            <span className="relative">Choose</span>
          </span>{' '}
          a prototype role
        </h1>
        <p className="mt-2 text-sm text-navy/70">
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
              className="group rounded-xl2 bg-white p-6 text-left shadow-card transition hover:-translate-y-0.5 hover:ring-2 hover:ring-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-soft text-brand transition group-hover:bg-brand group-hover:text-white">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-display text-lg font-bold text-navy">
                {role.title}
              </h2>
              <p className="mt-1.5 text-sm text-navy/70">{role.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
