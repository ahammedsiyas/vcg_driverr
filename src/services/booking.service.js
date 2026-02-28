import api from './api';

const getAvailableBookings = async () => {
  const response = await api.get('/bookings/available');
  return response.data;
};

const getMyBookings = async () => {
  const response = await api.get('/bookings/my');
  return response.data;
};

const getBookingById = async (bookingId) => {
  const response = await api.get(`/bookings/${bookingId}`);
  return response.data;
};

const submitQuote = async (bookingId, { price, notes }) => {
  const response = await api.post(`/bookings/${bookingId}/quote`, {
    price,
    notes
  });
  return response.data;
};

const selectQuote = async (bookingId, quoteIndex) => {
  const response = await api.post(`/bookings/${bookingId}/select-quote`, {
    quoteIndex
  });
  return response.data;
};

const signRateConfirmation = async (bookingId, signature) => {
  const response = await api.post(
    `/bookings/${bookingId}/rate-confirmation/user-sign`,
    { signature } // ✅ correct field name
  );
  return response.data;
};

const acceptRateConfirmation = async (bookingId, signature = null) => {
  const response = await api.post(
    `/bookings/${bookingId}/rate-confirmation/driver-accept`,
    { signature } // ✅ same here
  );
  return response.data;
};

export default {
  getAvailableBookings,
  getMyBookings,
  getBookingById,
  submitQuote,
  selectQuote,
  signRateConfirmation,
  acceptRateConfirmation,
};
