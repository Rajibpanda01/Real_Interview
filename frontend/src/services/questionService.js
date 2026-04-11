import { apiRequest } from "./apiClient";

export function fetchQuestions() {
  return apiRequest("/api/questions");
}

export function fetchRecommendedQuestions(params = {}) {
  const search = new URLSearchParams(params).toString();
  return apiRequest(`/api/questions/recommended${search ? `?${search}` : ""}`);
}

export function fetchInterviewPreview(payload) {
  return apiRequest("/api/ai/interview-preview", {
    method: "POST",
    body: payload,
  });
}
