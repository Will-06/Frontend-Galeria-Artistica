// src/services/api.js
import axios from 'axios';
import { toast } from 'react-toastify';

// Configuración base de axios
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para agregar token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      toast.error('Sesión expirada. Por favor, inicia sesión nuevamente.');
    }
    return Promise.reject(error);
  }
);

// Servicios de autenticación
export const authService = {
  register: async (email, password) => {
    try {
      const response = await api.post('/auth/register', { email, password });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al registrar' };
    }
  },

  login: async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al iniciar sesión' };
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getProfile: async () => {
    try {
      const response = await api.get('/auth/profile');
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al obtener perfil' };
    }
  }
};

// Servicios de perfil
export const profileService = {
  getProfile: async () => {
    try {
      const response = await api.get('/profile');
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al obtener perfil' };
    }
  },

  updateProfile: async (data, avatarFile) => {
    try {
      const formData = new FormData();
      formData.append('display_name', data.display_name);
      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      const response = await api.post('/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al actualizar perfil' };
    }
  }
};

// Servicios de pinturas
export const paintingService = {
  getAll: async (page = 1, limit = 10) => {
    try {
      const response = await api.get(`/paintings?page=${page}&limit=${limit}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al obtener pinturas' };
    }
  },

  getOne: async (id) => {
    try {
      const response = await api.get(`/paintings/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al obtener pintura' };
    }
  },

  create: async (imageFile, description) => {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('description', description);

      const response = await api.post('/paintings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al crear pintura' };
    }
  },

  update: async (id, description) => {
    try {
      const response = await api.put(`/paintings/${id}`, { description });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al actualizar pintura' };
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/paintings/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al eliminar pintura' };
    }
  }
};

// Servicios de reacciones
export const reactionService = {
  react: async (paintingId, type) => {
    try {
      const response = await api.post(`/reactions/${paintingId}`, { type });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al reaccionar' };
    }
  },

  removeReaction: async (paintingId) => {
    try {
      const response = await api.delete(`/reactions/${paintingId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al eliminar reacción' };
    }
  },

  getUserReaction: async (paintingId) => {
    try {
      const response = await api.get(`/reactions/${paintingId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Error al obtener reacción' };
    }
  }
};

export default api;