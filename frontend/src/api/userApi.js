import api from "./axios";

// 🚕 Register User
export const registerUser = async (data) => {
  const response = await api.post("/api/users/register", data);
  return response.data;
};

// 👤 Update Profile
export const updateUserProfile = async (data) => {
  const response = await api.put("/api/users/me", data);
  return response.data;
};

// 👤 Get Profile
export const getMyProfile = async () => {
  const response = await api.get("/api/users/me");
  return response.data;
};

// 📜 Get User Rides
export const getUserRides = async () => {
  const response = await api.get("/api/rides/user");
  return response.data;
};