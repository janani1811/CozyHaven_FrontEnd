import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdCalendarToday, MdPeople, MdVisibility, MdRefresh, MdCancel } from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Badge, Spinner, EmptyState, ConfirmDialog } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { getAllBookingsAPI, deleteBookingAPI } from '../../api/services';
import { formatDate } from '../../utils/pricing';
import toast from 'react-hot-toast';

const HOTEL_IMAGES = [
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=200&h=120&fit=crop',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=200&h=120&fit=crop',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=200&h=120&fit=crop',
  'https://plus.unsplash.com/premium_photo-1661964071015-d97428970584?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8aG90ZWx8ZW58MHx8MHx8fDA%3D',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHBC04osXmko6Gkli-uPXgZReM25KmjIAZhA&s',
  'https://www.ohotelsindia.com/pune/images/13c6386862540c41822c39464b130b65.jpg',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1501117716987-c8e1ecb2105d?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1590073242678-70ee3fc28f8a?fm=jpg&q=60&w=3000&auto=format&fit=crop'
];

export default function MyBookings() {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const [bookings, setBookings]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [delId, setDelId]         = useState(null);
  const [delLoading, setDelLoading] = useState(false);

  const fetchBookings = () => {
    setLoading(true);
    getAllBookingsAPI()
      .then(res => {
        const all = res.data?.data || [];
        const mine = all.filter(b =>
          b.user?.userId === user?.userId || b.user?.email === user?.email
        );
        setBookings(mine);
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleCancel = async () => {
    setDelLoading(true);
    try {
      await deleteBookingAPI(delId);
      toast.success('Booking cancelled successfully');
      setDelId(null);
      fetchBookings();
    } catch (err) {
      toast.error(err?.message || 'Cancellation failed');
    } finally {
      setDelLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>My Bookings</h1>
        <p>Manage and view your reservations</p>
      </div>

      {loading ? (
        <Spinner />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          description="Start exploring hotels and make your first booking"
          action={
            <button className="btn btn-primary" onClick={() => navigate('/user/search')}>
              Search Hotels
            </button>
          }
        />
      ) : (
        bookings.map((b, idx) => {
          const imgSrc = HOTEL_IMAGES[idx % HOTEL_IMAGES.length];
          const canCancel = b.status === 'PENDING' || b.status === 'CONFIRMED';

          return (
            <div key={b.bookingId} className="booking-card">
              <img src={imgSrc} alt="Hotel" className="booking-card-img"
                onError={e => { e.target.src = HOTEL_IMAGES[0]; }} />

              <div className="booking-card-body">
                <div className="booking-card-header">
                  <div>
                    <p className="booking-id">Booking #{String(b.bookingId).padStart(3, '0')}</p>
                    <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                      <Badge status={b.status} />
                    </div>
                  </div>
                  <div className="booking-amount">
                    ₹{(b.totalAmount || 0).toLocaleString('en-IN')}
                  </div>
                </div>

                <h3 className="booking-hotel-name">
                  {b.room?.hotel?.name || b.hotel?.name || 'Hotel'}
                </h3>
                <p className="booking-room-name">
                  {b.room?.bedType || 'Room'}
                </p>

                <div className="booking-dates">
                  <div className="booking-date-item">
                    <MdCalendarToday size={14} />
                    <div>
                      <strong>Check-in</strong>
                      {formatDate(b.checkInDate)}
                    </div>
                  </div>
                  <div className="booking-date-item">
                    <MdCalendarToday size={14} />
                    <div>
                      <strong>Check-out</strong>
                      {formatDate(b.checkOutDate)}
                    </div>
                  </div>
                  <div className="booking-date-item">
                    <MdPeople size={14} />
                    <div>
                      <strong>Guests</strong>
                      {b.adults || 1} Adults, {b.children || 0} Children
                    </div>
                  </div>
                </div>

                <div className="booking-actions">
                  <button className="btn btn-outline btn-sm"
                    onClick={() => navigate(`/user/hotel/${b.room?.hotel?.hotelId || 1}`)}>
                    <MdVisibility size={14} /> View Hotel
                  </button>
                  {canCancel && (
                    <>
                      <button className="btn btn-outline btn-sm"
                        onClick={() => navigate('/user/refund', { state: { booking: b } })}>
                        <MdRefresh size={14} /> Request Refund
                      </button>
                      <button className="btn btn-danger btn-sm"
                        onClick={() => setDelId(b.bookingId)}>
                        <MdCancel size={14} /> Cancel Booking
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}

      <ConfirmDialog
        isOpen={!!delId}
        onClose={() => setDelId(null)}
        onConfirm={handleCancel}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking? This action cannot be undone."
        confirmLabel="Cancel Booking"
        loading={delLoading}
      />
    </DashboardLayout>
  );
}