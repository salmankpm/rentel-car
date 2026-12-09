import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Car,
  Search,
  Calendar,
  ShieldCheck,
  Award,
  Clock,
  ChevronRight,
  Sparkles,
  ArrowRight,
  Star,
  Users,
  Fuel,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { carService } from '../services/carService';
import { categoryService } from '../services/categoryService';
import { reviewService } from '../services/reviewService';
import CarCard from '../components/cars/CarCard';
import BookingModal from '../components/cars/BookingModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import RatingStars from '../components/common/RatingStars';
import { getImageUrl } from '../services/api';

const Home = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [featuredCars, setFeaturedCars] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Search state
  const [searchCategory, setSearchCategory] = useState('');
  const [searchFuel, setSearchFuel] = useState('');
  const [searchTransmission, setSearchTransmission] = useState('');

  // Booking modal
  const [selectedCarForBooking, setSelectedCarForBooking] = useState(null);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const [catsRes, carsRes, revsRes] = await Promise.all([
          categoryService.getCategories(),
          carService.getCars({ limit: 6, isFeatured: 'true' }),
          reviewService.getAllReviews({ status: 'Approved', featured: 'true' }),
        ]);

        setCategories(catsRes.categories || []);

        // If featured cars is empty, load the latest available cars
        if (carsRes.cars && carsRes.cars.length > 0) {
          setFeaturedCars(carsRes.cars);
        } else {
          const fallbackCarsRes = await carService.getCars({ limit: 6 });
          setFeaturedCars(fallbackCarsRes.cars || []);
        }

        setReviews(revsRes.reviews || []);
      } catch (err) {
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCategory) params.append('category', searchCategory);
    if (searchFuel) params.append('fuelType', searchFuel);
    if (searchTransmission) params.append('transmission', searchTransmission);
    navigate(`/cars?${params.toString()}`);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* 1. HERO SECTION */}
      <section
        style={{
          position: 'relative',
          padding: '100px 0 80px',
          background: 'radial-gradient(circle at 50% 20%, rgba(245, 158, 11, 0.12) 0%, rgba(9, 13, 22, 1) 70%)',
          overflow: 'hidden',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: '820px', margin: '0 auto', textAlign: 'center' }}>
            {/* Pill tag */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                borderRadius: '30px',
                backgroundColor: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                color: '#f59e0b',
                fontSize: '0.85rem',
                fontWeight: 700,
                marginBottom: '24px',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}
            >
              <Sparkles size={16} /> Premium Fleet Experience
            </div>

            {/* Main Hero Heading */}
            <h1
              style={{
                fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                fontWeight: 900,
                marginBottom: '20px',
                letterSpacing: '-0.03em',
              }}
            >
              Rent Your <span className="text-gold-gradient">Perfect Car</span>
            </h1>

            {/* Subtitle */}
            <p
              style={{
                fontSize: 'clamp(1.1rem, 2vw, 1.35rem)',
                color: '#94a3b8',
                marginBottom: '36px',
                lineHeight: '1.6',
              }}
            >
              Reliable cars. Flexible rentals. Easy booking. Drive the finest vehicles with zero hassle.
            </p>

            {/* Hero Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '60px' }}>
              <Link to="/cars" className="btn btn-primary btn-lg">
                Browse Cars <ArrowRight size={18} />
              </Link>
              <Link to="/about" className="btn btn-secondary btn-lg">
                Why Kallingal
              </Link>
            </div>
          </div>

          {/* Quick Search / Rent a Car Bar */}
          <div
            className="glass-panel"
            style={{
              maxWidth: '1000px',
              margin: '0 auto',
              padding: '24px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)',
            }}
          >
            <form onSubmit={handleQuickSearch}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '16px',
                  alignItems: 'flex-end',
                }}
              >
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Car Category</label>
                  <select
                    className="form-select"
                    value={searchCategory}
                    onChange={(e) => setSearchCategory(e.target.value)}
                  >
                    <option value="">All Categories</option>
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Fuel Type</label>
                  <select
                    className="form-select"
                    value={searchFuel}
                    onChange={(e) => setSearchFuel(e.target.value)}
                  >
                    <option value="">All Fuel Types</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Transmission</label>
                  <select
                    className="form-select"
                    value={searchTransmission}
                    onChange={(e) => setSearchTransmission(e.target.value)}
                  >
                    <option value="">All Transmissions</option>
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>

                <button type="submit" className="btn btn-primary" style={{ height: '48px' }}>
                  <Search size={18} /> Find Available Cars
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES SECTION (Dynamic from MongoDB) */}
      <section className="section" style={{ backgroundColor: '#0b0f19' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '40px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Fleet Types
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
                Browse by Category
              </h2>
            </div>
            <Link to="/cars" style={{ color: '#f59e0b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.95rem' }}>
              View all fleets <ChevronRight size={16} />
            </Link>
          </div>

          {categories.length === 0 ? (
            <EmptyState
              icon={Car}
              title="No categories created yet"
              description="Categories will appear here once configured by management in the Admin panel."
            />
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '20px',
              }}
            >
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  to={`/cars?category=${cat._id}`}
                  className="glass-card"
                  style={{
                    padding: '24px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <div
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '16px',
                      backgroundColor: 'rgba(245, 158, 11, 0.1)',
                      border: '1px solid rgba(245, 158, 11, 0.25)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '16px',
                    }}
                  >
                    {cat.image ? (
                      <img
                        src={getImageUrl(cat.image)}
                        alt={cat.name}
                        style={{ width: '40px', height: '40px', objectFit: 'contain' }}
                      />
                    ) : (
                      <Car size={32} color="#f59e0b" />
                    )}
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff', marginBottom: '4px' }}>
                    {cat.name}
                  </h3>
                  <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>
                    {cat.carCount || 0} {cat.carCount === 1 ? 'Car Available' : 'Cars Available'}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. FEATURED CARS SECTION (Dynamic from MongoDB) */}
      <section className="section" style={{ backgroundColor: '#090d16' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '40px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Featured Fleet
              </span>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
                Top Rental Picks
              </h2>
            </div>
            <Link to="/cars" className="btn btn-secondary btn-sm">
              Explore All Fleet <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Fetching fleet from database..." />
          ) : featuredCars.length === 0 ? (
            <EmptyState
              icon={Car}
              title="No cars available yet"
              description="Vehicles added by the admin will be displayed here dynamically."
              actionText="Explore Fleet"
              actionLink="/cars"
            />
          ) : (
            <div className="car-grid">
              {featuredCars.map((car) => (
                <CarCard
                  key={car._id}
                  car={car}
                  onBookNow={(selected) => setSelectedCarForBooking(selected)}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. WHY CHOOSE US SECTION */}
      <section className="section" style={{ backgroundColor: '#0f172a', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 50px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              The Kallingal Advantage
            </span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
              Why Choose Kallingal Rental Cars
            </h2>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginTop: '8px' }}>
              We bring trust, luxury, and uncompromised quality to every journey.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '28px' }}>
            <div className="glass-card" style={{ padding: '30px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '14px',
                  backgroundColor: 'rgba(245, 158, 11, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px',
                }}
              >
                <Award size={28} color="#f59e0b" />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>
                Guaranteed Best Rates
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Transparent pricing with no hidden surcharges or surprise deposit deducts. What you see is what you pay.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '30px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '14px',
                  backgroundColor: 'rgba(16, 185, 129, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px',
                }}
              >
                <ShieldCheck size={28} color="#10b981" />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>
                Safety & Sanitization
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Every vehicle undergoes multi-point mechanical inspection and hospital-grade deep sanitization prior to delivery.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '30px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '14px',
                  backgroundColor: 'rgba(59, 130, 246, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px',
                }}
              >
                <Clock size={28} color="#3b82f6" />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>
                24/7 Roadside Assistance
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Round-the-clock emergency support and nationwide breakdown replacement to keep you driving with confidence.
              </p>
            </div>

            <div className="glass-card" style={{ padding: '30px' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '14px',
                  backgroundColor: 'rgba(234, 88, 12, 0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px',
                }}
              >
                <KeyRound size={28} color="#ea580c" />
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>
                Flexible Pickup Locations
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Pick up and drop off at your preferred destination: International Airport, train stations, or doorstep delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. RENTAL PROCESS SECTION */}
      <section className="section" style={{ backgroundColor: '#090d16' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 50px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Easy 3-Step Journey
            </span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
              How The Rental Process Works
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px', position: 'relative' }}>
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
                  color: '#000000',
                  fontSize: '1.4rem',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                  boxShadow: '0 8px 20px rgba(245, 158, 11, 0.4)',
                }}
              >
                1
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>
                Choose Your Dream Car
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Browse our real-time inventory of luxury sedans, family SUVs, and premium sports cars.
              </p>
            </div>

            <div style={{ textAlign: 'center', padding: '20px' }}>
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
                  color: '#000000',
                  fontSize: '1.4rem',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                  boxShadow: '0 8px 20px rgba(245, 158, 11, 0.4)',
                }}
              >
                2
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>
                Select Dates & Reserve
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Pick your travel dates, verify availability, and calculate exact transparent pricing instantly.
              </p>
            </div>

            <div style={{ textAlign: 'center', padding: '20px' }}>
              <div
                style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
                  color: '#000000',
                  fontSize: '1.4rem',
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                  boxShadow: '0 8px 20px rgba(245, 158, 11, 0.4)',
                }}
              >
                3
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>
                Pickup & Enjoy The Drive
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6' }}>
                Complete rapid digital check-in, grab the keys, and hit the highway with peace of mind.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER REVIEWS SECTION (Dynamic from MongoDB) */}
      <section className="section" style={{ backgroundColor: '#0b0f19' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto 40px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Real Testimonials
            </span>
            <h2 style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
              Customer Experiences
            </h2>
          </div>

          {reviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title="No customer reviews yet"
              description="Reviews submitted by verified clients after completed bookings will be featured here."
            />
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              {reviews.map((rev) => (
                <div key={rev._id} className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <RatingStars rating={rev.rating} />
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ color: '#e2e8f0', fontSize: '0.92rem', fontStyle: 'italic', marginBottom: '16px', lineHeight: '1.6' }}>
                      "{rev.comment}"
                    </p>
                  </div>
                  <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <p style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.9rem' }}>{rev.user?.name || 'Verified Client'}</p>
                      {rev.car && (
                        <p style={{ fontSize: '0.78rem', color: '#f59e0b' }}>
                          Rented {rev.car.brand} {rev.car.name}
                        </p>
                      )}
                    </div>
                    <CheckCircle2 size={18} color="#10b981" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. CALL TO ACTION SECTION */}
      <section
        style={{
          padding: '80px 0',
          background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(20, 30, 51, 0.9) 100%)',
          borderTop: '1px solid rgba(245, 158, 11, 0.2)',
          borderBottom: '1px solid rgba(245, 158, 11, 0.2)',
          textAlign: 'center',
        }}
      >
        <div className="container" style={{ maxWidth: '700px' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 900, color: '#ffffff', marginBottom: '16px' }}>
            Ready to Experience the Ultimate Drive?
          </h2>
          <p style={{ fontSize: '1.1rem', color: '#cbd5e1', marginBottom: '32px', lineHeight: '1.6' }}>
            Reserve your car online in under 2 minutes. Instant confirmation and best price guarantee.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <Link to="/cars" className="btn btn-primary btn-lg">
              Explore Available Fleet <ArrowRight size={18} />
            </Link>
            <Link to="/contact" className="btn btn-secondary btn-lg">
              Contact Sales Team
            </Link>
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      {selectedCarForBooking && (
        <BookingModal
          car={selectedCarForBooking}
          isOpen={!!selectedCarForBooking}
          onClose={() => setSelectedCarForBooking(null)}
        />
      )}
    </div>
  );
};

export default Home;
