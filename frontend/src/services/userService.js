import api from "./api";

const ROLE_LABEL_MAP = {
  ADMIN: "Administrador",
  ADMINISTRADOR: "Administrador",
  SUPERVISOR: "Supervisor",
  EMPLEADO: "Empleado",
  USER: "Empleado",
  VENDEDOR: "Vendedor",
  PRODUCCION: "Producción",
  ALMACEN: "Almacén",
  GERENTE: "Gerente",
};

const ROLE_BACKEND_MAP = {
  Administrador: "ADMIN",
  Supervisor: "SUPERVISOR",
  Empleado: "EMPLEADO",
  Vendedor: "VENDEDOR",
  Producción: "PRODUCCION",
  Almacén: "ALMACEN",
  Gerente: "GERENTE",
  ADMIN: "ADMIN",
  ADMINISTRADOR: "ADMIN",
  SUPERVISOR: "SUPERVISOR",
  EMPLEADO: "EMPLEADO",
  USER: "EMPLEADO",
  VENDEDOR: "VENDEDOR",
  PRODUCCION: "PRODUCCION",
  ALMACEN: "ALMACEN",
  GERENTE: "GERENTE",
};

const normalizeRole = (role) => {
  const raw = String(role || "").trim();
  const key = raw.toUpperCase();
  return ROLE_LABEL_MAP[key] || raw || "Empleado";
};

const denormalizeRole = (role) => {
  const raw = String(role || "").trim();
  return ROLE_BACKEND_MAP[raw] || raw.toUpperCase();
};

const normalizeUser = (user) => {
  const rawRoles = Array.isArray(user.roles) ? user.roles : [];
  const normalizedRoles = rawRoles.map(normalizeRole);

  return {
    id: user.id ?? null,
    nombre: user.nombre || "",
    apellido: user.apellido || "",
    fullName: `${user.nombre || ""} ${user.apellido || ""}`.trim(),
    username: user.username || "",
    email: user.email || "",
    telefono: user.telefono || "",
    direccion: user.direccion || "",
    fechaNacimiento: user.fechaNacimiento || "",
    activo: user.activo === true,
    status: user.activo ? "Activo" : "Inactivo",
    motivoBaja: user.motivoBaja || "",
    deletedAt: user.deletedAt || null,
    roles: normalizedRoles,
    role: normalizedRoles.length > 0 ? normalizedRoles[0] : "Empleado",
    createdAt: user.createdAt || null,
    updatedAt: user.updatedAt || null,
  };
};

const mapResponse = (response) => {
  return Array.isArray(response?.data)
    ? response.data.map(normalizeUser)
    : [];
};

export const getActiveUsers = async () => {
  const response = await api.get("/admin/users");
  return mapResponse(response);
};

export const getInactiveUsers = async () => {
  const response = await api.get("/admin/users/inactive");
  return mapResponse(response);
};

export const getAllUsers = async () => {
  const response = await api.get("/admin/users/all");
  return mapResponse(response);
};

export const getAllRoles = async () => {
  const response = await api.get("/admin/roles");
  const roles = Array.isArray(response?.data) ? response.data : [];
  return roles.map(normalizeRole);
};

export const createUser = async (data) => {
  const payload = {
    nombre: data.nombre?.trim() || "",
    apellido: data.apellido?.trim() || "",
    username: data.username?.trim() || "",
    email: data.email?.trim() || "",
    password: data.password || "",
    telefono: data.telefono?.trim() || null,
    direccion: data.direccion?.trim() || null,
    fechaNacimiento: data.fechaNacimiento || null,
    roles: [denormalizeRole(data.role)],
  };

  const response = await api.post("/admin/users", payload);
  return response.data;
};

export const updateUser = async (id, data) => {
  const payload = {
    nombre: data.nombre?.trim() || "",
    apellido: data.apellido?.trim() || "",
    username: data.username?.trim() || "",
    email: data.email?.trim() || "",
    telefono: data.telefono?.trim() || null,
    direccion: data.direccion?.trim() || null,
    fechaNacimiento: data.fechaNacimiento || null,
    activo: data.status === "Activo",
    roles: [denormalizeRole(data.role)],
  };

  if (data.password && data.password.trim() !== "") {
    payload.password = data.password.trim();
  }

  const response = await api.put(`/admin/users/${id}`, payload);
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await api.delete(`/admin/users/${id}`);
  return response.data;
};

export const restoreUser = async (id) => {
  const response = await api.patch(`/admin/users/${id}/restore`);
  return response.data;
};