import React, { useState, useEffect } from 'react';
import { MdDelete, MdPerson, MdSearch } from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Badge, Spinner, EmptyState, ConfirmDialog } from '../../components/common';
import { getAllUsersAPI, deleteUserAPI } from '../../api/services';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [delLoading, setDelLoading] = useState(false);

  const fetchUsers = () => {
    setLoading(true);
    getAllUsersAPI()
      .then(r => setUsers(r.data?.data || []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchUsers(); }, []);

  const filtered = users.filter(u =>
    !search ||
    u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async () => {
    setDelLoading(true);
    try {
      await deleteUserAPI(deleteId);
      toast.success('User deleted');
      setDeleteId(null);
      fetchUsers();
    } catch {
      toast.error('Delete failed');
    } finally {
      setDelLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Poppins', fontSize: 26, fontWeight: 700 }}>Manage Users</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>View and manage all user accounts</p>
        </div>
        <div style={{ position: 'relative' }}>
          <MdSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" style={{ paddingLeft: 36, width: 240 }}
            placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'flex', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Total Users',  value: users.length,                                  color: 'var(--primary)' },
          { label: 'Guests',       value: users.filter(u => u.role === 'USER').length,   color: 'var(--info)' },
          { label: 'Hotel Owners', value: users.filter(u => u.role === 'OWNER').length,  color: 'var(--success)' },
          { label: 'Admins',       value: users.filter(u => u.role === 'ADMIN').length,  color: 'var(--warning)' },
        ].map(s => (
          <div key={s.label} className="card" style={{ flex: 1, padding: '16px 20px', textAlign: 'center' }}>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{s.label}</p>
            <p style={{ fontFamily: 'Poppins', fontSize: 24, fontWeight: 800, color: s.color }}>{s.value}</p>
          </div>
        ))}
      </div>

      {loading ? <Spinner /> : filtered.length === 0 ? (
        <EmptyState title="No users found" description="No users match your search" />
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.userId}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: '50%',
                          background: 'var(--primary-soft)', color: 'var(--primary)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: 13, flexShrink: 0,
                        }}>
                          {(u.fullName || u.email || 'U')[0].toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 600 }}>{u.fullName || 'Unknown'}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                    <td>{u.phone || '—'}</td>
                    <td><Badge status={u.role || 'USER'} /></td>
                    <td>
                      <button className="btn-icon danger" onClick={() => setDeleteId(u.userId)} title="Delete user">
                        <MdDelete size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete User" confirmLabel="Delete User" loading={delLoading}
        message="Are you sure you want to delete this user? All their data will be permanently removed." />
    </DashboardLayout>
  );
}