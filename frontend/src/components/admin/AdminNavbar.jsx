import React from 'react';
import { Menu, LogOut, Shield, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';

const AdminNavbar = ({ onToggleSidebar, title = 'Administration' }) => {
  const { admin, adminLogout } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    adminLogout();
    success('Admin session ended');
    navigate('/admin/login');
  };

  return (
    <header
      style={{
        height: '74px',
        backgroundColor: '#090d16',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 900,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <button
          onClick={onToggleSidebar}
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            color: '#ffffff',
            padding: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          className="admin-menu-toggle"
          aria-label="Toggle menu"
        >
          <Menu size={20} />
        </button>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff' }}>
          {title}
        </h2>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {/* Admin profile pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '6px 14px',
            backgroundColor: 'rgba(20, 30, 51, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '20px',
          }}
        >
          <div
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              backgroundColor: '#f59e0b',
              color: '#000000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 800,
              fontSize: '0.8rem',
            }}
          >
            {admin?.username?.charAt(0).toUpperCase() || 'A'}
          </div>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>
            {admin?.username || 'Administrator'}
          </span>
        </div>

        {/* Logout button */}
        <button
          onClick={handleLogout}
          className="btn btn-danger btn-sm"
          title="Logout from Admin"
          style={{ padding: '8px 12px' }}
        >
          <LogOut size={16} />
          <span className="admin-logout-text">Logout</span>
        </button>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          .admin-menu-toggle {
            display: none !important;
          }
        }
        @media (max-width: 600px) {
          .admin-logout-text {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};

export default AdminNavbar;
