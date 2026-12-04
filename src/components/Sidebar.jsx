import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { X, Plane, Calendar, Shield, LogIn, UserPlus, LogOut, Sparkles } from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const location = useLocation();

  if (!isOpen) return null;

  const navItemStyle = (path) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    borderRadius: '10px',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '0.92rem',
    color: location.pathname === path ? '#fff' : '#cbd5e1',
    backgroundColor: location.pathname === path ? '#2563eb' : 'transparent',
    transition: 'all 0.2s'
  });

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.55)',
          backdropFilter: 'blur(3px)',
          zIndex: 999
        }}
      />

      {/* Drawer */}
      <aside
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          width: '280px',
          background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
          color: '#fff',
          zIndex: 1000,
          padding: '1.5rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '4px 0 24px rgba(0,0,0,0.35)'
        }}
      >
        <div>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', padding: '0 0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plane size={22} color="#3b82f6" />
              <span style={{ fontWeight: 800, fontSize: '1.15rem' }}>AeroGlide</span>
            </div>
            <button
              onClick={onClose}
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: 'none',
                color: '#fff',
                borderRadius: '8px',
                padding: '0.35rem',
                cursor: 'pointer',
                display: 'flex'
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* User Card */}
          {isAuthenticated && (
            <div
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
                padding: '0.9rem 1rem',
                marginBottom: '1.5rem'
              }}
            >
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Signed in as
              </div>
              <div style={{ fontWeight: 700, fontSize: '1rem', marginTop: '0.15rem' }}>
                {user?.name || user?.email}
              </div>
              <span
                style={{
                  display: 'inline-block',
                  marginTop: '0.35rem',
                  fontSize: '0.7rem',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  background: isAdmin ? 'rgba(245, 158, 11, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                  color: isAdmin ? '#fbbf24' : '#60a5fa',
                  fontWeight: 700
                }}
              >
                {isAdmin ? 'ADMIN' : 'PASSENGER'}
              </span>
            </div>
          )}

          {/* Nav Links */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <Link to="/" onClick={onClose} style={navItemStyle('/')}>
              <Plane size={18} /> Search Flights
            </Link>
            {isAuthenticated && (
              <Link to="/my-bookings" onClick={onClose} style={navItemStyle('/my-bookings')}>
                <Calendar size={18} /> My Bookings
              </Link>
            )}
            {isAdmin && (
              <>
                <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', padding: '0.75rem 1rem 0.25rem', fontWeight: 700 }}>
                  Admin Controls
                </div>
                <Link to="/admin/flights" onClick={onClose} style={navItemStyle('/admin/flights')}>
                  <Shield size={18} /> Manage Flights
                </Link>
                <Link to="/admin/bookings" onClick={onClose} style={navItemStyle('/admin/bookings')}>
                  <Calendar size={18} /> All Bookings
                </Link>
              </>
            )}
            {!isAuthenticated && (
              <>
                <Link to="/login" onClick={onClose} style={navItemStyle('/login')}>
                  <LogIn size={18} /> Login
                </Link>
                <Link to="/register" onClick={onClose} style={navItemStyle('/register')}>
                  <UserPlus size={18} /> Register
                </Link>
              </>
            )}
          </nav>
        </div>

        {/* Bottom */}
        <div>
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(37,99,235,0.25), rgba(59,130,246,0.1))',
              border: '1px solid rgba(59,130,246,0.3)',
              borderRadius: '12px',
              padding: '0.85rem',
              marginBottom: '1rem',
              fontSize: '0.8rem',
              color: '#cbd5e1'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: '#60a5fa', marginBottom: '0.25rem' }}>
              <Sparkles size={14} /> Instant Confirmation
            </div>
            Book any flight & get instant Razorpay receipt + email confirmation!
          </div>

          {isAuthenticated && (
            <button
              onClick={() => { logout(); onClose(); }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                padding: '0.7rem',
                borderRadius: '10px',
                border: '1px solid rgba(239,68,68,0.4)',
                background: 'rgba(239,68,68,0.12)',
                color: '#fca5a5',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              <LogOut size={16} /> Logout
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
