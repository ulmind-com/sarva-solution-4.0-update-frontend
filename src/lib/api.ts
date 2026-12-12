import axios from 'axios';
import { toast } from 'sonner';
import { authStorage, isImpersonating, endImpersonation } from '@/lib/impersonation';

const API_BASE_URL = 'https://api.sarvasolutionvision.com';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach Authorization header
api.interceptors.request.use(
  (config) => {
    const stored = authStorage().getItem('auth-storage');
    if (stored) {
      try {
        const { state } = JSON.parse(stored);
        if (state?.token) {
          config.headers.Authorization = `Bearer ${state.token}`;
        }
      } catch (error) {
        console.error('Error parsing auth storage:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401 errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Admin "view as member" tab: it is read-only, and when it expires only
    // this tab's session ends — the admin's own login is left alone.
    if (isImpersonating()) {
      if (error.response?.status === 403 && error.response?.data?.code === 'IMPERSONATION_READ_ONLY') {
        toast.info('Admin view is read-only — nothing can be changed from here.');
      } else if (error.response?.status === 401) {
        toast.error('This admin view has ended.');
        setTimeout(endImpersonation, 1200);
      }
      return Promise.reject(error);
    }

    if (error.response?.status === 401) {
      // Clear auth storage on 401
      localStorage.removeItem('auth-storage');
      // Redirect to login page
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
