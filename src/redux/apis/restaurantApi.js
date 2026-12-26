import { apiRequest } from "./client";

export const getRestaurantMenuItems = () => (_, getState) =>
  apiRequest("/restaurant/menu", {
    token: getState().token,
  });

export const addMenuItem = (payload) => (_, getState) =>
  apiRequest("/restaurant/menu", {
    method: "POST",
    body: payload,
    token: getState().token,
  });

const WS_URL = (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000").replace(/^http/, "ws");

export const updateRestaurantOrderStatus = (orderId, status) => () =>
  new Promise((resolve, reject) => {
    const ws = new WebSocket(`${WS_URL}/restaurant/ws/orders/${orderId}`);
    ws.onopen = () => {
      ws.send(JSON.stringify({ status }));
    };
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      ws.close();
      if (data.error) {
        reject(new Error(data.error));
      } else {
        resolve(data);
      }
    };
    ws.onerror = () => reject(new Error("WebSocket order status update failed"));
  });
