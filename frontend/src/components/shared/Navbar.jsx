import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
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

function BrandMark() {
  return (
    <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#E8590C] text-white">
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
        <path d="M6.5 2h3v4.5H14v3H9.5V14h-3V9.5H2v-3h4.5z" fill="currentColor" />
      </svg>
    </span>
  );
}

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const setRole = useStore((s) => s.setRole);
  const isLanding = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!isLanding) {
      setScrolled(false);
      return undefined;
    }
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isLanding]);

  const handleSwitch = (item) => {
    if (item.role) setRole(item.role);
    setMobileOpen(false);
    navigate(item.to);
  };

  const handleNavClick = (e, link) => {
    setMobileOpen(false);
    if (link.hash && isLanding) {
      e.preventDefault();
      const target = document.getElementById(link.hash);
      if (target) {
        if (window.__ghLenis) {
          window.__ghLenis.scrollTo(target, { offset: -64 });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
  };

  const overDarkHero = isLanding && !scrolled;

  return (
    <header
      className={
        isLanding
          ? `fixed left-0 right-0 top-0 z-40 transition-all duration-300 ${
              overDarkHero
                ? 'border-b border-white/10 bg-[#0E0F12]/40 text-[#F6F1EA] backdrop-blur-sm'
                : 'border-b border-[#0E0F12]/10 bg-[#F6F1EA]/95 text-[#0E0F12] shadow-sm backdrop-blur-md'
            }`
          : 'sticky top-0 z-30 border-b border-[#0E0F12]/10 bg-[#F6F1EA]/95 text-[#0E0F12] backdrop-blur-md'
      }
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className={`inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight ${
              overDarkHero ? 'text-[#F6F1EA]' : 'text-[#0E0F12]'
            }`}
          >
            <BrandMark />
            <span>Golden Hour</span>
          </Link>
          <SimulatedBadge
            className={
              overDarkHero
                ? 'hidden border-white/20 bg-white/10 text-[#F6F1EA] sm:inline-flex'
                : 'hidden sm:inline-flex'
            }
          />
        </div>

        {/* Desktop nav */}
        <nav
          className={`hidden items-center gap-7 text-sm font-medium md:flex ${
            overDarkHero ? 'text-[#F6F1EA]/85' : 'text-[#0E0F12]/75'
          }`}
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={(e) => handleNavClick(e, link)}
              className={`transition ${
                overDarkHero ? 'hover:text-[#E8590C]' : 'hover:text-[#E8590C]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {!isLanding && (
            <div className="hidden flex-wrap items-center gap-1.5 lg:flex">
              {ROLE_SWITCHES.map((item) => {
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
                        ? 'bg-[#0E0F12] text-[#F6F1EA]'
                        : 'bg-[#EAE5DE] text-[#0E0F12]/80 hover:bg-[#0E0F12]/10'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}

          <Link
            to="/login"
            className={`hidden rounded-full px-4 py-1.5 text-xs font-semibold transition md:inline-flex ${
              overDarkHero
                ? 'bg-[#F6F1EA] text-[#0E0F12] hover:bg-white'
                : 'bg-[#0E0F12] text-[#F6F1EA] hover:bg-[#191A1D]'
            }`}
          >
            Sign in
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border md:hidden ${
              overDarkHero
                ? 'border-white/25 text-[#F6F1EA]'
                : 'border-[#0E0F12]/15 text-[#0E0F12]'
            }`}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Dedicated mobile navigation drawer */}
      {mobileOpen && (
        <div className="border-t border-[#0E0F12]/10 bg-[#F6F1EA] px-5 py-5 text-[#0E0F12] md:hidden">
          <div className="space-y-4">
            <SimulatedBadge />
            <div className="flex flex-col space-y-2.5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  onClick={(e) => handleNavClick(e, link)}
                  className="py-1 font-display text-base font-semibold text-[#0E0F12] hover:text-[#E8590C]"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {!isLanding && (
              <div className="border-t border-[#0E0F12]/10 pt-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#8A8D93]">
                  Switch role
                </p>
                <div className="flex flex-wrap gap-2">
                  {ROLE_SWITCHES.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleSwitch(item)}
                      className="rounded-full bg-[#EAE5DE] px-3 py-1.5 text-xs font-medium text-[#0E0F12]"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="block w-full rounded-full bg-[#0E0F12] py-2.5 text-center text-xs font-semibold text-[#F6F1EA]"
            >
              Sign in / Role Picker
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
