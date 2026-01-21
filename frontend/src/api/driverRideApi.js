import api from "./axios";

// 🚗 Driver → available rides
export const getAvailableRides = async () => {
  const response = await api.get("/api/rides/available");
  return response.data;
};

// 🚗 Driver → assigned rides
export const getDriverRides = async () => {
  const response = await api.get("/api/rides/driver");
  return response.data;
};

// 🚗 Accept ride
export const acceptRide = async (rideId) => {
  const response = await api.post(`/api/rides/${rideId}/accept`);
  return response.data;
};

// 🚗 Decline ride
export const declineRide = async (rideId) => {
  const response = await api.post(`/api/rides/${rideId}/decline`);
  return response.data;
};

// 🚗 Start ride
export const startRide = async (rideId, otp) => {
  const response = await api.post(`/api/rides/${rideId}/start`, null, {
    params: { otp }
  });
  return response.data;
};

// 🚗 Complete ride
export const completeRide = async (rideId) => {
  const response = await api.post(`/api/rides/${rideId}/complete`);
  return response.data;
};

// 🚗 Driver → logout
export const logoutDriver = async () => {
  const response = await api.post("/api/drivers/logout");
  return response.data;
};

// 🚗 Set Driver Availability
export const setDriverAvailability = async (status) => {
  const response = await api.post(`/api/drivers/availability/${status}`);
  return response.data;
};

// 🚗 Update Driver Location
export const updateDriverLocation = async (rideId, lng, lat) => {
  const response = await api.post(`/api/drivers/location/${rideId}`, null, {
    params: { lng, lat },
  });
  return response.data;
};