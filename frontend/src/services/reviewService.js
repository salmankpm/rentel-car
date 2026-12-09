import api from './api';

export const reviewService = {
  getAllReviews: async (params = {}) => {
    const res = await api.get('/reviews', { params });
    return res.data;
  },

  createReview: async (reviewData) => {
    const res = await api.post('/reviews', reviewData);
    return res.data;
  },

  updateReviewStatus: async (id, status) => {
    const res = await api.put(`/reviews/${id}`, { status });
    return res.data;
  },

  deleteReview: async (id) => {
    const res = await api.delete(`/reviews/${id}`);
    return res.data;
  },
};
