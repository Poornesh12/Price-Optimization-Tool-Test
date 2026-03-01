import axios from 'axios';
import type { AxiosInstance, AxiosError } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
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

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (username: string, password: string) => {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    
    const response = await api.post('/api/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },

  register: async (data: {
    email: string;
    username: string;
    password: string;
    full_name: string;
  }) => {
    const response = await api.post('/api/auth/register', data);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/api/auth/me');
    return response.data;
  },

  verifyEmail: async (token: string) => {
    const response = await api.get(`/api/auth/verify-email/${token}`);
    return response.data;
  },

  resendVerification: async (email: string) => {
    const response = await api.post('/api/auth/resend-verification', null, {
      params: { email },
    });
    return response.data;
  },
};

// Products API
export const productsAPI = {
  getAll: async (params?: {
    skip?: number;
    limit?: number;
    search?: string;
    category?: string;
  }) => {
    const response = await api.get('/api/products', { params });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get(`/api/products/${id}`);
    return response.data;
  },

  create: async (data: any) => {
    const response = await api.post('/api/products', data);
    return response.data;
  },

  update: async (id: number, data: any) => {
    const response = await api.put(`/api/products/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/api/products/${id}`);
    return response.data;
  },

  getCategories: async () => {
    const response = await api.get('/api/products/categories');
    return response.data;
  },
};

// Demand Forecast API
export const demandForecastAPI = {
  getAll: async (category?: string) => {
    const params = category ? { category } : {};
    const response = await api.get('/api/products/demand-forecast/all', { params });
    return response.data;
  },

  update: async () => {
    const response = await api.post('/api/products/demand-forecast/update');
    return response.data;
  },
};

// Pricing Optimization API
export const pricingOptimizationAPI = {
  getAll: async (category?: string) => {
    const params = category ? { category } : {};
    const response = await api.get('/api/products/pricing-optimization/all', { params });
    return response.data;
  },

  update: async () => {
    const response = await api.post('/api/products/pricing-optimization/update');
    return response.data;
  },
};

export default api;
