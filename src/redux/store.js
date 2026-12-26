import { useSyncExternalStore } from "react";

const SESSION_TOKEN_KEY = "mepto_token";
const SESSION_ROLE_KEY = "mepto_role";

const initialState = {
  token: sessionStorage.getItem(SESSION_TOKEN_KEY),
  role: sessionStorage.getItem(SESSION_ROLE_KEY),
  profile: null,
  orders: [],
  restaurants: [],
  loading: false,
  error: null,
};

let state = initialState;
const listeners = new Set();

export const store = {
  getState: () => state,
  dispatch: (action) => {
    if (typeof action === "function") {
      return action(store.dispatch, store.getState);
    }
    state = reducer(state, action);
    listeners.forEach((l) => l());
    return action;
  },
  subscribe: (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

function reducer(curr, action) {
  switch (action.type) {
    case "API_START":
      return { ...curr, loading: true, error: null };
    case "API_ERROR":
      return { ...curr, loading: false, error: action.payload };
    case "SET_AUTH":
      sessionStorage.setItem(SESSION_TOKEN_KEY, action.payload.token);
      sessionStorage.setItem(SESSION_ROLE_KEY, action.payload.role);
      return {
        ...curr,
        loading: false,
        token: action.payload.token,
        role: action.payload.role,
      };
    case "SET_PROFILE":
      return { ...curr, profile: action.payload };
    case "SET_ORDERS":
      return { ...curr, loading: false, orders: action.payload };
    case "SET_RESTAURANTS":
      return { ...curr, loading: false, restaurants: action.payload };
    case "LOGOUT":
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
      sessionStorage.removeItem(SESSION_ROLE_KEY);
      return {
        token: null,
        role: null,
        profile: null,
        orders: [],
        restaurants: [],
        loading: false,
        error: null,
      };
    default:
      return curr;
  }
}

export function useStore(selector = (s) => s) {
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState())
  );
}
