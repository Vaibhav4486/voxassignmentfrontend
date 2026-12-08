import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, LogOut, Plus, Ticket, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';
import Logo from '../ui/Logo';

function navFor(role) {
  const items = [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }];
  items.push({
    to: '/tickets',
    label: role === 'EMPLOYEE' ? 'My tickets' : role === 'AGENT' ? 'My queue' : 'Tickets',
    icon: Ticket,
    end: true,
  });
  if (role === 'EMPLOYEE' || role === 'MANAGER') items.push({ to: '/tickets/new', label: 'New ticket', icon: Plus });
  if (role === 'MANAGER') items.push({ to: '/team', label: 'Team', icon: Users });
  return items;
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <Logo />
        </div>

        <nav className="nav" aria-label="Main">
          {navFor(user.role).map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => {
                const onDetail = to === '/tickets' && /^\/tickets\/\d+/.test(location.pathname);
                return `nav-link ${isActive || onDetail ? 'active' : ''}`;
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
          <button className="nav-link nav-logout" onClick={logout}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </nav>

        <div className="user-card">
          <Avatar name={user.name} size={34} />
          <div className="user-meta">
            <strong>{user.name}</strong>
            <span className={`role-chip role-${user.role}`}>{user.role}</span>
          </div>
          <button className="icon-btn" onClick={logout} aria-label="Sign out" title="Sign out">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main className="main">
        {/* key = page transition: re-mounting replays the fade/rise animation */}
        <div className="page" key={location.pathname}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
