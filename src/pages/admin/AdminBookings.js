import React, { useState, useEffect } from 'react';
import { MdDelete, MdSearch } from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Badge, Spinner, EmptyState, ConfirmDialog } from '../../components/common';
import { getAllBookingsAPI, deleteBookingAPI } from '../../api/services';
import { formatDate } from '../../utils/pricing';
import toast from 'react-hot-toast';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [delLoading, setDelLoading] = useState(false);

  const fetchBookings = () => {
    setLoading(true);
    getAllBookingsAPI()
      .then(r => setBookings(r.data?.data || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, []);

  const filtered = bookings.filter(b =>
    !search ||
    String(b.bookingId).includes(search) ||
    b.user?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    b.user?.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async () => {
    setDelLoading(true);
    try {
      await deleteBookingAPI(deleteId);
      toast.success('Booking deleted');
      setDeleteId(null);
      fetchBookings();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDelLoading(false);
    }
  };

 const totalRevenue = bookings.reduce((s, b) => {
  if (b.status !== "CONFIRMED") return s;

  const amt = Number(
    (b.totalAmount ?? b.amount ?? 0)
      .toString()
      .replace(/[₹,]/g, "")
  );

  return s + (amt || 0);
  }, 0);
  return (
    <DashboardLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontFamily: 'Poppins', fontSize: 26, fontWeight: 700 }}>Manage Bookings</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
            All bookings — {bookings.length} total · ₹{totalRevenue.toLocaleString('en-IN')} revenue
          </p>
        </div>
        <div style={{ position: 'relative' }}>
          <MdSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" style={{ paddingLeft: 36, width: 240 }}
            placeholder="Search bookings..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Status summary */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {['PENDING', 'CONFIRMED', 'CANCELLED'].map(status => (
          <div key={status} className="card" style={{ flex: 1, minWidth: 120, padding: '12px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{status}</p>
            <p style={{ fontFamily: 'Poppins', fontSize: 22, fontWeight: 800 }}>
              {bookings.filter(b => b.status === status).length}
            </p>
          </div>
        ))}
      </div>

      {loading ? <Spinner /> : filtered.length === 0 ? (
        <EmptyState title="No bookings found" />
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Guest</th>
                  <th>Hotel / Room</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Guests</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(b => (
                  <tr key={b.bookingId}>
                    <td style={{ fontWeight: 600 }}>#{b.bookingId}</td>
                    <td>
                      <p style={{ fontWeight: 600, fontSize: 13 }}>{b.user?.fullName || 'Guest'}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{b.user?.email}</p>
                    </td>
                    <td>
                      <p style={{ fontWeight: 600, fontSize: 13 }}>{b.room?.hotel?.name || '—'}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{b.room?.bedType}</p>
                    </td>
                    <td style={{ fontSize: 13 }}>{formatDate(b.checkInDate)}</td>
                    <td style={{ fontSize: 13 }}>{formatDate(b.checkOutDate)}</td>
                    <td style={{ fontSize: 13 }}>{b.adults}A {b.children}C</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      ₹{(b.totalAmount || 0).toLocaleString('en-IN')}
                    </td>
                    <td><Badge status={b.status} /></td>
                    <td>
                      <button className="btn-icon danger" onClick={() => setDeleteId(b.bookingId)}>
                        <MdDelete size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Booking" confirmLabel="Delete" loading={delLoading}
        message="Permanently delete this booking record?" />
    </DashboardLayout>
  );
}