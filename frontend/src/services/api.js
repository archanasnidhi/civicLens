// src/services/api.js
// Central API config — connects frontend to FastAPI backend

import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

// Auto-attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("civiclens_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ============================================
// AUTH
// ============================================
export const authAPI = {
  sendOTP: (phone) =>
    api.post("/auth/send-otp", { phone_number: phone }),

  verifyOTP: (phone, otp, name) =>
    api.post("/auth/verify-otp", { phone_number: phone, otp, name }),
};

// ============================================
// REPORTS
// ============================================
export const reportsAPI = {
  // Create new report with photo + GPS
  create: (photoFile, lat, lng, description = "") => {
    const form = new FormData();
    if (photoFile) form.append("photo", photoFile);
    form.append("gps_latitude", lat);
    form.append("gps_longitude", lng);
    form.append("description", description);
    return api.post("/reports/create", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },

  // Get all reports (city feed)
  getAll: () => api.get("/reports/all"),

  // Get city feed (latest 20)
  getCityFeed: () => api.get("/reports/city-feed"),

  // Get one report by ID
  getById: (id) => api.get(`/reports/${id}`),

  // Update report status (admin)
  updateStatus: (id, status, notes = "") =>
    api.put(`/reports/${id}/status?new_status=${status}&notes=${notes}`),

  // Upvote a report
  upvote: (id) => api.post(`/reports/${id}/upvote`),

  // Escalate a report
  escalate: (id) => api.post(`/reports/${id}/escalate`),
};

// ============================================
// MAP
// ============================================
export const mapAPI = {
  getHeatmap: () => api.get("/map/heatmap"),
  getPins: () => api.get("/map/pins"),
};

// ============================================
// LEADERBOARD
// ============================================
export const leaderboardAPI = {
  getMunicipalities: () => api.get("/leaderboard/municipalities"),
};

// ============================================
// ANALYTICS
// ============================================
export const analyticsAPI = {
  getCityStats: () => api.get("/analytics/city"),
};

// ============================================
// ADMIN
// ============================================
export const adminAPI = {
  getTickets: (deptId) =>
    api.get(`/admin/tickets${deptId ? `?department_id=${deptId}` : ""}`),
};

// ============================================
// DEPARTMENTS
// ============================================
export const departmentsAPI = {
  getAll: () => api.get("/departments/list"),
};

export default api;