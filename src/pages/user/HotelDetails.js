import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import {
  MdLocationOn, MdStar, MdWifi, MdPool, MdLocalParking,
  MdSpa, MdRestaurant, MdFitnessCenter, MdPeople, MdKingBed,
  MdSquareFoot, MdAcUnit,
} from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Spinner, EmptyState } from '../../components/common';
import { getHotelByIdAPI, getAllRoomsAPI } from '../../api/services';
import { calculateFare, getNights, getBedTypeKey, BED_TYPE_CONFIG } from '../../utils/pricing';

const HOTEL_IMAGES = [
  'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=1200&h=400&fit=crop',
  'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&h=400&fit=crop',
  'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1200&h=400&fit=crop',
  'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&h=400&fit=crop',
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

const ROOM_IMAGES = [
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1595576508898-0ad5c879a061?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=300&h=200&fit=crop',
  'https://images.unsplash.com/photo-1611892440504-42a792e24d32?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8aG90ZWwlMjByb29tfGVufDB8fDB8fHww',
  'https://images.unsplash.com/photo-1566665797739-1674de7a421a?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1615873968403-89e068629265?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1582719471384-894fbb16e074?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1501117716987-c8e1ecb2105d?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?fm=jpg&q=60&w=3000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?fm=jpg&q=60&w=3000&auto=format&fit=crop'
];

function fakeRating(id) { return (4.2 + ((id * 7) % 8) / 10).toFixed(1); }

export default function HotelDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const checkIn   = state?.checkIn   || '';
  const checkOut  = state?.checkOut  || '';
  const adults    = state?.adults    || 1;
  const children  = state?.children  || 0;

  const [hotel, setHotel]   = useState(null);
  const [rooms, setRooms]   = useState([]);
  const [loading, setLoading] = useState(true);

  const nights = getNights(checkIn, checkOut) || 1;

  useEffect(() => {
    Promise.all([
      getHotelByIdAPI(id),
      getAllRoomsAPI(),
    ]).then(([hotelRes, roomsRes]) => {
      setHotel(hotelRes.data?.data);
      const all = roomsRes.data?.data || [];
      // Filter rooms belonging to this hotel
      const hotelRooms = all.filter(r => r.hotel?.hotelId === parseInt(id) || !r.hotel);
      setRooms(hotelRooms);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <DashboardLayout><Spinner /></DashboardLayout>;
  if (!hotel)  return <DashboardLayout><EmptyState title="Hotel not found" /></DashboardLayout>;

  const amenities = (hotel.amenities || '').split(',').map(a => a.trim()).filter(Boolean);
  const imgSrc    = HOTEL_IMAGES[hotel.hotelId % HOTEL_IMAGES.length];
  const rating    = fakeRating(hotel.hotelId);

  const AMENITY_ICONS = {
    'Wi-Fi': <MdWifi />, 'Pool': <MdPool />, 'Parking': <MdLocalParking />,
    'Spa': <MdSpa />, 'Restaurant': <MdRestaurant />, 'Gym': <MdFitnessCenter />,
  };

  return (
    <DashboardLayout>
      {/* Hero Image */}
      <div style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 24, height: 280 }}>
        <img src={imgSrc} alt={hotel.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={e => { e.target.src = HOTEL_IMAGES[0]; }} />
      </div>

      {/* Hotel Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'Poppins', fontSize: 26, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 4 }}>
            {hotel.name}
          </h1>
          <p style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text-secondary)', fontSize: 14 }}>
            <MdLocationOn /> {hotel.city}
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <MdStar size={22} style={{ color: '#f59e0b' }} />
          <span style={{ fontWeight: 800, fontSize: 18 }}>{rating}</span>
          <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>/5</span>
        </div>
      </div>

      <p style={{ color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6, marginBottom: 20 }}>
        {hotel.description || 'Experience comfort and luxury in our well-appointed hotel.'}
      </p>

      {/* Amenities */}
      <div style={{ marginBottom: 28 }}>
        <h3 style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>Amenities</h3>
        <div className="amenity-tags">
          {amenities.map(a => (
            <span key={a} className="amenity-tag" style={{ padding: '6px 14px', fontSize: 13 }}>
              {AMENITY_ICONS[a] || null} {a}
            </span>
          ))}
        </div>
      </div>

      {/* Rooms */}
      <div>
        <h3 style={{ fontWeight: 700, fontSize: 17, marginBottom: 16 }}>Available Rooms</h3>

        {rooms.length === 0 ? (
          <EmptyState title="No rooms available" description="This hotel has no rooms configured yet." />
        ) : (
          rooms.map((room, idx) => {
            const key = getBedTypeKey(room.bedType);
            const config = BED_TYPE_CONFIG[key];
            const fare = calculateFare(room.baseFare, room.bedType, adults, children, nights);
            const roomImg = ROOM_IMAGES[room.roomId % ROOM_IMAGES.length];

            return (
              <div key={room.roomId} className="room-card">
                <img src={roomImg} alt="Room" className="room-card-img"
                  onError={e => { e.target.src = ROOM_IMAGES[0]; }} />

                <div className="room-card-body">
                  <div className="room-card-info">
                    <h3>{room.bedType || 'Standard Room'}</h3>
                    <div className="room-card-meta">
                      {room.roomSize && <span><MdSquareFoot size={14} /> {room.roomSize}</span>}
                      <span><MdKingBed size={14} /> {config.label}</span>
                      <span><MdPeople size={14} /> Max {room.maxPeople || config.maxPeople} guests</span>
                      {room.ac && <span><MdAcUnit size={14} /> AC</span>}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      <p>• Free Wi-Fi included</p>
                      <p>• Free cancellation up to 24 hours before check-in</p>
                    </div>

                    {/* Pricing breakdown */}
                    {(adults + children) > config.freeGuests && (
                      <div className="price-breakdown" style={{ marginTop: 8 }}>
                        <h4>Pricing Breakdown</h4>
                        <div className="summary-row" style={{ fontSize: 12 }}>
                          <span>Base fare × {nights} night{nights > 1 ? 's' : ''}</span>
                          <span>₹{fare.baseFareTotal.toLocaleString('en-IN')}</span>
                        </div>
                        {fare.extraAdults > 0 && (
                          <div className="summary-row" style={{ fontSize: 12 }}>
                            <span>Extra {fare.extraAdults} adult(s) × 40%</span>
                            <span>₹{(fare.adultSurchargePerNight * nights).toLocaleString('en-IN')}</span>
                          </div>
                        )}
                        {fare.extraChildren > 0 && (
                          <div className="summary-row" style={{ fontSize: 12 }}>
                            <span>Extra {fare.extraChildren} child(ren) × 20%</span>
                            <span>₹{(fare.childSurchargePerNight * nights).toLocaleString('en-IN')}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="room-card-right">
                    <div className="room-price">
                      ₹{fare.totalAmount.toLocaleString('en-IN')}
                    </div>
                    <div className="room-price-label">
                      {nights} night{nights > 1 ? 's' : ''} total
                    </div>
                    <span className="badge badge-success" style={{ marginTop: 6, marginBottom: 10 }}>Available</span>
                    <br />
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => navigate('/user/book', {
                        state: { room, hotel, checkIn, checkOut, adults, children, totalAmount: fare.totalAmount }
                      })}
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </DashboardLayout>
  );
}