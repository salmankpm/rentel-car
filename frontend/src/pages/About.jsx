import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Award, Users, Car, CheckCircle2, ArrowRight } from 'lucide-react';

const About = () => {
  return (
    <div style={{ minHeight: '80vh', padding: '50px 0 80px', backgroundColor: '#090d16' }}>
      <div className="container">
        {/* Top Header */}
        <div style={{ maxWidth: '800px', margin: '0 auto 60px', textAlign: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            About Kallingal Rental Cars
          </span>
          <h1 style={{ fontSize: '2.8rem', fontWeight: 900, color: '#ffffff', marginTop: '6px' }}>
            Redefining Luxury & Everyday Car Rental
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '1.05rem', lineHeight: '1.7', marginTop: '16px' }}>
            Born from a passion for automotive excellence and seamless customer experience, Kallingal Rental Cars provides a premium vehicle rental platform across major hubs.
          </p>
        </div>

        {/* Story Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '30px',
            marginBottom: '60px',
          }}
        >
          <div className="glass-card" style={{ padding: '36px' }}>
            <Award size={36} color="#f59e0b" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginBottom: '12px' }}>
              Our Mission
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.7' }}>
              To provide uncompromised mobility solutions with dynamic pricing, transparent booking terms, and immaculately maintained fleet vehicles for corporate, leisure, and emergency travel.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '36px' }}>
            <ShieldCheck size={36} color="#10b981" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginBottom: '12px' }}>
              Quality Standard
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.7' }}>
              Every vehicle on our platform undergoes rigorous multi-point mechanical inspections, tire tread checks, and premium valeting prior to every rental departure.
            </p>
          </div>

          <div className="glass-card" style={{ padding: '36px' }}>
            <Users size={36} color="#3b82f6" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', marginBottom: '12px' }}>
              Client Trust
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: '1.7' }}>
              Thousands of business travelers, families, and car enthusiasts trust Kallingal Rental Cars for our 24/7 dedicated support and transparent zero hidden fee policy.
            </p>
          </div>
        </div>

        {/* Highlights banner */}
        <div
          className="glass-panel"
          style={{
            padding: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '24px',
          }}
        >
          <div>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff' }}>
              Looking for a dependable vehicle today?
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginTop: '4px' }}>
              Browse our dynamic real-time inventory and lock in your reservation now.
            </p>
          </div>

          <Link to="/cars" className="btn btn-primary btn-lg">
            Explore Vehicle Fleet <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default About;
