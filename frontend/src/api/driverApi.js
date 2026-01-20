import api from "./axios";

// 🚗 Register Driver

export const registerDriver = async (data) => {
  const response = await api.post("/api/drivers/register", data);
  return response.data;
}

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

