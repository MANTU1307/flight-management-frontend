import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Plane, CalendarCheck, ShieldCheck, LogIn, UserPlus, LogOut, User, Menu } from 'lucide-react';

const Navbar = ({ onMenuClick }) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header
      style={{
        backgroundColor: '#0f172a',
        color: '#ffffff',
        borderBottom: '1px solid #1e293b',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0.875rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={onMenuClick}
            title="Open Menu"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.12)',
              color: '#fff',
              borderRadius: '8px',
              padding: '0.45rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Menu size={20} />
          </button>
        {/* Brand Logo */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            textDecoration: 'none',
            color: '#ffffff'
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              backgroundColor: '#2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Plane size={22} color="#ffffff" />
          </div>
          <div>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
              Aero<span style={{ color: '#38bdf8' }}>Glide</span>
            </span>
            <span
              style={{
                display: 'block',
                fontSize: '0.625rem',
                color: '#94a3b8',
                letterSpacing: '0.08em',
                textTransform: 'uppercase'
              }}
            >
              Flight Management System
            </span>
          </div>
        </Link>
        </div>

        {/* Navigation Links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.375rem',
              padding: '0.5rem 0.875rem',
              borderRadius: '6px',
              fontSize: '0.875rem',
              fontWeight: 500,
              color: isActive('/') ? '#38bdf8' : '#cbd5e1',
              backgroundColor: isActive('/') ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
              transition: 'all 0.2s'
            }}
          >
            <Plane size={16} />
            Flights
          </Link>

          {isAuthenticated && (
            <Link
              to="/my-bookings"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.375rem',
                padding: '0.5rem 0.875rem',
                borderRadius: '6px',
                fontSize: '0.875rem',
                fontWeight: 500,
                color: isActive('/my-bookings') ? '#38bdf8' : '#cbd5e1',
                backgroundColor: isActive('/my-bookings') ? 'rgba(56, 189, 248, 0.1)' : 'transparent',
                transition: 'all 0.2s'
              }}
            >
              <CalendarCheck size={16} />
              My Bookings
            </Link>
          )}

          {isAdmin && (
            <>
              <Link
                to="/admin/flights"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  padding: '0.5rem 0.875rem',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: isActive('/admin/flights') ? '#f59e0b' : '#fbbf24',
                  backgroundColor: isActive('/admin/flights') ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                  border: '1px solid rgba(245, 158, 11, 0.3)'
                }}
              >
                <ShieldCheck size={16} />
                Manage Flights
              </Link>
              <Link
                to="/admin/bookings"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.375rem',
                  padding: '0.5rem 0.875rem',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  color: isActive('/admin/bookings') ? '#f59e0b' : '#fbbf24',
                  backgroundColor: isActive('/admin/bookings') ? 'rgba(245, 158, 11, 0.15)' : 'transparent',
                  border: '1px solid rgba(245, 158, 11, 0.3)'
                }}
              >
                All Bookings
              </Link>
            </>
          )}
        </nav>

        {/* User Auth Info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{user?.name}</div>
                <div style={{ fontSize: '0.75rem', color: user?.role === 'ADMIN' ? '#f59e0b' : '#38bdf8' }}>
                  {user?.role === 'ADMIN' ? '🛡️ Administrator' : '✈️ Passenger'}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-outline btn-sm"
                style={{
                  color: '#f87171',
                  borderColor: '#ef4444',
                  backgroundColor: 'rgba(239, 68, 68, 0.1)'
                }}
                title="Sign Out"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-outline btn-sm" style={{ color: '#ffffff', borderColor: '#475569' }}>
                <LogIn size={16} />
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <UserPlus size={16} />
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;

