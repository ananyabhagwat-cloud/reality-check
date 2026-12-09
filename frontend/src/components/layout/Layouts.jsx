import { Outlet } from 'react-router-dom';
import { SiteNav } from './SiteNav';
import { SiteFooter } from './SiteFooter';
import { AppRail } from './AppRail';

export function PublicLayout() {
  return (
    <div className="rc">
      <SiteNav />
      <Outlet />
      <SiteFooter />
    </div>
  );
}

export function AppLayout({ dark = false, activeRail = 'verify', children }) {
  return (
    <div className={`rc ${dark ? 'dark' : ''}`.trim()}>
      <div className="shell">
        <div
          className="railwrap"
          style={dark ? { borderRight: '1px solid #40384F' } : undefined}
        >
          <AppRail active={activeRail} />
        </div>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}

export function AuthLayout({ children, minHeight = 900 }) {
  return (
    <div className="rc">
      <div className="au" style={{ minHeight }}>
        {children}
      </div>
    </div>
  );
}
