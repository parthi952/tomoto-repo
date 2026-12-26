import { apiRequest } from "./client";

export const browseRestaurants = (cuisine = "", limit = 20, offset = 0) => async (dispatch) => {
  dispatch({ type: "API_START" });
  try {
    const params = new URLSearchParams({ limit, offset });
    if (cuisine) params.set("cuisine_type", cuisine);
    const data = await apiRequest(`/customer/restaurants?${params}`);
    dispatch({ type: "SET_RESTAURANTS", payload: data });
    return data;
  } catch (err) {
    dispatch({ type: "API_ERROR", payload: err.message });
    throw err;
  }
};

export const getRestaurantMenu = (restaurantId) => () =>
  apiRequest(`/customer/restaurants/${restaurantId}/menu`);
