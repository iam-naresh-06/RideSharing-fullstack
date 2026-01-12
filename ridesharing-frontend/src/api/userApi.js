import api from "./axios";

// 🚕 Register User
export const registerUser = async (data) => {
  const response = await api.post("/api/users/register", data);
  return response.data;
};