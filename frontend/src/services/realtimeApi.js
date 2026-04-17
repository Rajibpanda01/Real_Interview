
function normalizeRealtimeMessage(message, fallbackMessage) {
  const text = String(message || "").trim();
  const normalized = text.toLowerCase();

  if (!text) {
    return fallbackMessage;
  }

  if (normalized.includes("api key expired")) {
    return "Gemini Live is unavailable because the backend API key has expired. Update GEMINI_API_KEY in backend/.env and restart the backend.";
  }

  if (
    normalized.includes("api key not valid") ||
    normalized.includes("invalid api key") ||
    normalized.includes("api_key_invalid")
  ) {
    return "Gemini Live is unavailable because the backend API key is invalid. Update GEMINI_API_KEY in backend/.env and restart the backend.";
  }

  if (
    normalized.includes("invalid_argument") ||
    normalized.includes("request contains an invalid argument")
  ) {
    return "Gemini Live rejected the current room setup. Refresh and try again. If it keeps happening, update the backend Live model or audio settings.";
  }

  return text;
}

export async function createRealtimeInterviewSession(payload, token) {
  const response = await fetch("/api/ai/realtime/session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  let data = null;
  try {
    data = await response.json();
  } catch (error) {
    throw new Error("Backend returned an unreadable response.");
  }

  if (!response.ok || !data?.success) {
    throw new Error(
      normalizeRealtimeMessage(
        data?.message,
        "Failed to create a live interview session.",
      ),
    );
  }

  return data.data;
}
