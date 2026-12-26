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
    let message =
      err?.error?.message ||
      (typeof err?.detail === "string" ? err.detail : null) ||
      `Request failed (${res.status})`;
    if (Array.isArray(err?.error?.details) && err.error.details.length > 0) {
      const first = err.error.details[0];
      const field = Array.isArray(first?.loc) ? first.loc[first.loc.length - 1] : "";
      if (first?.msg) {
        message = field ? `${field}: ${first.msg}` : first.msg;
      }
    }
    throw new Error(message);
  }
  return res.json();
}
