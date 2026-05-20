import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MdLocationOn, MdStar, MdWifi, MdPool, MdLocalParking,
  MdSpa, MdRestaurant, MdFitnessCenter, MdSearch,
} from 'react-icons/md';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Spinner, EmptyState } from '../../components/common';
import { getAllHotelsAPI } from '../../api/services';
import { today, tomorrow } from '../../utils/pricing';

const AMENITY_ICONS = {
  'Wi-Fi': <MdWifi size={12} />,
  'Pool': <MdPool size={12} />,
  'Parking': <MdLocalParking size={12} />,
  'Spa': <MdSpa size={12} />,
  'Restaurant': <MdRestaurant size={12} />,
  'Gym': <MdFitnessCenter size={12} />,
};

const ALL_AMENITIES = ['Wi-Fi', 'Pool', 'Parking', 'Spa', 'Restaurant', 'Gym'];

// Deterministic rating from hotel id
function fakeRating(id) {
  return (4.2 + ((id * 7) % 8) / 10).toFixed(1);
}

// Random hotel images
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

export default function SearchHotels() {
  const navigate = useNavigate();
  const [hotels, setHotels]           = useState([]);
  const [loading, setLoading]         = useState(true);
  const [location, setLocation]       = useState('');
  const [checkIn, setCheckIn]         = useState(today());
  const [checkOut, setCheckOut]       = useState(tomorrow());
  const [adults, setAdults]           = useState(1);
  const [children, setChildren]       = useState(0);
  const [maxPrice, setMaxPrice]       = useState(1000);
  const [selAmenities, setSelAmenities] = useState([]);

  useEffect(() => {
    getAllHotelsAPI()
      .then(res => setHotels(res.data?.data || []))
      .catch(() => setHotels([]))
      .finally(() => setLoading(false));
  }, []);

  const toggleAmenity = (a) => {
    setSelAmenities(prev =>
      prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]
    );
  };

  const filtered = useMemo(() => {
    return hotels.filter(h => {
      if (location && !h.name?.toLowerCase().includes(location.toLowerCase()) &&
          !h.city?.toLowerCase().includes(location.toLowerCase())) return false;
      if (selAmenities.length) {
        const hotelAmenities = (h.amenities || '').toLowerCase();
        if (!selAmenities.every(a => hotelAmenities.includes(a.toLowerCase()))) return false;
      }
      return true;
    });
  }, [hotels, location, selAmenities]);

  const getAmenityList = (amenitiesStr) => {
    if (!amenitiesStr) return [];
    return amenitiesStr.split(',').map(a => a.trim()).filter(Boolean);
  };

const getMinPrice = (hotel) => {
  if (!hotel?.rooms?.length) return 0;

  return Math.min(
    ...hotel.rooms.map(room => Number(room.baseFare) || 0)
  );
};

  return (
    <DashboardLayout>
      <div className="page-header">
        <h1>Find Your Perfect Stay</h1>
        <p>Discover hotels that match your preferences</p>
      </div>

      {/* Search Bar */}
      <div className="search-bar">
        <div className="search-field" style={{ flex: 2 }}>
          <label>Location</label>
          <div style={{ position: 'relative' }}>
            <MdLocationOn style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              className="form-input"
              style={{ paddingLeft: 32 }}
              placeholder="City or hotel name"
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>
        </div>

        <div className="search-field">
          <label>Check-in</label>
          <input type="date" className="form-input" value={checkIn} min={today()}
            onChange={e => setCheckIn(e.target.value)} />
        </div>

        <div className="search-field">
          <label>Check-out</label>
          <input type="date" className="form-input" value={checkOut} min={checkIn || today()}
            onChange={e => setCheckOut(e.target.value)} />
        </div>

        <div className="search-field" style={{ minWidth: 100 }}>
          <label>Adults</label>
          <input type="number" className="form-input" value={adults} min={1} max={10}
            onChange={e => setAdults(parseInt(e.target.value) || 1)} />
        </div>

        <div className="search-field" style={{ minWidth: 100 }}>
          <label>Children</label>
          <input type="number" className="form-input" value={children} min={0} max={10}
            onChange={e => setChildren(parseInt(e.target.value) || 0)} />
        </div>

        <button className="btn btn-primary" style={{ flexShrink: 0 }}>
          <MdSearch size={18} /> Search
        </button>
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
        {/* Filters */}
        <div className="filter-panel" style={{ flexShrink: 0 }}>
          <h3>Filters</h3>

          <div className="filter-section">
            <h4>Price Range</h4>
            <input type="range" min={0} max={2000} value={maxPrice}
              onChange={e => setMaxPrice(e.target.value)}
              style={{ width: '100%', accentColor: 'var(--primary)' }} />
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
              ₹0 – ₹{parseInt(maxPrice).toLocaleString('en-IN')} per night
            </p>
          </div>

          <div className="filter-section">
            <h4>Amenities</h4>
            {ALL_AMENITIES.map(a => (
              <label key={a} className="filter-checkbox">
                <input type="checkbox" checked={selAmenities.includes(a)}
                  onChange={() => toggleAmenity(a)} />
                <span>{AMENITY_ICONS[a]}</span>
                <label style={{ cursor: 'pointer' }}>{a}</label>
              </label>
            ))}
          </div>
        </div>

        {/* Hotel List */}
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
            {loading ? 'Loading...' : `${filtered.length} hotel${filtered.length !== 1 ? 's' : ''} found`}
          </p>

          {loading ? (
            <Spinner />
          ) : filtered.length === 0 ? (
            <EmptyState title="No hotels found" description="Try adjusting your filters" />
          ) : (
            filtered.map((hotel, idx) => {
              const amenities = getAmenityList(hotel.amenities);
              const imgSrc = HOTEL_IMAGES[hotel.hotelId % HOTEL_IMAGES.length];
              const rating = fakeRating(hotel.hotelId);
             // const minPrice = getMinPrice(hotel);

              return (
                <div key={hotel.hotelId} className="hotel-card hotel-card-wrapper" style={{ marginBottom: 16 }}>
                  <img src={imgSrc} alt={hotel.name} className="hotel-card-img"
                    onError={e => { e.target.src = HOTEL_IMAGES[0]; }} />

                  <div className="hotel-card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h3 className="hotel-card-title">{hotel.name}</h3>
                        <p className="hotel-card-location">
                          <MdLocationOn size={14} /> {hotel.city}
                        </p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                        <MdStar size={16} className="star-icon" />
                        <span style={{ fontWeight: 700, fontSize: 14 }}>{rating}</span>
                      </div>
                    </div>

                    <p className="hotel-card-desc">{hotel.description || 'A comfortable and well-equipped hotel for your stay.'}</p>

                    <div className="amenity-tags">
                      {amenities.slice(0, 6).map(a => (
                        <span key={a} className="amenity-tag">
                          {AMENITY_ICONS[a] || null} {a}
                        </span>
                      ))}
                    </div>

                    <div className="hotel-card-footer">
                      <div>
                        <p className="hotel-price">
                          Starting from
                          <strong>₹{getMinPrice(hotel).toLocaleString('en-IN')}<span style={{ fontSize: 13, fontWeight: 400, color: 'var(--text-muted)' }}>/night</span></strong>
                        </p>
                      </div>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => navigate(`/user/hotel/${hotel.hotelId}`, {
                          state: { checkIn, checkOut, adults, children }
                        })}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}