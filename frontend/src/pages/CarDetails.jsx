import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Car,
  Fuel,
  Gauge,
  Users,
  Calendar,
  MapPin,
  CheckCircle2,
  Shield,
  Star,
  ChevronLeft,
  Share2,
  Info,
  Phone,
  Mail,
  User,
  AlertCircle,
  MessageSquarePlus,
} from 'lucide-react';
import { carService } from '../services/carService';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getImageUrl } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import RatingStars from '../components/common/RatingStars';
import ReviewModal from '../components/cars/ReviewModal';
import CarCard from '../components/cars/CarCard';
import confetti from 'canvas-confetti';

const CarDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { success, error } = useToast();

  const [car, setCar] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [similarCars, setSimilarCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Booking Form state
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const defaultReturn = new Date();
  defaultReturn.setDate(defaultReturn.getDate() + 3);
  const defaultReturnStr = defaultReturn.toISOString().split('T')[0];

  const [bookingForm, setBookingForm] = useState({
    pickupDate: tomorrowStr,
    returnDate: defaultReturnStr,
    pickupLocation: 'Calicut International Airport / City Hub',
    dropoffLocation: 'Calicut International Airport / City Hub',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    notes: '',
  });

  const [totalDays, setTotalDays] = useState(2);
  const [totalAmount, setTotalAmount] = useState(0);
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  // Review modal
  const [reviewModalOpen, setReviewModalOpen] = useState(false);

  // Load car details
  useEffect(() => {
    const fetchCar = async () => {
      try {
        setLoading(true);
        const res = await carService.getCarById(id);
        setCar(res.car);
        setReviews(res.reviews || []);
        setSimilarCars(res.similarCars || []);
        setSelectedImageIndex(0);
      } catch (err) {
        error(err.message || 'Failed to load car details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCar();
    }
  }, [id]);

  // Autofill user information
  useEffect(() => {
    if (user) {
      setBookingForm((prev) => ({
        ...prev,
        customerName: user.name || '',
        customerEmail: user.email || '',
        customerPhone: user.phone || '',
      }));
    }
  }, [user]);

  // Dynamic price & duration calculation + live availability check
  useEffect(() => {
    if (car && bookingForm.pickupDate && bookingForm.returnDate) {
      const start = new Date(bookingForm.pickupDate);
      const end = new Date(bookingForm.returnDate);

      if (end > start) {
        const diffDays = Math.max(1, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
        setTotalDays(diffDays);
        setTotalAmount(diffDays * car.pricePerDay);

        // Check availability
        checkAvailability(car._id, bookingForm.pickupDate, bookingForm.returnDate);
      } else {
        setTotalDays(0);
        setTotalAmount(0);
        setAvailabilityStatus({ available: false, message: 'Return date must be after pickup date' });
      }
    }
  }, [car, bookingForm.pickupDate, bookingForm.returnDate]);

  const checkAvailability = async (carId, pDate, rDate) => {
    try {
      setIsCheckingAvailability(true);
      const res = await bookingService.checkAvailability(carId, pDate, rDate);
      setAvailabilityStatus(res);
    } catch (err) {
      setAvailabilityStatus({ available: false, message: err.message });
    } finally {
      setIsCheckingAvailability(false);
    }
  };

  const handleInputChange = (field, value) => {
    setBookingForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      error('Please sign in or register to confirm your reservation.');
      navigate('/login');
      return;
    }

    if (!availabilityStatus?.available) {
      error(availabilityStatus?.message || 'Selected dates are not available.');
      return;
    }

    try {
      setIsSubmittingBooking(true);
      const payload = {
        carId: car._id,
        pickupDate: bookingForm.pickupDate,
        returnDate: bookingForm.returnDate,
        pickupLocation: bookingForm.pickupLocation,
        dropoffLocation: bookingForm.dropoffLocation,
        customerName: bookingForm.customerName,
        customerPhone: bookingForm.customerPhone,
        customerEmail: bookingForm.customerEmail,
        notes: bookingForm.notes,
      };

      await bookingService.createBooking(payload);

      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {}

      success('Reservation request placed successfully! Status: Pending confirmation.');
      navigate('/my-bookings');
    } catch (err) {
      error(err.message || 'Failed to submit booking');
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  if (loading) {
    return <LoadingSpinner fullScreen text="Loading vehicle specifications..." />;
  }

  if (!car) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.8rem', color: '#ffffff', marginBottom: '16px' }}>Vehicle Not Found</h2>
        <p style={{ color: '#94a3b8', marginBottom: '24px' }}>The vehicle you are looking for does not exist or has been removed.</p>
        <Link to="/cars" className="btn btn-primary">
          Back to Fleet
        </Link>
      </div>
    );
  }

  const images = car.images && car.images.length > 0 ? car.images : [];
  const activeImage = images[selectedImageIndex] ? getImageUrl(images[selectedImageIndex]) : 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&auto=format&fit=crop&q=80';

  return (
    <div style={{ minHeight: '100vh', padding: '30px 0 80px', backgroundColor: '#090d16' }}>
      <div className="container">
        {/* Breadcrumb row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <Link to="/cars" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '0.9rem', fontWeight: 600 }}>
            <ChevronLeft size={18} /> Back to all cars
          </Link>
          <span className={`badge ${car.availability ? 'badge-available' : 'badge-unavailable'}`}>
            {car.availability ? 'Available for Rent' : 'Currently Unavailable'}
          </span>
        </div>

        {/* Top Title & Specs Summary */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {car.brand} • {car.year}
            </span>
            {car.category && (
              <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                • {typeof car.category === 'object' ? car.category.name : car.category}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '16px' }}>
            <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', fontWeight: 900, color: '#ffffff' }}>
              {car.name} {car.model}
            </h1>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
              <span style={{ fontSize: '2.2rem', fontWeight: 900, color: '#f59e0b', fontFamily: 'Outfit, sans-serif' }}>
                ₹{car.pricePerDay?.toLocaleString()}
              </span>
              <span style={{ color: '#94a3b8', fontSize: '0.95rem' }}>/ per day</span>
            </div>
          </div>
        </div>

        {/* Main Grid: Gallery + Booking Calculator */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '36px' }} className="car-details-grid">
          {/* Left Column: Gallery & Details */}
          <div>
            {/* Main Stage Image */}
            <div
              style={{
                width: '100%',
                height: '420px',
                borderRadius: '20px',
                overflow: 'hidden',
                backgroundColor: '#0a0e17',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                marginBottom: '16px',
                position: 'relative',
              }}
            >
              <img
                src={activeImage}
                alt={`${car.brand} ${car.name}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&auto=format&fit=crop&q=80';
                }}
              />
            </div>

            {/* Thumbnail selector */}
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '32px' }}>
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    style={{
                      width: '90px',
                      height: '65px',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      border: selectedImageIndex === idx ? '2px solid #f59e0b' : '1px solid rgba(255,255,255,0.1)',
                      background: '#0f172a',
                      cursor: 'pointer',
                      flexShrink: 0,
                      padding: 0,
                    }}
                  >
                    <img
                      src={getImageUrl(img)}
                      alt="thumbnail"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Key Specs Card */}
            <div
              className="glass-panel"
              style={{
                padding: '24px',
                marginBottom: '32px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '16px',
                textAlign: 'center',
              }}
            >
              <div style={{ padding: '12px', backgroundColor: 'rgba(15,23,42,0.6)', borderRadius: '12px' }}>
                <Fuel size={22} color="#f59e0b" style={{ margin: '0 auto 8px' }} />
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Fuel Type</span>
                <strong style={{ color: '#ffffff', fontSize: '0.95rem' }}>{car.fuelType}</strong>
              </div>

              <div style={{ padding: '12px', backgroundColor: 'rgba(15,23,42,0.6)', borderRadius: '12px' }}>
                <Gauge size={22} color="#f59e0b" style={{ margin: '0 auto 8px' }} />
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Transmission</span>
                <strong style={{ color: '#ffffff', fontSize: '0.95rem' }}>{car.transmission}</strong>
              </div>

              <div style={{ padding: '12px', backgroundColor: 'rgba(15,23,42,0.6)', borderRadius: '12px' }}>
                <Users size={22} color="#f59e0b" style={{ margin: '0 auto 8px' }} />
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Capacity</span>
                <strong style={{ color: '#ffffff', fontSize: '0.95rem' }}>{car.seats} Passengers</strong>
              </div>

              <div style={{ padding: '12px', backgroundColor: 'rgba(15,23,42,0.6)', borderRadius: '12px' }}>
                <Shield size={22} color="#f59e0b" style={{ margin: '0 auto 8px' }} />
                <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Mileage</span>
                <strong style={{ color: '#ffffff', fontSize: '0.95rem' }}>{car.mileage || '15 kmpl'}</strong>
              </div>
            </div>

            {/* Description & Features */}
            <div className="glass-card" style={{ padding: '30px', marginBottom: '32px' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#ffffff', marginBottom: '14px' }}>
                Vehicle Overview
              </h3>
              <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.7', marginBottom: '24px', whiteSpace: 'pre-line' }}>
                {car.description}
              </p>

              {/* Features Tags */}
              {car.features && car.features.length > 0 && (
                <>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff', marginBottom: '14px' }}>
                    Key Amenities & Features
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    {car.features.map((feat, idx) => (
                      <span
                        key={idx}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 14px',
                          borderRadius: '8px',
                          backgroundColor: 'rgba(245, 158, 11, 0.1)',
                          border: '1px solid rgba(245, 158, 11, 0.25)',
                          color: '#fbbf24',
                          fontSize: '0.85rem',
                          fontWeight: 500,
                        }}
                      >
                        <CheckCircle2 size={14} /> {feat}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Reviews Section */}
            <div className="glass-card" style={{ padding: '30px', marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#ffffff' }}>
                    Client Ratings & Reviews
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                    <RatingStars rating={car.rating || 5} />
                    <span style={{ color: '#ffffff', fontWeight: 700 }}>{car.rating > 0 ? car.rating.toFixed(1) : '5.0'}</span>
                    <span style={{ color: '#64748b', fontSize: '0.85rem' }}>({reviews.length} reviews)</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!isAuthenticated) {
                      error('Please log in to submit a review.');
                      navigate('/login');
                      return;
                    }
                    setReviewModalOpen(true);
                  }}
                  className="btn btn-secondary btn-sm"
                >
                  <MessageSquarePlus size={16} color="#f59e0b" /> Write a Review
                </button>
              </div>

              {reviews.length === 0 ? (
                <p style={{ color: '#94a3b8', fontSize: '0.9rem', fontStyle: 'italic' }}>
                  No reviews for this vehicle yet. Be the first to share your rental experience!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {reviews.map((rev) => (
                    <div
                      key={rev._id}
                      style={{
                        padding: '16px',
                        backgroundColor: 'rgba(15,23,42,0.6)',
                        borderRadius: '12px',
                        border: '1px solid rgba(255,255,255,0.05)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.9rem' }}>{rev.user?.name || 'Verified Customer'}</span>
                          <RatingStars rating={rev.rating} size={14} />
                        </div>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: '1.5' }}>
                        {rev.comment}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Dynamic Booking Form Card */}
          <div>
            <div
              className="glass-panel"
              style={{
                padding: '28px',
                position: 'sticky',
                top: '100px',
                boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
              }}
            >
              <div style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '16px', marginBottom: '20px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Instant Reservation
                </span>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
                  Book This Vehicle
                </h3>
              </div>

              <form onSubmit={handleBookingSubmit}>
                {/* Dates selection */}
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={14} color="#f59e0b" /> Pickup Date
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    min={todayStr}
                    value={bookingForm.pickupDate}
                    onChange={(e) => handleInputChange('pickupDate', e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Calendar size={14} color="#f59e0b" /> Return Date
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    min={bookingForm.pickupDate || todayStr}
                    value={bookingForm.returnDate}
                    onChange={(e) => handleInputChange('returnDate', e.target.value)}
                    required
                  />
                </div>

                {/* Live Availability Banner */}
                {availabilityStatus && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      marginBottom: '16px',
                      fontSize: '0.85rem',
                      backgroundColor: availabilityStatus.available ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                      border: `1px solid ${availabilityStatus.available ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                      color: availabilityStatus.available ? '#34d399' : '#f87171',
                    }}
                  >
                    {availabilityStatus.available ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    <span>{isCheckingAvailability ? 'Checking calendar...' : availabilityStatus.message}</span>
                  </div>
                )}

                {/* Locations */}
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} color="#f59e0b" /> Pickup Hub
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={bookingForm.pickupLocation}
                    onChange={(e) => handleInputChange('pickupLocation', e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={14} color="#f59e0b" /> Return Hub
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    value={bookingForm.dropoffLocation}
                    onChange={(e) => handleInputChange('dropoffLocation', e.target.value)}
                    required
                  />
                </div>

                {/* Contact info */}
                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <User size={14} color="#f59e0b" /> Full Name
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="John Doe"
                    value={bookingForm.customerName}
                    onChange={(e) => handleInputChange('customerName', e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={14} color="#f59e0b" /> Contact Number
                  </label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="+91 98765 43210"
                    value={bookingForm.customerPhone}
                    onChange={(e) => handleInputChange('customerPhone', e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={14} color="#f59e0b" /> Email Address
                  </label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="john@example.com"
                    value={bookingForm.customerEmail}
                    onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                    required
                  />
                </div>

                {/* Price Calculation Box */}
                <div
                  style={{
                    padding: '16px',
                    backgroundColor: 'rgba(245, 158, 11, 0.08)',
                    border: '1px solid rgba(245, 158, 11, 0.25)',
                    borderRadius: '12px',
                    marginBottom: '20px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '6px' }}>
                    <span>Total Duration:</span>
                    <span style={{ color: '#ffffff', fontWeight: 600 }}>{totalDays} {totalDays === 1 ? 'Day' : 'Days'}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#94a3b8', marginBottom: '8px' }}>
                    <span>Daily Rate:</span>
                    <span style={{ color: '#ffffff', fontWeight: 600 }}>₹{car.pricePerDay?.toLocaleString()}</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      borderTop: '1px solid rgba(245, 158, 11, 0.2)',
                      paddingTop: '8px',
                      marginTop: '8px',
                    }}
                  >
                    <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ffffff' }}>Total Amount:</span>
                    <span style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f59e0b', fontFamily: 'Outfit, sans-serif' }}>
                      ₹{totalAmount?.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%' }}
                  disabled={isSubmittingBooking || !car.availability || (availabilityStatus && !availabilityStatus.available)}
                >
                  {isSubmittingBooking ? 'Reserving...' : 'Proceed to Reserve'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Similar Cars Section */}
        {similarCars.length > 0 && (
          <div style={{ marginTop: '60px' }}>
            <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#ffffff', marginBottom: '24px' }}>
              Similar Vehicles You May Like
            </h3>
            <div className="car-grid">
              {similarCars.map((sCar) => (
                <CarCard key={sCar._id} car={sCar} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewModalOpen && (
        <ReviewModal
          car={car}
          isOpen={reviewModalOpen}
          onClose={() => setReviewModalOpen(false)}
          onSuccess={(newRev) => setReviews((prev) => [newRev, ...prev])}
        />
      )}

      {/* Responsive layout styles */}
      <style>{`
        @media (min-width: 960px) {
          .car-details-grid {
            grid-template-columns: 1fr 380px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default CarDetails;
