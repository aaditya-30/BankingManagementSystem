import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests automatically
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

// Handle response errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTH APIs
// ============================================

export const authAPI = {
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  },
  
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
};

// ============================================
// ACCOUNT APIs
// ============================================

export const accountAPI = {
  getMyAccounts: async () => {
    const response = await api.get('/accounts/my-accounts');
    return response.data;
  },
  
  createAccount: async (accountData) => {
    const response = await api.post('/accounts/create', accountData);
    return response.data;
  },
  
  getAccountByNumber: async (accountNumber) => {
    const response = await api.get(`/accounts/${accountNumber}`);
    return response.data;
  },
  
  getBalance: async (accountNumber) => {
    const response = await api.get(`/accounts/${accountNumber}/balance`);
    return response.data;
  },
  
  getTotalBalance: async () => {
    const response = await api.get('/accounts/total-balance');
    return response.data;
  },
};

// ============================================
// TRANSACTION APIs
// ============================================

export const transactionAPI = {
  transfer: async (transferData) => {
    const response = await api.post('/transactions/transfer', transferData);
    return response.data;
  },
  
  getTransactionsByAccount: async (accountNumber) => {
    const response = await api.get(`/transactions/account/${accountNumber}`);
    return response.data;
  },
  
  getTransactionById: async (transactionId) => {
    const response = await api.get(`/transactions/${transactionId}`);
    return response.data;
  },
};

export default api;
