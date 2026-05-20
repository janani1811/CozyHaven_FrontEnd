import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { MdRefresh } from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { processRefundAPI } from '../../api/services';
import { formatDate } from '../../utils/pricing';
import toast from 'react-hot-toast';

export default function RefundRequest() {
  const { state } = useLocation();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [alreadyRequested, setAlreadyRequested] = useState(false);

  const { booking } = state || {};
  const { register, handleSubmit } = useForm();

  const onSubmit = async () => {
    if (!booking) return;

    setLoading(true);

    try {
      await processRefundAPI({
        bookingId: booking.bookingId,
        amount: booking.totalAmount,
      });

      setAlreadyRequested(true);
      toast.success('Refund request submitted successfully!');

      navigate('/user/bookings');

    } catch (err) {
      const message = err?.response?.data?.message;

      if (message) {
        toast.error(message);

        if (message.toLowerCase().includes('already')) {
          setAlreadyRequested(true);
        }

      } else {
        toast.error('Refund request failed');
      }
    } finally {
      setLoading(false);
    }
  };

  if (!booking) {
    return (
      <DashboardLayout>
        <div style={{ textAlign: 'center', padding: 60 }}>
          <p>No booking selected.</p>
          <button
            className="btn btn-primary btn-sm"
            style={{ marginTop: 12 }}
            onClick={() => navigate('/user/bookings')}
          >
            My Bookings
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Refund Request</h1>
        <p>Process refund for booking #{booking.bookingId}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>

        {/* LEFT FORM */}
        <div>
          <form onSubmit={handleSubmit(onSubmit)}>

            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Refund Details</h3>
              </div>

              <div className="card-body">

                <div className="form-group">
                  <label>Booking Reference</label>
                  <input
                    className="form-input"
                    value={`#BK${booking.bookingId}`}
                    readOnly
                  />
                </div>

                <div className="form-group">
                  <label>Refund Amount</label>
                  <div style={{
                    padding: '12px',
                    fontWeight: 700,
                    fontSize: 22,
                    color: '#2563eb'
                  }}>
                    ₹{booking.totalAmount?.toLocaleString('en-IN')}
                  </div>
                </div>

                <div className="form-group">
                  <label>Reason</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Enter reason..."
                    {...register('reason')}
                  />
                </div>

                <div className="refund-policy-box">
                  <h4>Refund Policy</h4>
                  <p>• Full refund before 48 hrs</p>
                  <p>• 50% refund before 24–48 hrs</p>
                  <p>• No refund after 24 hrs</p>
                  <p>• 5–7 days processing time</p>
                </div>

                {/* STATUS MESSAGE */}
                {alreadyRequested && (
                  <div style={{
                    marginTop: 10,
                    padding: 10,
                    background: '#e6ffed',
                    border: '1px solid #2ecc71',
                    borderRadius: 6,
                    color: '#1e7e34',
                    fontWeight: 600
                  }}>
                    Refund already requested for this booking
                  </div>
                )}

              </div>
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 20, padding: 13 }}
              disabled={loading || alreadyRequested}
            >
              <MdRefresh size={16} />

              {loading
                ? 'Submitting...'
                : alreadyRequested
                  ? 'Already Requested'
                  : 'Submit Refund Request'}
            </button>

          </form>
        </div>

        {/* RIGHT SUMMARY */}
        <div className="payment-summary">

          <img
            src="https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400&h=180&fit=crop"
            alt="Hotel"
            className="payment-summary-img"
          />

          <p style={{ fontWeight: 700 }}>
            {booking.room?.hotel?.name || 'Hotel'}
          </p>

          <p style={{ fontSize: 13, color: '#2563eb' }}>
            {booking.room?.bedType || 'Room'}
          </p>

          <div>
            Check-in: <b>{formatDate(booking.checkInDate)}</b>
          </div>

          <div>
            Check-out: <b>{formatDate(booking.checkOutDate)}</b>
          </div>

          <div>
            Guests: <b>{booking.adults} Adults, {booking.children} Children</b>
          </div>

          <div style={{ marginTop: 10, fontWeight: 700 }}>
            Total: ₹{booking.totalAmount?.toLocaleString('en-IN')}
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}