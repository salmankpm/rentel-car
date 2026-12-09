import api from './api';

export const userService = {
  getAllUsers: async (params = {}) => {
    const res = await api.get('/users', { params });
    return res.data;
  },

  getUserById: async (id) => {
    const res = await api.get(`/users/${id}`);
    return res.data;
  },

  toggleUserStatus: async (id) => {
    const res = await api.patch(`/users/${id}/toggle-status`);
    return res.data;
  },
};
