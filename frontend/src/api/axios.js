import axios from "axios";
import { API_BASE_URL } from "../config";

const api = axios.create({
  baseURL: API_BASE_URL,
});

const AUTH_FREE_PATHS = ["/api/auth", "/api/users/register", "/api/drivers/register"];

api.interceptors.request.use(
  (config) => {
    const url = config.url || "";

    // ❌ DO NOT attach token for auth endpoints
    if (AUTH_FREE_PATHS.some((path) => url.includes(path))) {
      return config;
    }

    const token = localStorage.getItem("token");
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";

    // Session expired or token invalid — clear auth and notify AuthContext.
    if (status === 401 && !url.includes("/api/auth")) {
      const hadToken = localStorage.getItem("token") !== null;
      localStorage.removeItem("token");
      if (hadToken) {
        window.dispatchEvent(new Event("auth:unauthorized"));
      }
    }

    return Promise.reject(error);
  }
);

export default api;
