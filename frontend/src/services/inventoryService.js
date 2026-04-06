const API_URL = "http://localhost:8080/api/inventario";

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

export const getInventario = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo obtener el inventario");
  }

  return data;
};

export const getInventarioStockBajo = async () => {
  const response = await fetch(`${API_URL}/stock-bajo`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo obtener el inventario con stock bajo");
  }

  return data;
};

export const getInventarioByMateriaPrima = async (materiaPrimaId) => {
  const response = await fetch(`${API_URL}/${materiaPrimaId}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo obtener el inventario de la materia prima");
  }

  return data;
};

export const updateInventarioStock = async (materiaPrimaId, cantidad) => {
  const response = await fetch(`${API_URL}/${materiaPrimaId}`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ cantidad }),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo actualizar el stock");
  }

  return data;
};