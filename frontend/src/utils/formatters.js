import { INTERVIEW_STATUS_LABELS } from "./constants";

export function formatDuration(totalSeconds = 0) {
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function formatInterviewDate(value) {
  if (!value) {
    return "Not scheduled";
  }

  return new Date(value).toLocaleString();
}

export function formatInterviewStatus(status) {
  return INTERVIEW_STATUS_LABELS[status] || status || "Unknown";
}
