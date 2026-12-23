import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { getMyProfile } from "../api/userApi";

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

  // React to global 401s from the axios client
  useEffect(() => {
    const handleUnauthorized = () => setAuth(null);
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  // Fetch extra profile data (name, picture)
  const refreshUser = useCallback(async () => {
    try {
      const userProfile = await getMyProfile();

      setAuth((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          ...userProfile, // Merge name, profilePicture, etc.
        };
      });
    } catch (err) {
      console.error("Failed to refresh user in context", err);
    }
  }, []);

  const login = useCallback(
    (token) => {
      localStorage.setItem("token", token);
      const decoded = jwtDecode(token);

      const initialAuth = {
        token,
        email: decoded.sub,
        role: decoded.role,
      };

      setAuth(initialAuth);

      // Immediately fetch full profile; the token is already in localStorage
      // so the axios request interceptor can attach it synchronously.
      void refreshUser();

      return initialAuth;
    },
    [refreshUser]
  );

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setAuth(null);
  }, []);

  const value = useMemo(
    () => ({ auth, login, logout, refreshUser }),
    [auth, login, logout, refreshUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
