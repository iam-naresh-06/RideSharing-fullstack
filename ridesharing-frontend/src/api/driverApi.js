import api from "./axios";

// 🚗 Register Driver

export const registerDriver = async (data) => {
  const response = await api.post("/api/drivers/register", data);
  return response.data;
}

