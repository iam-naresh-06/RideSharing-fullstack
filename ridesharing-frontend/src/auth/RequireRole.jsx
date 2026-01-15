import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function RequireRole({ role, children }) {
  const { auth } = useAuth();
  const location = useLocation();
  // ❌ Not logged in
  if (!auth) {
    return <Navigate to="/login" replace />;
  }

  // ❌ Logged in but wrong role
  if (auth.role !== role) {
    return <Navigate to="/unauthorized" replace />;
  }

  // ✅ Authorized
  return children;
};

