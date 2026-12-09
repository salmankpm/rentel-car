import React from 'react';
import { Link } from 'react-router-dom';
import { Fuel, Gauge, Users, Calendar, ArrowRight, ShieldCheck, Star } from 'lucide-react';
import { getImageUrl } from '../../services/api';

const CarCard = ({ car, onBookNow }) => {
  if (!car) return null;

  const mainImage = car.images && car.images.length > 0 ? getImageUrl(car.images[0]) : null;
  const isAvailable = car.availability;

  return (
    <div
      className="glass-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Top Image Container */}
      <div
        style={{
          position: 'relative',
          height: '210px',
          width: '100%',
          backgroundColor: '#0a0e17',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {mainImage ? (
          <img
            src={mainImage}
            alt={`${car.brand} ${car.name}`}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.4s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = 'scale(1.06)')}
            onMouseLeave={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&auto=format&fit=crop&q=60';
            }}
          />
        ) : (
          <div style={{ color: '#64748b', fontSize: '0.85rem', textAlign: 'center', padding: '20px' }}>
            <p>No image uploaded</p>
          </div>
        )}

        {/* Category Badge */}
        {car.category && (
          <div
            style={{
              position: 'absolute',
              top: '14px',
              left: '14px',
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              padding: '4px 10px',
              borderRadius: '8px',
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#f59e0b',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            {typeof car.category === 'object' ? car.category.name : car.category}
          </div>
        )}

        {/* Availability Status Badge */}
        <div
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
          }}
        >
          <span className={`badge ${isAvailable ? 'badge-available' : 'badge-unavailable'}`}>
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: isAvailable ? '#34d399' : '#f87171',
              }}
            />
            {isAvailable ? 'Available' : 'Unavailable'}
          </span>
        </div>
      </div>

      {/* Card Content Body */}
      <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Brand & Rating row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {car.brand} • {car.year}
          </span>
          {car.rating > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: '#f59e0b', fontWeight: 700 }}>
              <Star size={14} fill="#f59e0b" color="#f59e0b" />
              <span>{car.rating.toFixed(1)}</span>
              <span style={{ color: '#64748b', fontSize: '0.75rem' }}>({car.numReviews})</span>
            </div>
          )}
        </div>

        {/* Car Name & Model */}
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', marginBottom: '14px' }}>
          <Link to={`/cars/${car._id}`} style={{ transition: 'color 0.2s ease' }}>
            {car.name} {car.model}
          </Link>
        </h3>

        {/* Specs Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
            padding: '12px 10px',
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            borderRadius: '10px',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            marginBottom: '18px',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <Fuel size={16} color="#f59e0b" />
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>{car.fuelType}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <Gauge size={16} color="#f59e0b" />
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>{car.transmission}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
            <Users size={16} color="#f59e0b" />
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>{car.seats} Seats</span>
          </div>
        </div>

        {/* Pricing & CTA Buttons */}
        <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>Daily Rental</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '2px' }}>
              <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#f59e0b', fontFamily: 'Outfit, sans-serif' }}>
                ₹{car.pricePerDay?.toLocaleString()}
              </span>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>/ day</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <Link to={`/cars/${car._id}`} className="btn btn-secondary btn-sm" title="View details">
              Details
            </Link>
            <button
              onClick={() => onBookNow ? onBookNow(car) : null}
              className="btn btn-primary btn-sm"
              disabled={!isAvailable}
              style={{ padding: '8px 14px' }}
            >
              Book Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarCard;
