import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  MdCreditCard, MdPhoneAndroid, MdAccountBalance,
  MdCheckCircle, MdLock,
} from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { processPaymentAPI } from '../../api/services';
import { formatDate } from '../../utils/pricing';
import toast from 'react-hot-toast';

const BANKS = ['HDFC Bank', 'ICICI Bank', 'SBI', 'Axis Bank', 'Kotak Bank', 'PNB'];

export default function PaymentPage() {
  const { state }    = useLocation();
  const navigate     = useNavigate();
  const [method, setMethod]   = useState('Card');
  const [loading, setLoading] = useState(false);

  const { booking, room, hotel, totalAmount } = state || {};

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onPay = async (data) => {
    if (!booking) return;
    setLoading(true);
    try {
      const payload = {
        bookingId: booking.bookingId,
        amount:    totalAmount,
        method,
      };
      await processPaymentAPI(payload);
      toast.success('Payment successful! Booking confirmed.');
      navigate('/user/bookings');
    } catch (err) {
      toast.error(err?.message || 'Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!booking) {
    return (
      <DashboardLayout>
        <div style={{ textAlign: 'center', padding: 60 }}>
          <p>No payment details. <button className="btn btn-primary btn-sm" onClick={() => navigate('/user/search')}>Search Hotels</button></p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Complete Payment</h1>
        <p>Secure payment for your reservation</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        {/* Left: Payment Form */}
        <div>
          <form onSubmit={handleSubmit(onPay)} noValidate>

            {/* Method Tabs */}
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-header"><h3 className="card-title">Select Payment Method</h3></div>
              <div className="card-body">
                <div className="payment-method-tabs">
                  {[
                    { id: 'Card',        label: 'Card',        icon: <MdCreditCard size={28} /> },
                    { id: 'UPI',         label: 'UPI',         icon: <MdPhoneAndroid size={28} /> },
                    { id: 'Net Banking', label: 'Net Banking',  icon: <MdAccountBalance size={28} /> },
                  ].map(m => (
                    <button
                      key={m.id}
                      type="button"
                      className={`payment-tab ${method === m.id ? 'active' : ''}`}
                      onClick={() => setMethod(m.id)}
                    >
                      {m.icon}
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* Card Fields */}
                {method === 'Card' && (
                  <div>
                    <div className="form-group">
                      <label className="form-label">Card Number</label>
                      <input className={`form-input ${errors.cardNumber ? 'error' : ''}`}
                        placeholder="1234 5678 9012 3456" maxLength={19}
                        {...register('cardNumber', {
                          required: 'Card number required',
                          pattern: { value: /^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/, message: 'Invalid card number' },
                        })} />
                      {errors.cardNumber && <p className="form-error">{errors.cardNumber.message}</p>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Cardholder Name</label>
                      <input className={`form-input ${errors.cardName ? 'error' : ''}`}
                        placeholder="John Doe"
                        {...register('cardName', { required: 'Name required' })} />
                      {errors.cardName && <p className="form-error">{errors.cardName.message}</p>}
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Expiry Date</label>
                        <input className={`form-input ${errors.expiry ? 'error' : ''}`}
                          placeholder="MM/YY" maxLength={5}
                          {...register('expiry', { required: 'Expiry required' })} />
                        {errors.expiry && <p className="form-error">{errors.expiry.message}</p>}
                      </div>
                      <div className="form-group">
                        <label className="form-label">CVV</label>
                        <input className={`form-input ${errors.cvv ? 'error' : ''}`}
                          placeholder="123" maxLength={4} type="password"
                          {...register('cvv', { required: 'CVV required', minLength: { value: 3, message: 'Invalid CVV' } })} />
                        {errors.cvv && <p className="form-error">{errors.cvv.message}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* UPI */}
                {method === 'UPI' && (
                  <div className="form-group">
                    <label className="form-label">UPI ID</label>
                    <input className={`form-input ${errors.upiId ? 'error' : ''}`}
                      placeholder="userabc@upi"
                      {...register('upiId', {
                        required: 'UPI ID required',
                        pattern: { value: /^[\w.-]+@[\w]+$/, message: 'Invalid UPI ID' },
                      })} />
                    {errors.upiId && <p className="form-error">{errors.upiId.message}</p>}
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                      Enter your UPI ID to proceed with payment
                    </p>
                  </div>
                )}

                {/* Net Banking */}
                {method === 'Net Banking' && (
                  <div className="form-group">
                    <label className="form-label">Select Bank</label>
                    <select className="form-select" {...register('bank', { required: 'Select a bank' })}>
                      {BANKS.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Security Info */}
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-body">
                <div className="security-info">
                  <MdCheckCircle size={22} style={{ color: 'var(--success)', flexShrink: 0 }} />
                  <div>
                    <p>Your payment is secure</p>
                    <span>We use industry-standard encryption to protect your payment information</span>
                  </div>
                </div>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: 14 }} disabled={loading}>
              <MdLock size={16} />
              {loading ? 'Processing...' : `Pay ₹${totalAmount?.toLocaleString('en-IN')}`}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12 }}>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>🔒 Secured by SSL</span>
            </div>
          </form>
        </div>

        {/* Right: Summary */}
        <div className="payment-summary">
          <img
            src="https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=400&h=180&fit=crop"
            alt="Room"
            className="payment-summary-img"
          />
          <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{hotel?.name}</p>
          <p style={{ fontSize: 13, color: 'var(--primary)', marginBottom: 16 }}>{room?.bedType}</p>

          <div className="summary-row">
            <span>Check-in</span>
            <span style={{ fontWeight: 600 }}>{formatDate(booking?.checkInDate)}</span>
          </div>
          <div className="summary-row">
            <span>Check-out</span>
            <span style={{ fontWeight: 600 }}>{formatDate(booking?.checkOutDate)}</span>
          </div>
          <div className="summary-row">
            <span>Guests</span>
            <span style={{ fontWeight: 600 }}>
              {booking?.adults || 1} Adults, {booking?.children || 0} Children
            </span>
          </div>

          <div className="summary-row total">
            <span>Total Amount</span>
            <span>₹{totalAmount?.toLocaleString('en-IN')}</span>
          </div>

          <div className="payment-status-badge">
            <p>Payment Status: <span style={{ color: 'var(--warning)' }}>Authorized</span></p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}