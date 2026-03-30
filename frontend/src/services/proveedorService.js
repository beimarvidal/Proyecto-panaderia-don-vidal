const API_URL = "http://localhost:8080/api/proveedores";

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

export const getProveedores = async () => {
  const response = await fetch(`${API_URL}/all`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudieron obtener los proveedores");
  }

  return data;
};

export const getProveedoresActivos = async () => {
  const response = await fetch(API_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(
      data?.message || "No se pudieron obtener los proveedores activos"
    );
  }

  return data;
};

export const getProveedoresInactivos = async () => {
  const response = await fetch(`${API_URL}/inactive`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(
      data?.message || "No se pudieron obtener los proveedores inactivos"
    );
  }

  return data;
};

export const getProveedorById = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo obtener el proveedor");
  }

  return data;
};

export const createProveedor = async (payload) => {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo crear el proveedor");
  }

  return data;
};

export const updateProveedor = async (id, payload) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo actualizar el proveedor");
  }

  return data;
};

export const deleteProveedor = async (id, motivoBaja = "") => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
    body: JSON.stringify({ motivoBaja }),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo dar de baja al proveedor");
  }

  return data;
};

export const restoreProveedor = async (id) => {
  const response = await fetch(`${API_URL}/${id}/restore`, {
    method: "PATCH",
    headers: getAuthHeaders(),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo restaurar el proveedor");
  }

  return data;
};

export const changeProveedorStatus = async (id, activo) => {
  const response = await fetch(`${API_URL}/${id}/status`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ activo }),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo cambiar el estado");
  }

  return data;
};