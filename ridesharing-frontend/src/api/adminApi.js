import api from "./axios";

// ---------- USER ----------
export const getAllUsers = async () =>{
  const response = await api.get("/api/admin/users").then(res => res.data);
  return response
};


export const toggleUserStatus = async (id) => {
  const response = await api.post(`/api/admin/users/${id}/toggle`).then(res => res.data);
  return response;
}

// ---------- DRIVER ----------
export const getAllDrivers = async () => {
  const response = await api.get("/api/admin/drivers").then(res => res.data);
  return response;
};


export const toggleDriverStatus = async (id) => {
  const response = await api.post(`/api/admin/driver/${id}/toggle`).then(res => res.data);
  return response;
}

export const forceDriverOffline = async (id) => {
  const response = await api.post(`/api/admin/driver/${id}/offline`).then(res => res.data);
  return response;
}

// ---------- RIDES ----------
export const getAllRides = async () => {
  const response = await api.get("/api/admin/rides").then(res => res.data);
  return response;
};

// ---------- ANALYTICS ----------
export const getAdminAnalytics = async () => {
  const response = await api.get("/api/admin/analytics").then(res => res.data);
  return response;
}