import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Car, User, LogOut, Calendar, Shield, Menu, X, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const Navbar = () => {
  const { user, isAuthenticated, logout, admin, isAdminAuthenticated } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    success('Logged out successfully');
    navigate('/');
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        backgroundColor: isScrolled ? 'rgba(9, 13, 22, 0.95)' : 'rgba(9, 13, 22, 0.8)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: isScrolled ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid rgba(255, 255, 255, 0.05)',
        transition: 'all 0.3s ease',
      }}
    >
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '80px' }}>
        {/* Brand Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 15px rgba(245, 158, 11, 0.35)',
            }}
          >
            <Car size={24} color="#000000" strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>
                KALLINGAL
              </span>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                CARS
              </span>
            </div>
            <p style={{ fontSize: '0.68rem', color: '#94a3b8', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Premium Rental Fleet
            </p>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav style={{ display: 'none', alignItems: 'center', gap: '32px' }} className="desktop-nav">
          <NavLink
            to="/"
            style={({ isActive }) => ({
              fontSize: '0.95rem',
              fontWeight: 600,
              color: isActive ? '#f59e0b' : '#94a3b8',
              transition: 'color 0.2s ease',
            })}
          >
            Home
          </NavLink>
          <NavLink
            to="/cars"
            style={({ isActive }) => ({
              fontSize: '0.95rem',
              fontWeight: 600,
              color: isActive ? '#f59e0b' : '#94a3b8',
              transition: 'color 0.2s ease',
            })}
          >
            Browse Fleet
          </NavLink>
          <NavLink
            to="/about"
            style={({ isActive }) => ({
              fontSize: '0.95rem',
              fontWeight: 600,
              color: isActive ? '#f59e0b' : '#94a3b8',
              transition: 'color 0.2s ease',
            })}
          >
            About Us
          </NavLink>
          <NavLink
            to="/contact"
            style={({ isActive }) => ({
              fontSize: '0.95rem',
              fontWeight: 600,
              color: isActive ? '#f59e0b' : '#94a3b8',
              transition: 'color 0.2s ease',
            })}
          >
            Contact
          </NavLink>
        </nav>

        {/* Right Actions & User Menu */}
        <div style={{ display: 'none', alignItems: 'center', gap: '16px' }} className="desktop-actions">
          {/* Admin link shortcut */}
          <Link
            to={isAdminAuthenticated ? '/admin/dashboard' : '/admin/login'}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              fontSize: '0.8rem',
              fontWeight: 600,
              color: '#94a3b8',
            }}
          >
            <Shield size={14} color="#f59e0b" />
            <span>Admin</span>
          </Link>

          {isAuthenticated ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '8px 16px',
                  backgroundColor: 'rgba(20, 30, 51, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '12px',
                  color: '#ffffff',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    backgroundColor: '#f59e0b',
                    color: '#000000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <span>{user?.name?.split(' ')[0]}</span>
                <ChevronDown size={16} color="#94a3b8" />
              </button>

              {userDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    right: 0,
                    width: '210px',
                    backgroundColor: '#0f172a',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '12px',
                    boxShadow: '0 12px 30px rgba(0,0,0,0.6)',
                    padding: '8px',
                    zIndex: 100,
                    animation: 'fadeIn 0.2s ease',
                  }}
                >
                  <div style={{ padding: '8px 12px', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '6px' }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff' }}>{user?.name}</p>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      color: '#94a3b8',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#ffffff'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#94a3b8'; }}
                  >
                    <User size={16} />
                    <span>My Profile</span>
                  </Link>
                  <Link
                    to="/my-bookings"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      color: '#94a3b8',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#ffffff'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#94a3b8'; }}
                  >
                    <Calendar size={16} />
                    <span>My Bookings</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      color: '#ef4444',
                      background: 'transparent',
                      border: 'none',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'transparent',
            border: 'none',
            color: '#ffffff',
            cursor: 'pointer',
            padding: '8px',
          }}
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={26} color="#f59e0b" /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: '#090d16',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '24px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            animation: 'fadeIn 0.25s ease',
          }}
          className="mobile-drawer"
        >
          <NavLink
            to="/"
            style={({ isActive }) => ({
              fontSize: '1.05rem',
              fontWeight: 600,
              color: isActive ? '#f59e0b' : '#94a3b8',
              padding: '8px 0',
            })}
          >
            Home
          </NavLink>
          <NavLink
            to="/cars"
            style={({ isActive }) => ({
              fontSize: '1.05rem',
              fontWeight: 600,
              color: isActive ? '#f59e0b' : '#94a3b8',
              padding: '8px 0',
            })}
          >
            Browse Fleet
          </NavLink>
          <NavLink
            to="/about"
            style={({ isActive }) => ({
              fontSize: '1.05rem',
              fontWeight: 600,
              color: isActive ? '#f59e0b' : '#94a3b8',
              padding: '8px 0',
            })}
          >
            About Us
          </NavLink>
          <NavLink
            to="/contact"
            style={({ isActive }) => ({
              fontSize: '1.05rem',
              fontWeight: 600,
              color: isActive ? '#f59e0b' : '#94a3b8',
              padding: '8px 0',
            })}
          >
            Contact
          </NavLink>

          <hr style={{ borderColor: 'rgba(255, 255, 255, 0.08)', margin: '8px 0' }} />

          {isAuthenticated ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#ffffff' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: '#f59e0b',
                    color: '#000000',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{user?.name}</p>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{user?.email}</p>
                </div>
              </div>
              <Link to="/profile" className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'flex-start' }}>
                <User size={16} /> Profile
              </Link>
              <Link to="/my-bookings" className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'flex-start' }}>
                <Calendar size={16} /> My Bookings
              </Link>
              <button onClick={handleLogout} className="btn btn-danger btn-sm" style={{ width: '100%', justifyContent: 'flex-start' }}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '12px' }}>
              <Link to="/login" className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                Register
              </Link>
            </div>
          )}

          <Link
            to={isAdminAuthenticated ? '/admin/dashboard' : '/admin/login'}
            className="btn btn-outline btn-sm"
            style={{ width: '100%', marginTop: '8px' }}
          >
            <Shield size={16} color="#f59e0b" /> Admin Portal
          </Link>
        </div>
      )}

      {/* Media query styling for responsive nav */}
      <style>{`
        @media (min-width: 900px) {
          .desktop-nav { display: flex !important; }
          .desktop-actions { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
          .mobile-drawer { display: none !important; }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
