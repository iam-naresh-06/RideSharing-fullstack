import api from "./axios";

// 🚗 Update Profile
export const updateDriverProfile = async (data) => {
  const response = await api.put("/api/drivers/me", data);
  return response.data;
};

// 🚗 Get Profile
export const getDriverProfile = async () => {
  const response = await api.get("/api/drivers/me");
  return response.data;
};

// 📜 Get Driver Rides
export const getDriverRides = async () => {
  const response = await api.get("/api/rides/driver");
  return response.data;
};

