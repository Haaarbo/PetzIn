import { Link, NavLink, Outlet } from 'react-router-dom';

const LINKS = [
  { to: '/reservas', label: 'Reservas' },
  { to: '/pets', label: 'Pets' },
  { to: '/donos', label: 'Donos' },
  { to: '/especies', label: 'Espécies' },
  { to: '/racas', label: 'Raças' },
];

const linkClass = ({ isActive }) => (isActive ? 'nav__link nav__link--active' : 'nav__link');

export default function Layout() {
  return (
    <>
      <header className="app-header">
        <div className="container app-header__inner">
          <Link to="/" className="brand">
            PetzIn
          </Link>
          <nav className="nav" aria-label="Principal">
            {LINKS.map(({ to, label }) => (
              <NavLink key={to} to={to} className={linkClass}>
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
