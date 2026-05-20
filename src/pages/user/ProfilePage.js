import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { MdPerson, MdEmail, MdPhone, MdLock, MdEdit } from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';
import { updateUserAPI } from '../../api/services';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUserLocal } = useAuth();
  const [editing, setEditing]     = useState(false);
  const [loading, setLoading]     = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);

  const { register: regProfile, handleSubmit: handleProfile, formState: { errors: profileErrors } } =
    useForm({ defaultValues: { fullName: user?.fullName || '', phone: user?.phone || '' } });

  const { register: regPwd, handleSubmit: handlePwd, watch, reset: resetPwd, formState: { errors: pwdErrors } } =
    useForm();

  const newPwd = watch('newPassword', '');

  const onSaveProfile = async (data) => {
    setLoading(true);
    try {
      if (user?.userId) {
        await updateUserAPI(user.userId, { ...user, fullName: data.fullName, phone: data.phone });
      }
      updateUserLocal({ fullName: data.fullName, phone: data.phone });
      toast.success('Profile updated!');
      setEditing(false);
    } catch {
      toast.error('Update failed');
    } finally {
      setLoading(false);
    }
  };

  const onChangePassword = async (data) => {
    setPwdLoading(true);
    try {
      if (user?.userId) {
        await updateUserAPI(user.userId, { ...user, password: data.newPassword });
      }
      toast.success('Password updated!');
      resetPwd();
    } catch {
      toast.error('Password update failed');
    } finally {
      setPwdLoading(false);
    }
  };

  const initials = (user?.fullName || user?.email || 'U')
    .split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  const memberSince = user?.userId
    ? new Date(2024, (user.userId % 12), 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'January 2024';

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>My Profile</h1>
        <p>Manage your account information</p>
      </div>

      <div className="profile-layout">
        {/* Left: Forms */}
        <div>
          {/* Personal Information */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <h3 className="card-title">Personal Information</h3>
              {!editing && (
                <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>
                  <MdEdit size={14} /> Edit Profile
                </button>
              )}
            </div>
            <div className="card-body">
              <form onSubmit={handleProfile(onSaveProfile)} noValidate>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <MdPerson style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      className="form-input"
                      style={{ paddingLeft: 36 }}
                      readOnly={!editing}
                      {...regProfile('fullName', { required: 'Name required' })}
                    />
                  </div>
                  {profileErrors.fullName && <p className="form-error">{profileErrors.fullName.message}</p>}
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <MdEmail style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input className="form-input" style={{ paddingLeft: 36 }} value={user?.email || ''} readOnly />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <div style={{ position: 'relative' }}>
                    <MdPhone style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input
                      className="form-input"
                      style={{ paddingLeft: 36 }}
                      readOnly={!editing}
                      placeholder="+1 234 567 8900"
                      {...regProfile('phone')}
                    />
                  </div>
                </div>

                {editing && (
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button type="button" className="btn btn-outline" onClick={() => setEditing(false)}>
                      Cancel
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>

          {/* Change Password */}
          <div className="card">
            <div className="card-header"><h3 className="card-title">Change Password</h3></div>
            <div className="card-body">
              <form onSubmit={handlePwd(onChangePassword)} noValidate>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <div style={{ position: 'relative' }}>
                    <MdLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input type="password" className="form-input" style={{ paddingLeft: 36 }}
                      placeholder="••••••••"
                      {...regPwd('currentPassword', { required: 'Current password required' })} />
                  </div>
                  {pwdErrors.currentPassword && <p className="form-error">{pwdErrors.currentPassword.message}</p>}
                </div>

                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <div style={{ position: 'relative' }}>
                    <MdLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input type="password" className="form-input" style={{ paddingLeft: 36 }}
                      placeholder="••••••••"
                      {...regPwd('newPassword', { required: 'New password required', minLength: { value: 6, message: 'Min 6 characters' } })} />
                  </div>
                  {pwdErrors.newPassword && <p className="form-error">{pwdErrors.newPassword.message}</p>}
                </div>

                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <div style={{ position: 'relative' }}>
                    <MdLock style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input type="password" className="form-input" style={{ paddingLeft: 36 }}
                      placeholder="••••••••"
                      {...regPwd('confirmPassword', {
                        required: 'Confirm password required',
                        validate: v => v === newPwd || 'Passwords do not match',
                      })} />
                  </div>
                  {pwdErrors.confirmPassword && <p className="form-error">{pwdErrors.confirmPassword.message}</p>}
                </div>

                <button type="submit" className="btn btn-primary" disabled={pwdLoading}>
                  {pwdLoading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Right: Account Overview */}
        <div>
          <div className="account-overview" style={{ marginBottom: 20 }}>
            <div className="profile-avatar">{initials}</div>
            <p style={{ fontWeight: 700, fontSize: 16, marginBottom: 2 }}>{user?.fullName}</p>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>{user?.email}</p>

            <div>
              <div className="account-detail-row">
                <span style={{ color: 'var(--text-secondary)' }}>Account Type</span>
                <span style={{ fontWeight: 600 }}>{user?.role === 'OWNER' ? 'Hotel Owner' : 'Guest'}</span>
              </div>
              <div className="account-detail-row">
                <span style={{ color: 'var(--text-secondary)' }}>Member Since</span>
                <span style={{ fontWeight: 600 }}>{memberSince}</span>
              </div>
              <div className="account-detail-row">
                <span style={{ color: 'var(--text-secondary)' }}>Status</span>
                <span className="badge badge-success">Active</span>
              </div>
            </div>
          </div>

          {/* Preferences */}
          <div className="card">
            <div className="card-header"><h3 className="card-title">Preferences</h3></div>
            <div className="card-body">
              {[
                { label: 'Email Notifications', checked: true },
                { label: 'SMS Notifications',   checked: false },
                { label: 'Promotional Offers',  checked: true },
              ].map(p => (
                <label key={p.label} className="checkbox-group" style={{ marginBottom: 12 }}>
                  <input type="checkbox" defaultChecked={p.checked} style={{ accentColor: 'var(--primary)' }} />
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{p.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}