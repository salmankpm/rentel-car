import api from './api';

export const dashboardService = {
  getDashboardStats: async () => {
    const res = await api.get('/admin/dashboard');
    return res.data;
  },

  getSettings: async () => {
    const res = await api.get('/settings');
    return res.data;
  },

  updateSettings: async (settingsData) => {
    const res = await api.put('/settings', settingsData);
    return res.data;
  },
};
