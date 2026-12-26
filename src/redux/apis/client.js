export const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export async function apiRequest(
  path,
  { method = "GET", body, token, headers: extraHeaders = {} } = {}
) {
  const headers = { "Content-Type": "application/json", ...extraHeaders };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const message =
      err?.error?.message ||
      (typeof err?.detail === "string" ? err.detail : null) ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }
  return res.json();
}
