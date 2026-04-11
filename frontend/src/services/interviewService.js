import { apiRequest } from "./apiClient";

export function fetchInterviewSessions(token) {
  return apiRequest("/api/interview/sessions", { token });
}

export function createInterview(token, payload) {
  return apiRequest("/api/interview/sessions", {
    method: "POST",
    token,
    body: payload,
  });
}

export function updateInterview(token, interviewId, payload) {
  return apiRequest(`/api/interview/sessions/${interviewId}`, {
    method: "PATCH",
    token,
    body: payload,
  });
}

export function appendInterviewTranscript(token, interviewId, payload) {
  return apiRequest(`/api/interview/sessions/${interviewId}/transcript`, {
    method: "POST",
    token,
    body: payload,
  });
}

export function fetchInterviewFeedback(token, interviewId) {
  return apiRequest(`/api/interview/sessions/${interviewId}/feedback`, { token });
}
