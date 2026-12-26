import { apiRequest } from "./client";

export const updateRiderAvailability = (payload) => (_, getState) =>
  apiRequest("/rider/availability", {
    method: "PATCH",
    body: payload,
    token: getState().token,
  });

export const pingRiderLocation = (riderId, { lat, lng, latitude, longitude }) => (_, getState) =>
  apiRequest(`/api/riders/${riderId}/location`, {
    method: "POST",
    body: {
      latitude: latitude ?? lat,
      longitude: longitude ?? lng,
    },
    token: getState().token,
  });

export const getRiderOffers = (riderId) => (_, getState) =>
  apiRequest(`/api/riders/${riderId}/offers`, {
    token: getState().token,
  });

export const acceptRiderOffer = (riderId, offerId) => (_, getState) =>
  apiRequest(`/api/riders/${riderId}/offers/${offerId}/accept`, {
    method: "POST",
    token: getState().token,
  });

export const updateRiderOrderStatus = (orderId, status) => (_, getState) =>
  apiRequest(`/api/orders/${orderId}/status`, {
    method: "POST",
    body: { status },
    token: getState().token,
  });
