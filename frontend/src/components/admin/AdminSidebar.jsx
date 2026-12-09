import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  PlusCircle,
  FolderTree,
  CalendarCheck,
  Users,
  Star,
  Settings,
  ExternalLink,
  Shield,
  X,
} from 'lucide-react';

const AdminSidebar = ({ isOpen, onClose }) => {
  const navItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'All Cars', path: '/admin/cars', icon: Car },
    { label: 'Add Car', path: '/admin/add-car', icon: PlusCircle },
    { label: 'Categories', path: '/admin/categories', icon: FolderTree },
    { label: 'Bookings', path: '/admin/bookings', icon: CalendarCheck },
    { label: 'Users', path: '/admin/users', icon: Users },
    { label: 'Reviews', path: '/admin/reviews', icon: Star },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            zIndex: 998,
          }}
          className="admin-sidebar-backdrop"
          onClick={onClose}
        />
      )}

      <aside
        style={{
          width: '260px',
          backgroundColor: '#090d16',
          borderRight: '1px solid rgba(255, 255, 255, 0.08)',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 999,
          transition: 'transform 0.3s ease',
          transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        }}
        className="admin-sidebar"
      >
        {/* Top Logo */}
        <div
          style={{
            padding: '24px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Shield size={20} color="#000000" />
            </div>
            <div>
              <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.1rem', fontWeight: 800, color: '#ffffff' }}>
                KALLINGAL
              </span>
              <span style={{ fontSize: '0.7rem', display: 'block', color: '#f59e0b', fontWeight: 700, letterSpacing: '0.1em' }}>
                ADMIN CONSOLE
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              display: 'flex',
              padding: '4px',
            }}
            className="admin-sidebar-close-btn"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Items */}
        <div style={{ flex: 1, padding: '20px 12px', display: 'flex', flexDirection: 'column', gap: '6px', overflowY: 'auto' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: isActive ? '#000000' : '#94a3b8',
                  backgroundColor: isActive ? '#f59e0b' : 'transparent',
                  transition: 'all 0.2s ease',
                })}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Bottom Website Link */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
              backgroundColor: 'rgba(20, 30, 51, 0.6)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              fontSize: '0.85rem',
              color: '#94a3b8',
            }}
          >
            <span>View Public Site</span>
            <ExternalLink size={14} color="#f59e0b" />
          </Link>
        </div>
      </aside>

      <style>{`
        @media (min-width: 1024px) {
          .admin-sidebar {
            transform: translateX(0) !important;
          }
          .admin-sidebar-close-btn {
            display: none !important;
          }
          .admin-sidebar-backdrop {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
};

export default AdminSidebar;
