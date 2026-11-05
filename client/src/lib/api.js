import axios from "axios";
import sessionManager from "../services/sessionManager";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 60000,
});

// Request Interceptor: Attach JWT Token from tab-isolated session
api.interceptors.request.use(
  (config) => {
    try {
      const token =
        sessionManager.getAuthToken() ||
        (typeof window !== 'undefined'
          ? sessionStorage.getItem('pams_auth_token') ||
            localStorage.getItem('pams_auth_token') ||
            sessionStorage.getItem('titan_token') ||
            localStorage.getItem('titan_token') ||
            localStorage.getItem('pams_admin_token') ||
            localStorage.getItem('token')
          : null);
      if (token && token !== "null" && token !== "undefined" && token !== "token") {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.warn("Unable to access session token for request attachment", e);
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: Handle 401 & 403 errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response ? error.response.status : null;
    const requestUrl = error.config ? error.config.url || '' : '';

    if (status === 401) {
      // If 401 occurs on protected operations (excluding login attempts), session has been revoked/expired
      if (!requestUrl.includes('/auth/login') && !requestUrl.includes('/auth/register')) {
        console.warn("401 Unauthorized encountered on:", requestUrl, "- session expired or invalidated.");
        sessionManager.clearSession();
        window.dispatchEvent(new CustomEvent('pams:session_logout'));
      }
    } else if (status === 403) {
      console.warn(
        "403 Forbidden: User does not have access permission to this resource.",
      );
      window.dispatchEvent(new Event("auth:forbidden"));
    }

    return Promise.reject(error);
  },
);

export default api;
