import { apiRequest } from "./client";

export const getAdminProfile = () => (_, getState) =>
  apiRequest("/admin/me", { token: getState().token });

export const getAdminRestaurants = (isOpen = null, limit = 20, offset = 0) => (_, getState) => {
  const params = new URLSearchParams({ limit, offset });
  if (isOpen !== null) params.set("is_open", isOpen);
  return apiRequest(`/admin/restaurants?${params}`, { token: getState().token });
};

export const getAvailableRiders = (limit = 20, offset = 0) => (_, getState) =>
  apiRequest(`/admin/riders/available?limit=${limit}&offset=${offset}`, {
    token: getState().token,
  });
