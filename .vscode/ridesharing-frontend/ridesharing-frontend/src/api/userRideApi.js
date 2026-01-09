import axiosInstance from "./axiosInstance";

// 🚕 Request Ride
export const requestRide = async (pickupLocation, dropLocation) => {
  const response = await axiosInstance.post("/api/rides", {
    pickupLocation,
    dropLocation
  });
  return response.data;
};

// 📄 View User Rides
export const getUserRides = async () => {
  const response = await axiosInstance.get("/api/rides/user");
  return response.data;
};