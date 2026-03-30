import api from "./api";

export const getPurchases = async () => {
  const { data } = await api.get("/purchases");
  return data;
};

export const getPurchaseById = async (id) => {
  const { data } = await api.get(`/purchases/${id}`);
  return data;
};

export const createPurchase = async (payload) => {
  const { data } = await api.post("/purchases", payload);
  return data.data ?? data;
};

export const updatePurchase = async (id, payload) => {
  const { data } = await api.put(`/purchases/${id}`, payload);
  return data.data ?? data;
};

export const deletePurchase = async (id, payload = {}) => {
  const { data } = await api.delete(`/purchases/${id}`, {
    data: payload,
  });
  return data.data ?? data;
};

export const restorePurchase = async (id) => {
  const { data } = await api.patch(`/purchases/${id}/restore`);
  return data;
};