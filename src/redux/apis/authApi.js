import { apiRequest } from "./client";

export const loginByRole = (role, email, password) => async (dispatch) => {
  dispatch({ type: "API_START" });
  try {
    const data = await apiRequest(`/${role}/login`, {
      method: "POST",
      body: { email, password },
    });
    dispatch({
      type: "SET_AUTH",
      payload: { token: data.access_token, role },
    });
    return data;
  } catch (err) {
    dispatch({ type: "API_ERROR", payload: err.message });
    throw err;
  }
};

export const fetchProfile = () => async (dispatch, getState) => {
  const { role, token } = getState();
  if (!role || !token) return null;
  const data = await apiRequest(`/${role}/me`, { token });
  dispatch({ type: "SET_PROFILE", payload: data });
  return data;
};

export const updateProfile = (payload) => async (dispatch, getState) => {
  const { role, token } = getState();
  if (!role || !token) return null;
  const data = await apiRequest(`/${role}/me`, {
    method: "PATCH",
    body: payload,
    token,
  });
  dispatch({ type: "SET_PROFILE", payload: data });
  return data;
};

export const registerByRole = (role, payload) => async (dispatch) => {
  dispatch({ type: "API_START" });
  try {
    return await apiRequest(`/${role}/register`, {
      method: "POST",
      body: payload,
    });
  } catch (err) {
    dispatch({ type: "API_ERROR", payload: err.message });
    throw err;
  }
};
