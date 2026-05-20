import React, { useState, useEffect } from 'react';
import { MdStar } from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Modal, Spinner, EmptyState, StarRating } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { getAllReviewsAPI, addReviewAPI, deleteReviewAPI, getAllHotelsAPI } from '../../api/services';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const HOTEL_IMAGES = [
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=200&h=120&fit=crop',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=200&h=120&fit=crop',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=200&h=120&fit=crop',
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

export default function MyReviews() {
  const { user }  = useAuth();
  const [reviews, setReviews]     = useState([]);
  const [hotels, setHotels]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [rating, setRating]       = useState(5);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const fetchReviews = () => {
    Promise.all([getAllReviewsAPI(), getAllHotelsAPI()])
      .then(([rRes, hRes]) => {
        const all = rRes.data?.data || [];
        const mine = all.filter(r => r.user?.userId === user?.userId || r.user?.email === user?.email);
        setReviews(mine);
        setHotels(hRes.data?.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchReviews(); }, []);

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await addReviewAPI({
        rating,
        comment: data.comment,
        user:    { userId: user.userId },
        hotel:   { hotelId: parseInt(data.hotelId) },
      });
      toast.success('Review added!');
      reset();
      setRating(5);
      setModalOpen(false);
      fetchReviews();
    } catch (err) {
      toast.error(err?.message || 'Failed to add review');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteReviewAPI(id);
      toast.success('Review deleted');
      fetchReviews();
    } catch {
      toast.error('Delete failed');
    }
  };

  const formatReviewDate = (id) => {
    // Fake date from id
    const d = new Date(2026, id % 12, (id % 28) + 1);
    return d.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' });
  };

  return (
    <DashboardLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Poppins', fontSize: 26, fontWeight: 700 }}>My Reviews</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>
            Share your experience with other travelers
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          Write a Review
        </button>
      </div>

      <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 16 }}>Your Reviews</h3>

      {loading ? (
        <Spinner />
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          description="Share your hotel experiences with other travelers"
          action={<button className="btn btn-primary" onClick={() => setModalOpen(true)}>Write a Review</button>}
        />
      ) : (
        reviews.map((r, idx) => (
          <div key={r.reviewId} className="review-card">
            <img
              src={HOTEL_IMAGES[idx % HOTEL_IMAGES.length]}
              alt="Hotel"
              className="review-card-img"
              onError={e => { e.target.src = HOTEL_IMAGES[0]; }}
            />
            <div style={{ flex: 1 }}>
              <p className="review-hotel-name">{r.hotel?.name || 'Hotel'}</p>
              <div className="review-stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <MdStar key={i} size={18}
                    style={{ color: i < r.rating ? '#f59e0b' : '#e5e7eb' }} />
                ))}
                <span className="review-date" style={{ marginLeft: 8 }}>{formatReviewDate(r.reviewId)}</span>
              </div>
              <p className="review-comment">{r.comment}</p>
            </div>
            <button className="btn-icon danger" onClick={() => handleDelete(r.reviewId)}
              title="Delete review" style={{ flexShrink: 0 }}>
              🗑
            </button>
          </div>
        ))
      )}

      {/* Write Review Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); reset(); setRating(5); }}
        title="Write a Review"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleSubmit(onSubmit)} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </>
        }
      >
        <form noValidate>
          <div className="form-group">
            <label className="form-label">Select Hotel</label>
            <select className="form-select" {...register('hotelId', { required: 'Select a hotel' })}>
              <option value="">Choose hotel...</option>
              {hotels.map(h => <option key={h.hotelId} value={h.hotelId}>{h.name} — {h.city}</option>)}
            </select>
            {errors.hotelId && <p className="form-error">{errors.hotelId.message}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Rating</label>
            <StarRating rating={rating} onChange={setRating} size={28} />
          </div>

          <div className="form-group">
            <label className="form-label">Comment</label>
            <textarea className={`form-textarea ${errors.comment ? 'error' : ''}`}
              placeholder="Share your experience..."
              {...register('comment', { required: 'Please write a comment' })} />
            {errors.comment && <p className="form-error">{errors.comment.message}</p>}
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}