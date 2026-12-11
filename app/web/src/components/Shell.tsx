import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../auth';
import { ConsentBanner } from './ConsentBanner';
import { HelpMenu } from './HelpMenu';
import { ChevronDown, LogoMark } from './Icons';
import { MenuButton } from './MenuButton';
import { ThemeSwitch } from './ThemeSwitch';

const NAV = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/customers', label: 'Customers' },
  { to: '/orders', label: 'Orders' },
  { to: '/tasks', label: 'Tasks' },
  { to: '/playground', label: 'Playground' },
];

/** App frame: header (banner), primary nav "Main" and the main landmark. */
export function Shell() {
  const { session, signOut } = useAuth();

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="shell-header">
        <div className="shell-header-inner">
          <Link to="/dashboard" className="brand">
            <LogoMark size={28} />
            Orderly
          </Link>
          {session ? (
            <span className="workspace-name" data-testid="workspace-name">
              {session.workspace.name}
            </span>
          ) : null}
          <nav aria-label="Main" className="main-nav">
            <ul>
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to}>{item.label}</NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="shell-account">
            <HelpMenu />
            <ThemeSwitch />
            {session ? (
              <MenuButton
                id="account-menu"
                label="Account"
                align="right"
                header={
                  <div className="menu-header">
                    <div className="menu-header-name">{session.user.name}</div>
                    <div className="menu-header-detail">{session.user.email}</div>
                    <div className="menu-header-detail">Role: {session.user.role}</div>
                  </div>
                }
                items={[
                  {
                    label: 'Sign out',
                    // The route guard sends a signed-out user to /login.
                    onSelect: () => void signOut(),
                  },
                ]}
              >
                Account <ChevronDown />
              </MenuButton>
            ) : session === null ? (
              <Link to="/login" className="button">
                Sign in
              </Link>
            ) : null}
          </div>
        </div>
      </header>
      <main id="main" className="shell-main" tabIndex={-1}>
        <Outlet />
      </main>
      {session ? <ConsentBanner /> : null}
    </div>
  );
}
