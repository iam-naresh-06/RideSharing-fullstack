import { useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { useAuth } from "./AuthContext";
import { useNavigate } from "react-router-dom";

export default function useSessionWatcher() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  const token = auth?.token;

  useEffect(() => {
    if (!token) return;

    let exp;
    try {
      ({ exp } = jwtDecode(token));
    } catch {
      exp = undefined;
    }

    const timeout = exp ? exp * 1000 - Date.now() : NaN;

    if (!Number.isFinite(timeout) || timeout <= 0) {
      logout();
      navigate("/login", { replace: true });
      return;
    }

    const timer = setTimeout(() => {
      logout();
      navigate("/login", { replace: true });
    }, timeout);

    return () => clearTimeout(timer);
  }, [token, logout, navigate]);
}
