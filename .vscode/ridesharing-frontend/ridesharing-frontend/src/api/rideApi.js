import api from "./axios";

/* ================= USER ================= */

// Request a ride
export const requestRide = (data) => {
  return api.post("/api/rides", data).then(res => res.data);
};

// Get user ride history
export const getUserRides = () => {
  return api.get("/api/rides/user").then(res => res.data);
};


/* ================= DRIVER ================= */

// Get rides visible to driver
export const getDriverRides = () => {
  return api.get("/api/rides/driver").then(res => res.data);
};

// Accept ride
export const acceptRide = (rideId) => {
  return api.post(`/api/rides/${rideId}/accept`).then(res => res.data);
};

// Decline ride
export const declineRide = (rideId) => {
  return api.post(`/api/rides/${rideId}/decline`).then(res => res.data);
};

// Start ride
export const startRide = (rideId) => {
  return api.post(`/api/rides/${rideId}/start`).then(res => res.data);
};

// Complete ride
export const completeRide = (rideId) => {
  return api.post(`/api/rides/${rideId}/complete`);
};
