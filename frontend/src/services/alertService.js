import api from "./api";

export const getAlertasActivas = async () => {
  const { data } = await api.get("/alertas");
  return data?.data ?? data ?? [];
};

export const getAlertas = async () => {
  const { data } = await api.get("/alertas/all");
  return data?.data ?? data ?? [];
};

export const getAlertasInactivas = async () => {
  const { data } = await api.get("/alertas/inactive");
  return data?.data ?? data ?? [];
};

export const getAlertasPendientes = async () => {
  const { data } = await api.get("/alertas/pending");
  return data?.data ?? data ?? [];
};

export const getAlertaById = async (id) => {
  const { data } = await api.get(`/alertas/${id}`);
  return data?.data ?? data;
};

export const createAlerta = async (payload) => {
  const { data } = await api.post("/alertas", payload);
  return data?.data ?? data;
};

export const generarAlertasStockMinimo = async () => {
  const { data } = await api.post("/alertas/generate/stock-minimo");
  return data?.data ?? data;
};

export const marcarAlertaAtendida = async (id) => {
  const { data } = await api.patch(`/alertas/${id}/attend`);
  return data?.data ?? data;
};

export const reabrirAlerta = async (id) => {
  const { data } = await api.patch(`/alertas/${id}/reopen`);
  return data?.data ?? data;
};

export const deleteAlerta = async (id, payload = {}) => {
  const { data } = await api.delete(`/alertas/${id}`, {
    data: payload,
  });
  return data?.data ?? data;
};

export const restoreAlerta = async (id) => {
  const { data } = await api.patch(`/alertas/${id}/restore`);
  return data?.data ?? data;
};