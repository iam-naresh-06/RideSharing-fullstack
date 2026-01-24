import api from "./axios";

// ---------- LOGIN ----------
export const login = async ({ email, password }) => {
  const response = await api.post("/api/auth/login", {
    email,
    password
  });
  return response.data;
};

export const sendOtp = async (phone) => {
  const response = await api.post("/api/auth/send-otp", { phone });
  return response.data;
};

export const verifyOtp = async (phone, otp, role = "USER") => {
  const response = await api.post("/api/auth/verify-otp", { phone, otp, role });
  // RETURNS: { token, isNewUser }
  return response.data;
};
