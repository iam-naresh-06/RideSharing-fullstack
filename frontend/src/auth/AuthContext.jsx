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

  // Fetch extra profile data (name, picture)
  const refreshUser = async () => {
    try {
      // Avoid circular dependency if possible, or dynamic import
      const { getMyProfile } = await import("../api/userApi");
      const userProfile = await getMyProfile();

      setAuth(prev => {
        if (!prev) return null;
        return {
          ...prev,
          ...userProfile // Merge name, profilePicture, etc.
        };
      });
    } catch (err) {
      console.error("Failed to refresh user in context", err);
    }
  };

  const login = async (token) => {
    localStorage.setItem("token", token);
    const decoded = jwtDecode(token);

    const initialAuth = {
      token,
      email: decoded.sub,
      role: decoded.role,
    };

    setAuth(initialAuth);

    // Immediately fetch full profile
    setTimeout(() => { // slight delay to ensure token is ready in axios interceptor if needed
      refreshUser();
    }, 100);

    return initialAuth;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setAuth(null);
  };

  return (
    <AuthContext.Provider value={{ auth, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);