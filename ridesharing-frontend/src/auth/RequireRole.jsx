import { Navigate, Outlet } from "react-router-dom";
import { getTokenData } from "../utils/jwt";

const RequireRole = ({ role }) => {
  const auth = getTokenData();

  if (!auth) {
    return <Navigate to="/login" replace />;
  }

  if (auth.role !== role) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default RequireRole;