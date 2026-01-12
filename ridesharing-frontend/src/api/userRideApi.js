import api from "./axios";

// 🚕 Request Ride
export const requestRide = async (pickupLocation, dropLocation) => {
  const response = await api.post("/api/rides", {
    pickupLocation,
    dropLocation,
  });
  return response.data;
};

// 📄 View User Rides
export const getUserRides = async () => {
  const response = await api.get("/api/rides/user");
  return response.data;
};

