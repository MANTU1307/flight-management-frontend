import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user, token, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ color: '#2563eb', fontWeight: 600 }}>Loading secure portal...</div>
      </div>
    );
  }


  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }


  if (requiredRole && user.role !== requiredRole) {
    return (
      <div style={{ maxWidth: '600px', margin: '4rem auto', textAlign: 'center', padding: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', color: '#ef4444', marginBottom: '0.5rem' }}>Access Denied</h2>
        <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
          You do not have permission to access the flight control management console.
        </p>
        <a href="/" className="btn btn-primary">Return to Flights Search</a>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;

