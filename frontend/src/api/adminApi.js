import api from "./axios";

// ---------- USER ----------
export const getAllUsers = async () => {
  const response = await api.get("/api/admin/users").then(res => res.data);
  return response
};


export const toggleUserStatus = async (id) => {
  const response = await api.post(`/api/admin/users/${id}/toggle`).then(res => res.data);
  return response;
}

export const getUserDetails = async (id) => {
  const response = await api.get(`/api/admin/users/${id}`).then(res => res.data);
  return response;
};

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

export const getDriverDetails = async (id) => {
  const response = await api.get(`/api/admin/drivers/${id}`).then(res => res.data);
  return response;
};

export const verifyDriver = async (id, status) => {
  // status: "APPROVED" | "REJECTED"
  const response = await api.post(`/api/admin/drivers/${id}/verify`, { status }).then(res => res.data);
  return response;
};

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

export const getRevenueOverTime = async (days = 30) => {
  const response = await api.get(`/api/admin/analytics/revenue-over-time?days=${days}`).then(res => res.data);
  return response;
}

export const getRidesOverTime = async (days = 30) => {
  const response = await api.get(`/api/admin/analytics/rides-over-time?days=${days}`).then(res => res.data);
  return response;
}

// ---------- PRICING ----------
export const getAllPricing = async () => {
  const response = await api.get("/api/admin/pricing").then(res => res.data);
  return response;
};

export const updatePricing = async (vehicleType, settings) => {
  const response = await api.put(`/api/admin/pricing/${vehicleType}`, settings).then(res => res.data);
  return response;
};