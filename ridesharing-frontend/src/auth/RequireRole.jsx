import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

const RequireRole = ({ role, children }) => {
  const { auth } = useAuth();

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

export default RequireRole;