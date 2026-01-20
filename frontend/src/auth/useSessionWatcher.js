import { useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";

export default function useSessionWatcher() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth?.token) return;

    const { exp } = jwtDecode(auth.token);
    const timeout = exp * 1000 - Date.now();

    if (timeout <= 0) {
      logout();
      navigate("/login", { replace: true });
      return;
    }

    const timer = setTimeout(() => {
      logout();
      navigate("/login", { replace: true });
    }, timeout);

    return () => clearTimeout(timer);
  }, [auth, logout, navigate]);
}