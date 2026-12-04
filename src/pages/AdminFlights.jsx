import React, { useState, useEffect } from 'react';
import { flightsApi } from '../api/flights';
import { formatCurrency, formatDateTime } from '../utils/format';
import Modal from '../components/Modal';
import Alert from '../components/Alert';
import { Plus, Edit2, Trash2, Plane, Clock, ShieldCheck } from 'lucide-react';

const AdminFlights = () => {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFlight, setEditingFlight] = useState(null);
  const [formData, setFormData] = useState({
    flightNumber: '',
    airline: '',
    airlineLogo: '✈️',
    from: '',
    fromCity: '',
    to: '',
    toCity: '',
    departureTime: '',
    arrivalTime: '',
    duration: '',
    price: '',
    totalSeats: 180,
    status: 'Scheduled',
    aircraft: 'Airbus A320neo',
    gate: 'T1-01'
  });

  const fetchFlights = async () => {
    try {
      setLoading(true);
      const data = await flightsApi.getAllFlights();
      setFlights(data);
    } catch (err) {
      setError('Failed to fetch flights: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFlights();
  }, []);

  const handleOpenAddModal = () => {
    setEditingFlight(null);
    setFormData({
      flightNumber: '',
      airline: '',
      airlineLogo: '✈️',
      from: '',
      fromCity: '',
      to: '',
      toCity: '',
      departureTime: '',
      arrivalTime: '',
      duration: '2h 15m',
      price: '',
      totalSeats: 180,
      status: 'Scheduled',
      aircraft: 'Airbus A320neo',
      gate: 'T1-01'
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (flight) => {
    setEditingFlight(flight);
    setFormData({
      flightNumber: flight.flightNumber,
      airline: flight.airline,
      airlineLogo: flight.airlineLogo || '✈️',
      from: flight.from,
      fromCity: flight.fromCity,
      to: flight.to,
      toCity: flight.toCity,
      departureTime: flight.departureTime,
      arrivalTime: flight.arrivalTime,
      duration: flight.duration,
      price: flight.price,
      totalSeats: flight.totalSeats,
      status: flight.status,
      aircraft: flight.aircraft,
      gate: flight.gate
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      if (editingFlight) {
        await flightsApi.updateFlight(editingFlight.id, formData);
        setSuccess(`Flight ${formData.flightNumber} updated successfully.`);
      } else {
        await flightsApi.createFlight(formData);
        setSuccess(`New flight schedule ${formData.flightNumber} added to registry.`);
      }
      setIsModalOpen(false);
      fetchFlights();
    } catch (err) {
      setError(err.message || 'Operation failed');
    }
  };

  const handleDelete = async (id, flightNumber) => {
    if (!window.confirm(`Are you sure you want to remove flight ${flightNumber}?`)) return;

    try {
      await flightsApi.deleteFlight(id);
      setSuccess(`Flight ${flightNumber} removed.`);
      fetchFlights();
    } catch (err) {
      setError('Failed to delete flight: ' + err.message);
    }
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.75rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>Flight Operations Control</h1>
          <p style={{ color: '#64748b' }}>
            Schedule new routes, update timings, aircraft types, gates, and seat pricing
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={18} />
          Schedule New Flight
        </button>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      {/* Flights Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Flight & Airline</th>
              <th>Sector (Route)</th>
              <th>Departure / Arrival</th>
              <th>Seats & Gate</th>
              <th>Fare</th>
              <th>Status</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                  Loading fleet data...
                </td>
              </tr>
            ) : flights.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>
                  No flights currently scheduled.
                </td>
              </tr>
            ) : (
              flights.map((flight) => (
                <tr key={flight.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      <span style={{ fontSize: '1.25rem' }}>{flight.airlineLogo || '✈️'}</span>
                      <div>
                        <strong>{flight.flightNumber}</strong>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {flight.airline} • {flight.aircraft}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {flight.from} ➔ {flight.to}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {flight.duration} (Non-stop)
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.8125rem' }}>
                      Dep: {formatDateTime(flight.departureTime)}
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: '#64748b' }}>
                      Arr: {formatDateTime(flight.arrivalTime)}
                    </div>
                  </td>
                  <td>
                    <div>
                      {flight.seatsAvailable} / {flight.totalSeats} seats
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      Gate: {flight.gate}
                    </div>
                  </td>
                  <td>
                    <strong style={{ color: '#2563eb' }}>{formatCurrency(flight.price)}</strong>
                  </td>
                  <td>
                    <span className="badge badge-primary">{flight.status}</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => handleOpenEditModal(flight)}
                        title="Edit Flight"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(flight.id, flight.flightNumber)}
                        title="Delete Flight"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Flight Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingFlight ? `Edit Flight ${editingFlight.flightNumber}` : 'Schedule New Flight'}
        maxWidth="650px"
      >
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Flight Number</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. AI-505"
                value={formData.flightNumber}
                onChange={(e) => setFormData({ ...formData, flightNumber: e.target.value.toUpperCase() })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Airline Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Air India"
                value={formData.airline}
                onChange={(e) => setFormData({ ...formData, airline: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">From (IATA Code)</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. DEL"
                maxLength={3}
                value={formData.from}
                onChange={(e) => setFormData({ ...formData, from: e.target.value.toUpperCase() })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">To (IATA Code)</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. BOM"
                maxLength={3}
                value={formData.to}
                onChange={(e) => setFormData({ ...formData, to: e.target.value.toUpperCase() })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">From City Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="New Delhi"
                value={formData.fromCity}
                onChange={(e) => setFormData({ ...formData, fromCity: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">To City Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Mumbai"
                value={formData.toCity}
                onChange={(e) => setFormData({ ...formData, toCity: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Departure Date & Time</label>
              <input
                type="datetime-local"
                className="form-control"
                value={formData.departureTime}
                onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Arrival Date & Time</label>
              <input
                type="datetime-local"
                className="form-control"
                value={formData.arrivalTime}
                onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Fare (INR)</label>
              <input
                type="number"
                className="form-control"
                placeholder="4500"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Total Seats</label>
              <input
                type="number"
                className="form-control"
                value={formData.totalSeats}
                onChange={(e) => setFormData({ ...formData, totalSeats: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Gate</label>
              <input
                type="text"
                className="form-control"
                placeholder="T3-12A"
                value={formData.gate}
                onChange={(e) => setFormData({ ...formData, gate: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Aircraft Model</label>
              <input
                type="text"
                className="form-control"
                placeholder="Airbus A320neo"
                value={formData.aircraft}
                onChange={(e) => setFormData({ ...formData, aircraft: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Schedule Status</label>
              <select
                className="form-control"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="Scheduled">Scheduled</option>
                <option value="On Time">On Time</option>
                <option value="Delayed">Delayed</option>
                <option value="Filling Fast">Filling Fast</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {editingFlight ? 'Save Changes' : 'Publish Flight'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminFlights;

