import api from "./api";

export const adminLogin = async (data) => {
  const response = await api.post("/admin/login", data);
  return response.data;
};

export const adminRegister = async (data) => {
  const response = await api.post("/admin/register", data);
  return response.data;
};

export const adminLogout = async () => {
  const response = await api.post("/admin/logout");
  return response.data;
};

export const getAdminDashboard = async () => {
  const response = await api.get("/admin/dashboard");
  return response.data;
};

export const getAllAdminUsers = async () => {
  const response = await api.get("/admin/users");
  return response.data;
};

export const getAllAdminMechanics = async () => {
  const response = await api.get("/admin/mechanics");
  return response.data;
};

export const approveAdminMechanic = async (mechanicId, isApproved = true) => {
  const response = await api.patch(`/admin/mechanics/${mechanicId}/approve`, {
    isApproved,
  });
  return response.data;
};

export const toggleAdminUserBlock = async (userId) => {
  const response = await api.patch(`/admin/users/${userId}/block`);
  return response.data;
};

export const getAllAdminProducts = async () => {
  const response = await api.get("/admin/products");
  return response.data;
};
