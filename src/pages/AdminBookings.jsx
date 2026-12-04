import React, { useState, useEffect } from 'react';
import { bookingsApi } from '../api/bookings';
import { formatCurrency, formatDateTime } from '../utils/format';
import Alert from '../components/Alert';
import { BookOpen, Search, Filter, ShieldCheck, CheckCircle } from 'lucide-react';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await bookingsApi.getAllBookings();
      setBookings(data);
    } catch (err) {
      setError('Failed to fetch bookings: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'ALL' || b.bookingStatus === statusFilter;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      String(b.id).toLowerCase().includes(term) ||
      b.passengerName?.toLowerCase().includes(term) ||
      b.passengerEmail?.toLowerCase().includes(term) ||
      b.flightNumber?.toLowerCase().includes(term) ||
      b.from?.toLowerCase().includes(term) ||
      b.to?.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const totalRevenue = bookings.reduce(
    (sum, b) => (b.bookingStatus !== 'CANCELLED' ? sum + Number(b.totalAmount || 0) : sum),
    0
  );

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Master Booking Registry</h1>
        <p style={{ color: '#64748b' }}>
          Real-time oversight of all issued passenger tickets, transaction logs, and PNR statuses
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {/* KPI Stats Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
          marginBottom: '1.75rem'
        }}
      >
        <div className="card">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
            TOTAL TICKETS ISSUED
          </span>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, marginTop: '0.25rem' }}>
            {bookings.length}
          </div>
        </div>

        <div className="card">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
            CONFIRMED ACTIVE BOOKINGS
          </span>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#10b981', marginTop: '0.25rem' }}>
            {bookings.filter((b) => b.bookingStatus === 'CONFIRMED').length}
          </div>
        </div>

        <div className="card">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
            CANCELLED BOOKINGS
          </span>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ef4444', marginTop: '0.25rem' }}>
            {bookings.filter((b) => b.bookingStatus === 'CANCELLED').length}
          </div>
        </div>

        <div className="card">
          <span style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 600 }}>
            COLLECTED TICKET REVENUE
          </span>
          <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#2563eb', marginTop: '0.25rem' }}>
            {formatCurrency(totalRevenue)}
          </div>
        </div>
      </div>

      {/* Search Input Bar */}
      <div
        style={{
          marginBottom: '1.25rem',
          display: 'flex',
          gap: '1rem',
          alignItems: 'center'
        }}
      >
        <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
          <input
            type="text"
            className="form-control"
            placeholder="Search PNR, Passenger, Email, Flight..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
          <Search
            size={18}
            style={{
              position: 'absolute',
              left: '0.75rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#94a3b8'
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {['ALL', 'CONFIRMED', 'PENDING', 'CANCELLED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: '999px',
                border: '1px solid',
                borderColor: statusFilter === st ? '#2563eb' : '#cbd5e1',
                backgroundColor: statusFilter === st ? '#2563eb' : '#fff',
                color: statusFilter === st ? '#fff' : '#475569',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              {st}
            </button>
          ))}
        </div>
        <span style={{ fontSize: '0.875rem', color: '#64748b' }}>
          Showing {filteredBookings.length} bookings
        </span>
      </div>

      {/* Bookings Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>PNR / Booking ID</th>
              <th>Passenger Details</th>
              <th>Flight & Route</th>
              <th>Seat(s)</th>
              <th>Amount & Payment</th>
              <th>Status</th>
              <th>Booking Time</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                  Loading reservations database...
                </td>
              </tr>
            ) : filteredBookings.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                  No reservations matched your query.
                </td>
              </tr>
            ) : (
              filteredBookings.map((b) => (
                <tr key={b.id}>
                  <td>
                    <span
                      style={{
                        padding: '0.25rem 0.5rem',
                        backgroundColor: '#eff6ff',
                        color: '#1e40af',
                        borderRadius: '6px',
                        fontWeight: 700,
                        fontSize: '0.8125rem'
                      }}
                    >
                      {b.id}
                    </span>
                  </td>
                  <td>
                    <strong>{b.passengerName}</strong>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {b.passengerEmail}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {b.passengerPhone}
                    </div>
                  </td>
                  <td>
                    <div>
                      <strong>{b.flightNumber}</strong> ({b.airline})
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#1e3a8a', fontWeight: 600 }}>
                      {b.from} ➔ {b.to}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-neutral">
                      {b.seats ? b.seats.join(', ') : 'Assigned'}
                    </span>
                  </td>
                  <td>
                    <strong style={{ color: '#2563eb' }}>
                      {formatCurrency(b.totalAmount)}
                    </strong>
                    <div style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 600 }}>
                      ✓ {b.paymentStatus}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        b.bookingStatus === 'CANCELLED' ? 'badge-danger' : 'badge-success'
                      }`}
                    >
                      {b.bookingStatus}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                    {formatDateTime(b.bookingDate)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminBookings;

