import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider }                           from './context/AuthContext';
import { RoleRoute, PublicRoute } from './routes/ProtectedRoute';

// ── Auth
import LoginPage          from './pages/auth/LoginPage';
import RegisterPage       from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// ── User
import UserDashboard  from './pages/user/UserDashboard';
import SearchHotels   from './pages/user/SearchHotels';
import HotelDetails   from './pages/user/HotelDetails';
import BookRoom       from './pages/user/BookRoom';
import PaymentPage    from './pages/user/PaymentPage';
import MyBookings     from './pages/user/MyBookings';
import RefundsPage    from './pages/user/RefundsPage';        // ← NEW full refunds page
import RefundRequest  from './pages/user/RefundRequest';      // ← kept for /user/refund (from MyBookings button)
import MyReviews      from './pages/user/MyReviews';
import ProfilePage    from './pages/user/ProfilePage';

// ── Owner
import OwnerDashboard from './pages/owner/OwnerDashboard';
import ManageHotels   from './pages/owner/ManageHotels';
import ManageRooms    from './pages/owner/ManageRooms';
import OwnerBookings  from './pages/owner/OwnerBookings';

// ── Admin
import AdminDashboard  from './pages/admin/AdminDashboard';
import AdminUsers      from './pages/admin/AdminUsers';
import AdminHotels     from './pages/admin/AdminHotels';
import AdminBookings   from './pages/admin/AdminBookings';
import AdminAnalytics  from './pages/admin/AdminAnalytics';

// ── 404
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Default */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* ── Public (auth) routes ── */}
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />

          {/* ── User routes ── */}
          <Route path="/user/dashboard" element={<RoleRoute allowedRoles={['USER']}><UserDashboard /></RoleRoute>} />
          <Route path="/user/search"    element={<RoleRoute allowedRoles={['USER']}><SearchHotels /></RoleRoute>} />
          <Route path="/user/hotel/:id" element={<RoleRoute allowedRoles={['USER']}><HotelDetails /></RoleRoute>} />
          <Route path="/user/book"      element={<RoleRoute allowedRoles={['USER']}><BookRoom /></RoleRoute>} />
          <Route path="/user/payment"   element={<RoleRoute allowedRoles={['USER']}><PaymentPage /></RoleRoute>} />
          <Route path="/user/bookings"  element={<RoleRoute allowedRoles={['USER']}><MyBookings /></RoleRoute>} />

          {/* full refunds tracker page */}
          <Route path="/user/refunds" element={<RoleRoute allowedRoles={['USER']}><RefundsPage /></RoleRoute>} />
          {/* legacy: direct refund form from MyBookings "Request Refund" button */}
          <Route path="/user/refund" element={<RoleRoute allowedRoles={['USER']}><RefundRequest /></RoleRoute>} />

          <Route path="/user/reviews" element={<RoleRoute allowedRoles={['USER']}><MyReviews /></RoleRoute>} />
          <Route path="/user/profile" element={<RoleRoute allowedRoles={['USER']}><ProfilePage /></RoleRoute>} />

          {/* ── Owner routes ── */}
          <Route path="/owner/dashboard" element={<RoleRoute allowedRoles={['OWNER']}><OwnerDashboard /></RoleRoute>} />
          <Route path="/owner/hotels" element={<RoleRoute allowedRoles={['OWNER']}><ManageHotels /></RoleRoute>} />
          <Route path="/owner/rooms" element={<RoleRoute allowedRoles={['OWNER']}><ManageRooms /></RoleRoute>} />
          <Route path="/owner/bookings" element={<RoleRoute allowedRoles={['OWNER']}><OwnerBookings /></RoleRoute>} />

          {/* ── Admin routes ── */}
          <Route path="/admin/dashboard" element={<RoleRoute allowedRoles={['ADMIN']}><AdminDashboard /></RoleRoute>} />
          <Route path="/admin/users"  element={<RoleRoute allowedRoles={['ADMIN']}><AdminUsers /></RoleRoute>} />
          <Route path="/admin/hotels"  element={<RoleRoute allowedRoles={['ADMIN']}><AdminHotels /></RoleRoute>} />
          <Route path="/admin/bookings" element={<RoleRoute allowedRoles={['ADMIN']}><AdminBookings /></RoleRoute>} />
          <Route path="/admin/analytics" element={<RoleRoute allowedRoles={['ADMIN']}><AdminAnalytics /></RoleRoute>} />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}