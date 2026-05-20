import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { MdEmail, MdArrowBack, MdCheckCircle } from 'react-icons/md';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();

  const onSubmit = async (data) => {
    // Simulate sending reset email (backend has no forgot-password endpoint)
    await new Promise(r => setTimeout(r, 1000));
    toast.success('If this email exists, you will receive reset instructions.');
    setSubmitted(true);
  };

  return (
    <div className="auth-layout">
      <div className="auth-left">
        <div className="auth-left-content">
          <h1>Cozy Haven Stay</h1>
          <p>Your comfort, our priority</p>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card fade-in-up">
          {!submitted ? (
            <>
              <h2>Forgot Password?</h2>
              <p className="subtitle">Enter your email and we'll send you reset instructions</p>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <MdEmail style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: 18 }} />
                    <input
                      type="email"
                      className={`form-input ${errors.email ? 'error' : ''}`}
                      style={{ paddingLeft: 38 }}
                      placeholder="your@email.com"
                      {...register('email', {
                        required: 'Email is required',
                        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' },
                      })}
                    />
                  </div>
                  {errors.email && <p className="form-error">{errors.email.message}</p>}
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting}>
                  {isSubmitting ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <MdCheckCircle size={56} style={{ color: 'var(--success)', marginBottom: 16 }} />
              <h2 style={{ marginBottom: 8 }}>Email Sent!</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
                Check your email for password reset instructions.
              </p>
            </div>
          )}

          <p className="auth-footer-text" style={{ marginTop: 20 }}>
            <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
              <MdArrowBack size={16} /> Back to Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}