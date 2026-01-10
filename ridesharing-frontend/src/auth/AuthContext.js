import { createContext, useContext, useState } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem("token");
    if (!token) return null;

    const decoded = jwtDecode(token);

    return {
      token,
      email: decoded.sub.split(":")[1], // USER:email or DRIVER:email
      role: decoded.sub.split(":")[0],  // USER or DRIVER
    };
  });

  const login = (token) => {
    localStorage.setItem("token", token);
    const decoded = jwtDecode(token);

    setAuth({
      token,
      email: decoded.sub.split(":")[1],
      role: decoded.sub.split(":")[0],
    });
  };

  const logout = () => {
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