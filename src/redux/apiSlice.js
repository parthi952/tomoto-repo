const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const WS_URL = API_URL.replace(/^http/, "ws");

async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Request failed (${res.status})`);
  }
  return res.json();
}

export const loginCustomer = (email, password) => async (dispatch) => {
  dispatch({ type: "API_START" });
  try {
    const data = await apiRequest("/customer/login", {
      method: "POST",
      body: { email, password },
    });
    dispatch({
      type: "SET_AUTH",
      payload: { token: data.access_token, role: "customer" },
    });
  } catch (err) {
    dispatch({ type: "API_ERROR", payload: err.message });
  }
};

export function connectOrderUpdatesWs(orderId, onMessage) {
  const ws = new WebSocket(`${WS_URL}/restaurant/ws/orders/${orderId}`);
  ws.onmessage = (event) => {
    if (onMessage) onMessage(JSON.parse(event.data));
  };
  return ws;
}

export function connectRiderLocationWs(riderId, onMessage) {
  const ws = new WebSocket(`${WS_URL}/rider/ws/riders/${riderId}`);
  ws.onmessage = (event) => {
    if (onMessage) onMessage(JSON.parse(event.data));
  };
  return ws;
}

export const fetchCustomerOrders = (limit = 20, offset = 0) => async (dispatch, getState) => {
  const { token } = getState();
  if (!token) return;
  dispatch({ type: "API_START" });
  try {
    const orders = await apiRequest(`/customer/orders?limit=${limit}&offset=${offset}`, {
      token,
    });
    dispatch({ type: "SET_ORDERS", payload: orders });
  } catch (err) {
    dispatch({ type: "API_ERROR", payload: err.message });
  }
};

export function connectOrderUpdatesWs(orderId, onMessage) {
  const ws = new WebSocket(`${WS_URL}/restaurant/ws/orders/${orderId}`);
  ws.onmessage = (event) => {
    if (onMessage) onMessage(JSON.parse(event.data));
  };
  return ws;
}

export function connectRiderLocationWs(riderId, onMessage) {
  const ws = new WebSocket(`${WS_URL}/rider/ws/riders/${riderId}`);
  ws.onmessage = (event) => {
    if (onMessage) onMessage(JSON.parse(event.data));
  };
  return ws;
}

export const fetchRestaurants = (cuisine = "", limit = 20, offset = 0) => async (dispatch) => {
  dispatch({ type: "API_START" });
  try {
    const query = cuisine
      ? `?cuisine_type=${encodeURIComponent(cuisine)}&limit=${limit}&offset=${offset}`
      : `?limit=${limit}&offset=${offset}`;
    const restaurants = await apiRequest(`/customer/restaurants${query}`);
    dispatch({ type: "SET_RESTAURANTS", payload: restaurants });
  } catch (err) {
    dispatch({ type: "API_ERROR", payload: err.message });
  }
};

export function connectOrderUpdatesWs(orderId, onMessage) {
  const ws = new WebSocket(`${WS_URL}/restaurant/ws/orders/${orderId}`);
  ws.onmessage = (event) => {
    if (onMessage) onMessage(JSON.parse(event.data));
  };
  return ws;
}

export function connectRiderLocationWs(riderId, onMessage) {
  const ws = new WebSocket(`${WS_URL}/rider/ws/riders/${riderId}`);
  ws.onmessage = (event) => {
    if (onMessage) onMessage(JSON.parse(event.data));
  };
  return ws;
}
