import api from "./api";

export const loginStep1 = async (payload) => {
  const { data } = await api.post("/auth/login", payload);
  return data;
};

export const verifyCodeStep2 = async (payload) => {
  const { data } = await api.post("/auth/verify-code", payload);
  return data;
};