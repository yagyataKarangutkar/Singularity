import { Link, NavLink, useNavigate } from 'react-router-dom'
import SimulatedBadge from './SimulatedBadge'

const ROLE_ROUTES = [
  { label: 'Crew', path: '/crew/new-emergency' },
  { label: 'Hospital', path: '/hospital/dashboard' },
  { label: 'Dispatch', path: '/dispatch' },
  { label: 'Family', path: '/family/demo' },
  { label: 'Simulation', path: '/simulation' },
]

export default function Navbar() {
  const navigate = useNavigate()

  return (
    <header className="border-b border-navy/10 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-3">
        <div className="flex items-center gap-3">
          <Link to="/" className="font-heading text-lg font-semibold text-navy">
            Golden-Hour Routing
          </Link>
          <SimulatedBadge />
        </div>

        <nav className="flex flex-wrap items-center gap-2" aria-label="Role switcher">
          {ROLE_ROUTES.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={(e) => {
                e.preventDefault()
                navigate(item.path)
              }}
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand text-white'
                    : 'bg-soft text-navy hover:bg-brand/10'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
