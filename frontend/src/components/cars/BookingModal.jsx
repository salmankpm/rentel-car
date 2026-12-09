import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Calendar, MapPin, Phone, Mail, User, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { bookingService } from '../../services/bookingService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import confetti from 'canvas-confetti';

const BookingModal = ({ car, isOpen, onClose, onSuccess }) => {
  const { user, isAuthenticated } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  // Get tomorrow and day after for default dates
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const defaultReturn = new Date();
  defaultReturn.setDate(defaultReturn.getDate() + 3);
  const defaultReturnStr = defaultReturn.toISOString().split('T')[0];

  const [formData, setFormData] = useState({
    pickupDate: tomorrowStr,
    returnDate: defaultReturnStr,
    pickupLocation: 'Calicut International Airport / City Office',
    dropoffLocation: 'Calicut International Airport / City Office',
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    notes: '',
  });

  const [totalDays, setTotalDays] = useState(2);
  const [totalAmount, setTotalAmount] = useState(0);
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);
  const [availabilityStatus, setAvailabilityStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync user info into form
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        customerName: user.name || '',
        customerEmail: user.email || '',
        customerPhone: user.phone || '',
      }));
    }
  }, [user]);

  // Recalculate days and total dynamically whenever dates or car changes
  useEffect(() => {
    if (car && formData.pickupDate && formData.returnDate) {
      const pDate = new Date(formData.pickupDate);
      const rDate = new Date(formData.returnDate);
      if (rDate > pDate) {
        const diffDays = Math.max(1, Math.ceil((rDate - pDate) / (1000 * 60 * 60 * 24)));
        setTotalDays(diffDays);
        setTotalAmount(diffDays * car.pricePerDay);
        // Live availability check
        checkCarAvailability(car._id, formData.pickupDate, formData.returnDate);
      } else {
        setTotalDays(0);
        setTotalAmount(0);
        setAvailabilityStatus({ available: false, message: 'Return date must be after pickup date' });
      }
    }
  }, [car, formData.pickupDate, formData.returnDate]);

  const checkCarAvailability = async (carId, pDate, rDate) => {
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

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      error('Please log in or create an account to complete your booking.');
      navigate('/login');
      return;
    }

    if (!availabilityStatus?.available) {
      error(availabilityStatus?.message || 'Selected dates are unavailable for this car.');
      return;
    }

    if (!formData.customerName || !formData.customerPhone || !formData.customerEmail) {
      error('Please complete your contact details.');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        carId: car._id,
        pickupDate: formData.pickupDate,
        returnDate: formData.returnDate,
        pickupLocation: formData.pickupLocation,
        dropoffLocation: formData.dropoffLocation,
        customerName: formData.customerName,
        customerPhone: formData.customerPhone,
        customerEmail: formData.customerEmail,
        notes: formData.notes,
      };

      const res = await bookingService.createBooking(payload);

      // Trigger celebratory confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {}

      success('Reservation request submitted successfully!');
      if (onSuccess) onSuccess(res.booking);
      onClose();
      navigate('/my-bookings');
    } catch (err) {
      error(err.message || 'Failed to submit booking');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !car) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        overflowY: 'auto',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '650px',
          backgroundColor: '#0f172a',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '20px',
          padding: '30px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.9)',
          maxHeight: '90vh',
          overflowY: 'auto',
          animation: 'fadeIn 0.25s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '20px' }}>
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Instant Reservation
            </span>
            <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#ffffff', marginTop: '4px' }}>
              Book {car.brand} {car.name} ({car.year})
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#94a3b8',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Selected Car Summary Card */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            backgroundColor: 'rgba(20, 30, 51, 0.8)',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            marginBottom: '24px',
          }}
        >
          <div>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Rate per day</p>
            <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f59e0b', fontFamily: 'Outfit, sans-serif' }}>
              ₹{car.pricePerDay?.toLocaleString()}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>Features</p>
            <p style={{ fontSize: '0.9rem', color: '#ffffff', fontWeight: 600 }}>
              {car.fuelType} • {car.transmission} • {car.seats} Seats
            </p>
          </div>
        </div>

        {/* Booking Form */}
        <form onSubmit={handleSubmit}>
          {/* Dates row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={15} color="#f59e0b" /> Pickup Date
              </label>
              <input
                type="date"
                className="form-input"
                min={todayStr}
                value={formData.pickupDate}
                onChange={(e) => handleChange('pickupDate', e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Calendar size={15} color="#f59e0b" /> Return Date
              </label>
              <input
                type="date"
                className="form-input"
                min={formData.pickupDate || todayStr}
                value={formData.returnDate}
                onChange={(e) => handleChange('returnDate', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Availability Status Banner */}
          {availabilityStatus && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: '8px',
                marginBottom: '16px',
                fontSize: '0.85rem',
                backgroundColor: availabilityStatus.available ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                border: `1px solid ${availabilityStatus.available ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                color: availabilityStatus.available ? '#34d399' : '#f87171',
              }}
            >
              {availabilityStatus.available ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
              <span>{isCheckingAvailability ? 'Checking real-time calendar availability...' : availabilityStatus.message}</span>
            </div>
          )}

          {/* Locations row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={15} color="#f59e0b" /> Pickup Location
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Airport, Calicut City office..."
                value={formData.pickupLocation}
                onChange={(e) => handleChange('pickupLocation', e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={15} color="#f59e0b" /> Drop-off Location
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Airport, Railway station..."
                value={formData.dropoffLocation}
                onChange={(e) => handleChange('dropoffLocation', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Customer contact row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '16px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <User size={15} color="#f59e0b" /> Full Name
              </label>
              <input
                type="text"
                className="form-input"
                placeholder="Your name"
                value={formData.customerName}
                onChange={(e) => handleChange('customerName', e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Phone size={15} color="#f59e0b" /> Phone Number
              </label>
              <input
                type="tel"
                className="form-input"
                placeholder="+91 98765 43210"
                value={formData.customerPhone}
                onChange={(e) => handleChange('customerPhone', e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Mail size={15} color="#f59e0b" /> Email Address
              </label>
              <input
                type="email"
                className="form-input"
                placeholder="you@email.com"
                value={formData.customerEmail}
                onChange={(e) => handleChange('customerEmail', e.target.value)}
                required
              />
            </div>
          </div>

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">Special Requests / Notes (Optional)</label>
            <textarea
              className="form-textarea"
              rows={2}
              placeholder="e.g. Flight number, child seat requirement..."
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
            />
          </div>

          {/* Pricing calculation summary box */}
          <div
            style={{
              padding: '16px 20px',
              backgroundColor: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              borderRadius: '12px',
              marginBottom: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#94a3b8', marginBottom: '8px' }}>
              <span>Duration:</span>
              <span style={{ color: '#ffffff', fontWeight: 600 }}>{totalDays} {totalDays === 1 ? 'Day' : 'Days'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#94a3b8', marginBottom: '8px' }}>
              <span>Calculation:</span>
              <span style={{ color: '#ffffff', fontWeight: 600 }}>
                {totalDays} days × ₹{car.pricePerDay?.toLocaleString()}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                borderTop: '1px solid rgba(245, 158, 11, 0.2)',
                paddingTop: '10px',
                marginTop: '10px',
              }}
            >
              <span style={{ fontSize: '1rem', fontWeight: 700, color: '#ffffff' }}>Estimated Total:</span>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#f59e0b', fontFamily: 'Outfit, sans-serif' }}>
                ₹{totalAmount?.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '12px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || !availabilityStatus?.available}
            >
              {isSubmitting ? 'Confirming Reservation...' : 'Confirm Reservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
