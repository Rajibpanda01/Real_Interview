const JSON_HEADERS = {
  "Content-Type": "application/json",
};

export async function apiRequest(path, { method = "GET", token, body, headers = {} } = {}) {
  const response = await fetch(path, {
    method,
    headers: {
      ...JSON_HEADERS,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    throw new Error(payload.message || "Request failed.");
  }

  return payload.data;
}
