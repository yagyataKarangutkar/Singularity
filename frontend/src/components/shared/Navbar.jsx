import { Link, useLocation, useNavigate } from 'react-router-dom';
import SimulatedBadge from './SimulatedBadge.jsx';
import { useStore } from '../../store/index.js';

const NAV_LINKS = [
  { label: 'How it works', to: '/#how-it-works' },
  { label: 'For Crews', to: '/crew/new-emergency' },
  { label: 'For Hospitals', to: '/hospital/dashboard' },
  { label: 'Simulation', to: '/simulation' },
];

const ROLE_SWITCHES = [
  { label: 'Crew', role: 'crew', to: '/crew/new-emergency' },
  { label: 'Hospital', role: 'hospital', to: '/hospital/dashboard' },
  { label: 'Dispatch', role: 'dispatch', to: '/dispatch' },
  { label: 'Family', role: 'family', to: '/family/demo-token' },
  { label: 'Simulation', role: null, to: '/simulation' },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const setRole = useStore((s) => s.setRole);
  const isLanding = location.pathname === '/';

  const handleSwitch = (item) => {
    if (item.role) {
      setRole(item.role);
    }
    navigate(item.to);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-navy/10 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link to="/" className="font-display text-lg font-bold tracking-tight text-navy">
            Golden <span className="text-brand">Hour</span>
          </Link>
          <SimulatedBadge />
        </div>

        <nav className="hidden items-center gap-5 text-sm font-medium text-navy/80 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="transition hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-1.5">
          {!isLanding &&
            ROLE_SWITCHES.map((item) => {
              const active =
                location.pathname === item.to ||
                (item.role === 'crew' && location.pathname.startsWith('/crew')) ||
                (item.role === 'family' && location.pathname.startsWith('/family'));
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleSwitch(item)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-brand text-white'
                      : 'bg-soft text-navy/80 hover:bg-brand/10 hover:text-brand'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          <Link
            to="/login"
            className="ml-1 rounded-xl bg-brand px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Sign in
          </Link>
        </div>
      </div>
    </header>
  );
}
