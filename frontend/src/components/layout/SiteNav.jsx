import { NavLink } from 'react-router-dom';
import { BrandLogo } from '../brand/Logo';
import { Button } from '../common/Button';

export function SiteNav() {
  return (
    <header className="nav">
      <BrandLogo to="/" />
      <nav className="navlinks" aria-label="Main">
        <NavLink to="/explore" className={({ isActive }) => (isActive ? 'on' : '')}>
          Explore
        </NavLink>
        <NavLink to="/how-it-works" className={({ isActive }) => (isActive ? 'on' : '')}>
          How it works
        </NavLink>
        <NavLink to="/about" className={({ isActive }) => (isActive ? 'on' : '')}>
          About
        </NavLink>
        <NavLink to="/investigations" className={({ isActive }) => (isActive ? 'on' : '')}>
          My investigations
        </NavLink>
      </nav>
      <div className="row g8">
        <Button variant="line" className="hide-sm" to="/sign-in">
          Sign in
        </Button>
        <Button variant="ink" to="/verify">
          Verify a product →
        </Button>
      </div>
    </header>
  );
}
