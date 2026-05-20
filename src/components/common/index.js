import React, { useEffect } from 'react';
import { MdClose, MdStar, MdStarBorder, MdInbox } from 'react-icons/md';

/* =================== SPINNER =================== */
export function Spinner({ size = 36 }) {
  return (
    <div className="loading-spinner">
      <div className="spinner" style={{ width: size, height: size }} />
    </div>
  );
}

/* =================== EMPTY STATE =================== */
export function EmptyState({ title = 'Nothing here yet', description = '', action }) {
  return (
    <div className="empty-state">
      <MdInbox size={56} />
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </div>
  );
}

/* =================== MODAL =================== */
export function Modal({ isOpen, onClose, title, children, footer, size = '560px' }) {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" style={{ maxWidth: size }}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}>
            <MdClose size={20} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}

/* =================== CONFIRM DIALOG =================== */
export function ConfirmDialog({ isOpen, onClose, onConfirm, title, message, confirmLabel = 'Delete', loading }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="400px"
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </>
      }
    >
      <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{message}</p>
    </Modal>
  );
}

/* =================== STAR RATING =================== */
export function StarRating({ rating = 0, max = 5, onChange, size = 20 }) {
  return (
    <div className="review-stars">
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < rating;
        return onChange ? (
          <button
            key={i}
            type="button"
            onClick={() => onChange(i + 1)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
          >
            {filled
              ? <MdStar size={size} style={{ color: '#f59e0b' }} />
              : <MdStarBorder size={size} style={{ color: '#d1d5db' }} />
            }
          </button>
        ) : (
          <span key={i}>
            {filled
              ? <MdStar size={size} style={{ color: '#f59e0b' }} />
              : <MdStarBorder size={size} style={{ color: '#d1d5db' }} />
            }
          </span>
        );
      })}
    </div>
  );
}

/* =================== PASSWORD STRENGTH =================== */
export function PasswordStrength({ password = '' }) {
  const getStrength = () => {
    if (!password) return { score: 0, label: '', color: '#e5e7eb' };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    const levels = [
      { label: '', color: '#e5e7eb' },
      { label: 'Very Weak', color: '#ef4444' },
      { label: 'Weak', color: '#f97316' },
      { label: 'Fair', color: '#eab308' },
      { label: 'Strong', color: '#22c55e' },
      { label: 'Very Strong', color: '#16a34a' },
    ];
    return levels[Math.min(score, 5)];
  };

  const { score, label, color } = (() => {
    const s = getStrength();
    return {
      score: !password ? 0 : Math.max(1, [password.length >= 6, password.length >= 10,
        /[A-Z]/.test(password), /[0-9]/.test(password), /[^A-Za-z0-9]/.test(password)
      ].filter(Boolean).length),
      label: s.label,
      color: s.color,
    };
  })();

  if (!password) return null;

  return (
    <div className="password-strength">
      <div className="password-strength-bar">
        <div
          className="password-strength-fill"
          style={{ width: `${(score / 5) * 100}%`, background: color }}
        />
      </div>
      <span className="password-strength-text" style={{ color }}>
        {label}
      </span>
    </div>
  );
}

/* =================== BADGE =================== */
export function Badge({ status }) {
  const map = {
    CONFIRMED: 'badge-success',
    PENDING:   'badge-warning',
    CANCELLED: 'badge-danger',
    SUCCESS:   'badge-success',
    FAILED:    'badge-danger',
    REFUNDED:  'badge-info',
    INITIATED: 'badge-warning',
    COMPLETED: 'badge-success',
    AVAILABLE: 'badge-success',
    BOOKED:    'badge-danger',
    ADMIN:     'badge-purple',
    USER:      'badge-info',
    OWNER:     'badge-gray',
  };
  return (
    <span className={`badge ${map[status] || 'badge-gray'}`}>
      {status}
    </span>
  );
}

/* =================== HOTEL IMAGE =================== */
export function HotelImage({ name, style = {}, className = '' }) {
  // Use Unsplash random hotel image seeded by hotel name
  const seed = encodeURIComponent(name || 'hotel');
  const src = `https://source.unsplash.com/featured/400x300?hotel,${seed}`;
  return (
    <img
      src={src}
      alt={name}
      className={className}
      style={style}
      onError={(e) => {
        e.target.src = 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400&h=300&fit=crop';
      }}
    />
  );
}