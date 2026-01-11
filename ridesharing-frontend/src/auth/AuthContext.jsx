import { createContext, useContext, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { logoutDriver } from "../api/driverRideApi";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem("token");
    if (!token) return null;

    try {
      const decoded = jwtDecode(token);
      return {
        token,
        role: decoded.sub.split(":")[0],
        email: decoded.sub.split(":")[1],
      };
    } catch {
      return null;
    }
  });

  // ✅ LOGIN
  const login = (token) => {
    localStorage.setItem("token", token);
    const decoded = jwtDecode(token);
    const authData = {
      token,
      role: decoded.sub.split(":")[0],
      email: decoded.sub.split(":")[1],
    };
    setAuth(authData);
    return authData;
  };

  // ✅ LOGOUT (THIS IS KEY)

  const logout = async () => {
    try {
      await logoutDriver(); // 🔥 notify backend
    } catch (e) {
      console.warn("Logout API failed, clearing token anyway");
    }

    localStorage.removeItem("token");
    setAuth(null);
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);