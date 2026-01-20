import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function RequireRole({ role, children }) {
  const { auth } = useAuth();

  // 🔄 Wait until auth is resolved
  if (auth === undefined) {
    return null; // or loading spinner
  }

  // ❌ Not logged in
  if (!auth) {
    return <Navigate to="/login" replace />;
  }

  // ❌ Wrong role
  if (auth.role !== role) {
    return <Navigate to="/unauthorized" replace />;
  }

  // ✅ Authorized
  return children;
}