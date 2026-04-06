const API_URL = "http://localhost:8080/api/recetas";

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

export const getRecetasActivas = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "Error al obtener recetas activas");
  }

  return data?.data ?? data ?? [];
};

export const getRecetasAll = async () => {
  const response = await fetch(`${API_URL}/all`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "Error al obtener todas las recetas");
  }

  return data?.data ?? data ?? [];
};

export const getRecetasInactivas = async () => {
  const response = await fetch(`${API_URL}/inactive`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "Error al obtener recetas inactivas");
  }

  return data?.data ?? data ?? [];
};

export const getRecetaById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "Error al obtener la receta");
  }

  return data?.data ?? data;
};

export const createReceta = async (payload) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "Error al crear la receta");
  }

  return data?.data ?? data;
};

export const updateReceta = async (id, payload) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "Error al actualizar la receta");
  }

  return data?.data ?? data;
};

export const deleteReceta = async (id, payload = {}) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "Error al eliminar la receta");
  }

  return data?.data ?? data;
};

export const restoreReceta = async (id) => {
  const response = await fetch(`${API_URL}/${id}/restore`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "Error al restaurar la receta");
  }

  return data?.data ?? data;
};