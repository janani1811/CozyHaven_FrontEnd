import React, { useState, useEffect } from 'react';
import { MdAdd, MdEdit, MdDelete, MdPeople, MdKingBed, MdAcUnit } from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Modal, ConfirmDialog, Spinner, EmptyState, Badge } from '../../components/common';
import { useForm } from 'react-hook-form';
import { getAllRoomsAPI, addRoomAPI, updateRoomAPI, deleteRoomAPI, getAllHotelsAPI } from '../../api/services';
import toast from 'react-hot-toast';

const ROOM_IMAGES = [
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=120&h=80&fit=crop',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=120&h=80&fit=crop',
  'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=120&h=80&fit=crop',
  'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=120&h=80&fit=crop',
  'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=120&h=80&fit=crop',
];

export default function ManageRooms() {
  const [rooms, setRooms]         = useState([]);
  const [hotels, setHotels]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editRoom, setEditRoom]   = useState(null);
  const [deleteId, setDeleteId]   = useState(null);
  const [saving, setSaving]       = useState(false);
  const [delLoading, setDelLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchData = () => {
    setLoading(true);
    Promise.all([getAllRoomsAPI(), getAllHotelsAPI()])
      .then(([rRes, hRes]) => {
        setRooms(rRes.data?.data || []);
        setHotels(hRes.data?.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => {
    setEditRoom(null);
    reset({ bedType: 'SINGLE', baseFare: '', maxPeople: 2, roomSize: '', ac: false, hotelId: hotels[0]?.hotelId || '' });
    setModalOpen(true);
  };

  const openEdit = (r) => {
    setEditRoom(r);
    reset({
      bedType:   r.bedType,
      baseFare:  r.baseFare,
      maxPeople: r.maxPeople,
      roomSize:  r.roomSize || '',
      ac:        r.ac || false,
      hotelId:   r.hotel?.hotelId || '',
    });
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    try {
      const payload = {
        bedType:   data.bedType,
        baseFare:  parseFloat(data.baseFare),
        maxPeople: parseInt(data.maxPeople),
        roomSize:  data.roomSize,
        ac:        data.ac === true || data.ac === 'true',
        hotel:     { hotelId: parseInt(data.hotelId) },
      };
      if (editRoom) {
        await updateRoomAPI(editRoom.roomId, payload);
        toast.success('Room updated!');
      } else {
        await addRoomAPI(payload);
        toast.success('Room added!');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDelLoading(true);
    try {
      await deleteRoomAPI(deleteId);
      toast.success('Room deleted');
      setDeleteId(null);
      fetchData();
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
          <h1 style={{ fontFamily: 'Poppins', fontSize: 26, fontWeight: 700 }}>Manage Rooms</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>Add and manage rooms for your hotels</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd} disabled={hotels.length === 0}>
          <MdAdd size={18} /> Add Room
        </button>
      </div>

      {loading ? <Spinner /> : rooms.length === 0 ? (
        <EmptyState title="No rooms yet" description="Add rooms to your hotels"
          action={<button className="btn btn-primary" onClick={openAdd}><MdAdd size={16} /> Add Room</button>} />
      ) : (
        rooms.map((room, idx) => (
          <div key={room.roomId} className="manage-room-card">
            <img src={ROOM_IMAGES[room.roomId % ROOM_IMAGES.length]} alt="Room"
              className="manage-room-img" onError={e => { e.target.src = ROOM_IMAGES[0]; }} />
            <div className="manage-room-info">
              <h3>{room.bedType} Room</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: 4 }}>
                {room.hotel?.name || 'Hotel'} — {room.hotel?.city || ''}
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: 12, color: 'var(--text-secondary)' }}>
                {room.roomSize && <span>📐 {room.roomSize}</span>}
                <span><MdKingBed size={13} /> {room.bedType}</span>
                <span><MdPeople size={13} /> Max {room.maxPeople} guests</span>
                {room.ac && <span><MdAcUnit size={13} /> AC</span>}
              </div>
            </div>
            <div className="manage-room-price">
              <strong>₹{(room.baseFare || 0).toLocaleString('en-IN')}</strong>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'block' }}>/night</span>
              <span className="badge badge-success" style={{ marginTop: 4 }}>Available</span>
            </div>
            <div className="manage-room-actions">
              <button className="btn-icon primary" onClick={() => openEdit(room)} title="Edit">
                <MdEdit size={16} />
              </button>
              <button className="btn-icon danger" onClick={() => setDeleteId(room.roomId)} title="Delete">
                <MdDelete size={16} />
              </button>
            </div>
          </div>
        ))
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editRoom ? 'Edit Room' : 'Add New Room'}
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit(onSubmit)} disabled={saving}>
              {saving ? 'Saving...' : editRoom ? 'Save Changes' : 'Add Room'}
            </button>
          </>
        }
      >
        <form noValidate>
          <div className="form-group">
            <label className="form-label">Hotel</label>
            <select className={`form-select ${errors.hotelId ? 'error' : ''}`}
              {...register('hotelId', { required: 'Select a hotel' })}>
              <option value="">Select hotel...</option>
              {hotels.map(h => <option key={h.hotelId} value={h.hotelId}>{h.name} — {h.city}</option>)}
            </select>
            {errors.hotelId && <p className="form-error">{errors.hotelId.message}</p>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Bed Type</label>
              <select className="form-select" {...register('bedType', { required: true })}>
                <option value="SINGLE">Single Bed (Max 2)</option>
                <option value="DOUBLE">Double Bed (Max 4)</option>
                <option value="KING">King Size (Max 6)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Max People</label>
              <input type="number" min={1} max={10} className="form-input"
                {...register('maxPeople', { required: true, min: 1 })} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Base Fare (₹/night)</label>
              <input type="number" min={1} step="0.01" className={`form-input ${errors.baseFare ? 'error' : ''}`}
                placeholder="2500"
                {...register('baseFare', { required: 'Base fare required', min: { value: 1, message: 'Must be positive' } })} />
              {errors.baseFare && <p className="form-error">{errors.baseFare.message}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Room Size</label>
              <input className="form-input" placeholder="e.g. 70 m² / 753 ft²"
                {...register('roomSize')} />
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-group">
              <input type="checkbox" {...register('ac')} style={{ accentColor: 'var(--primary)' }} />
              <span style={{ fontSize: 14, fontWeight: 500 }}>Air Conditioned (AC)</span>
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Delete Room" confirmLabel="Delete" loading={delLoading}
        message="Are you sure you want to delete this room?" />
    </DashboardLayout>
  );
}