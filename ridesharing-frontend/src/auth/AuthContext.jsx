import { createContext, useContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(undefined);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setAuth(null);
      return;
    }

    try {
      const decoded = jwtDecode(token);

      setAuth({
        token,
        email: decoded.sub,          // ✅ email
        role: decoded.role,          // ✅ role from claim
      });
    } catch {
      localStorage.removeItem("token");
      setAuth(null);
    }
  }, []);

  const login = (token) => {
    localStorage.setItem("token", token);
    const decoded = jwtDecode(token);

    const authData = {
      token,
      email: decoded.sub,
      role: decoded.role,
    };

    setAuth(authData);
    return authData;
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