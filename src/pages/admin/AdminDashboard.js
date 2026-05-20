import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdPeople, MdHotel, MdBook, MdAttachMoney,
  MdCheckCircle, MdWarning, MdVisibility,
  MdBarChart, MdCalendarToday, MdPersonSearch,
  MdApproval, MdRefresh,
} from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Spinner } from '../../components/common';
import { getAllUsersAPI, getAllHotelsAPI, getAllBookingsAPI, getAllReviewsAPI } from '../../api/services';
import { formatDate } from '../../utils/pricing';

const SYSTEM_STATUS = [
  { name: 'Database',        desc: 'All systems operational', status: 'healthy' },
  { name: 'Payment Gateway', desc: 'Processing normally',     status: 'healthy' },
  { name: 'Email Service',   desc: 'Slightly delayed',        status: 'warning' },
  { name: 'API Services',    desc: 'All endpoints responding', status: 'healthy' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [users,    setUsers]    = useState([]);
  const [hotels,   setHotels]   = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews,  setReviews]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [lastFetch, setLastFetch] = useState(null);

  const fetchAll = () => {
    setLoading(true);
    Promise.all([getAllUsersAPI(), getAllHotelsAPI(), getAllBookingsAPI(), getAllReviewsAPI()])
      .then(([uRes, hRes, bRes, rRes]) => {
        setUsers(uRes.data?.data     || []);
        setHotels(hRes.data?.data    || []);
        setBookings(bRes.data?.data  || []);
        setReviews(rRes.data?.data   || []);
        setLastFetch(new Date().toLocaleTimeString());
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  // All stats computed dynamically from real API data
  const totalRevenue    = bookings.reduce((s, b) => s + (b.totalAmount || 0), 0);
  const activeBookings  = bookings.filter(b => b.status === 'CONFIRMED').length;
  const pendingBookings = bookings.filter(b => b.status === 'PENDING').length;
  const totalUsers      = users.filter(u => u.role === 'USER' || !u.role).length;
  const totalOwners     = users.filter(u => u.role === 'OWNER').length;

  const stats = [
    { label: 'Total Users',     value: users.length,      change: `${totalUsers} guests, ${totalOwners} owners`, icon: <MdPeople />,      iconClass: 'purple' },
    { label: 'Total Hotels',    value: hotels.length,     change: 'registered properties',                        icon: <MdHotel />,       iconClass: 'blue' },
    { label: 'Active Bookings', value: activeBookings,    change: `${pendingBookings} pending`,                   icon: <MdBook />,        iconClass: 'green' },
    { label: 'Total Revenue',   value: `₹${totalRevenue.toLocaleString('en-IN')}`, change: `${bookings.length} total bookings`, icon: <MdAttachMoney />, iconClass: 'yellow' },
  ];

  // Recent activity built from real data
  const recentActivity = [
    ...(hotels.slice(-2).reverse().map(h => ({
      text: 'Hotel registered', sub: `${h.name} — ${h.city}`, type: 'hotel', color: '#7c3aed',
    }))),
    ...(users.slice(-2).reverse().map(u => ({
      text: 'User account created', sub: u.email, type: 'user', color: '#3b82f6',
    }))),
    ...(bookings.slice(-2).reverse().map(b => ({
      text: `Booking ${b.status?.toLowerCase()}`, sub: `#BK${b.bookingId} — ₹${(b.totalAmount || 0).toLocaleString('en-IN')}`, type: 'booking', color: '#10b981',
    }))),
    ...(reviews.slice(-1).reverse().map(r => ({
      text: 'New review submitted', sub: `${r.rating}★ — ${r.hotel?.name || 'Hotel'}`, type: 'review', color: '#ec4899',
    }))),
  ].slice(0, 6);

  return (
    <DashboardLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Poppins', fontSize: 26, fontWeight: 700 }}>Admin Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
            System overview and management
            {lastFetch && <span style={{ marginLeft: 8, color: 'var(--text-muted)', fontSize: 12 }}>Last updated: {lastFetch}</span>}
          </p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={fetchAll} disabled={loading}>
          <MdRefresh size={16} /> {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Dynamic Stats */}
      <div className="stats-grid">
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-info">
              <p>{s.label}</p>
              <div className="stat-value">{loading ? '—' : s.value}</div>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{s.change}</p>
            </div>
            <div className={`stat-icon ${s.iconClass}`}>
              {React.cloneElement(s.icon, { size: 22 })}
            </div>
          </div>
        ))}
      </div>

      {/* Extra: Reviews & booking breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Reviews',     value: reviews.length,                                        color: '#ec4899', bg: '#fdf2f8' },
          { label: 'Confirmed Bookings',value: bookings.filter(b=>b.status==='CONFIRMED').length,     color: 'var(--success)', bg: 'var(--success-bg)' },
          { label: 'Cancelled Bookings',value: bookings.filter(b=>b.status==='CANCELLED').length,     color: 'var(--danger)', bg: 'var(--danger-bg)' },
        ].map(s => (
          <div key={s.label} style={{ background: s.bg, borderRadius: 12, padding: '14px 20px' }}>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>{s.label}</p>
            <p style={{ fontFamily: 'Poppins', fontSize: 26, fontWeight: 800, color: s.color }}>{loading ? '—' : s.value}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
        {/* System Status */}
        <div className="card">
          <div className="card-header"><h3 className="card-title">System Status</h3></div>
          <div className="card-body">
            {SYSTEM_STATUS.map(s => (
              <div key={s.name} className={`system-status-item ${s.status}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {s.status === 'healthy'
                    ? <MdCheckCircle size={18} style={{ color: 'var(--success)' }} />
                    : <MdWarning size={18} style={{ color: 'var(--warning)' }} />
                  }
                  <div>
                    <p style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.desc}</p>
                  </div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, color: s.status === 'healthy' ? 'var(--success)' : 'var(--warning)' }}>
                  {s.status === 'healthy' ? 'Healthy' : 'Warning'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity — from real data */}
        <div className="card">
          <div className="card-header"><h3 className="card-title">Recent Activity</h3></div>
          <div className="card-body" style={{ padding: '12px 20px' }}>
            {loading ? <Spinner /> : recentActivity.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>No recent activity</p>
            ) : recentActivity.map((a, i) => (
              <div key={i} className="activity-item">
                <div className="activity-dot" style={{ background: a.color }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 600 }}>{a.text}</p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{a.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Manage Users</h3></div>
          <div className="card-body" style={{ padding: '14px 18px' }}>
            <button className="quick-action-item w-full" onClick={() => navigate('/admin/users')}>
              <MdVisibility size={16} /> View All Users ({users.length})
            </button>
            <button className="quick-action-item w-full" onClick={() => navigate('/admin/users')}>
              <MdPersonSearch size={16} /> Hotel Owners ({totalOwners})
            </button>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Manage Hotels</h3></div>
          <div className="card-body" style={{ padding: '14px 18px' }}>
            <button className="quick-action-item w-full" onClick={() => navigate('/admin/hotels')}>
              <MdVisibility size={16} /> View All Hotels ({hotels.length})
            </button>
            <button className="quick-action-item w-full" onClick={() => navigate('/admin/bookings')}>
              <MdApproval size={16} /> All Bookings ({bookings.length})
            </button>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Reports</h3></div>
          <div className="card-body" style={{ padding: '14px 18px' }}>
            <button className="quick-action-item w-full" onClick={() => navigate('/admin/analytics')}>
              <MdBarChart size={16} /> Revenue Analytics
            </button>
            <button className="quick-action-item w-full" onClick={() => navigate('/admin/bookings')}>
              <MdCalendarToday size={16} /> Booking Statistics
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}