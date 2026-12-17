import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import SimulatedBadge from './SimulatedBadge.jsx';
import { useStore } from '../../store/index.js';

const NAV_LINKS = [
  { label: 'How it works', to: '/#how-it-works', hash: 'how-it-works' },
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
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!isLanding) {
      setScrolled(false);
      return undefined;
    }
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isLanding]);

  const handleSwitch = (item) => {
    if (item.role) {
      setRole(item.role);
    }
    navigate(item.to);
  };

  const handleNavClick = (e, link) => {
    if (link.hash && isLanding) {
      e.preventDefault();
      const target = document.getElementById(link.hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const isTransparentHero = isLanding && !scrolled;

  return (
    <header
      className={
        isLanding
          ? `fixed left-0 right-0 top-0 z-40 transition-all duration-300 ${
              isTransparentHero
                ? 'border-b border-white/10 bg-navy/30 text-white backdrop-blur-sm'
                : 'border-b border-navy/10 bg-white/95 text-navy shadow-sm backdrop-blur'
            }`
          : 'sticky top-0 z-30 border-b border-navy/10 bg-white/95 text-navy backdrop-blur'
      }
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className={`font-display text-lg font-bold tracking-tight transition-colors ${
              isTransparentHero ? 'text-white' : 'text-navy'
            }`}
          >
            Golden <span className={isTransparentHero ? 'text-teal' : 'text-brand'}>Hour</span>
          </Link>
          <SimulatedBadge
            className={
              isTransparentHero
                ? 'border-white/25 bg-white/10 text-white'
                : ''
            }
          />
        </div>

        <nav
          className={`hidden items-center gap-6 text-sm font-medium md:flex ${
            isTransparentHero ? 'text-white/85' : 'text-navy/80'
          }`}
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={(e) => handleNavClick(e, link)}
              className={`transition ${
                isTransparentHero ? 'hover:text-teal' : 'hover:text-brand'
              }`}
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
            className={`ml-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              isTransparentHero
                ? 'bg-teal text-navy hover:opacity-90'
                : 'bg-brand text-white hover:opacity-90'
            }`}
          >
            Sign in
          </Link>
        </div>
      </div>
    </header>
  );
}
