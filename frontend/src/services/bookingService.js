import api from './api';

export const bookingService = {
  checkAvailability: async (carId, pickupDate, returnDate) => {
    const res = await api.get('/bookings/check-availability', {
      params: { carId, pickupDate, returnDate },
    });
    return res.data;
  },

  createBooking: async (bookingData) => {
    const res = await api.post('/bookings', bookingData);
    return res.data;
  },

  getMyBookings: async () => {
    const res = await api.get('/bookings/my');
    return res.data;
  },

  getAllBookings: async (params = {}) => {
    const res = await api.get('/bookings', { params });
    return res.data;
  },

  getBookingById: async (id) => {
    const res = await api.get(`/bookings/${id}`);
    return res.data;
  },

  updateBookingStatus: async (id, data) => {
    const res = await api.put(`/bookings/${id}`, data);
    return res.data;
  },

  cancelBooking: async (id) => {
    const res = await api.put(`/bookings/${id}/cancel`);
    return res.data;
  },
};
