import api from "./api";

export const getProduccionesActivas = async () => {
  const { data } = await api.get("/produccion");
  return data?.data ?? data ?? [];
};

export const getProducciones = async () => {
  const { data } = await api.get("/produccion/all");
  return data?.data ?? data ?? [];
};

export const getProduccionesInactivas = async () => {
  const { data } = await api.get("/produccion/inactive");
  return data?.data ?? data ?? [];
};

export const getProduccionById = async (id) => {
  const { data } = await api.get(`/produccion/${id}`);
  return data?.data ?? data;
};

export const createProduccion = async (payload) => {
  const { data } = await api.post("/produccion", payload);
  return data?.data ?? data;
};

export const deleteProduccion = async (id, payload = {}) => {
  const { data } = await api.delete(`/produccion/${id}`, {
    data: payload,
  });
  return data?.data ?? data;
};

export const restoreProduccion = async (id) => {
  const { data } = await api.patch(`/produccion/${id}/restore`);
  return data?.data ?? data;
};