import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdBookmark, MdHotel, MdAttachMoney, MdStar,
  MdSearch, MdCalendarToday, MdPerson,
} from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Badge, Spinner } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { getAllBookingsAPI } from '../../api/services';
import { formatDate } from '../../utils/pricing';

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings]   = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    getAllBookingsAPI()
      .then(res => {
        const all = res.data?.data || [];
        // Filter bookings for current user
        const mine = all.filter(b => b.user?.userId === user?.userId || b.user?.email === user?.email);
        setBookings(mine);
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, [user]);

  const confirmed  = bookings.filter(b => b.status === 'CONFIRMED');
  const upcoming   = bookings.filter(b => b.status === 'PENDING' || b.status === 'CONFIRMED');
  const totalSpent = bookings.reduce((s, b) => s + (b.totalAmount || 0), 0);
  const recent     = bookings.slice(0, 3);

  const stats = [
    { label: 'Total Bookings',  value: bookings.length,                icon: <MdBookmark />,     iconClass: 'purple' },
    { label: 'Upcoming Stays',  value: upcoming.length,                icon: <MdHotel />,        iconClass: 'blue' },
    { label: 'Total Spent',     value: `₹${totalSpent.toLocaleString('en-IN')}`, icon: <MdAttachMoney />, iconClass: 'green' },
    { label: 'Reviews Written', value: 0,                              icon: <MdStar />,         iconClass: 'yellow' },
  ];

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="page-header">
        <h1>Welcome back, {user?.fullName?.split(' ')[0] || 'Guest'}!</h1>
        <p>Here's an overview of your booking activity</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-info">
              <p>{s.label}</p>
              <div className="stat-value">{s.value}</div>
            </div>
            <div className={`stat-icon ${s.iconClass}`}>
              {React.cloneElement(s.icon, { size: 22 })}
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
        {/* Recent Bookings */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Bookings</h3>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {loading ? (
              <Spinner />
            ) : recent.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
                No bookings yet. <button className="btn btn-primary btn-sm" style={{ marginLeft: 8 }} onClick={() => navigate('/user/search')}>Search Hotels</button>
              </div>
            ) : (
              recent.map(b => (
                <div key={b.bookingId} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '16px 24px', borderBottom: '1px solid var(--border-light)',
                }}>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>
                      Booking #{b.bookingId}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 3 }}>
                      {formatDate(b.checkInDate)} – {formatDate(b.checkOutDate)}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
                      ₹{(b.totalAmount || 0).toLocaleString('en-IN')}
                    </p>
                    <Badge status={b.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Quick Actions</h3>
          </div>
          <div className="card-body">
            <button className="btn btn-primary w-full" style={{ marginBottom: 12 }} onClick={() => navigate('/user/search')}>
              <MdSearch size={18} /> Search Hotels
            </button>
            <button className="btn btn-outline w-full" style={{ marginBottom: 12 }} onClick={() => navigate('/user/bookings')}>
              <MdCalendarToday size={18} /> View My Bookings
            </button>
            <button className="btn btn-outline w-full" onClick={() => navigate('/user/profile')}>
              <MdPerson size={18} /> Manage Profile
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}