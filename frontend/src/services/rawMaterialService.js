const API_URL = "http://localhost:8080/api/materias-primas";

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

export const getMateriasPrimas = async () => {
  const response = await fetch(`${API_URL}/all`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudieron obtener las materias primas");
  }

  return data;
};

export const getMateriasPrimasActivas = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudieron obtener las materias primas activas");
  }

  return data;
};

export const getMateriasPrimasInactivas = async () => {
  const response = await fetch(`${API_URL}/inactive`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudieron obtener las materias primas inactivas");
  }

  return data;
};

export const createMateriaPrima = async (payload) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo crear la materia prima");
  }

  return data;
};

export const updateMateriaPrima = async (id, payload) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo actualizar la materia prima");
  }

  return data;
};

export const deleteMateriaPrima = async (id, motivoBaja = "") => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
    body: JSON.stringify({ motivoBaja }),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo dar de baja la materia prima");
  }

  return data;
};

export const restoreMateriaPrima = async (id) => {
  const response = await fetch(`${API_URL}/${id}/restore`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo restaurar la materia prima");
  }

  return data;
};