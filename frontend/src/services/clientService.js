import api from "./api";

const BASE_URL = "/clientes";

export const getClientes = async () => {
  const response = await api.get(BASE_URL);
  return response.data;
};

export const getClientesActivos = async () => {
  const response = await api.get(BASE_URL);
  return response.data;
};

export const getAllClientes = async () => {
  const response = await api.get(`${BASE_URL}/all`);
  return response.data;
};

export const getInactiveClientes = async () => {
  const response = await api.get(`${BASE_URL}/inactive`);
  return response.data;
};

export const getClienteById = async (id) => {
  const response = await api.get(`${BASE_URL}/${id}`);
  return response.data;
};

export const createCliente = async (clienteData) => {
  const response = await api.post(BASE_URL, clienteData);
  return response.data.data;
};

export const updateCliente = async (id, clienteData) => {
  const response = await api.put(`${BASE_URL}/${id}`, clienteData);
  return response.data.data;
};

export const deleteCliente = async (id, motivoBaja = "") => {
  const response = await api.delete(`${BASE_URL}/${id}`, {
    data: { motivoBaja },
  });
  return response.data.data;
};

export const restoreCliente = async (id) => {
  const response = await api.patch(`${BASE_URL}/${id}/restore`);
  return response.data;
};