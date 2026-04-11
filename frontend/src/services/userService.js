import { apiRequest } from "./apiClient";

export function fetchDashboard(token) {
  return apiRequest("/api/users/dashboard", { token });
}

export function fetchProfile(token) {
  return apiRequest("/api/users/profile", { token });
}

export function updateProfile(token, payload) {
  return apiRequest("/api/users/profile", {
    method: "PATCH",
    token,
    body: payload,
  });
}

export function fetchHistory(token) {
  return apiRequest("/api/users/history", { token });
}

export function fetchNotifications(token) {
  return apiRequest("/api/users/notifications", { token });
}
