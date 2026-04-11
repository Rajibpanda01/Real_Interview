
export async function createRealtimeInterviewSession(payload) {
  const response = await fetch("/api/ai/realtime/session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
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
    throw new Error(data?.message || "Failed to create a live interview session.");
  }

  return data.data;
}


