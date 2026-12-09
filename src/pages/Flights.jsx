import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { flightsApi } from '../api/flights';
import { bookingsApi } from '../api/bookings';
import { paymentsApi } from '../api/payments';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatTime, formatDate } from '../utils/format';
import { initiateRazorpayPayment } from '../utils/razorpay';
import Modal from '../components/Modal';
import Alert from '../components/Alert';
import {
  Search,
  Plane,
  Calendar,
  Clock,
  ArrowRight,
  Filter,
  CheckCircle,
  CreditCard,
  User,
  Phone
} from 'lucide-react';

const Flights = () => {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Search Filters
  const [filters, setFilters] = useState({
    from: '',
    to: '',
    date: '',
    airline: ''
  });

  // Booking Modal State
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [detailFlight, setDetailFlight] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingFormData, setBookingFormData] = useState({
    passengerName: '',
    passengerEmail: '',
    passengerPhone: '',
    seats: 1,
    seatClass: 'Economy'
  });
  const [processingPayment, setProcessingPayment] = useState(false);

  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const fetchFlights = async () => {
    try {
      setLoading(true);
      const data = await flightsApi.getAllFlights(filters);
      setFlights(data);
    } catch (err) {
      setError('Failed to fetch flights. ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlights();
  }, []);

  useEffect(() => {
    setBookingFormData((prev) => ({
      ...prev,
      passengerName: user?.name || '',
      passengerEmail: user?.email || ''
    }));
  }, [user]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchFlights();
  };

  const handleClearSearch = () => {
    setFilters({ from: '', to: '', date: '', airline: '' });
    flightsApi.getAllFlights({}).then(setFlights);
  };

  const handleBookClick = (flight) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/' } } });
      return;
    }

    setSelectedFlight(flight);
    setBookingFormData({
      passengerName: user?.name || '',
      passengerEmail: user?.email || '',
      passengerPhone: user?.phone || '',
      seats: 1,
      seatClass: 'Economy'
    });
    setIsBookingModalOpen(true);
  };

  const handleConfirmAndPay = async (e) => {
    e.preventDefault();
    if (!selectedFlight) return;

    setProcessingPayment(true);
    setError('');

    const totalCost = selectedFlight.price * Number(bookingFormData.seats);

    try {
      // ✅ CORRECT FLOW:
      // Step 1 — Pehle booking create karo → bookingId milega
      let bookingId;
      try {
        const bookingResult = await bookingsApi.createBooking({
          flightId: selectedFlight.id,
          seatsBooked: Number(bookingFormData.seats)
        });
        bookingId = bookingResult.rawId || bookingResult.id;
      } catch (bookErr) {
        setError('Failed to create booking: ' + bookErr.message);
        setProcessingPayment(false);
        return;
      }

      // Step 2 — bookingId se Razorpay order create karo
      let order;
      try {
        order = await paymentsApi.createOrder(bookingId);
      } catch (payErr) {
        setError('Failed to create payment order: ' + payErr.message);
        setProcessingPayment(false);
        return;
      }

      const razorpayOrderId = order.razorpayOrderId || order.id;

      // Step 3 — Razorpay Checkout open karo
      await initiateRazorpayPayment({
        amount: totalCost,
        orderId: razorpayOrderId,
        customerName: bookingFormData.passengerName,
        customerEmail: bookingFormData.passengerEmail,
        customerPhone: bookingFormData.passengerPhone,
        flightInfo: `${selectedFlight.flightNumber} (${selectedFlight.from} → ${selectedFlight.to})`,
        onSuccess: async (rzpResponse) => {
          try {
            // Step 4 — Payment verify karo → booking CONFIRMED ho jayegi backend mein
            await paymentsApi.verifyPayment(rzpResponse);

            setIsBookingModalOpen(false);
            setSuccessMsg(
              `🎉 Booking Confirmed! Booking #${bookingId} confirmed. Check My Bookings for details.`
            );
            // Refresh flight list to reflect updated seat availability
            fetchFlights();
          } catch (err) {
            setError('Payment succeeded but verification failed: ' + err.message);
          } finally {
            setProcessingPayment(false);
          }
        },
        onFailure: (err) => {
          setError('Payment Failed or was cancelled. ' + (err.message || ''));
          setProcessingPayment(false);
        }
      });
    } catch (err) {
      setError('Unable to initialize payment: ' + err.message);
      setProcessingPayment(false);
    }
  };

  return (
    <div>
      {/* Hero Search Section */}
      <div
        style={{
          background:
            'linear-gradient(90deg, rgba(15, 23, 42, 0.85) 0%, rgba(15, 23, 42, 0.45) 55%, rgba(15, 23, 42, 0.20) 100%), url("https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=1600") center/cover no-repeat',
          borderRadius: '16px',
          padding: '2.5rem 2rem',
          color: '#ffffff',
          marginBottom: '2rem',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
        }}
      >
        <div style={{ maxWidth: '700px', marginBottom: '1.75rem' }}>
          <span
            style={{
              backgroundColor: 'rgba(56, 189, 248, 0.2)',
              color: '#38bdf8',
              padding: '0.25rem 0.75rem',
              borderRadius: '9999px',
              fontSize: '0.75rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}
          >
            Real-time Flight Engine
          </span>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, marginTop: '0.75rem', lineHeight: 1.2 }}>
            Search & Book Seamless Domestic & International <span style={{ color: '#38bdf8' }}>Flights</span>
          </h1>
          <p style={{ color: '#94a3b8', marginTop: '0.5rem', fontSize: '0.95rem' }}>
            Instant seat confirmation with secure Razorpay payment gateway integration
          </p>
        </div>

        {/* Search Bar Form */}
        <form
          onSubmit={handleSearch}
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            padding: '1.25rem',
            color: '#0f172a',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem',
            alignItems: 'end'
          }}
        >
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', display: 'block', marginBottom: '0.35rem' }}>
              DEPARTURE AIRPORT / CITY
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. DEL or Delhi"
              value={filters.from}
              onChange={(e) => setFilters({ ...filters, from: e.target.value })}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', display: 'block', marginBottom: '0.35rem' }}>
              ARRIVAL AIRPORT / CITY
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. BOM or Mumbai"
              value={filters.to}
              onChange={(e) => setFilters({ ...filters, to: e.target.value })}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b', display: 'block', marginBottom: '0.35rem' }}>
              TRAVEL DATE
            </label>
            <input
              type="date"
              className="form-control"
              value={filters.date}
              onChange={(e) => setFilters({ ...filters, date: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              <Search size={16} />
              Search
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleClearSearch}
              title="Reset Search"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Notifications */}
      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {successMsg && <Alert type="success" message={successMsg} onClose={() => setSuccessMsg('')} />}

      {/* Flight Results Header */}
      {/* Popular Destinations */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem' }}>
          Popular Destinations
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '1rem'
          }}
        >
          {[
            { city: 'Delhi', tag: 'Capital Heritage', price: '₹3,500', img: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=500' },
            { city: 'Mumbai', tag: 'City of Dreams', price: '₹4,200', img: 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?w=500' },
            { city: 'Kolkata', tag: 'Cultural Hub', price: '₹3,500', img: 'https://images.unsplash.com/photo-1558431382-27e303142255?w=500' },
            { city: 'Bangalore', tag: 'Garden City', price: '₹4,800', img: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=500' }
          ].map((dest) => (
            <div
              key={dest.city}
              onClick={() => setSearchParams((prev) => ({ ...prev, to: dest.city }))}
              style={{
                position: 'relative',
                borderRadius: '14px',
                overflow: 'hidden',
                height: '150px',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = 'translateY(-4px)')}
              onMouseLeave={(e) => (e.currentTarget.style.transform = 'translateY(0)')}
            >
              <img
                src={dest.img}
                alt={dest.city}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(15,23,42,0.85) 10%, transparent 70%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: '0.9rem'
                }}
              >
                <div style={{ color: '#fff', fontWeight: 700, fontSize: '1.05rem' }}>{dest.city}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: '#cbd5e1' }}>
                  <span>{dest.tag}</span>
                  <span style={{ color: '#38bdf8', fontWeight: 700 }}>From {dest.price}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Why Choose AeroGlide */}
      <div
        style={{
          background: '#f8fafc',
          borderRadius: '16px',
          padding: '2rem 1.5rem',
          marginBottom: '2rem',
          border: '1px solid #e2e8f0'
        }}
      >
        <h2 style={{ textAlign: 'center', fontSize: '1.35rem', fontWeight: 800, marginBottom: '1.5rem', color: '#0f172a' }}>
          Why Choose <span style={{ color: '#2563eb' }}>AeroGlide</span>?
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '1rem'
          }}
        >
          {[
            { icon: '✈️', title: 'Instant Booking', desc: 'Get confirmed tickets instantly' },
            { icon: '🛡️', title: 'Secure Payments', desc: 'Powered by Razorpay' },
            { icon: '🎧', title: '24/7 Support', desc: "We're here to help anytime" },
            { icon: '⚡', title: 'Best Prices', desc: 'Fly more, spend less' }
          ].map((item) => (
            <div
              key={item.title}
              style={{
                background: '#ffffff',
                borderRadius: '12px',
                padding: '1.25rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.9rem',
                border: '1px solid #e2e8f0',
                boxShadow: '0 2px 8px rgba(15,23,42,0.04)'
              }}
            >
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '10px',
                  background: '#eff6ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.35rem',
                  flexShrink: 0
                }}
              >
                {item.icon}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>{item.title}</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Flight Routes (ixigo style) */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', color: '#0f172a' }}>
          Popular Flight Routes
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
            gap: '0.85rem'
          }}
        >
          {[
            { city: 'Mumbai', code: 'BOM', routes: 'Goa • Delhi • Bangalore • Kolkata', img: 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?w=200' },
            { city: 'Delhi', code: 'DEL', routes: 'Mumbai • Goa • Bangalore • Dubai', img: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=200' },
            { city: 'Kolkata', code: 'CCU', routes: 'Mumbai • Delhi • Bangalore • Port Blair', img: 'https://images.unsplash.com/photo-1558431382-27e303142255?w=200' },
            { city: 'Bangalore', code: 'BLR', routes: 'Mumbai • Delhi • Goa • Kolkata', img: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=200' },
            { city: 'Goa', code: 'GOI', routes: 'Mumbai • Delhi • Bangalore • Hyderabad', img: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=200' },
            { city: 'Hyderabad', code: 'HYD', routes: 'Mumbai • Goa • Bangalore • Delhi', img: 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?w=200' }
          ].map((route) => (
            <div
              key={route.city}
              onClick={() => {
                setFilters((prev) => ({ ...prev, from: route.code, to: '' }));
                document.getElementById('available-flights-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
                background: 'rgba(255, 255, 255, 0.94)',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                padding: '0.75rem',
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(15,23,42,0.04)',
                transition: 'transform 0.15s, border-color 0.15s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.borderColor = '#2563eb';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = '#e2e8f0';
              }}
            >
              <img
                src={route.img}
                alt={route.city}
                style={{ width: '52px', height: '52px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }}
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a' }}>{route.city} Flights</div>
                <div style={{ fontSize: '0.78rem', color: '#2563eb', marginTop: '0.15rem' }}>To: {route.routes}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Popular Domestic Airlines */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.85rem', color: '#0f172a' }}>
          Popular Domestic Airlines
        </h2>
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.94)',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '1rem 1.25rem',
            display: 'flex',
            justifyContent: 'space-around',
            flexWrap: 'wrap',
            gap: '1rem'
          }}
        >
          {[
            { name: 'IndiGo', color: '#1e3a8a' },
            { name: 'Air India', color: '#dc2626' },
            { name: 'Air India Express', color: '#ea580c' },
            { name: 'SpiceJet', color: '#b91c1c' },
            { name: 'Vistara', color: '#6b21a8' },
            { name: 'Akasa Air', color: '#f97316' }
          ].map((airline) => (
            <div
              key={airline.name}
              onClick={() => {
                setFilters((prev) => ({ ...prev, airline: airline.name }));
                document.getElementById('available-flights-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.35rem',
                cursor: 'pointer',
                padding: '0.35rem 0.75rem',
                borderRadius: '8px'
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '8px',
                  background: airline.color,
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.9rem'
                }}
              >
                ✈️
              </div>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#2563eb' }}>{airline.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        id="available-flights-section"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem'
        }}
      >
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
          Available Scheduled Flights ({flights.length})
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.875rem' }}>
          <Filter size={16} />
          <span>Showing verified live schedules</span>
        </div>
      </div>

      {/* Flights List Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem 0', color: '#64748b' }}>
          Searching active flight routes...
        </div>
      ) : flights.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <Plane size={48} color="#94a3b8" style={{ marginBottom: '1rem' }} />
          <h3>No Flights Found</h3>
          <p style={{ color: '#64748b', marginTop: '0.5rem' }}>
            Try adjusting your search criteria or resetting filters to view all available flights.
          </p>
          <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={handleClearSearch}>
            View All Flights
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))',
            gap: '1rem'
          }}
        >
          {flights.map((flight) => (
            <div
              key={flight.id}
              className="card"
              onClick={() => setDetailFlight(flight)}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                alignItems: 'center',
                gap: '1.25rem',
                borderLeft: '4px solid #2563eb',
                cursor: 'pointer',
                background: 'rgba(255, 255, 255, 0.92)',
                backdropFilter: 'blur(8px)',
                transition: 'transform 0.2s, box-shadow 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = '0 12px 24px rgba(15,23,42,0.12)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '';
              }}
            >
              {/* Airline Info */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div
                  style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '10px',
                    backgroundColor: '#eff6ff',
                    fontSize: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {flight.airlineLogo || '✈️'}
                </div>
                <div>
                  <h4 style={{ fontWeight: 700, fontSize: '1rem' }}>{flight.airline}</h4>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.2rem' }}>
                    <span className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>
                      {flight.flightNumber}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>{flight.aircraft}</span>
                  </div>
                </div>
              </div>

              {/* Schedule and Route */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                    {formatTime(flight.departureTime)}
                  </div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e3a8a' }}>
                    {flight.from}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {formatDate(flight.departureTime)}
                  </div>
                </div>

                <div style={{ textAlign: 'center', flex: 1 }}>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600 }}>
                    {flight.duration}
                  </span>
                  <div
                    style={{
                      height: '2px',
                      backgroundColor: '#cbd5e1',
                      position: 'relative',
                      margin: '0.35rem 0'
                    }}
                  >
                    <Plane
                      size={14}
                      color="#2563eb"
                      style={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%) rotate(90deg)'
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 600 }}>Non-stop</span>
                </div>

                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                    {formatTime(flight.arrivalTime)}
                  </div>
                  <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#1e3a8a' }}>
                    {flight.to}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                    {formatDate(flight.arrivalTime)}
                  </div>
                </div>
              </div>

              {/* Availability & Status */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span
                    className={`badge ${
                      flight.seatsAvailable <= 10 ? 'badge-danger' : 'badge-success'
                    }`}
                  >
                    {flight.seatsAvailable} Seats Left
                  </span>
                  <span className="badge badge-primary">{flight.status}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>
                  Gate: <strong>{flight.gate}</strong>
                </div>
              </div>

              {/* Price & Action */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Starting at</span>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#2563eb' }}>
                    {formatCurrency(flight.price)}
                  </div>
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => handleBookClick(flight)}
                  disabled={flight.seatsAvailable <= 0}
                  style={{ width: '100%' }}
                >
                  {flight.seatsAvailable <= 0 ? 'Sold Out' : 'Book Ticket ⚡'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Checkout Modal */}
      <Modal
        isOpen={isBookingModalOpen}
        onClose={() => !processingPayment && setIsBookingModalOpen(false)}
        title="Confirm Passenger & Flight Details"
      >
        {selectedFlight && (
          <form onSubmit={handleConfirmAndPay}>
            {/* Flight Summary Box */}
            <div
              style={{
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '10px',
                padding: '1rem',
                marginBottom: '1.25rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <strong style={{ color: '#1e3a8a' }}>
                  {selectedFlight.airline} ({selectedFlight.flightNumber})
                </strong>
                <span className="badge badge-primary">{selectedFlight.aircraft}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
                <span>{selectedFlight.from} ({selectedFlight.fromCity})</span>
                <ArrowRight size={14} />
                <span>{selectedFlight.to} ({selectedFlight.toCity})</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.35rem' }}>
                Departure: {formatDate(selectedFlight.departureTime)} at {formatTime(selectedFlight.departureTime)}
              </div>
            </div>

            {/* Passenger Information */}
            <div className="form-group">
              <label className="form-label">Passenger Name</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  className="form-control"
                  value={bookingFormData.passengerName}
                  onChange={(e) =>
                    setBookingFormData({ ...bookingFormData, passengerName: e.target.value })
                  }
                  required
                  style={{ paddingLeft: '2.25rem' }}
                />
                <User
                  size={16}
                  style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Contact Phone</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="tel"
                    className="form-control"
                    value={bookingFormData.passengerPhone}
                    onChange={(e) =>
                      setBookingFormData({ ...bookingFormData, passengerPhone: e.target.value })
                    }
                    required
                    style={{ paddingLeft: '2.25rem' }}
                  />
                  <Phone
                    size={16}
                    style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Number of Passengers</label>
                <select
                  className="form-control"
                  value={bookingFormData.seats}
                  onChange={(e) =>
                    setBookingFormData({ ...bookingFormData, seats: Number(e.target.value) })
                  }
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>
                      {num} {num === 1 ? 'Seat' : 'Seats'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Pricing Summary */}
            <div
              style={{
                borderTop: '1px solid #e2e8f0',
                paddingTop: '1rem',
                marginTop: '1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <span style={{ fontSize: '0.875rem', color: '#64748b' }}>Total Fare:</span>
                <div style={{ fontSize: '1.375rem', fontWeight: 800, color: '#2563eb' }}>
                  {formatCurrency(selectedFlight.price * bookingFormData.seats)}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={processingPayment}
                style={{ minWidth: '180px' }}
              >
                <CreditCard size={18} />
                {processingPayment ? 'Processing Gateway...' : 'Pay with Razorpay'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Full Airline Flight Details Modal */}
      <Modal
        isOpen={!!detailFlight}
        onClose={() => setDetailFlight(null)}
        title={detailFlight ? `${detailFlight.airline} (${detailFlight.flightNumber})` : 'Flight Details'}
      >
        {detailFlight && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ background: '#eff6ff', borderRadius: '10px', padding: '1rem', border: '1px solid #bfdbfe' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                    {detailFlight.from} → {detailFlight.to}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#475569', marginTop: '0.2rem' }}>
                    {formatDate(detailFlight.departureTime)} • {formatTime(detailFlight.departureTime)} - {formatTime(detailFlight.arrivalTime)} ({detailFlight.duration})
                  </div>
                </div>
                <span className="badge badge-success">{detailFlight.status}</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', fontSize: '0.875rem' }}>
              <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Aircraft</div>
                <div style={{ fontWeight: 700 }}>{detailFlight.aircraft || 'Airbus A320neo'}</div>
              </div>
              <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Terminal & Gate</div>
                <div style={{ fontWeight: 700 }}>{detailFlight.gate || 'T1-04'}</div>
              </div>
              <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Baggage Allowance</div>
                <div style={{ fontWeight: 700 }}>15 kg Check-in + 7 kg Cabin</div>
              </div>
              <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>In-Flight Meal</div>
                <div style={{ fontWeight: 700 }}>Complimentary Snacks</div>
              </div>
              <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Seats Available</div>
                <div style={{ fontWeight: 700, color: '#10b981' }}>{detailFlight.seatsAvailable} Seats Left</div>
              </div>
              <div style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ color: '#64748b', fontSize: '0.75rem' }}>Cancellation</div>
                <div style={{ fontWeight: 700 }}>Free within 24 hrs</div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #e2e8f0', paddingTop: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Fare per passenger</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#2563eb' }}>{formatCurrency(detailFlight.price)}</div>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => {
                  const f = detailFlight;
                  setDetailFlight(null);
                  openBookingModal(f);
                }}
              >
                Book This Flight →
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Flights;

