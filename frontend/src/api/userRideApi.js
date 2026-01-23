import api from "./axios";

export const requestRide = async (data) => {
  const response = await api.post("/api/rides", data);
  return response.data;
};

export const getUserRides = async () => {
  const response = await api.get("/api/rides/user");
  return response.data;
};

export const cancelRide = async (rideId) => {
  const response = await api.post(`/api/rides/${rideId}/cancel`);
  return response.data;
};

export const triggerSos = async (rideId) => {
  await api.post(`/api/rides/${rideId}/sos`);
};