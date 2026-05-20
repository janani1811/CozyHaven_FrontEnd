import React, { useState, useEffect } from 'react';
import { MdDelete, MdSearch, MdLocationOn } from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Spinner, EmptyState, ConfirmDialog } from '../../components/common';
import { getAllHotelsAPI, deleteHotelAPI } from '../../api/services';
import toast from 'react-hot-toast';

const HOTEL_IMAGES = [
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=60&h=48&fit=crop',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=60&h=48&fit=crop',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=60&h=48&fit=crop',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=60&h=48&fit=crop',
];

export default function AdminHotels() {
  const [hotels, setHotels]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [delLoading, setDelLoading] = useState(false);

  const fetchHotels = () => {
    setLoading(true);
    getAllHotelsAPI()
      .then(r => setHotels(r.data?.data || []))
      .catch(() => setHotels([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchHotels(); }, []);

  const filtered = hotels.filter(h =>
    !search ||
    h.name?.toLowerCase().includes(search.toLowerCase()) ||
    h.city?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async () => {
    setDelLoading(true);
    try {
      await deleteHotelAPI(deleteId);
      toast.success('Hotel deleted');
      setDeleteId(null);
      fetchHotels();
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
          <h1 style={{ fontFamily: 'Poppins', fontSize: 26, fontWeight: 700 }}>Manage Hotels</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
            View and manage all hotel listings — {hotels.length} total
          </p>
        </div>
        <div style={{ position: 'relative' }}>
          <MdSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="form-input" style={{ paddingLeft: 36, width: 240 }}
            placeholder="Search hotels..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? <Spinner /> : filtered.length === 0 ? (
        <EmptyState title="No hotels found" />
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Hotel</th>
                  <th>City</th>
                  <th>Amenities</th>
                  <th>Description</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((h, idx) => (
                  <tr key={h.hotelId}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img src={HOTEL_IMAGES[idx % HOTEL_IMAGES.length]} alt={h.name}
                          style={{ width: 52, height: 40, borderRadius: 6, objectFit: 'cover' }} />
                        <span style={{ fontWeight: 600 }}>{h.name}</span>
                      </div>
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-secondary)', fontSize: 13 }}>
                        <MdLocationOn size={14} /> {h.city}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {(h.amenities || '').split(',').slice(0, 3).map(a => (
                          <span key={a} className="badge badge-gray" style={{ fontSize: 10 }}>{a.trim()}</span>
                        ))}
                      </div>
                    </td>
                    <td style={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)', fontSize: 13 }}>
                      {h.description || '—'}
                    </td>
                    <td>
                      <button className="btn-icon danger" onClick={() => setDeleteId(h.hotelId)}>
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
        title="Delete Hotel" confirmLabel="Delete Hotel" loading={delLoading}
        message="Permanently delete this hotel and all its rooms?" />
    </DashboardLayout>
  );
}