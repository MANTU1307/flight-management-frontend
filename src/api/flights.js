import api from './axios';

// Normalize backend flight format to UI format
const normalizeFlight = (flight) => {
  return {
    id: flight.id,
    flightNumber: flight.flightNumber,
    airline: flight.flightName || 'AeroGlide Airlines',
    airlineLogo: '✈️',
    from: flight.source,
    fromCity: flight.source,
    to: flight.destination,
    toCity: flight.destination,
    departureTime: `${flight.flightDate}T${flight.departureTime}`,
    arrivalTime: `${flight.flightDate}T${flight.arrivalTime}`,
    duration: '2h 15m',
    price: flight.price,
    seatsAvailable: flight.availableSeats ?? flight.totalSeats,
    totalSeats: flight.totalSeats,
    status: flight.status || 'ACTIVE',
    aircraft: 'Airbus A320neo',
    gate: 'T1-04'
  };
};

export const flightsApi = {
  // Get all flights
  getAllFlights: async (filters = {}) => {
    try {
      let url = '/flights';
      if (filters.from && filters.to && filters.date) {
        url = `/flights/search?source=${encodeURIComponent(filters.from)}&destination=${encodeURIComponent(filters.to)}&date=${filters.date}`;
      }
      const response = await api.get(url);
      const rawList = Array.isArray(response.data) ? response.data : [];
      return rawList.map(normalizeFlight);
    } catch {
      // Offline fallback flights
      return [
        {
          id: 1,
          flightNumber: 'AI-202',
          airline: 'Air India Express',
          airlineLogo: '✈️',
          from: 'DEL',
          fromCity: 'New Delhi',
          to: 'BOM',
          toCity: 'Mumbai',
          departureTime: '2026-11-15T06:30:00',
          arrivalTime: '2026-11-15T08:45:00',
          duration: '2h 15m',
          price: 4999,
          seatsAvailable: 142,
          totalSeats: 180,
          status: 'ACTIVE',
          aircraft: 'Airbus A320neo',
          gate: 'T3-12A'
        },
        {
          id: 2,
          flightNumber: '6E-458',
          airline: 'IndiGo Shuttle',
          airlineLogo: '🛫',
          from: 'BOM',
          fromCity: 'Mumbai',
          to: 'BLR',
          toCity: 'Bengaluru',
          departureTime: '2026-11-15T09:15:00',
          arrivalTime: '2026-11-15T11:05:00',
          duration: '1h 50m',
          price: 3850,
          seatsAvailable: 15,
          totalSeats: 186,
          status: 'ACTIVE',
          aircraft: 'Airbus A321neo',
          gate: 'T1-04'
        }
      ];
    }
  },

  // Get Flight by ID
  getFlightById: async (id) => {
    const response = await api.get(`/flights/${id}`);
    return normalizeFlight(response.data);
  },

  // Create flight (ADMIN)
  createFlight: async (flightData) => {
    const payload = {
      flightNumber: flightData.flightNumber,
      flightName: flightData.airline || flightData.flightName || 'AeroGlide Airlines',
      source: flightData.from,
      destination: flightData.to,
      flightDate: flightData.departureTime?.split('T')[0] || new Date().toISOString().split('T')[0],
      departureTime: flightData.departureTime?.split('T')[1] || '08:00:00',
      arrivalTime: flightData.arrivalTime?.split('T')[1] || '10:30:00',
      price: Number(flightData.price),
      totalSeats: Number(flightData.totalSeats || 180)
    };

    const response = await api.post('/flights', payload);
    return normalizeFlight(response.data);
  },

  // Update flight (ADMIN)
  updateFlight: async (id, flightData) => {
    const payload = {
      flightNumber: flightData.flightNumber,
      flightName: flightData.airline || flightData.flightName || 'AeroGlide Airlines',
      source: flightData.from,
      destination: flightData.to,
      flightDate: flightData.departureTime?.split('T')[0] || new Date().toISOString().split('T')[0],
      departureTime: flightData.departureTime?.split('T')[1] || '08:00:00',
      arrivalTime: flightData.arrivalTime?.split('T')[1] || '10:30:00',
      price: Number(flightData.price),
      totalSeats: Number(flightData.totalSeats || 180)
    };

    const response = await api.put(`/flights/${id}`, payload);
    return normalizeFlight(response.data);
  },

  // Delete flight (ADMIN)
  deleteFlight: async (id) => {
    const response = await api.delete(`/flights/${id}`);
    return response.data;
  }
};
