import api from './axios';

// Normalize booking from backend to UI model
const normalizeBooking = (b) => {
  return {
    id: `BKG-${b.id}`,
    rawId: b.id,
    flightId: b.flight?.id,
    flightNumber: b.flight?.flightNumber || 'FLIGHT',
    airline: b.flight?.flightName || 'AeroGlide Airlines',
    from: b.flight?.source || 'DEL',
    to: b.flight?.destination || 'BOM',
    departureTime: `${b.flight?.flightDate}T${b.flight?.departureTime}`,
    arrivalTime: `${b.flight?.flightDate}T${b.flight?.arrivalTime}`,
    passengerName: b.user?.name || 'Passenger',
    passengerEmail: b.user?.email || '',
    passengerPhone: '+91 9876543210',
    seats: [`${b.seatsBooked || 1} Seat(s)`],
    totalAmount: b.totalAmount,
    paymentStatus: b.status === 'CONFIRMED' ? 'PAID' : 'PENDING',
    paymentId: `rzp_pay_${b.id}`,
    bookingStatus: b.status || 'CONFIRMED',
    bookingDate: b.bookingTime || new Date().toISOString()
  };
};

export const bookingsApi = {
  // Get My Bookings (Passenger)
  getMyBookings: async () => {
    try {
      const response = await api.get('/bookings/my');
      const list = Array.isArray(response.data) ? response.data : [];
      return list.map(normalizeBooking);
    } catch {
      return [];
    }
  },

  // Get All Bookings (Admin)
  getAllBookings: async () => {
    try {
      const response = await api.get('/bookings');
      const list = Array.isArray(response.data) ? response.data : [];
      return list.map(normalizeBooking);
    } catch {
      return [];
    }
  },

  // Step 1 of booking: Reserve flight in backend
  createBooking: async (bookingData) => {
    const payload = {
      flightId: Number(bookingData.flightId),
      seatsBooked: Number(bookingData.seatsBooked || bookingData.seats || 1)
    };

    const response = await api.post('/bookings', payload);
    return normalizeBooking(response.data);
  },

  // Cancel booking
  cancelBooking: async (bookingId) => {
    // Extract numerical ID from 'BKG-12' format if needed
    const id = bookingId.toString().replace('BKG-', '');
    const response = await api.put(`/bookings/${id}/cancel`);
    return response.data;
  }
};
