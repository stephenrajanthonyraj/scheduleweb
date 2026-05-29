// api.js
/* eslint-disable no-unused-vars */
import axios from "axios";
import { toast } from "sonner";
import { useAuth } from "./context/AuthContext";

// Safe fallback for REACT_APP_BACKEND_URL
const BACKEND =
  (typeof window !== "undefined" &&
    typeof window.process !== "undefined" &&
    typeof window.process.env !== "undefined" &&
    window.process.env.REACT_APP_BACKEND_URL) ||
  import.meta.env.VITE_BACKEND_URL ||
  "http://localhost:3000";

export const API = `${BACKEND}/api`;

const client = axios.create({
  // baseURL:'/api', // API, not BACKEND, since we use a proxy in development
  baseURL: import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000',
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

/**
 * Format an API error detail into a user‑friendly string.
 */
export function formatApiError(detail) {
  if (detail == null) {
    return "Something went wrong. Please try again.";
  }

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((e) => {
        if (e && typeof e.msg === "string") {
          return e.msg;
        }
        return String(e);
      })
      .filter(Boolean)
      .join(" ");
  }

  if (detail && typeof detail.msg === "string") {
    return detail.msg;
  }

  // For plain objects, avoid full JSON spam; use a generic fallback.
  try {
    return JSON.stringify(detail);
  } catch {
    return "An unexpected error occurred.";
  }
}

export const authApi = {
  register: (data) => client.post('/api/auth/register', data),
  login: (data) => client.post("/api/auth/login", data),
  logout: () => client.post("/api/auth/logout"),
  me: () => client.get("/api/auth/me"),
};

export const eventsApi = {
  list: (params) => client.get("/api/events", { params }),
  create: (data) => client.post("/api/events", data),
  update: (id, data) => client.put(`/api/events/${id}`, data),
  remove: (id) => client.delete(`/api/events/${id}`),
};

export const tasksApi = {
  list: (params) => client.get("/api/tasks", { params }),
  create: (data) => client.post("/api/tasks", data),
  patch: (id, data) => client.patch(`/api/tasks/${id}`, data),
  remove: (id) => client.delete(`/api/tasks/${id}`),
};

export const progressApi = {
  get: () => client.get("/api/progress"),
};

export const integrationsApi = {
  icsUrl: () => `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000'}/api/integrations/export.ics`,
  testEmail: () => client.post("/api/integrations/test-email"),
};



export default client;