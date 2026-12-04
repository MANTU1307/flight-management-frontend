// Official Razorpay Gateway Integration
export const initiateRazorpayPayment = async ({
  amount,
  orderId,
  customerName,
  customerEmail,
  customerPhone,
  flightInfo,
  onSuccess,
  onFailure
}) => {
  const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_Sg1bMr1q0MfcVp';

  // Load Razorpay script if not already present
  if (!window.Razorpay) {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    document.body.appendChild(script);
    await new Promise((resolve) => {
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
    });
  }

  const options = {
    key: keyId,
    amount: Math.round(amount * 100), // in paise
    currency: 'INR',
    name: 'AeroGlide Airlines',
    description: `Booking for ${flightInfo || 'Flight Ticket'}`,
    image: 'https://cdn-icons-png.flaticon.com/512/3125/3125713.png',
    order_id: orderId,
    handler: function (response) {
      // response contains razorpay_payment_id, razorpay_order_id, razorpay_signature
      onSuccess(response);
    },
    prefill: {
      name: customerName || 'Passenger',
      email: customerEmail || 'passenger@example.com',
      contact: customerPhone || '9876543210'
    },
    theme: {
      color: '#2563eb'
    },
    modal: {
      ondismiss: function () {
        if (onFailure) onFailure(new Error('Payment window closed by user.'));
      }
    }
  };

  try {
    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (response) {
      if (onFailure) onFailure(response.error);
    });
    rzp.open();
  } catch (err) {
    if (onFailure) onFailure(err);
  }
};
