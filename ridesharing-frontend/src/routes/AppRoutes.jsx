import { Routes, Route, Navigate } from "react-router-dom";

import RequireRole from "../auth/RequireRole";
import { useAuth } from "../auth/AuthContext";
import Login from "../auth/Login";

import UserDashboard from "../pages/user/UserDashboard";
import DriverDashboard from "../pages/driver/DriverDashboard";
import Unauthorized from "../pages/Unauthorized";
import AdminDashboard from "../pages/admin/AdminDashboard";

const AppRoutes = () => {
  const { auth } = useAuth();

  return (
    <Routes>

      {/* ADMIN */}
      <Route
        path="/admin"
        element={
          <RequireRole role="ADMIN">
            <AdminDashboard />
          </RequireRole>
        }
      />

      {/* DEFAULT */}
      <Route
        path="/"
        element={
          auth
            ? auth.role === "USER"
              ? <Navigate to="/user" replace />
              : <Navigate to="/driver" replace />
            : <Navigate to="/login" replace />
        }
      />

      {/* PUBLIC */}
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* USER */}
      <Route
        path="/user"
        element={
          <RequireRole role="USER">
            <UserDashboard />
          </RequireRole>
        }
      />

      {/* DRIVER */}
      <Route
        path="/driver"
        element={
          <RequireRole role="DRIVER">
            <DriverDashboard />
          </RequireRole>
        }
      />

      {/* FALLBACK */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;