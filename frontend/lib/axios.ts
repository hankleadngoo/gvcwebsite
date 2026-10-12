// lib/axios.ts
// Axios instance được cấu hình sẵn base URL và headers
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000,
});

// Request interceptor: tự động thêm token nếu có
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('vticket_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: bắt lỗi toàn cục
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'Lỗi kết nối server';
    return Promise.reject(new Error(message));
  }
);

export default api;
