const API_URL = "http://localhost:8080/api/movimientos-inventario";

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

export const getMovimientosInventario = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudieron obtener los movimientos");
  }

  return data;
};

export const getMovimientosByMateriaPrima = async (materiaPrimaId) => {
  const response = await fetch(`${API_URL}/materia-prima/${materiaPrimaId}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudieron obtener los movimientos de la materia prima");
  }

  return data;
};

export const getMovimientosByTipo = async (tipoMovimiento) => {
  const response = await fetch(`${API_URL}/tipo/${tipoMovimiento}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudieron obtener los movimientos por tipo");
  }

  return data;
};

export const createMovimientoInventario = async (payload) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo registrar el movimiento");
  }

  return data;
};