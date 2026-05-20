import API from './axios';

// ── AUTH ─────────────────────────────────────────────────────────
// POST /auth/login  → ApiResponse<String>  (JWT token in .data field)
export const loginAPI    = (data) => API.post('/auth/login', data);
// POST /auth/register → ApiResponse<User>
export const registerAPI = (data) => API.post('/auth/register', data);

// ── USERS ────────────────────────────────────────────────────────
// GET /users/all
export const getAllUsersAPI   = ()       => API.get('/users/all');
// GET /users/search/{id}
export const getUserByIdAPI  = (id)     => API.get(`/users/search/${id}`);
// PUT /users/update/{id}
export const updateUserAPI   = (id, d)  => API.put(`/users/update/${id}`, d);
// DELETE /users/delete/{id}
export const deleteUserAPI   = (id)     => API.delete(`/users/delete/${id}`);

// ── HOTELS ───────────────────────────────────────────────────────
// GET /hotel/all
export const getAllHotelsAPI  = ()       => API.get('/hotel/all');
// GET /hotel/search/{id}
export const getHotelByIdAPI = (id)     => API.get(`/hotel/search/${id}`);
// POST /hotel/add
export const addHotelAPI     = (d)      => API.post('/hotel/add', d);
// PUT /hotel/update/{id}
export const updateHotelAPI  = (id, d)  => API.put(`/hotel/update/${id}`, d);
// DELETE /hotel/delete/{id}
export const deleteHotelAPI  = (id)     => API.delete(`/hotel/delete/${id}`);

// ── ROOMS ────────────────────────────────────────────────────────
// GET /room/all
export const getAllRoomsAPI   = ()       => API.get('/room/all');
// GET /room/search/{id}
export const getRoomByIdAPI  = (id)     => API.get(`/room/search/${id}`);
// POST /room/add
export const addRoomAPI      = (d)      => API.post('/room/add', d);
// PUT /room/update/{id}
export const updateRoomAPI   = (id, d)  => API.put(`/room/update/${id}`, d);
// DELETE /room/delete/{id}
export const deleteRoomAPI   = (id)     => API.delete(`/room/delete/${id}`);

// ── BOOKINGS ─────────────────────────────────────────────────────
// POST /booking/add
export const addBookingAPI     = (d)    => API.post('/booking/add', d);
// GET /booking/all
export const getAllBookingsAPI  = ()    => API.get('/booking/all');
// GET /booking/search/{id}
export const getBookingByIdAPI = (id)  => API.get(`/booking/search/${id}`);
// DELETE /booking/delete/{id}
export const deleteBookingAPI  = (id)  => API.delete(`/booking/delete/${id}`);

// ── PAYMENT ──────────────────────────────────────────────────────
// POST /payment/pay  → PaymentDTO { bookingId, amount, method }
export const processPaymentAPI = (d)   => API.post('/payment/pay', d);

// ── REFUND ───────────────────────────────────────────────────────
// POST /refund/process → RefundDTO { bookingId, amount }
export const processRefundAPI  = (d)   => API.post('/refund/process', d);

// ── REVIEWS ──────────────────────────────────────────────────────
// GET /review/all
export const getAllReviewsAPI   = ()    => API.get('/review/all');
// GET /review/search/{id}
export const getReviewByIdAPI  = (id)  => API.get(`/review/search/${id}`);
// POST /review/add  → { rating, comment, user:{userId}, hotel:{hotelId} }
export const addReviewAPI      = (d)   => API.post('/review/add', d);
// DELETE /review/delete/{id}
export const deleteReviewAPI   = (id)  => API.delete(`/review/delete/${id}`);
