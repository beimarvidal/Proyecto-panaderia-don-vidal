import api from "./api";

export const getUsers = async () => {
  const { data } = await api.get("/admin/users");
  return data;
};

export const getAllUsers = async () => {
  const { data } = await api.get("/admin/users/all");
  return data;
};

export const getInactiveUsers = async () => {
  const { data } = await api.get("/admin/users/inactive");
  return data;
};

export const getUserById = async (id) => {
  const { data } = await api.get(`/admin/users/${id}`);
  return data;
};

export const createUser = async (payload) => {
  const { data } = await api.post("/admin/users", payload);
  return data.data;
};

export const updateUser = async (id, payload) => {
  const { data } = await api.put(`/admin/users/${id}`, payload);
  return data.data;
};

export const deleteUser = async (id, payload = {}) => {
  const { data } = await api.delete(`/admin/users/${id}`, {
    data: payload,
  });
  return data.data;
};

export const restoreUser = async (id) => {
  const { data } = await api.patch(`/admin/users/${id}/restore`);
  return data;
};

export const getRoles = async () => {
  const { data } = await api.get("/admin/roles");
  return data;
};