import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdHotel, MdMeetingRoom, MdBook, MdAttachMoney, MdAdd, MdEdit,
  MdTrendingUp, MdCheckCircle, MdPending, MdCancel,
} from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Spinner, Badge } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { getAllHotelsAPI, getAllBookingsAPI, getAllRoomsAPI } from '../../api/services';
import { formatDate } from '../../utils/pricing';

const HOTEL_IMAGES = [
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=80&h=60&fit=crop',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=80&h=60&fit=crop',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=80&h=60&fit=crop',
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=80&h=60&fit=crop',
];

export default function OwnerDashboard() {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const [hotels,   setHotels]   = useState([]);
  const [rooms,    setRooms]    = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([getAllHotelsAPI(), getAllBookingsAPI(), getAllRoomsAPI()])
      .then(([hRes, bRes, rRes]) => {
        setHotels(hRes.data?.data || []);
        setBookings(bRes.data?.data || []);
        setRooms(rRes.data?.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Dynamic stats from real API data
  const totalRevenue    = bookings.reduce((s, b) => s + (b.totalAmount || 0), 0);
  const confirmedCount  = bookings.filter(b => b.status === 'CONFIRMED').length;
  const pendingCount    = bookings.filter(b => b.status === 'PENDING').length;
  const cancelledCount  = bookings.filter(b => b.status === 'CANCELLED').length;
  const recentBookings  = [...bookings].reverse().slice(0, 5);

  const stats = [
    { label: 'Total Hotels',  value: hotels.length,   icon: <MdHotel />,       iconClass: 'purple' },
    { label: 'Total Rooms',   value: rooms.length,    icon: <MdMeetingRoom />, iconClass: 'blue' },
    { label: 'Total Bookings',value: bookings.length, icon: <MdBook />,        iconClass: 'green' },
    { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: <MdAttachMoney />, iconClass: 'yellow' },
  ];

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Hotel Owner Dashboard</h1>
        <p>Welcome back, {user?.fullName || 'Owner'}! Here's your property overview.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-info">
              <p>{s.label}</p>
              <div className="stat-value">{loading ? '—' : s.value}</div>
            </div>
            <div className={`stat-icon ${s.iconClass}`}>
              {React.cloneElement(s.icon, { size: 22 })}
            </div>
          </div>
        ))}
      </div>

      {/* Booking Status Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Confirmed', value: confirmedCount, color: 'var(--success)', bg: 'var(--success-bg)', icon: <MdCheckCircle /> },
          { label: 'Pending',   value: pendingCount,   color: '#d97706',        bg: 'var(--warning-bg)', icon: <MdPending /> },
          { label: 'Cancelled', value: cancelledCount, color: 'var(--danger)',  bg: 'var(--danger-bg)',  icon: <MdCancel /> },
        ].map(s => (
          <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.color}30`, borderRadius: 12, padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ color: s.color, fontSize: 28 }}>{s.icon}</div>
            <div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>{s.label} Bookings</p>
              <p style={{ fontFamily: 'Poppins', fontSize: 24, fontWeight: 800, color: s.color }}>{loading ? '—' : s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* My Hotels */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">My Hotels</h3>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/owner/hotels')}>
              <MdAdd size={16} /> Add Hotel
            </button>
          </div>
          <div style={{ padding: 0 }}>
            {loading ? <Spinner /> : hotels.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No hotels yet.{' '}
                <button className="btn btn-primary btn-sm" onClick={() => navigate('/owner/hotels')}>Add Hotel</button>
              </div>
            ) : hotels.slice(0, 4).map((h, idx) => (
              <div key={h.hotelId} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 20px', borderBottom: '1px solid var(--border-light)',
              }}>
                <img src={HOTEL_IMAGES[idx % HOTEL_IMAGES.length]} alt={h.name}
                  style={{ width: 58, height: 46, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }}
                  onError={e => { e.target.style.background = 'var(--bg-light)'; }} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' }}>{h.name}</p>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>{h.city}</p>
                </div>
                <button className="btn-icon primary" title="Edit hotel" onClick={() => navigate('/owner/hotels')}>
                  <MdEdit size={16} />
                </button>
              </div>
            ))}
            {hotels.length > 4 && (
              <div style={{ padding: '10px 20px', textAlign: 'center' }}>
                <button className="btn btn-outline btn-sm" onClick={() => navigate('/owner/hotels')}>
                  View All Hotels ({hotels.length})
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Bookings</h3>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/owner/bookings')}>View All</button>
          </div>
          <div style={{ padding: 0 }}>
            {loading ? <Spinner /> : recentBookings.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                No bookings yet.
              </div>
            ) : recentBookings.map(b => (
              <div key={b.bookingId} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '12px 20px', borderBottom: '1px solid var(--border-light)',
              }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>
                    {b.room?.hotel?.name || `Booking #${b.bookingId}`}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    {formatDate(b.checkInDate)} – {formatDate(b.checkOutDate)}
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 14, marginBottom: 4 }}>
                    ₹{(b.totalAmount || 0).toLocaleString('en-IN')}
                  </p>
                  <Badge status={b.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}