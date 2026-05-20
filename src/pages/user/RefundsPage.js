import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  MdCheckCircle, MdSchedule, MdHourglassEmpty, MdAccountBalance,
  MdReceipt, MdArrowBack, MdRefresh, MdInfo, MdWarning,
  MdCalendarToday, MdPeople, MdHotel, MdClose,
} from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { getAllBookingsAPI, processRefundAPI } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/pricing';
import toast from 'react-hot-toast';

/* ─────────────────────────────────────────────────────────────────
   REFUND PROGRESS STEPS
   The backend only has INITIATED / PROCESSED / FAILED status.
   We simulate a 4-step visual pipeline so the UI shows progress.
───────────────────────────────────────────────────────────────── */
const REFUND_STEPS = [
  { key: 'submitted',label: 'Request Submitted',desc: 'Your refund request has been received',     icon: <MdReceipt /> },
  { key: 'processing',label: 'Under Review',desc: 'Our team is reviewing your request',         icon: <MdHourglassEmpty /> },
  { key: 'approved',label: 'Approved',desc: 'Refund approved and sent to bank',           icon: <MdCheckCircle /> },
  { key: 'credited',label: 'Amount Credited',desc: 'Money credited to your original account',    icon: <MdAccountBalance /> },
];

/* Map backend RefundStatus → which step index is active (0-based) */
function getStepIndex(status) {
  if (!status) return -1;
  const s = status.toUpperCase();
  if (s === 'INITIATED') return 1;   // step 0 done, step 1 active
  if (s === 'PROCESSED') return 3;   // all done
  if (s === 'FAILED')    return -2;  // special: failed
  return 0;
}

/* ─────────────────────────────────────────────────────────────────
   PROGRESS BAR COMPONENT
───────────────────────────────────────────────────────────────── */
function RefundProgressBar({ status, submittedAt }) {
  const stepIdx = getStepIndex(status);
  const isFailed = stepIdx === -2;

  const estimatedDays = status === 'PROCESSED' ? 0 : status === 'INITIATED' ? 5 : 7;

  return (
    <div>
      {/* Status header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 28, flexWrap: 'wrap', gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 48, height: 48, borderRadius: '50%',
            background: isFailed ? 'var(--danger-bg)' : status === 'PROCESSED' ? 'var(--success-bg)' : 'var(--warning-bg)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {isFailed
              ? <MdClose size={24} style={{ color: 'var(--danger)' }} />
              : status === 'PROCESSED'
                ? <MdCheckCircle size={24} style={{ color: 'var(--success)' }} />
                : <MdSchedule size={24} style={{ color: '#d97706' }} />
            }
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>
              {isFailed ? 'Refund Failed'
                : status === 'PROCESSED' ? 'Refund Completed'
                : 'Refund In Progress'}
            </p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
              {isFailed
                ? 'Please contact support for assistance'
                : status === 'PROCESSED'
                  ? 'Amount has been credited to your account'
                  : `Estimated: ${estimatedDays}–7 business days`}
            </p>
          </div>
        </div>
        {submittedAt && (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'right' }}>
            <p>Submitted on</p>
            <p style={{ fontWeight: 600 }}>{submittedAt}</p>
          </div>
        )}
      </div>

      {/* Step progress track */}
      {!isFailed && (
        <div style={{ position: 'relative', marginBottom: 8 }}>
          {/* Connecting line */}
          <div style={{
            position: 'absolute',
            top: 20, left: '12.5%', right: '12.5%', height: 3,
            background: 'var(--border)', borderRadius: 2, zIndex: 0,
          }} />
          {/* Filled portion */}
          <div style={{
            position: 'absolute',
            top: 20, left: '12.5%', height: 3,
            width: `${(Math.max(0, stepIdx) / 3) * 75}%`,
            background: 'linear-gradient(90deg, var(--primary), #10b981)',
            borderRadius: 2, zIndex: 1,
            transition: 'width 1s ease',
          }} />

          {/* Step circles */}
          <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
            {REFUND_STEPS.map((step, i) => {
              const done    = i <= stepIdx;
              const active  = i === stepIdx + 1 || (stepIdx === -1 && i === 0);
              const current = i === stepIdx;

              return (
                <div key={step.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                  {/* Circle */}
                  <div style={{
                    width: 42, height: 42, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: `3px solid ${done ? (current ? 'var(--primary)' : '#10b981') : 'var(--border)'}`,
                    background: done ? (current ? 'var(--primary)' : '#10b981') : '#fff',
                    color: done ? '#fff' : 'var(--text-muted)',
                    fontSize: 18,
                    transition: 'all 0.4s ease',
                    boxShadow: current ? '0 0 0 4px rgba(124,58,237,0.15)' : 'none',
                    animation: current ? 'pulse 2s infinite' : 'none',
                  }}>
                    {done && !current
                      ? <MdCheckCircle size={22} />
                      : React.cloneElement(step.icon, { size: 20 })
                    }
                  </div>

                  {/* Label */}
                  <p style={{
                    fontSize: 11, fontWeight: done ? 700 : 500, marginTop: 8, textAlign: 'center',
                    color: done ? (current ? 'var(--primary)' : '#10b981') : 'var(--text-muted)',
                    lineHeight: 1.3,
                  }}>
                    {step.label}
                  </p>
                  <p style={{ fontSize: 10, color: 'var(--text-muted)', textAlign: 'center', marginTop: 3, lineHeight: 1.3, maxWidth: 80 }}>
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Failed state */}
      {isFailed && (
        <div style={{
          background: 'var(--danger-bg)', border: '1px solid #fca5a5',
          borderRadius: 10, padding: '14px 18px', display: 'flex', gap: 12, alignItems: 'flex-start',
        }}>
          <MdWarning size={20} style={{ color: 'var(--danger)', flexShrink: 0, marginTop: 1 }} />
          <div>
            <p style={{ fontWeight: 700, fontSize: 14, color: 'var(--danger)' }}>Refund Failed</p>
            <p style={{ fontSize: 13, color: '#7f1d1d', marginTop: 4 }}>
              Your refund could not be processed. This may be due to a bank issue or expired card.
              Please contact support at <strong>support@cozyhaven.com</strong>
            </p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 4px rgba(124,58,237,0.15); }
          50%       { box-shadow: 0 0 0 8px rgba(124,58,237,0.08); }
        }
      `}</style>
    </div>
  );
}

/* REFUND TIMELINE COMPONENT*/
function RefundTimeline({ status, bookingId, amount }) {
  const isProcessed = status === 'PROCESSED';
  const isFailed    = status === 'FAILED';

  const events = [
    {
      date: 'Day 1',
      title: 'Refund Request Submitted',
      desc:  `Refund of ₹${(amount || 0).toLocaleString('en-IN')} requested for Booking #${bookingId}`,
      done: true,
      color: 'var(--primary)',
    },
    {
      date: 'Day 1–2',
      title: 'Verification',
      desc:  'Our team verifies your booking and cancellation details',
      done: status === 'INITIATED' || isProcessed,
      color: '#7c3aed',
    },
    {
      date: 'Day 2–4',
      title: 'Bank Processing',
      desc:  'Refund amount sent to your bank / payment gateway',
      done: isProcessed,
      color: '#10b981',
    },
    {
      date: 'Day 5–7',
      title: 'Amount Credited',
      desc:  'Money appears in your original payment account',
      done: isProcessed,
      color: '#10b981',
    },
  ];

  return (
    <div style={{ position: 'relative', padding: '8px 0' }}>
      {/* Vertical line */}
      <div style={{
        position: 'absolute', left: 19, top: 8, bottom: 8,
        width: 2, background: 'var(--border)', borderRadius: 1,
      }} />

      {events.map((e, i) => (
        <div key={i} style={{ display: 'flex', gap: 16, marginBottom: 24, position: 'relative', zIndex: 1 }}>
          {/* Dot */}
          <div style={{
            width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
            background: e.done ? e.color : '#fff',
            border: `2px solid ${e.done ? e.color : 'var(--border)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.4s',
          }}>
            {e.done
              ? <MdCheckCircle size={20} style={{ color: '#fff' }} />
              : <MdSchedule size={18} style={{ color: 'var(--text-muted)' }} />
            }
          </div>

          {/* Content */}
          <div style={{ flex: 1, paddingTop: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
              <p style={{ fontWeight: 700, fontSize: 14, color: e.done ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                {e.title}
              </p>
              <span style={{
                fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 20,
                background: e.done ? '#dcfce7' : 'var(--bg-light)',
                color: e.done ? '#166534' : 'var(--text-muted)',
              }}>
                {e.date}
              </span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{e.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   REFUND CARD — shows one booking's refund status + progress
───────────────────────────────────────────────────────────────── */
function RefundCard({ booking, onNewRefund }) {
  const [expanded, setExpanded] = useState(false);

  // Simulate refund status from booking status
  // Real app would fetch from /refund/all (backend doesn't have this endpoint)
  const refundStatus =
    booking.status === 'CANCELLED' ? 'INITIATED' :
    booking.refundStatus || null;

  const amount = booking.totalAmount || 0;

  if (!refundStatus) return null;

  return (
    <div className="card" style={{ marginBottom: 16, overflow: 'hidden' }}>
      {/* Card Header */}
      <div style={{
        padding: '16px 24px',
        background: refundStatus === 'PROCESSED'
          ? 'linear-gradient(135deg, #f0fdf4, #dcfce7)'
          : 'linear-gradient(135deg, #fefce8, #fef3c7)',
        borderBottom: '1px solid var(--border-light)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12,
      }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: refundStatus === 'PROCESSED' ? 'var(--success-bg)' : 'var(--warning-bg)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {refundStatus === 'PROCESSED'
              ? <MdCheckCircle size={24} style={{ color: 'var(--success)' }} />
              : <MdHourglassEmpty size={24} style={{ color: '#d97706' }} />
            }
          </div>
          <div>
            <p style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
              Booking #{String(booking.bookingId).padStart(3, '0')}
            </p>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              {booking.room?.hotel?.name || 'Hotel'} · {formatDate(booking.checkInDate)}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Refund Amount</p>
            <p style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: 20, color: 'var(--primary)' }}>
              ₹{amount.toLocaleString('en-IN')}
            </p>
          </div>
          <span style={{
            display: 'inline-flex', alignItems: 'center', padding: '5px 12px',
            borderRadius: 20, fontSize: 12, fontWeight: 700,
            background: refundStatus === 'PROCESSED' ? 'var(--success-bg)' : 'var(--warning-bg)',
            color: refundStatus === 'PROCESSED' ? 'var(--success)' : '#d97706',
            border: `1px solid ${refundStatus === 'PROCESSED' ? '#86efac' : '#fcd34d'}`,
          }}>
            {refundStatus === 'PROCESSED' ? '✓ Completed' : '⏳ Processing'}
          </span>
          <button
            onClick={() => setExpanded(!expanded)}
            style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', transition: 'all 0.2s' }}
          >
            {expanded ? 'Hide Details' : 'View Progress'}
          </button>
        </div>
      </div>

      {/* Expandable progress section */}
      {expanded && (
        <div style={{ padding: 24 }}>
          {/* Progress bar */}
          <RefundProgressBar status={refundStatus} submittedAt={formatDate(booking.checkOutDate)} />

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-light)', margin: '28px 0' }} />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'start' }}>
            {/* Timeline */}
            <div>
              <h4 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: 'var(--text-primary)' }}>
                Refund Timeline
              </h4>
              <RefundTimeline status={refundStatus} bookingId={booking.bookingId} amount={amount} />
            </div>

            {/* Booking Details */}
            <div>
              <h4 style={{ fontWeight: 700, fontSize: 14, marginBottom: 16, color: 'var(--text-primary)' }}>
                Booking Details
              </h4>
              <div style={{ background: 'var(--bg-gray)', borderRadius: 10, padding: 16 }}>
                {[
                  { label: 'Hotel',       value: booking.room?.hotel?.name || 'Hotel' },
                  { label: 'Room Type',   value: booking.room?.bedType || '—' },
                  { label: 'Check-in',    value: formatDate(booking.checkInDate) },
                  { label: 'Check-out',   value: formatDate(booking.checkOutDate) },
                  { label: 'Guests',      value: `${booking.adults || 1} Adults, ${booking.children || 0} Children` },
                  { label: 'Amount Paid', value: `₹${amount.toLocaleString('en-IN')}`, bold: true },
                ].map(r => (
                  <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '7px 0', borderBottom: '1px solid var(--border-light)', fontSize: 13 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{r.label}</span>
                    <span style={{ fontWeight: r.bold ? 700 : 600, color: r.bold ? 'var(--primary)' : 'var(--text-primary)' }}>{r.value}</span>
                  </div>
                ))}
              </div>

              {/* Refund policy reminder */}
              <div style={{ marginTop: 16, padding: '12px 14px', background: 'var(--primary-bg)', border: '1px solid var(--primary-soft)', borderRadius: 10 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <MdInfo size={16} style={{ color: 'var(--primary)', flexShrink: 0, marginTop: 1 }} />
                  <div style={{ fontSize: 12, color: 'var(--primary)', lineHeight: 1.6 }}>
                    <p style={{ fontWeight: 700, marginBottom: 4 }}>Refund Policy</p>
                    <p>• Full refund: cancelled 48+ hrs before check-in</p>
                    <p>• 50% refund: cancelled 24–48 hrs before</p>
                    <p>• No refund: cancelled &lt;24 hrs before</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   NEW REFUND REQUEST FORM (inline modal style)
───────────────────────────────────────────────────────────────── */
function NewRefundForm({ booking, onSuccess, onCancel }) {
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit } = useForm();

  const onSubmit = async () => {
    setLoading(true);
    try {
      await processRefundAPI({
        bookingId: Number(booking.bookingId),
        amount:    Number(booking.totalAmount) || 0,
      });
      toast.success('Refund request submitted successfully!');
      onSuccess();
    } catch (err) {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('duplicate') || msg.toLowerCase().includes('constraint')) {
        toast.error('A refund for this booking already exists.');
      } else {
        toast.error('Refund submission failed: ' + (msg || 'Server error'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ marginBottom: 20 }}>
      <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-light)', background: 'linear-gradient(135deg, #fdf4ff, #ede9fe)' }}>
        <h3 style={{ fontWeight: 700, fontSize: 16 }}>New Refund Request</h3>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
          Booking #{booking.bookingId} · {booking.room?.hotel?.name || 'Hotel'}
        </p>
      </div>
      <div style={{ padding: 24 }}>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label className="form-label">Booking Reference</label>
              <input className="form-input" value={`#BK${booking.bookingId}`} readOnly
                style={{ background: 'var(--bg-light)', cursor: 'not-allowed', fontWeight: 600 }} />
            </div>
            <div>
              <label className="form-label">Refund Amount</label>
              <div style={{ padding: '11px 14px', background: 'var(--primary-bg)', border: '1.5px solid var(--primary-soft)', borderRadius: 8, fontWeight: 800, fontSize: 18, color: 'var(--primary)', fontFamily: 'Poppins' }}>
                ₹{(booking.totalAmount || 0).toLocaleString('en-IN')}
              </div>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Reason <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
            <textarea className="form-textarea" rows={3}
              placeholder="Briefly explain why you are requesting a refund..."
              {...register('reason')} />
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
              <MdRefresh size={16} />
              {loading ? 'Submitting...' : 'Submit Refund Request'}
            </button>
            <button type="button" className="btn btn-outline" onClick={onCancel} disabled={loading}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   MAIN REFUNDS PAGE
───────────────────────────────────────────────────────────────── */
export default function RefundsPage() {
  const { user }   = useAuth();
  const navigate   = useNavigate();
  const { state }  = useLocation();

  const [bookings,      setBookings]      = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [activeTab,     setActiveTab]     = useState('all');   // all | active | completed
  const [newRefundFor,  setNewRefundFor]  = useState(state?.booking || null);
  const [refreshKey,    setRefreshKey]    = useState(0);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    getAllBookingsAPI()
      .then(res => {
        const all  = res.data?.data || [];
        const mine = all.filter(b =>
          String(b.user?.userId) === String(user.userId) ||
          b.user?.email?.toLowerCase() === user?.email?.toLowerCase()
        );
        setBookings(mine);
      })
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, [user, refreshKey]);

  // Bookings eligible for refund (cancelled or has refund)
  const refundable   = bookings.filter(b => b.status === 'CANCELLED');
  const eligibleNew  = bookings.filter(b =>
    (b.status === 'CONFIRMED' || b.status === 'PENDING') && !refundable.find(r => r.bookingId === b.bookingId)
  );

  // Tabs filter
  const displayed =
    activeTab === 'active'    ? refundable.filter(b => b.refundStatus !== 'PROCESSED') :
    activeTab === 'completed' ? refundable.filter(b => b.refundStatus === 'PROCESSED') :
    refundable;

  const totalRefunded   = refundable.reduce((s, b) => s + (b.totalAmount || 0), 0);
  const completedCount  = refundable.filter(b => b.refundStatus === 'PROCESSED').length;
  const pendingCount    = refundable.length - completedCount;

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="page-header">
        <h1>My Refunds</h1>
        <p>Track and manage all your refund requests in one place</p>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total Refunds',       value: refundable.length,                                      color: 'var(--primary)', bg: 'var(--primary-bg)', icon: <MdReceipt size={22} /> },
          { label: 'Processing',          value: pendingCount,                                            color: '#d97706',        bg: 'var(--warning-bg)', icon: <MdHourglassEmpty size={22} /> },
          { label: 'Total Refunded',      value: `₹${totalRefunded.toLocaleString('en-IN')}`,            color: 'var(--success)', bg: 'var(--success-bg)', icon: <MdAccountBalance size={22} /> },
        ].map((s, i) => (
          <div key={i} style={{ background: s.bg, borderRadius: 14, padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 14, border: `1px solid ${s.color}25` }}>
            <div style={{ color: s.color }}>{s.icon}</div>
            <div>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, marginBottom: 4 }}>{s.label}</p>
              <p style={{ fontFamily: 'Poppins', fontWeight: 800, fontSize: 22, color: s.color, lineHeight: 1 }}>{loading ? '—' : s.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* New Refund Form (shown when booking passed from MyBookings) */}
      {newRefundFor && (
        <NewRefundForm
          booking={newRefundFor}
          onSuccess={() => { setNewRefundFor(null); setRefreshKey(k => k + 1); }}
          onCancel={() => setNewRefundFor(null)}
        />
      )}

      {/* Request New Refund — pick eligible booking */}
      {!newRefundFor && eligibleNew.length > 0 && (
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontWeight: 700, fontSize: 15 }}>Request a New Refund</h3>
          </div>
          <div style={{ padding: '14px 24px' }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
              Select a booking to request a refund for:
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {eligibleNew.slice(0, 5).map(b => (
                <button key={b.bookingId}
                  className="btn btn-outline btn-sm"
                  onClick={() => setNewRefundFor(b)}>
                  <MdHotel size={14} /> Booking #{b.bookingId}
                  <span style={{ marginLeft: 6, color: 'var(--primary)', fontWeight: 700 }}>
                    ₹{(b.totalAmount || 0).toLocaleString('en-IN')}
                  </span>
                </button>
              ))}
              <button className="btn btn-outline btn-sm" onClick={() => navigate('/user/bookings')}>
                View All Bookings →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, borderBottom: '2px solid var(--border-light)', paddingBottom: 0 }}>
        {[
          { id: 'all',       label: `All Refunds (${refundable.length})` },
          { id: 'active',    label: `Processing (${pendingCount})` },
          { id: 'completed', label: `Completed (${completedCount})` },
        ].map(tab => (
          <button key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '10px 20px', borderRadius: '8px 8px 0 0',
              border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 13,
              background: activeTab === tab.id ? 'var(--primary)' : 'transparent',
              color: activeTab === tab.id ? '#fff' : 'var(--text-secondary)',
              borderBottom: activeTab === tab.id ? '2px solid var(--primary)' : '2px solid transparent',
              marginBottom: -2, transition: 'all 0.2s',
            }}>
            {tab.label}
          </button>
        ))}
        <button
          onClick={() => setRefreshKey(k => k + 1)}
          disabled={loading}
          style={{ marginLeft: 'auto', background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <MdRefresh size={15} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          Refresh
        </button>
      </div>

      {/* Refund List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ width: 40, height: 40, border: '3px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
          <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading refunds...</p>
        </div>
      ) : displayed.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <MdReceipt size={56} style={{ color: 'var(--text-muted)', opacity: 0.4, marginBottom: 16 }} />
          <h3 style={{ fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
            {activeTab === 'all' ? 'No Refund Requests' : activeTab === 'active' ? 'No Active Refunds' : 'No Completed Refunds'}
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 24 }}>
            {activeTab === 'all' ? 'You have no refund requests yet. Cancel a booking to request a refund.' : 'Nothing in this category.'}
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/user/bookings')}>
            <MdArrowBack size={16} /> View My Bookings
          </button>
        </div>
      ) : (
        displayed.map(b => (
          <RefundCard key={b.bookingId} booking={b} onNewRefund={setNewRefundFor} />
        ))
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </DashboardLayout>
  );
}