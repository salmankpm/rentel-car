import React from 'react';
import { Search, RotateCcw, Filter, SlidersHorizontal } from 'lucide-react';

const CarFilters = ({
  filters,
  categories = [],
  brands = [],
  onFilterChange,
  onResetFilters,
}) => {
  return (
    <div
      className="glass-panel"
      style={{
        padding: '24px',
        position: 'sticky',
        top: '100px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <SlidersHorizontal size={20} color="#f59e0b" />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff' }}>Filter Fleet</h3>
        </div>
        <button
          onClick={onResetFilters}
          style={{
            background: 'transparent',
            border: 'none',
            color: '#f59e0b',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      {/* Keyword Search */}
      <div className="form-group">
        <label className="form-label">Search Cars</label>
        <div style={{ position: 'relative' }}>
          <Search size={18} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            className="form-input"
            style={{ paddingLeft: '38px' }}
            placeholder="Search by name, model..."
            value={filters.search || ''}
            onChange={(e) => onFilterChange('search', e.target.value)}
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="form-group">
        <label className="form-label">Body Category</label>
        <select
          className="form-select"
          value={filters.category || ''}
          onChange={(e) => onFilterChange('category', e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name} ({cat.carCount || 0})
            </option>
          ))}
        </select>
      </div>

      {/* Brand Filter */}
      {brands.length > 0 && (
        <div className="form-group">
          <label className="form-label">Brand / Make</label>
          <select
            className="form-select"
            value={filters.brand || ''}
            onChange={(e) => onFilterChange('brand', e.target.value)}
          >
            <option value="">All Brands</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Fuel Type */}
      <div className="form-group">
        <label className="form-label">Fuel Type</label>
        <select
          className="form-select"
          value={filters.fuelType || ''}
          onChange={(e) => onFilterChange('fuelType', e.target.value)}
        >
          <option value="">All Fuel Types</option>
          <option value="Petrol">Petrol</option>
          <option value="Diesel">Diesel</option>
          <option value="Electric">Electric</option>
          <option value="Hybrid">Hybrid</option>
          <option value="CNG">CNG</option>
        </select>
      </div>

      {/* Transmission */}
      <div className="form-group">
        <label className="form-label">Transmission</label>
        <select
          className="form-select"
          value={filters.transmission || ''}
          onChange={(e) => onFilterChange('transmission', e.target.value)}
        >
          <option value="">All Transmissions</option>
          <option value="Automatic">Automatic</option>
          <option value="Manual">Manual</option>
        </select>
      </div>

      {/* Seating Capacity */}
      <div className="form-group">
        <label className="form-label">Seats</label>
        <select
          className="form-select"
          value={filters.seats || ''}
          onChange={(e) => onFilterChange('seats', e.target.value)}
        >
          <option value="">Any Seating Capacity</option>
          <option value="4">4 Seats</option>
          <option value="5">5 Seats</option>
          <option value="7">7 Seats</option>
          <option value="8">8+ Seats</option>
        </select>
      </div>

      {/* Price Range */}
      <div className="form-group">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
          <label className="form-label">Max Price / Day</label>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b' }}>
            {filters.maxPrice ? `₹${Number(filters.maxPrice).toLocaleString()}` : 'Any'}
          </span>
        </div>
        <input
          type="range"
          min="500"
          max="50000"
          step="500"
          value={filters.maxPrice || 50000}
          onChange={(e) => onFilterChange('maxPrice', e.target.value)}
          style={{ width: '100%', accentColor: '#f59e0b', cursor: 'pointer' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b' }}>
          <span>₹500</span>
          <span>₹50,000+</span>
        </div>
      </div>

      {/* Availability Only */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <span style={{ fontSize: '0.9rem', color: '#f8fafc', fontWeight: 500 }}>Available Only</span>
        <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={filters.availability === 'true'}
            onChange={(e) => onFilterChange('availability', e.target.checked ? 'true' : '')}
            style={{ opacity: 0, width: 0, height: 0 }}
          />
          <span
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: filters.availability === 'true' ? '#f59e0b' : '#334155',
              borderRadius: '24px',
              transition: '0.3s',
            }}
          >
            <span
              style={{
                position: 'absolute',
                content: '""',
                height: '18px',
                width: '18px',
                left: filters.availability === 'true' ? '22px' : '3px',
                bottom: '3px',
                backgroundColor: '#ffffff',
                borderRadius: '50%',
                transition: '0.3s',
              }}
            />
          </span>
        </label>
      </div>
    </div>
  );
};

export default CarFilters;
