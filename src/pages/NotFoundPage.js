import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const { isAuthenticated, role } = useAuth();

  const goHome = () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (role === 'ADMIN')  navigate('/admin/dashboard');
    else if (role === 'OWNER') navigate('/owner/dashboard');
    else navigate('/user/dashboard');
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-gray)', textAlign: 'center', padding: 24,
    }}>
      <div style={{ fontSize: 100, lineHeight: 1, marginBottom: 16 }}>🏨</div>
      <h1 style={{
        fontFamily: 'Poppins', fontSize: 80, fontWeight: 800,
        color: 'var(--primary)', lineHeight: 1, marginBottom: 8,
      }}>404</h1>
      <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 10 }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: 15, marginBottom: 32 }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <button className="btn btn-primary" style={{ padding: '12px 32px' }} onClick={goHome}>
        ← Go Back Home
      </button>
    </div>
  );
}