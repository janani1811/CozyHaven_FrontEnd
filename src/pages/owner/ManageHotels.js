import React, { useState, useEffect } from 'react';
import { MdAdd, MdEdit, MdDelete, MdHotel } from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Modal, ConfirmDialog, Spinner, EmptyState } from '../../components/common';
import { useForm } from 'react-hook-form';
import { getAllHotelsAPI, addHotelAPI, updateHotelAPI, deleteHotelAPI } from '../../api/services';
import toast from 'react-hot-toast';

const HOTEL_IMAGES = [
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=60&h=50&fit=crop',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=60&h=50&fit=crop',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=60&h=50&fit=crop',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=60&h=50&fit=crop',
  'https://plus.unsplash.com/premium_photo-1661964071015-d97428970584?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8aG90ZWx8ZW58MHx8MHx8fDA%3D',
  'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHBC04osXmko6Gkli-uPXgZReM25KmjIAZhA&s',
  'https://www.ohotelsindia.com/pune/images/13c6386862540c41822c39464b130b65.jpg',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1584132967334-10e028bd69f7?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1501117716987-c8e1ecb2105d?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1590073242678-70ee3fc28f8a?fm=jpg&q=60&w=3000&auto=format&fit=crop'
];

const AMENITY_OPTIONS = ['Wi-Fi', 'Pool', 'Parking', 'Spa', 'Restaurant', 'Gym', 'Beach', 'Bar', 'Concierge', 'Fireplace'];

export default function ManageHotels() {
  const [hotels, setHotels]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editHotel, setEditHotel] = useState(null);
  const [deleteId, setDeleteId]   = useState(null);
  const [saving, setSaving]       = useState(false);
  const [delLoading, setDelLoading] = useState(false);
  const [selAmenities, setSelAmenities] = useState([]);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const fetchHotels = () => {
    setLoading(true);
    getAllHotelsAPI()
      .then(r => setHotels(r.data?.data || []))
      .catch(() => setHotels([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchHotels(); }, []);

  const openAdd = () => {
    setEditHotel(null);
    setSelAmenities([]);
    reset({ name: '', city: '', description: '' });
    setModalOpen(true);
  };

  const openEdit = (h) => {
    setEditHotel(h);
    const amenities = (h.amenities || '').split(',').map(a => a.trim()).filter(Boolean);
    setSelAmenities(amenities);
    reset({ name: h.name, city: h.city, description: h.description });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const payload = { ...data, amenities: selAmenities.join(', ') };
      if (editHotel) {
        await updateHotelAPI(editHotel.hotelId, payload);
        toast.success('Hotel updated!');
      } else {
        await addHotelAPI(payload);
        toast.success('Hotel added!');
      }
      setModalOpen(false);
      fetchHotels();
    } catch (err) {
      toast.error(err?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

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

  const toggleAmenity = (a) => {
    setSelAmenities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);
  };

  return (
    <DashboardLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Poppins', fontSize: 26, fontWeight: 700 }}>Manage Hotels</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>Add and manage your hotel properties</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <MdAdd size={18} /> Add Hotel
        </button>
      </div>

      {loading ? <Spinner /> : hotels.length === 0 ? (
        <EmptyState title="No hotels yet" description="Add your first hotel to get started"
          action={<button className="btn btn-primary" onClick={openAdd}><MdAdd size={16} /> Add Hotel</button>} />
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
                {hotels.map((h, idx) => (
                  <tr key={h.hotelId}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <img src={HOTEL_IMAGES[idx % HOTEL_IMAGES.length]} alt={h.name}
                          style={{ width: 48, height: 38, borderRadius: 6, objectFit: 'cover' }} />
                        <span style={{ fontWeight: 600 }}>{h.name}</span>
                      </div>
                    </td>
                    <td>{h.city}</td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {(h.amenities || '').split(',').slice(0, 3).map(a => (
                          <span key={a} className="badge badge-gray" style={{ fontSize: 10 }}>{a.trim()}</span>
                        ))}
                      </div>
                    </td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {h.description || '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn-icon primary" onClick={() => openEdit(h)} title="Edit">
                          <MdEdit size={16} />
                        </button>
                        <button className="btn-icon danger" onClick={() => setDeleteId(h.hotelId)} title="Delete">
                          <MdDelete size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editHotel ? 'Edit Hotel' : 'Add New Hotel'}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit(onSubmit)} disabled={saving}>
              {saving ? 'Saving...' : editHotel ? 'Save Changes' : 'Add Hotel'}
            </button>
          </>
        }
      >
        <form noValidate>
          <div className="form-group">
            <label className="form-label">Hotel Name</label>
            <input className={`form-input ${errors.name ? 'error' : ''}`} placeholder="Grand Plaza Hotel"
              {...register('name', { required: 'Hotel name is required' })} />
            {errors.name && <p className="form-error">{errors.name.message}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">City</label>
            <input className={`form-input ${errors.city ? 'error' : ''}`} placeholder="New York"
              {...register('city', { required: 'City is required' })} />
            {errors.city && <p className="form-error">{errors.city.message}</p>}
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" placeholder="Describe your hotel..."
              {...register('description')} />
          </div>
          <div className="form-group">
            <label className="form-label">Amenities</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {AMENITY_OPTIONS.map(a => (
                <button key={a} type="button"
                  className={`badge ${selAmenities.includes(a) ? 'badge-purple' : 'badge-gray'}`}
                  style={{ cursor: 'pointer', padding: '6px 12px', fontSize: 12 }}
                  onClick={() => toggleAmenity(a)}>
                  {a}
                </button>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Hotel" confirmLabel="Delete" loading={delLoading}
        message="Are you sure you want to delete this hotel? All associated rooms will also be deleted." />
    </DashboardLayout>
  );
}