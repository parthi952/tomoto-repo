import { API_URL, apiRequest } from "./client";

export const placeOrder = (payload, idempotencyKey) => (_, getState) =>
  apiRequest("/customer/orders", {
    method: "POST",
    body: payload,
    token: getState().token,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {},
  });

export const createApiOrder = (payload, idempotencyKey) => (_, getState) =>
  apiRequest("/api/orders", {
    method: "POST",
    body: payload,
    token: getState().token,
    headers: idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {},
  });

export const getOrderById = (orderId) => (_, getState) =>
  apiRequest(`/api/orders/${orderId}`, {
    token: getState().token,
  });

export const updateOrderStatusApi = (orderId, status) => (_, getState) =>
  apiRequest(`/api/orders/${orderId}/status`, {
    method: "POST",
    body: { status },
    token: getState().token,
  });

export const askOrderSupport = (orderId, question) => (_, getState) =>
  apiRequest("/api/support/ask", {
    method: "POST",
    body: { order_id: Number(orderId), question },
    token: getState().token,
  });

export const getOrderTrackUrl = (orderId) => `${API_URL}/api/orders/${orderId}/track`;

export const getCustomerOrders = (limit = 20, offset = 0) => async (dispatch, getState) => {
  dispatch({ type: "API_START" });
  try {
    const data = await apiRequest(`/customer/orders?limit=${limit}&offset=${offset}`, {
      token: getState().token,
    });
    dispatch({ type: "SET_ORDERS", payload: data });
    return data;
  } catch (err) {
    dispatch({ type: "API_ERROR", payload: err.message });
    throw err;
  }
};

export const getRestaurantOrders = (status = "pending", limit = 20, offset = 0) => (_, getState) =>
  apiRequest(`/restaurant/orders?order_status=${status}&limit=${limit}&offset=${offset}`, {
    token: getState().token,
  });

export const getRiderOrders = (status = "preparing", limit = 20, offset = 0) => (_, getState) =>
  apiRequest(`/rider/orders?order_status=${status}&limit=${limit}&offset=${offset}`, {
    token: getState().token,
  });

export const assignRiderToOrder = (orderId, riderId) => (_, getState) =>
  apiRequest(`/admin/orders/${orderId}/assign-rider/${riderId}`, {
    method: "PATCH",
    token: getState().token,
  });
