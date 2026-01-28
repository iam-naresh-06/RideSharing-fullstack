import api from "./axios";

// ---------- USER ----------
export const requestRide = (pickupLocation, dropLocation) =>
  api.post("/api/rides", { pickupLocation, dropLocation })
    .then(res => res.data);

export const getFareEstimate = (vehicleType, distance) =>
  api.get(`/api/rides/estimate?type=${vehicleType}&distance=${distance}`)
    .then(res => res.data);

export const getUserRides = () =>
  api.get("/api/rides/user")
    .then(res => res.data);

// ---------- DRIVER ----------
export const getAvailableRides = () =>
  api.get("/api/rides/available")
    .then(res => res.data);

export const getDriverRides = () =>
  api.get("/api/rides/driver")
    .then(res => res.data);

export const acceptRide = (rideId) =>
  api.post(`/api/rides/${rideId}/accept`)
    .then(res => res.data);

export const declineRide = (rideId) =>
  api.post(`/api/rides/${rideId}/decline`)
    .then(res => res.data);

export const startRide = (rideId, otp) =>
  api.post(`/api/rides/${rideId}/start?otp=${otp}`)
    .then(res => res.data);

export const completeRide = (rideId) =>
  api.post(`/api/rides/${rideId}/complete`)
    .then(res => res.data);