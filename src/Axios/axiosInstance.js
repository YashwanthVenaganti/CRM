import axios from "axios";
import { showSnackbar } from "@/Components/common/Snackbar";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

axiosInstance.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("crm_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      !window.location.pathname.startsWith("/login") &&
      !window.location.pathname.startsWith("/signup") &&
      !window.location.pathname.startsWith("/register")
    ) {
      localStorage.removeItem("crm_token");
      localStorage.removeItem("crm_user");
      window.dispatchEvent(new Event("storage"));
    }
    if (
      typeof window !== "undefined" &&
      error.config?.method &&
      error.config.method.toLowerCase() !== "get" &&
      error.response?.data?.message
    ) {
      showSnackbar(error.response.data.message, "error");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
