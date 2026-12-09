import api from './api';

export const carService = {
  getCars: async (params = {}) => {
    const res = await api.get('/cars', { params });
    return res.data;
  },

  getCarById: async (id) => {
    const res = await api.get(`/cars/${id}`);
    return res.data;
  },

  createCar: async (formData) => {
    const res = await api.post('/cars', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  updateCar: async (id, formData) => {
    const res = await api.put(`/cars/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },

  deleteCar: async (id) => {
    const res = await api.delete(`/cars/${id}`);
    return res.data;
  },

  toggleAvailability: async (id) => {
    const res = await api.patch(`/cars/${id}/toggle-availability`);
    return res.data;
  },
};
