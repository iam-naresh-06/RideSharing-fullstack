import api from "./axios";

// ---------- LOGIN ----------
export const login = async ({email,password}) => {
  const response = await api.post("/api/auth/login",{
      email,
      password 
    });
  return response.data;
};
