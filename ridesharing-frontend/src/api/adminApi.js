import api from "./axios";

export const getAllUsers = async () =>{

  const response = await api.get("/api/admin/users").then(res => res.data);
  return response
};

export const getAllDrivers = async () => {
  const response = await api.get("/api/admin/drivers").then(res => res.data);
  return response;
};

export const getAllRides = async () => {
  const response = await api.get("/api/admin/rides").then(res => res.data);
  return response;
};

export const forceDriverOffline = async (id) => {
  const response = await api.post(`/api/admin/drivers/${id}/offline`).then(res => res.data);
  return response;
}

export const getAdminAnalytics = async () => {
  const response = await api.get("/api/admin/analytics").then(res => res.data);
  return response;
}