import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import {
  Car,
  Upload,
  X,
  Plus,
  Check,
  ChevronLeft,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react';
import { carService } from '../../services/carService';
import { categoryService } from '../../services/categoryService';
import { useToast } from '../../context/ToastContext';
import { getImageUrl } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const COMMON_FEATURES = [
  'GPS Navigation',
  'Bluetooth Audio',
  'Leather Seats',
  'Backup Camera',
  '360° Parking Camera',
  'Apple CarPlay / Android Auto',
  'Sunroof / Moonroof',
  'Cruise Control',
  'Heated Seats',
  'Keyless Entry & Start',
  'USB Fast Charging',
  'All-Wheel Drive (AWD)',
];

const AdminAddEditCar = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('id');
  const isEditMode = !!editId;

  const { success, error } = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    category: '',
    pricePerDay: '',
    fuelType: 'Petrol',
    transmission: 'Automatic',
    seats: 5,
    mileage: '15 kmpl',
    description: '',
    availability: true,
    isFeatured: false,
  });

  const [features, setFeatures] = useState([]);
  const [customFeature, setCustomFeature] = useState('');

  // Image states
  const [existingImages, setExistingImages] = useState([]);
  const [newImageFiles, setNewImageFiles] = useState([]);
  const [newImagePreviews, setNewImagePreviews] = useState([]);

  // Load categories and car details if edit mode
  useEffect(() => {
    const initPage = async () => {
      try {
        setLoading(true);
        const catRes = await categoryService.getCategories();
        setCategories(catRes.categories || []);

        if (isEditMode) {
          const carRes = await carService.getCarById(editId);
          const car = carRes.car;
          if (car) {
            setFormData({
              name: car.name || '',
              brand: car.brand || '',
              model: car.model || '',
              year: car.year || 2024,
              category: typeof car.category === 'object' ? car.category._id : car.category,
              pricePerDay: car.pricePerDay || '',
              fuelType: car.fuelType || 'Petrol',
              transmission: car.transmission || 'Automatic',
              seats: car.seats || 5,
              mileage: car.mileage || '15 kmpl',
              description: car.description || '',
              availability: car.availability ?? true,
              isFeatured: car.isFeatured ?? false,
            });
            setFeatures(car.features || []);
            setExistingImages(car.images || []);
          }
        }
      } catch (err) {
        error(err.message || 'Failed to initialize vehicle form');
      } finally {
        setLoading(false);
      }
    };

    initPage();
  }, [editId, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const toggleFeature = (feat) => {
    if (features.includes(feat)) {
      setFeatures(features.filter((f) => f !== feat));
    } else {
      setFeatures([...features, feat]);
    }
  };

  const handleAddCustomFeature = (e) => {
    e.preventDefault();
    if (customFeature.trim() && !features.includes(customFeature.trim())) {
      setFeatures([...features, customFeature.trim()]);
      setCustomFeature('');
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setNewImageFiles((prev) => [...prev, ...files]);

    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setNewImagePreviews((prev) => [...prev, ...newPreviews]);
  };

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeNewImage = (index) => {
    setNewImageFiles((prev) => prev.filter((_, i) => i !== index));
    setNewImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.brand || !formData.model || !formData.category || !formData.pricePerDay || !formData.description) {
      error('Please fill in all mandatory fields.');
      return;
    }

    if (!isEditMode && newImageFiles.length === 0) {
      error('Please upload at least one image for the car.');
      return;
    }

    try {
      setSubmitting(true);
      const data = new FormData();
      data.append('name', formData.name);
      data.append('brand', formData.brand);
      data.append('model', formData.model);
      data.append('year', formData.year);
      data.append('category', formData.category);
      data.append('pricePerDay', formData.pricePerDay);
      data.append('fuelType', formData.fuelType);
      data.append('transmission', formData.transmission);
      data.append('seats', formData.seats);
      data.append('mileage', formData.mileage);
      data.append('description', formData.description);
      data.append('availability', formData.availability);
      data.append('isFeatured', formData.isFeatured);
      data.append('features', JSON.stringify(features));

      if (isEditMode) {
        data.append('existingImages', JSON.stringify(existingImages));
      }

      newImageFiles.forEach((file) => {
        data.append('images', file);
      });

      if (isEditMode) {
        await carService.updateCar(editId, data);
        success('Vehicle updated successfully in database!');
      } else {
        await carService.createCar(data);
        success('New vehicle added to the fleet successfully!');
      }

      navigate('/admin/cars');
    } catch (err) {
      error(err.message || 'Failed to save vehicle');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading vehicle form details..." />;
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <Link to="/admin/cars" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#94a3b8', fontSize: '0.85rem', marginBottom: '6px' }}>
            <ChevronLeft size={16} /> Back to Vehicles
          </Link>
          <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#ffffff' }}>
            {isEditMode ? 'Edit Vehicle Details' : 'Add New Vehicle to Fleet'}
          </h1>
        </div>
      </div>

      {/* Main Form Panel */}
      <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '36px' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
          Basic Information
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Brand / Make *</label>
            <input
              type="text"
              name="brand"
              className="form-input"
              placeholder="e.g. BMW, Mercedes, Toyota"
              value={formData.brand}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Car Name *</label>
            <input
              type="text"
              name="name"
              className="form-input"
              placeholder="e.g. 5 Series, Fortuner, Thar"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Model Variant *</label>
            <input
              type="text"
              name="model"
              className="form-input"
              placeholder="e.g. 530d M Sport, 4x4 AT"
              value={formData.model}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Manufacturing Year *</label>
            <input
              type="number"
              name="year"
              className="form-input"
              min="1990"
              max="2035"
              value={formData.year}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '28px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Body Category *</label>
            <select
              name="category"
              className="form-select"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Daily Rental Rate (₹) *</label>
            <input
              type="number"
              name="pricePerDay"
              className="form-input"
              placeholder="e.g. 4500"
              min="0"
              value={formData.pricePerDay}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
          Technical Specifications
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '28px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Fuel Type</label>
            <select name="fuelType" className="form-select" value={formData.fuelType} onChange={handleChange}>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Electric">Electric</option>
              <option value="Hybrid">Hybrid</option>
              <option value="CNG">CNG</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Transmission</label>
            <select name="transmission" className="form-select" value={formData.transmission} onChange={handleChange}>
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Seating Capacity</label>
            <input
              type="number"
              name="seats"
              className="form-input"
              min="1"
              max="20"
              value={formData.seats}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Mileage / Fuel Economy</label>
            <input
              type="text"
              name="mileage"
              className="form-input"
              placeholder="e.g. 16.5 kmpl"
              value={formData.mileage}
              onChange={handleChange}
            />
          </div>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
          Overview & Amenities
        </h3>

        <div className="form-group">
          <label className="form-label">Car Description *</label>
          <textarea
            name="description"
            className="form-textarea"
            rows={4}
            placeholder="Write a compelling overview of this vehicle, ride comfort, performance, boot space..."
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        {/* Feature Tags selector */}
        <div className="form-group" style={{ marginBottom: '28px' }}>
          <label className="form-label">Select Amenities & Key Features</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
            {COMMON_FEATURES.map((feat) => {
              const isSelected = features.includes(feat);
              return (
                <button
                  type="button"
                  key={feat}
                  onClick={() => toggleFeature(feat)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontWeight: 500,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: isSelected ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                    color: isSelected ? '#f59e0b' : '#94a3b8',
                    border: isSelected ? '1px solid #f59e0b' : '1px solid rgba(255, 255, 255, 0.1)',
                    transition: 'all 0.2s',
                  }}
                >
                  {isSelected && <Check size={14} />}
                  <span>{feat}</span>
                </button>
              );
            })}
          </div>

          {/* Add custom feature input */}
          <div style={{ display: 'flex', gap: '8px', maxWidth: '400px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Add other custom feature..."
              value={customFeature}
              onChange={(e) => setCustomFeature(e.target.value)}
            />
            <button
              type="button"
              onClick={handleAddCustomFeature}
              className="btn btn-secondary btn-sm"
            >
              <Plus size={16} /> Add
            </button>
          </div>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
          Vehicle Photos & Gallery
        </h3>

        {/* Upload box */}
        <div
          style={{
            border: '2px dashed rgba(245, 158, 11, 0.3)',
            borderRadius: '16px',
            padding: '30px',
            textAlign: 'center',
            backgroundColor: 'rgba(20, 30, 51, 0.4)',
            marginBottom: '20px',
            cursor: 'pointer',
          }}
          onClick={() => document.getElementById('car-image-file-input').click()}
        >
          <Upload size={36} color="#f59e0b" style={{ margin: '0 auto 12px' }} />
          <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff', marginBottom: '4px' }}>
            Click to Browse & Upload Vehicle Photos
          </h4>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>
            Supports JPG, PNG, WEBP high-resolution photos (Multiple files supported)
          </p>
          <input
            id="car-image-file-input"
            type="file"
            multiple
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleFileSelect}
          />
        </div>

        {/* Existing Images preview */}
        {existingImages.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <label className="form-label">Current Uploaded Photos</label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {existingImages.map((img, idx) => (
                <div key={idx} style={{ position: 'relative', width: '120px', height: '80px', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <img src={getImageUrl(img)} alt="Car" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button
                    type="button"
                    onClick={() => removeExistingImage(idx)}
                    style={{
                      position: 'absolute',
                      top: '4px',
                      right: '4px',
                      background: 'rgba(239, 68, 68, 0.85)',
                      border: 'none',
                      borderRadius: '50%',
                      width: '22px',
                      height: '22px',
                      color: '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* New Selected Images preview */}
        {newImagePreviews.length > 0 && (
          <div style={{ marginBottom: '28px' }}>
            <label className="form-label">New Photos to Upload ({newImagePreviews.length})</label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              {newImagePreviews.map((prevUrl, idx) => (
                <div key={idx} style={{ position: 'relative', width: '120px', height: '80px', borderRadius: '10px', overflow: 'hidden', border: '1px solid #f59e0b' }}>
                  <img src={prevUrl} alt="New upload" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <button
                    type="button"
                    onClick={() => removeNewImage(idx)}
                    style={{
                      position: 'absolute',
                      top: '4px',
                      right: '4px',
                      background: 'rgba(239, 68, 68, 0.85)',
                      border: 'none',
                      borderRadius: '50%',
                      width: '22px',
                      height: '22px',
                      color: '#ffffff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Toggles */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '30px', padding: '16px 0', borderTop: '1px solid rgba(255,255,255,0.08)', marginBottom: '30px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="availability"
              checked={formData.availability}
              onChange={handleChange}
              style={{ width: '18px', height: '18px', accentColor: '#f59e0b' }}
            />
            <span style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.95rem' }}>
              Available for Rent Immediately
            </span>
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              name="isFeatured"
              checked={formData.isFeatured}
              onChange={handleChange}
              style={{ width: '18px', height: '18px', accentColor: '#f59e0b' }}
            />
            <span style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.95rem' }}>
              Feature on Homepage Showcase
            </span>
          </label>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '16px' }}>
          <Link to="/admin/cars" className="btn btn-secondary">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? 'Saving to Database...' : isEditMode ? 'Update Vehicle' : 'Create Vehicle'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminAddEditCar;
