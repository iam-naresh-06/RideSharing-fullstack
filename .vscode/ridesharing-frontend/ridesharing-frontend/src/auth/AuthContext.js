import { createContext, useContext, useState } from "react";
import { getTokenData } from "../utils/jwt";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getTokenData());

  const login = (token) => {
    localStorage.setItem("token", token);
    setAuth(getTokenData());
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
}

export function useAuth() {
  return useContext(AuthContext);
}