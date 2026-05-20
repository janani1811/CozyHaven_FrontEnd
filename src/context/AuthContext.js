import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { loginAPI, registerAPI, getAllUsersAPI } from '../api/services';

const AuthContext = createContext(null);

/* ─── Decode JWT payload (base64url) ─────────────────────────── */
function decodeJWT(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser]               = useState(null);
  const [token, setToken]             = useState(null);
  const [loading, setLoading]         = useState(true);
  const [authLoading, setAuthLoading] = useState(false);

  /* ── Restore session on app load ──────────────────────────── */
  useEffect(() => {
    const storedToken = localStorage.getItem('chs_token');
    const storedUser  = localStorage.getItem('chs_user');
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('chs_token');
        localStorage.removeItem('chs_user');
      }
    }
    setLoading(false);
  }, []);

  /* ── LOGIN ────────────────────────────────────────────────────
     POST /auth/login → ApiResponse<String> where data = JWT string
     JWT subject = email only (no role in token).
     After getting token, call GET /users/all to find this user's
     full object (userId, fullName, role) by matching email.
  ─────────────────────────────────────────────────────────────── */
  const login = useCallback(async (credentials) => {
    setAuthLoading(true);
    try {
      const res = await loginAPI({
        email:    credentials.email.trim(),
        password: credentials.password,
      });

      // Backend returns: { success, message, statusCode, data: "JWT_STRING" }
      const jwtToken = res.data?.data;
      if (!jwtToken || typeof jwtToken !== 'string') {
        throw new Error('Invalid response from server. Expected a JWT token.');
      }

      // Decode JWT to extract the email (sub claim)
      const decoded   = decodeJWT(jwtToken);
      const userEmail = decoded?.sub || credentials.email;

      // Store token first so the next API call sends Authorization header
      localStorage.setItem('chs_token', jwtToken);
      setToken(jwtToken);

      // Fetch all users to find the full user object (userId + role)
      let userObj = null;
      try {
        const usersRes = await getAllUsersAPI();
        const allUsers = usersRes.data?.data || [];
        userObj = allUsers.find(
          u => u.email?.toLowerCase() === userEmail?.toLowerCase()
        );
      } catch {
        // /users/all failed — build minimal object from local cache
      }

      // Fall back to locally cached registration data
      if (!userObj) {
        const cached = JSON.parse(localStorage.getItem('chs_registered_users') || '[]');
        userObj = cached.find(u => u.email?.toLowerCase() === userEmail?.toLowerCase());
      }

      // Last resort fallback
      if (!userObj) {
        userObj = {
          email:    userEmail,
          fullName: userEmail.split('@')[0],
          role:     'USER',
          userId:   null,
        };
      }

      // Ensure role is uppercase
      if (userObj.role) userObj.role = userObj.role.toUpperCase();

      setUser(userObj);
      localStorage.setItem('chs_user', JSON.stringify(userObj));
      toast.success(`Welcome back, ${userObj.fullName || userEmail}!`);
      return { success: true, user: userObj };

    } catch (err) {
      // Clean up if token was partially stored
      localStorage.removeItem('chs_token');
      setToken(null);
      toast.error(err?.message || 'Invalid email or password');
      return { success: false };
    } finally {
      setAuthLoading(false);
    }
  }, []);

  /* ── REGISTER ─────────────────────────────────────────────────
     POST /auth/register → UserDTO { fullName, email, password, phone }
     Backend ALWAYS sets role = USER in DB.
     We store the desired role locally so login can use it.
     For OWNER/ADMIN roles, you still need to update the DB manually,
     but local cache lets UI work during development.
  ─────────────────────────────────────────────────────────────── */
  const register = useCallback(async (data) => {
    setAuthLoading(true);
    try {
      const payload = {
        fullName: data.fullName.trim(),
        email:    data.email.trim(),
        password: data.password,
        phone:    data.phone?.trim() || '',
      };

      const res     = await registerAPI(payload);
      const newUser = res.data?.data;   // Returns full User entity

      // Save locally with the role the user selected in the form
      const userToCache = {
        userId:   newUser?.userId   || null,
        fullName: newUser?.fullName || payload.fullName,
        email:    newUser?.email    || payload.email,
        phone:    newUser?.phone    || payload.phone,
        role:     (data.role || 'USER').toUpperCase(),
      };

      // Merge into local registered-users cache
      const cached = JSON.parse(localStorage.getItem('chs_registered_users') || '[]');
      const idx    = cached.findIndex(u => u.email === userToCache.email);
      if (idx >= 0) cached[idx] = userToCache;
      else cached.push(userToCache);
      localStorage.setItem('chs_registered_users', JSON.stringify(cached));

      toast.success('Account created successfully! Please login.');
      return { success: true };

    } catch (err) {
      toast.error(err?.message || 'Registration failed. Try a different email.');
      return { success: false };
    } finally {
      setAuthLoading(false);
    }
  }, []);

  /* ── LOGOUT ───────────────────────────────────────────────── */
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('chs_token');
    localStorage.removeItem('chs_user');
    toast.success('Logged out successfully');
  }, []);

  /* ── Update local user fields (profile edits) ─────────────── */
  const updateUserLocal = useCallback((fields) => {
    setUser(prev => {
      const updated = { ...prev, ...fields };
      localStorage.setItem('chs_user', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isAuthenticated = !!token && !!user;
  const role            = (user?.role || 'USER').toUpperCase();

  return (
    <AuthContext.Provider value={{
      user, token, loading, authLoading,
      isAuthenticated, role,
      login, register, logout, updateUserLocal,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}