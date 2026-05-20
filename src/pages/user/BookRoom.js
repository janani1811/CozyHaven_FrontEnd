import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  MdCalendarToday, MdPeople, MdKingBed, MdNightlight,
  MdWarning, MdHotel, MdAttachMoney,
} from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { addBookingAPI } from '../../api/services';
import { calculateFare, getNights, getBedTypeKey, BED_TYPE_CONFIG, today, tomorrow } from '../../utils/pricing';
import toast from 'react-hot-toast';

export default function BookRoom() {
  const { state }  = useLocation();
  const navigate   = useNavigate();
  const { user }   = useAuth();
  const [loading, setLoading] = useState(false);

  const {
    room, hotel,
    checkIn:  initCheckIn,
    checkOut: initCheckOut,
    adults:   initAdults,
    children: initChildren,
  } = state || {};

  // ── Use plain useState for all values that affect the summary ──
  // This guarantees the right panel re-renders on EVERY keystroke/change.
  const [checkIn,  setCheckIn]  = useState(initCheckIn  || today());
  const [checkOut, setCheckOut] = useState(
    // Fix: ensure checkOut is always AFTER checkIn
    initCheckOut && initCheckOut > (initCheckIn || today())
      ? initCheckOut
      : tomorrow()
  );
  const [adults,   setAdults]   = useState(parseInt(initAdults)   || 1);
  const [children, setChildren] = useState(parseInt(initChildren) || 0);
  const [numRooms, setNumRooms] = useState(1);

  // React Hook Form for non-summary fields (name, email, phone, validation)
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      fullName: user?.fullName || '',
      email:    user?.email    || '',
      phone:    user?.phone    || '',
    },
  });

  // ── All calculations derived from useState values ─────────────
  // These update instantly whenever any setter is called.
  const nights    = Math.max(1, getNights(checkIn, checkOut));
  const bedKey    = room ? getBedTypeKey(room.bedType) : 'SINGLE';
  const bedConfig = BED_TYPE_CONFIG[bedKey];
  const totalGuests = adults + children;

  const fare       = room ? calculateFare(room.baseFare, room.bedType, adults, children, nights) : null;
  const roomTotal  = fare ? fare.totalAmount * numRooms : 0;
  const taxes      = Math.round(roomTotal * 0.10);
  const grandTotal = roomTotal + taxes;

  const isOverCapacity = totalGuests > bedConfig.maxPeople;
  const isInvalidDates = checkOut <= checkIn;

  // ── Submit ─────────────────────────────────────────────────────
  const onSubmit = async (guestData) => {
    if (!room || !hotel) { toast.error('Room details missing. Please go back.'); return; }
    if (!user?.userId)   { toast.error('User session expired. Please login again.'); return; }
    if (isInvalidDates)  { toast.error('Check-out must be after check-in.'); return; }
    if (isOverCapacity)  { toast.error(`Max ${bedConfig.maxPeople} guests allowed for ${bedConfig.label}.`); return; }

    setLoading(true);
    try {
      const payload = {
        checkInDate:  checkIn,
        checkOutDate: checkOut,
        adults,
        children,
        totalAmount:  grandTotal,
        status:       'PENDING',
        user: { userId: user.userId },
        room: { roomId: room.roomId },
      };
      const res     = await addBookingAPI(payload);
      const booking = res.data?.data;
      toast.success('Booking created! Proceed to payment.');
      navigate('/user/payment', { state: { booking, room, hotel, totalAmount: grandTotal } });
    } catch (err) {
      toast.error(err?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── No room/hotel state ────────────────────────────────────────
  if (!room || !hotel) {
    return (
      <DashboardLayout>
        <div style={{ textAlign: 'center', padding: 60 }}>
          <MdHotel size={56} style={{ color: 'var(--text-muted)', opacity: 0.4, marginBottom: 16 }} />
          <p style={{ marginBottom: 16, color: 'var(--text-secondary)', fontSize: 15 }}>
            No booking details found. Please select a room first.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/user/search')}>
            Search Hotels
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Complete Your Booking</h1>
        <p>Review and confirm your reservation details</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>

        {/* ════════════════════════════════════════
            LEFT — Booking Form
        ════════════════════════════════════════ */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate>

          {/* ── Booking Details card ── */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <h3 className="card-title">Booking Details</h3>
            </div>
            <div className="card-body">

              {/* Dates */}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Check-in Date</label>
                  <input
                    type="date"
                    className={`form-input ${isInvalidDates ? 'error' : ''}`}
                    value={checkIn}
                    min={today()}
                    onChange={e => {
                      const val = e.target.value;
                      setCheckIn(val);
                      // Auto-push checkout to next day if checkout <= checkin
                      if (checkOut <= val) {
                        const next = new Date(val);
                        next.setDate(next.getDate() + 1);
                        setCheckOut(next.toISOString().split('T')[0]);
                      }
                    }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Check-out Date</label>
                  <input
                    type="date"
                    className={`form-input ${isInvalidDates ? 'error' : ''}`}
                    value={checkOut}
                    min={checkIn || today()}
                    onChange={e => setCheckOut(e.target.value)}
                  />
                  {isInvalidDates && (
                    <p className="form-error">Check-out must be after check-in</p>
                  )}
                </div>
              </div>

              {/* Guests + Rooms */}
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    Adults
                    <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 11, marginLeft: 6 }}>
                      (age &gt; 14)
                    </span>
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    value={adults}
                    min={1}
                    max={bedConfig.maxPeople}
                    onChange={e => setAdults(Math.max(1, parseInt(e.target.value) || 1))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Children
                    <span style={{ fontWeight: 400, color: 'var(--text-muted)', fontSize: 11, marginLeft: 6 }}>
                      (age ≤ 14)
                    </span>
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    value={children}
                    min={0}
                    max={bedConfig.maxPeople}
                    onChange={e => setChildren(Math.max(0, parseInt(e.target.value) || 0))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Number of Rooms</label>
                  <input
                    type="number"
                    className="form-input"
                    value={numRooms}
                    min={1}
                    max={10}
                    onChange={e => setNumRooms(Math.max(1, parseInt(e.target.value) || 1))}
                  />
                </div>
              </div>

              {/* Live summary badge */}
              <div className="nights-badge">
                <MdNightlight size={15} />
                <strong>{nights}</strong> night{nights !== 1 ? 's' : ''}
                &nbsp;·&nbsp;
                <strong>{totalGuests}</strong> guest{totalGuests !== 1 ? 's' : ''}
                &nbsp;·&nbsp;
                <strong>{numRooms}</strong> room{numRooms !== 1 ? 's' : ''}
                {totalGuests > bedConfig.freeGuests && !isOverCapacity && (
                  <span style={{ marginLeft: 10, fontSize: 11, color: 'var(--primary)', fontWeight: 700 }}>
                    ⚡ Extra guest charges apply
                  </span>
                )}
              </div>

              {/* Over capacity warning */}
              {isOverCapacity && (
                <div style={{
                  marginTop: 10, padding: '10px 14px',
                  background: '#fef3c7', border: '1px solid #fcd34d',
                  borderRadius: 8, fontSize: 13, color: '#92400e',
                  display: 'flex', gap: 8, alignItems: 'center',
                }}>
                  <MdWarning size={16} style={{ flexShrink: 0 }} />
                  Max <strong>{bedConfig.maxPeople}</strong> guests allowed for <strong>{bedConfig.label}</strong>.
                  Please reduce guest count.
                </div>
              )}
            </div>
          </div>

          {/* ── Guest Information card ── */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <h3 className="card-title">Guest Information</h3>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  className={`form-input ${errors.fullName ? 'error' : ''}`}
                  placeholder="John Doe"
                  {...register('fullName', { required: 'Full name is required' })}
                />
                {errors.fullName && <p className="form-error">{errors.fullName.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="john.doe@example.com"
                  {...register('email', { required: 'Email is required' })}
                />
                {errors.email && <p className="form-error">{errors.email.message}</p>}
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input
                  className="form-input"
                  placeholder="9876543210"
                  {...register('phone')}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: 14, fontSize: 15 }}
            disabled={loading || isOverCapacity || isInvalidDates}
          >
            {loading ? 'Processing...' : 'Continue to Payment'}
          </button>
        </form>

        {/* ════════════════════════════════════════
            RIGHT — Live Summary Panel
            All values come from useState → updates
            instantly on every field change.
        ════════════════════════════════════════ */}
        <div className="payment-summary" style={{ position: 'sticky', top: 24 }}>

          {/* Room image */}
          <img
            src="https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=200&fit=crop"
            alt="Room"
            className="payment-summary-img"
            onError={e => { e.target.style.display = 'none'; }}
          />

          {/* Hotel + room info */}
          <p style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>{hotel?.name}</p>
          <p style={{ fontSize: 13, color: 'var(--primary)', marginBottom: 8 }}>{room?.bedType}</p>

          <div style={{ display: 'flex', gap: 14, fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <MdKingBed size={13} /> {bedConfig.label}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <MdPeople size={13} /> Max {bedConfig.maxPeople} guests
            </span>
          </div>

          {/* ── Dates row ── */}
          <div style={{ background: 'var(--bg-gray)', borderRadius: 8, padding: '10px 12px', marginBottom: 14, fontSize: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ color: 'var(--text-muted)' }}>Check-in</span>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                {checkIn ? new Date(checkIn).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-muted)' }}>Check-out</span>
              <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                {checkOut ? new Date(checkOut).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
              </span>
            </div>
          </div>

          {/* ── Price breakdown ── */}
          <div className="summary-row">
            <span style={{ color: 'var(--text-secondary)' }}>Base fare / night</span>
            <span style={{ fontWeight: 600 }}>₹{(room?.baseFare || 0).toLocaleString('en-IN')}</span>
          </div>

          <div className="summary-row">
            <span style={{ color: 'var(--text-secondary)' }}>
              ₹{(room?.baseFare || 0).toLocaleString('en-IN')} × {nights} night{nights !== 1 ? 's' : ''} × {numRooms} room{numRooms !== 1 ? 's' : ''}
            </span>
            <span style={{ fontWeight: 600 }}>
              ₹{((room?.baseFare || 0) * nights * numRooms).toLocaleString('en-IN')}
            </span>
          </div>

          {/* Extra adult surcharge */}
          {fare && fare.extraAdults > 0 && (
            <div className="summary-row" style={{ fontSize: 12 }}>
              <span style={{ color: '#d97706' }}>
                Extra {fare.extraAdults} adult{fare.extraAdults > 1 ? 's' : ''} × 40% × {nights} night{nights !== 1 ? 's' : ''} × {numRooms} room{numRooms !== 1 ? 's' : ''}
              </span>
              <span style={{ color: '#d97706', fontWeight: 600 }}>
                +₹{(fare.adultSurchargePerNight * nights * numRooms).toLocaleString('en-IN')}
              </span>
            </div>
          )}

          {/* Extra child surcharge */}
          {fare && fare.extraChildren > 0 && (
            <div className="summary-row" style={{ fontSize: 12 }}>
              <span style={{ color: '#d97706' }}>
                Extra {fare.extraChildren} child{fare.extraChildren > 1 ? 'ren' : ''} × 20% × {nights} night{nights !== 1 ? 's' : ''} × {numRooms} room{numRooms !== 1 ? 's' : ''}
              </span>
              <span style={{ color: '#d97706', fontWeight: 600 }}>
                +₹{(fare.childSurchargePerNight * nights * numRooms).toLocaleString('en-IN')}
              </span>
            </div>
          )}

          <div className="summary-row">
            <span style={{ color: 'var(--text-secondary)' }}>Taxes &amp; Fees (10%)</span>
            <span style={{ fontWeight: 600 }}>₹{taxes.toLocaleString('en-IN')}</span>
          </div>

          {/* Divider */}
          <div style={{ borderTop: '2px solid var(--border)', margin: '10px 0' }} />

          {/* Total — updates live */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 800, fontSize: 16, color: 'var(--text-primary)' }}>Total</span>
            <span style={{
              fontFamily: 'Poppins', fontWeight: 800, fontSize: 24,
              color: 'var(--primary)',
              transition: 'all 0.2s ease',
            }}>
              ₹{grandTotal.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Nights summary chip */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            marginTop: 14, padding: '8px 12px',
            background: 'var(--primary-bg)',
            borderRadius: 8, fontSize: 13,
          }}>
            <MdCalendarToday size={14} style={{ color: 'var(--primary)' }} />
            <span style={{ color: 'var(--primary)', fontWeight: 600 }}>
              {nights} night{nights !== 1 ? 's' : ''} · {totalGuests} guest{totalGuests !== 1 ? 's' : ''} · {numRooms} room{numRooms !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Status badge */}
          <div className="payment-status-badge" style={{ marginTop: 12 }}>
            <p>Status: <span style={{ color: 'var(--warning)', fontWeight: 700 }}>Pending</span></p>
            <span>Your booking will be confirmed after payment</span>
          </div>

          {/* Over-capacity lock message */}
          {isOverCapacity && (
            <div style={{
              marginTop: 10, padding: '10px 12px',
              background: 'var(--danger-bg)', border: '1px solid #fca5a5',
              borderRadius: 8, fontSize: 12, color: 'var(--danger)',
              display: 'flex', gap: 6, alignItems: 'center',
            }}>
              <MdWarning size={14} />
              Reduce guests to proceed
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}