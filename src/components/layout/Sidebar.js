import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  MdDashboard, MdSearch, MdBookmark, MdStar, MdPerson,
  MdHotel, MdMeetingRoom, MdPeople, MdLogout,
  MdBarChart, MdBook, MdAccountBalance,
} from 'react-icons/md';

const USER_NAV = [
  { label: 'Dashboard',     icon: <MdDashboard />,     path: '/user/dashboard' },
  { label: 'Search Hotels', icon: <MdSearch />,         path: '/user/search' },
  { label: 'My Bookings',   icon: <MdBookmark />,      path: '/user/bookings' },
  { label: 'My Refunds',    icon: <MdAccountBalance />, path: '/user/refunds' },   // ← full refunds page
  { label: 'Reviews',       icon: <MdStar />,           path: '/user/reviews' },
  { label: 'Profile',       icon: <MdPerson />,         path: '/user/profile' },
];

const OWNER_NAV = [
  { label: 'Dashboard',    icon: <MdDashboard />,   path: '/owner/dashboard' },
  { label: 'My Hotels',    icon: <MdHotel />,       path: '/owner/hotels' },
  { label: 'Manage Rooms', icon: <MdMeetingRoom />, path: '/owner/rooms' },
  { label: 'Bookings',     icon: <MdBook />,        path: '/owner/bookings' },
];

const ADMIN_NAV = [
  { label: 'Dashboard',     icon: <MdDashboard />, path: '/admin/dashboard' },
  { label: 'Manage Users',  icon: <MdPeople />,    path: '/admin/users' },
  { label: 'Manage Hotels', icon: <MdHotel />,     path: '/admin/hotels' },
  { label: 'Bookings',      icon: <MdBook />,      path: '/admin/bookings' },
  { label: 'Analytics',     icon: <MdBarChart />,  path: '/admin/analytics' },
];

const ROLE_LABELS  = { ADMIN: 'Administrator', OWNER: 'Hotel Owner', USER: 'Guest' };
//const AVATAR_COLOR = { ADMIN: '#7c3aed', OWNER: '#7c3aed', USER: '#7c3aed' };

export default function Sidebar() {
  const { user, role, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const navItems =
    role === 'ADMIN' ? ADMIN_NAV :
    role === 'OWNER' ? OWNER_NAV :
    USER_NAV;

  const isActive = (path) => location.pathname === path ||
    (path !== '/user/dashboard' && location.pathname.startsWith(path));

  const initials = (user?.fullName || user?.email || 'U')
    .split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const roleBg    = role === 'ADMIN' ? '#7c3aed' : role === 'OWNER' ? 'var(--primary-soft)' : '#7c3aed';
  const roleColor = role === 'ADMIN' ? '#ede9fe': role === 'OWNER' ? 'var(--primary)'      : '#ede9fe';

  return (
    <aside className="sidebar">
      {/* Logo + Role Badge */}
      <div className="sidebar-logo">
        <h2 onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          Cozy Haven Stay
        </h2>
        <span style={{
          display: 'inline-block', marginTop: 6, fontSize: 10,
          fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em',
          padding: '3px 10px', borderRadius: 20, background: roleBg, color: roleColor,
        }}>
          {ROLE_LABELS[role] || 'Guest'}
        </span>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.path}
            className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>

      {/* Footer: user info + logout */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar" style={{ background:'#ede9fe' }}>
             {initials}
          </div>
          <div className="sidebar-user-info">
            <p>{user?.fullName || 'User'}</p>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{user?.email || ''}</span>
          </div>
        </div>
        <button className="logout-btn" onClick={logout}>
          <MdLogout size={16} /> Logout
        </button>
      </div>
    </aside>
  );
}