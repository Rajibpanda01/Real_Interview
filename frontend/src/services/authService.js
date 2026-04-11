import { apiRequest } from "./apiClient";

export function registerUser(payload) {
  return apiRequest("/api/auth/register", { method: "POST", body: payload });
}

export function loginUser(payload) {
  return apiRequest("/api/auth/login", { method: "POST", body: payload });
}

export function logoutUser(token) {
  return apiRequest("/api/auth/logout", { method: "POST", token });
}

export function fetchMe(token) {
  return apiRequest("/api/auth/me", { token });
}
