import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { authService } from "../services/authService";

// ============================================================================
// Axios Instance
// ============================================================================

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_NODE_APP + "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// ============================================================================
// Token Refresh State
// ============================================================================

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: AxiosError) => void;
}> = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// ============================================================================
// Request Interceptor - Add Access Token
// ============================================================================

axiosInstance.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken");
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// ============================================================================
// Response Interceptor - Handle 401 with Token Refresh
// ============================================================================

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryConfig;
    
    // Only handle 401 errors
    if (error.response?.status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }

    // Don't retry if already retried
    if (originalRequest._retry) {
      // Complete auth failure - clear tokens and redirect
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      window.location.href = "/";
      return Promise.reject(error);
    }

    // If refresh is in progress, queue this request
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ 
          resolve: (token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(axiosInstance(originalRequest));
          },
          reject 
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = localStorage.getItem("refreshToken");
      
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      // Call refresh token endpoint
      const response = await authService.refreshToken(refreshToken);
      const tokens = response.data;
      
      // Store new tokens
      localStorage.setItem("accessToken", tokens.accessToken);
      localStorage.setItem("refreshToken", tokens.refreshToken);
      
      // Update the original request with new token
      originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`;
      
      // Process any queued requests
      processQueue(null, tokens.accessToken);
      
      // Retry the original request
      return axiosInstance(originalRequest);
    } catch (refreshError) {
      // Refresh failed - clear tokens and redirect to login
      processQueue(refreshError as AxiosError, null);
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      window.location.href = "/";
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

// ============================================================================
// FastAPI Instance (with JWT auth)
// ============================================================================

export const fastapiInstance = axios.create({
  baseURL: (import.meta.env.VITE_FASTAPI_URL || "http://localhost:8000") + "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor to attach JWT token
fastapiInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosInstance;
