const API_URL = "http://localhost:8080/api/ventas";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

const parseResponse = async (response) => {
  const text = await response.text();

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

export const getVentas = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudieron obtener las ventas");
  }

  return data;
};

export const getAllVentas = async () => {
  const response = await fetch(`${API_URL}/all`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudieron obtener todas las ventas");
  }

  return data;
};

export const getVentaById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo obtener la venta");
  }

  return data;
};

export const createVenta = async (payload) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo registrar la venta");
  }

  return data;
};

export const deleteVenta = async (id, payload = {}) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo dar de baja la venta");
  }

  return data;
};

export const restoreVenta = async (id) => {
  const response = await fetch(`${API_URL}/${id}/restore`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo restaurar la venta");
  }

  return data;
};

export const changeVentaStatus = async (id, estado) => {
  const response = await fetch(`${API_URL}/${id}/status`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ estado }),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo cambiar el estado");
  }

  return data;
};