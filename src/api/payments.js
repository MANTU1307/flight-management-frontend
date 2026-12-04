import api from './axios';

export const paymentsApi = {
  // Step 1: Create Razorpay Order — bookingId bhejta hai backend ko
  createOrder: async (bookingId) => {
    const cleanId = typeof bookingId === 'string' ? Number(bookingId.replace(/\D/g, '')) : Number(bookingId);
    const response = await api.post('/payments/create-order', {
      bookingId: cleanId
    });
    return response.data;
  },

  // Step 2: Verify Razorpay Payment Signature — real HMAC verify via backend
  verifyPayment: async (paymentDetails) => {
    const response = await api.post('/payments/verify', {
      razorpayOrderId: paymentDetails.razorpay_order_id,
      razorpayPaymentId: paymentDetails.razorpay_payment_id,
      razorpaySignature: paymentDetails.razorpay_signature
    });
    return response.data;
  },

  // Get payment details by booking ID
  getPaymentByBookingId: async (bookingId) => {
    const cleanId = typeof bookingId === 'string' ? Number(bookingId.replace(/\D/g, '')) : Number(bookingId);
    const response = await api.get(`/payments/booking/${cleanId}`);
    return response.data;
  }
};
