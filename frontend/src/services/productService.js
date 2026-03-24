import api from "./api";

export const getProducts = async () => {
  const { data } = await api.get("/products");
  return data;
};

export const getAllProducts = async () => {
  const { data } = await api.get("/products/all");
  return data;
};

export const getInactiveProducts = async () => {
  const { data } = await api.get("/products/inactive");
  return data;
};

export const getProductById = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  return data;
};

export const createProduct = async (payload) => {
  const { data } = await api.post("/products", payload);
  return data.data;
};

export const updateProduct = async (id, payload) => {
  const { data } = await api.put(`/products/${id}`, payload);
  return data.data;
};

export const deleteProduct = async (id, payload = {}) => {
  const { data } = await api.delete(`/products/${id}`, {
    data: payload,
  });
  return data.data;
};

export const restoreProduct = async (id) => {
  const { data } = await api.patch(`/products/${id}/restore`);
  return data;
};