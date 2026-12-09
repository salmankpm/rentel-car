import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Phone, Mail, MapPin, ShieldCheck, Clock, Award, ChevronRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer
      style={{
        backgroundColor: '#070a12',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        paddingTop: '60px',
        paddingBottom: '30px',
        marginTop: 'auto',
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '40px',
            marginBottom: '50px',
          }}
        >
          {/* Col 1: Brand & Bio */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Car size={22} color="#000000" strokeWidth={2.5} />
              </div>
              <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>
                KALLINGAL <span style={{ color: '#f59e0b' }}>CARS</span>
              </span>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '20px' }}>
              Reliable cars. Flexible rentals. Easy booking. Experience luxury, comfort, and performance with our state-of-the-art rental fleet.
            </p>
            <div style={{ display: 'flex', gap: '12px', color: '#94a3b8' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}>
                <ShieldCheck size={16} color="#10b981" /> Verified Fleet
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem' }}>
                <Clock size={16} color="#f59e0b" /> 24/7 Roadside Support
              </div>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff', marginBottom: '18px' }}>
              Quick Navigation
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li>
                <Link to="/" style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ChevronRight size={14} color="#f59e0b" /> Home
                </Link>
              </li>
              <li>
                <Link to="/cars" style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ChevronRight size={14} color="#f59e0b" /> Explore Fleet
                </Link>
              </li>
              <li>
                <Link to="/about" style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ChevronRight size={14} color="#f59e0b" /> About Our Company
                </Link>
              </li>
              <li>
                <Link to="/contact" style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ChevronRight size={14} color="#f59e0b" /> Contact & Locations
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" style={{ color: '#94a3b8', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ChevronRight size={14} color="#f59e0b" /> Track My Booking
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Why Rent With Us */}
          <div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff', marginBottom: '18px' }}>
              Why Choose Kallingal
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', color: '#94a3b8', fontSize: '0.9rem' }}>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <Award size={18} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Zero hidden charges with full transparent pricing</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <ShieldCheck size={18} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Fully sanitized & safety inspected vehicles</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                <Clock size={18} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>Instant reservation confirmation & flexible dates</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact info */}
          <div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff', marginBottom: '18px' }}>
              Headquarters
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', color: '#94a3b8', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                <MapPin size={18} color="#f59e0b" style={{ flexShrink: 0, marginTop: '3px' }} />
                <span>Kallingal Tower, Highway Junction, Calicut, Kerala, India</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Phone size={18} color="#f59e0b" style={{ flexShrink: 0 }} />
                <span>+91 98765 43210</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={18} color="#f59e0b" style={{ flexShrink: 0 }} />
                <span>contact@kallingalrentalcars.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            paddingTop: '24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            fontSize: '0.85rem',
            color: '#64748b',
          }}
        >
          <p>© {new Date().getFullYear()} Kallingal Rental Cars. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '20px' }}>
            <Link to="/admin/login" style={{ color: '#64748b' }}>Admin Access</Link>
            <span>•</span>
            <Link to="/about" style={{ color: '#64748b' }}>Terms & Conditions</Link>
            <span>•</span>
            <Link to="/contact" style={{ color: '#64748b' }}>Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
