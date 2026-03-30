import api from "./api";

export const loginStep1 = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

export const verifyCodeStep2 = async (payload) => {
  const response = await api.post("/auth/verify-code", payload);
  return response.data;
};

export const setToken = (token) => {
  localStorage.setItem("token", token);
};

export const getToken = () => {
  return localStorage.getItem("token");
};

export const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("pendingUsername");
};