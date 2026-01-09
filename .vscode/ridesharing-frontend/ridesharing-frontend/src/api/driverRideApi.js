import axiosInstance from "./axiosInstance";

// DRIVER → view available rides
export const getAvailableRides = async () => {
  const response = await axiosInstance.get("/api/rides/available");
  return response.data;
};

// DRIVER → view assigned rides
export const getDriverRides = async () => {
  const response = await axiosInstance.get("/api/rides/driver");
  return response.data;
};

// DRIVER → accept ride
export const acceptRide = async (rideId) => {
  const response = await axiosInstance.post(`/api/rides/${rideId}/accept`);
  return response.data;
};

// DRIVER → decline ride
export const declineRide = async (rideId) => {
  const response = await axiosInstance.post(`/api/rides/${rideId}/decline`);
  return response.data;
};

// DRIVER → start ride
export const startRide = async (rideId) => {
  const response = await axiosInstance.post(`/api/rides/${rideId}/start`);
  return response.data;
};

// DRIVER → complete ride
export const completeRide = async (rideId) => {
  const response = await axiosInstance.post(`/api/rides/${rideId}/complete`);
  return response.data;
};
