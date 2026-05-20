import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Badge, Spinner, EmptyState } from '../../components/common';
import { getAllBookingsAPI, processRefundAPI } from '../../api/services';
import { formatDate } from '../../utils/pricing';
import toast from 'react-hot-toast';

export default function OwnerBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [refunding, setRefunding] = useState(null);

  useEffect(() => {
    getAllBookingsAPI()
      .then(r => setBookings(r.data?.data || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  const handleRefund = async (b) => {
    setRefunding(b.bookingId);
    try {
      await processRefundAPI({ bookingId: b.bookingId, amount: b.totalAmount });
      toast.success('Refund processed!');
    } catch (err) {
      toast.error(err?.message || 'Refund failed');
    } finally {
      setRefunding(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Booking Requests</h1>
        <p>View and manage all bookings for your hotels</p>
      </div>

      {loading ? <Spinner /> : bookings.length === 0 ? (
        <EmptyState title="No bookings yet" description="Bookings for your hotels will appear here" />
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Guest</th>
                  <th>Hotel / Room</th>
                  <th>Check-in</th>
                  <th>Check-out</th>
                  <th>Guests</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b.bookingId}>
                    <td style={{ fontWeight: 600 }}>#{b.bookingId}</td>
                    <td>
                      <p style={{ fontWeight: 600, fontSize: 13 }}>{b.user?.fullName || 'Guest'}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{b.user?.email}</p>
                    </td>
                    <td>
                      <p style={{ fontWeight: 600, fontSize: 13 }}>{b.room?.hotel?.name || 'Hotel'}</p>
                      <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>{b.room?.bedType}</p>
                    </td>
                    <td>{formatDate(b.checkInDate)}</td>
                    <td>{formatDate(b.checkOutDate)}</td>
                    <td>{b.adults}A, {b.children}C</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      ₹{(b.totalAmount || 0).toLocaleString('en-IN')}
                    </td>
                    <td><Badge status={b.status} /></td>
                    <td>
                      {b.status === 'CANCELLED' && (
                        <button className="btn btn-outline btn-sm"
                          disabled={refunding === b.bookingId}
                          onClick={() => handleRefund(b)}>
                          {refunding === b.bookingId ? 'Processing...' : 'Refund'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}