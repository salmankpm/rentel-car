import React, { useState, useEffect } from 'react';
import { Settings, Save, Building, Phone, Mail, MapPin, DollarSign, FileText } from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AdminSettings = () => {
  const { success, error } = useToast();

  const [formData, setFormData] = useState({
    companyName: 'Kallingal Rental Cars',
    companyTagline: 'Reliable cars. Flexible rentals. Easy booking.',
    phone: '+91 98765 43210',
    email: 'contact@kallingalrentalcars.com',
    address: 'Kallingal Tower, Highway Junction, Calicut, Kerala, India',
    currencySymbol: '₹',
    taxPercentage: 5,
    rentalTerms: 'Valid driver license and government ID required. Security deposit refundable upon car return.',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const res = await dashboardService.getSettings();
        if (res.settings) {
          setFormData({
            companyName: res.settings.companyName || '',
            companyTagline: res.settings.companyTagline || '',
            phone: res.settings.phone || '',
            email: res.settings.email || '',
            address: res.settings.address || '',
            currencySymbol: res.settings.currencySymbol || '₹',
            taxPercentage: res.settings.taxPercentage || 5,
            rentalTerms: res.settings.rentalTerms || '',
          });
        }
      } catch (err) {
        error(err.message || 'Failed to load settings');
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await dashboardService.updateSettings(formData);
      success('Website configuration saved successfully!');
    } catch (err) {
      error(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading preferences..." />;
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          System Configuration
        </span>
        <h1 style={{ fontSize: '2rem', fontWeight: 900, color: '#ffffff', marginTop: '2px' }}>
          Website & Business Settings
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '36px' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
          Brand & Organization Identity
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Brand / Company Name</label>
            <input
              type="text"
              name="companyName"
              className="form-input"
              value={formData.companyName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Hero Tagline</label>
            <input
              type="text"
              name="companyTagline"
              className="form-input"
              value={formData.companyTagline}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
          Contact & Location Details
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Support Phone</label>
            <input
              type="tel"
              name="phone"
              className="form-input"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Support Email</label>
            <input
              type="email"
              name="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: '28px' }}>
          <label className="form-label">Primary Headquarters Address</label>
          <input
            type="text"
            name="address"
            className="form-input"
            value={formData.address}
            onChange={handleChange}
            required
          />
        </div>

        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '12px' }}>
          Rental Policies & Financials
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '20px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Currency Symbol</label>
            <input
              type="text"
              name="currencySymbol"
              className="form-input"
              value={formData.currencySymbol}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Tax / GST Rate (%)</label>
            <input
              type="number"
              name="taxPercentage"
              className="form-input"
              value={formData.taxPercentage}
              onChange={handleChange}
              min="0"
              max="100"
            />
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: '32px' }}>
          <label className="form-label">Rental Terms & Conditions Policy</label>
          <textarea
            name="rentalTerms"
            className="form-textarea"
            rows={4}
            value={formData.rentalTerms}
            onChange={handleChange}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            <Save size={18} /> {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettings;
