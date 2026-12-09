import { Link } from 'react-router-dom';
import { RailLogoMark } from '../brand/Logo';

export function AppRail({ active = 'verify' }) {
  return (
    <nav className="rail" aria-label="App">
      <Link to="/" aria-label="Home" title="Home">
        <RailLogoMark size={34} />
      </Link>
      <Link
        to="/verify"
        className={active === 'verify' ? 'on' : ''}
        aria-label="New verification"
        title="New verification"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
      </Link>
      <Link
        to="/investigations"
        className={active === 'list' ? 'on' : ''}
        aria-label="My investigations"
        title="My investigations"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M3 7h7l2 2h9v10H3z" />
        </svg>
      </Link>
      <Link
        to="/report/preview"
        className={active === 'report' ? 'on' : ''}
        aria-label="Latest report"
        title="Report layout"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7" />
        </svg>
      </Link>
      <Link
        to="/explore"
        className="rail-x"
        aria-label="Explore modules"
        title="Explore modules"
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M15.5 8.5l-2 5-5 2 2-5z" />
        </svg>
      </Link>
      <Link to="/sign-in" aria-label="Account" title="Sign in">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
        </svg>
      </Link>
    </nav>
  );
}
