import React from 'react';
import { Link } from 'react-router-dom';
import { Car, Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div
      style={{
        minHeight: '75vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          backgroundColor: 'rgba(239, 68, 68, 0.12)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '20px',
        }}
      >
        <Car size={36} color="#ef4444" />
      </div>

      <h1 style={{ fontSize: '4rem', fontWeight: 900, color: '#f59e0b', marginBottom: '8px', fontFamily: 'Outfit, sans-serif' }}>
        404
      </h1>
      <h2 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
        Page Not Found
      </h2>
      <p style={{ color: '#94a3b8', maxWidth: '420px', marginBottom: '28px' }}>
        The page you are trying to access does not exist or has been relocated.
      </p>

      <Link to="/" className="btn btn-primary">
        <Home size={18} /> Return Home
      </Link>
    </div>
  );
};

export default NotFound;
