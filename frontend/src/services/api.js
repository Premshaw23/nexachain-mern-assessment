import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Create axios instance with base config
const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor: attach JWT token from localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("nexachain_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle token expiry globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("nexachain_token");
      localStorage.removeItem("nexachain_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
};

// Dashboard APIs
export const dashboardAPI = {
  getSummary: () => api.get("/dashboard"),
  getROIHistory: (page = 1, limit = 10) =>
    api.get(`/dashboard/roi-history?page=${page}&limit=${limit}`),
};

// Investment APIs
export const investmentAPI = {
  getPlans: () => api.get("/investments/plans"),
  createInvestment: (data) => api.post("/investments", data),
  getInvestments: (params = {}) =>
    api.get("/investments", { params }),
};

// Referral APIs
export const referralAPI = {
  getDirectReferrals: () => api.get("/referrals/direct"),
  getReferralTree: () => api.get("/referrals/tree"),
  getIncomeHistory: (page = 1, limit = 10) =>
    api.get(`/referrals/income?page=${page}&limit=${limit}`),
};

export default api;
