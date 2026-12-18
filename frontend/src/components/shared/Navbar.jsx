import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import {
  Ambulance,
  Building2,
  ChevronDown,
  Menu,
  Radio,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../../store/index.js';

const NAV_LINKS = [
  { label: 'How It Works', to: '/#how-it-works', hash: 'how-it-works' },
  { label: 'For Crews', to: '/crew/new-emergency', matchPrefix: '/crew' },
  { label: 'For Hospitals', to: '/hospital/dashboard', matchPrefix: '/hospital' },
  { label: 'Simulation', to: '/simulation', matchPrefix: '/simulation' },
];

const ROLE_OPTIONS = [
  {
    label: 'Ambulance Crew',
    role: 'crew',
    to: '/crew/new-emergency',
    matchPrefix: '/crew',
    Icon: Ambulance,
  },
  {
    label: 'Hospital ED / Beacon',
    role: 'hospital',
    to: '/hospital/dashboard',
    matchPrefix: '/hospital',
    Icon: Building2,
  },
  {
    label: 'Dispatch Coordinator',
    role: 'dispatch',
    to: '/dispatch',
    matchPrefix: '/dispatch',
    Icon: Radio,
  },
  {
    label: 'Family View',
    role: 'family',
    to: '/family/demo-token',
    matchPrefix: '/family',
    Icon: Users,
  },
];

function BrandMark() {
  return (
    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] bg-[#E8590C] text-[#FFFCF7]">
      <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden="true">
        <path d="M6.5 2h3v4.5H14v3H9.5V14h-3V9.5H2v-3h4.5z" fill="currentColor" />
      </svg>
    </span>
  );
}

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const setRole = useStore((s) => s.setRole);
  const currentRole = useStore((s) => s.role);

  const isLanding = location.pathname === '/';
  const isLogin = location.pathname === '/login';

  const [scrolled, setScrolled] = useState(false);
  const [rolesOpen, setRolesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const dropdownRef = useRef(null);
  const mobileDrawerRef = useRef(null);

  useEffect(() => {
    setRolesOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.__ghLenis?.stop?.();
    return () => {
      document.body.style.overflow = prev;
      window.__ghLenis?.start?.();
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24;
      setScrolled((prev) => (prev !== next ? next : prev));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isLanding]);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setRolesOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setRolesOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    const drawer = mobileDrawerRef.current;
    if (!mobileOpen || !drawer) return undefined;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(drawer, {
        y: -12,
        opacity: 0,
        duration: 0.28,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
      gsap.from(drawer.querySelectorAll('.gh-mob-item'), {
        y: 10,
        opacity: 0,
        duration: 0.25,
        stagger: 0.04,
        delay: 0.04,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    }, drawer);

    return () => ctx.revert();
  }, [mobileOpen]);

  const isNavActive = (link) => {
    if (link.hash) {
      return isLanding && location.hash === `#${link.hash}`;
    }
    return link.matchPrefix ? location.pathname.startsWith(link.matchPrefix) : false;
  };

  const handleNavClick = (e, link) => {
    setMobileOpen(false);
    setRolesOpen(false);
    if (link.hash && isLanding) {
      e.preventDefault();
      const target = document.getElementById(link.hash);
      if (target) {
        if (window.__ghLenis) {
          window.__ghLenis.scrollTo(target, { offset: -72 });
        } else {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }
  };

  const handleRoleSelect = (opt) => {
    setRole(opt.role);
    setRolesOpen(false);
    setMobileOpen(false);
    navigate(opt.to);
  };

  const activeRoleOption = ROLE_OPTIONS.find(
    (opt) => location.pathname.startsWith(opt.matchPrefix) || currentRole === opt.role
  );

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-[68px] border-b transition-[background-color,border-color,height] duration-300 ease-out ${
          scrolled
            ? 'border-[#DDD5CA] bg-[#F6F1EA]/95 backdrop-blur-sm lg:h-[72px]'
            : 'border-[#DDD5CA]/60 bg-[#F6F1EA] lg:h-[78px]'
        } text-[#171717]`}
      >
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-6 lg:gap-6 lg:px-8 xl:px-10">
        {/* LEFT — Single-line Golden Hour logo */}
        <Link
          to="/"
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-[17px] font-bold tracking-[-0.02em] text-[#171717]"
        >
          <BrandMark />
          <span>Golden Hour</span>
        </Link>

        {/* CENTRE — Main 4 navigation links on one line */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex xl:gap-8">
          {NAV_LINKS.map((link) => {
            const active = isNavActive(link);
            return (
              <Link
                key={link.label}
                to={link.to}
                onClick={(e) => handleNavClick(e, link)}
                className={`group relative whitespace-nowrap py-1 text-[14px] font-medium transition-colors ${
                  active ? 'text-[#171717]' : 'text-[#65615B] hover:text-[#171717]'
                }`}
              >
                <span>{link.label}</span>
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left bg-[#E8590C] transition-transform duration-300 ease-out ${
                    active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* RIGHT — Explore Roles dropdown (omitted on /login), Simulated Data indicator, Sign in */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex xl:gap-5">
          {!isLogin && (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={rolesOpen}
                onClick={() => setRolesOpen((prev) => !prev)}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#DDD5CA] bg-[#FFFCF7] px-3 py-1.5 text-xs font-medium text-[#171717] transition hover:bg-[#EAE4DA]"
              >
                <span>{activeRoleOption ? activeRoleOption.label : 'Explore Roles'}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#E8590C] transition-transform duration-200 ${
                    rolesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {rolesOpen && (
                <div
                  role="menu"
                  aria-label="Explore Roles"
                  className="absolute right-0 mt-2.5 w-60 overflow-hidden rounded-xl border border-[#DDD5CA] bg-[#FFFCF7] p-1.5 text-[#171717] shadow-[0_14px_34px_rgba(23,23,23,0.08)]"
                >
                  {ROLE_OPTIONS.map((opt) => {
                    const Icon = opt.Icon;
                    const active = location.pathname.startsWith(opt.matchPrefix);
                    return (
                      <button
                        key={opt.role}
                        type="button"
                        role="menuitem"
                        onClick={() => handleRoleSelect(opt)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-medium transition ${
                          active
                            ? 'bg-[#EAE4DA] font-semibold text-[#171717]'
                            : 'text-[#65615B] hover:bg-[#EAE4DA]/60 hover:text-[#171717]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[#E8590C]" />
                        <span className="whitespace-nowrap">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Restrained single-line Simulated Data indicator */}
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[#65615B]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8590C]" />
            <span>Simulated Data</span>
          </span>

          {/* Compact ink-black Sign in CTA */}
          <Link
            to="/login"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-lg bg-[#171717] px-4 py-2 text-xs font-semibold text-[#FFFCF7] transition hover:bg-[#292825]"
          >
            Sign in
          </Link>
        </div>

        {/* MOBILE TOGGLE */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DDD5CA] bg-[#FFFCF7] text-[#171717] transition hover:bg-[#EAE4DA] lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      </header>

      {/* Flow spacer matching fixed header height */}
      <div className="h-[68px] shrink-0 lg:h-[78px]" aria-hidden="true" />

      {/* MOBILE MENU — full-viewport portal with dedicated header bar (logo + X close) */}
      {mobileOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={mobileDrawerRef}
            className="fixed inset-0 z-[90] flex flex-col bg-[#F6F1EA] text-[#171717] lg:hidden"
          >
            {/* Dedicated sticky drawer header so logo and X button stay visible at every scroll depth */}
            <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-[#DDD5CA] bg-[#F6F1EA] px-5 sm:px-6">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-[17px] font-bold tracking-[-0.02em] text-[#171717]"
              >
                <BrandMark />
                <span>Golden Hour</span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DDD5CA] bg-[#FFFCF7] text-[#171717] transition hover:bg-[#EAE4DA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-7">
              <div className="mx-auto flex max-w-md flex-col space-y-6 pb-8">
                <div className="gh-mob-item inline-flex items-center gap-2 text-xs font-medium text-[#65615B]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E8590C]" />
                  <span>Simulated Data</span>
                </div>

                <nav aria-label="Mobile primary navigation" className="flex flex-col space-y-3">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.label}
                      to={link.to}
                      onClick={(e) => handleNavClick(e, link)}
                      className="gh-mob-item border-b border-[#DDD5CA] pb-3 font-display text-xl font-bold text-[#171717] transition hover:text-[#E8590C]"
                    >
                      {link.label}
                    </Link>
                  ))}
                </nav>

                {!isLogin && (
                  <div className="gh-mob-item space-y-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#858078]">
                      Explore Roles
                    </p>
                    <div className="grid gap-2">
                      {ROLE_OPTIONS.map((opt) => {
                        const Icon = opt.Icon;
                        const active = location.pathname.startsWith(opt.matchPrefix);
                        return (
                          <button
                            key={opt.role}
                            type="button"
                            onClick={() => handleRoleSelect(opt)}
                            className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                              active
                                ? 'border-[#E8590C] bg-[#FFFCF7] text-[#171717]'
                                : 'border-[#DDD5CA] bg-[#EAE4DA]/70 text-[#65615B]'
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0 text-[#E8590C]" />
                            <span>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="gh-mob-item pt-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full rounded-lg bg-[#171717] py-3.5 text-center text-sm font-semibold text-[#FFFCF7] transition hover:bg-[#292825]"
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
