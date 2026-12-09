import React, { useState, useEffect } from 'react';
import { bookingsApi } from '../api/bookings';
import { paymentsApi } from '../api/payments';
import { initiateRazorpayPayment } from '../utils/razorpay';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDateTime, formatDate, formatTime } from '../utils/format';
import Alert from '../components/Alert';
import { Ticket, Plane, Calendar, MapPin, XCircle, Download, CheckCircle2 } from 'lucide-react';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { user } = useAuth();

  const handleCompletePayment = async (booking) => {
    try {
      setError('');
      const numericId = String(booking.id).replace(/\D/g, '');
      const order = await paymentsApi.createOrder({ bookingId: Number(numericId) });
      const razorpayOrderId = order.razorpayOrderId || order.id;

      await initiateRazorpayPayment({
        amount: booking.totalAmount,
        orderId: razorpayOrderId,
        customerName: booking.passengerName || user?.name,
        customerEmail: user?.email,
        customerPhone: booking.passengerPhone,
        flightInfo: `${booking.flightNumber} (${booking.from} → ${booking.to})`,
        onSuccess: async (rzpResponse) => {
          try {
            await paymentsApi.verifyPayment(rzpResponse);
            setSuccess(`Payment completed! Booking ${booking.id} is now CONFIRMED.`);
            fetchBookings();
          } catch (err) {
            setError('Payment verification failed: ' + err.message);
          }
        },
        onFailure: (err) => setError('Payment cancelled or failed: ' + (err.message || ''))
      });
    } catch (err) {
      setError('Unable to start payment: ' + err.message);
    }
  };

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const data = await bookingsApi.getMyBookings(user?.email);
      setBookings(data);
    } catch (err) {
      setError('Unable to load bookings: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const handleCancelBooking = async (bookingId) => {
    const confirmCancel = window.confirm(
      'Are you sure you want to cancel this ticket? Refund will be initiated to original payment source.'
    );
    if (!confirmCancel) return;

    try {
      await bookingsApi.cancelBooking(bookingId);
      setSuccess(`Booking ${bookingId} has been cancelled successfully.`);
      fetchBookings();
    } catch (err) {
      setError('Failed to cancel booking: ' + err.message);
    }
  };

  const handlePrintTicket = (booking) => {
    window.print();
  };

  return (
    <div>
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>My Booked Flights & Boarding Passes</h1>
        <p style={{ color: '#64748b' }}>
          Access your e-tickets, review itineraries, or manage flight cancellations
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: '#64748b' }}>
          Loading your travel itineraries...
        </div>
      ) : bookings.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
          <Ticket size={48} color="#94a3b8" style={{ marginBottom: '1rem' }} />
          <h3>No Flight Bookings Yet</h3>
          <p style={{ color: '#64748b', marginTop: '0.5rem', marginBottom: '1.25rem' }}>
            You haven't booked any flights with AeroGlide yet. Explore our top domestic & international destinations.
          </p>
          <a href="/" className="btn btn-primary">Search & Book Flights</a>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {bookings.map((booking) => {
            const isCancelled = booking.bookingStatus === 'CANCELLED';

            return (
              <div
                key={booking.id}
                className="card"
                style={{
                  borderLeft: `6px solid ${isCancelled ? '#ef4444' : '#10b981'}`,
                  padding: '1.5rem',
                  position: 'relative'
                }}
              >
                {/* Header row */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px dashed #e2e8f0',
                    paddingBottom: '1rem',
                    marginBottom: '1rem',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div
                      style={{
                        padding: '0.5rem 0.75rem',
                        backgroundColor: '#eff6ff',
                        borderRadius: '8px',
                        fontWeight: 700,
                        color: '#1e40af',
                        fontSize: '0.875rem'
                      }}
                    >
                      PNR: {booking.id}
                    </div>
                    <span style={{ fontSize: '0.875rem', color: '#64748b' }}>
                      Booked on {formatDate(booking.bookingDate)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span
                      className={`badge ${
                        isCancelled ? 'badge-danger' : 'badge-success'
                      }`}
                    >
                      {booking.bookingStatus}
                    </span>
                    <span className="badge badge-primary">
                      {booking.paymentStatus} via Razorpay
                    </span>
                  </div>
                </div>

                {/* Itinerary details */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1.25rem',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>FLIGHT DETAILS</span>
                    <div style={{ fontSize: '1.125rem', fontWeight: 700, color: '#0f172a', marginTop: '0.2rem' }}>
                      {booking.airline} ({booking.flightNumber})
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#475569', marginTop: '0.2rem' }}>
                      Seats: <strong>{booking.seats?.join(', ')}</strong>
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>ROUTE</span>
                    <div style={{ fontSize: '1.125rem', fontWeight: 800, color: '#1e3a8a', marginTop: '0.2rem' }}>
                      {booking.from} ➔ {booking.to}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>
                      Departure: {formatTime(booking.departureTime)}
                    </div>
                  </div>

                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>PASSENGER</span>
                    <div style={{ fontSize: '1rem', fontWeight: 600, marginTop: '0.2rem' }}>
                      {booking.passengerName}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {booking.passengerPhone}
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>TOTAL PAID</span>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#2563eb' }}>
                      {formatCurrency(booking.totalAmount)}
                    </div>
                    <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>
                      Ref: {booking.paymentId}
                    </span>
                  </div>
                </div>

                {/* Actions row */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '0.75rem',
                    marginTop: '1.25rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid #f1f5f9'
                  }}
                >
                  {booking.bookingStatus === 'PENDING' && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => handleCompletePayment(booking)}
                    >
                      Pay Now
                    </button>
                  )}

                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => handlePrintTicket(booking)}
                  >
                    <Download size={14} />
                    Download Boarding Pass
                  </button>

                  {!isCancelled && (
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancelBooking(booking.id)}
                    >
                      <XCircle size={14} />
                      Cancel Ticket
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyBookings;

