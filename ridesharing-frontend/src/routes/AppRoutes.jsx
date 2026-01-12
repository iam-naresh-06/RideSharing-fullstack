import { Routes, Route, Navigate } from "react-router-dom";
import RequireRole from "../auth/RequireRole";

import Login from "../auth/Login";
import UserDashboard from "../pages/user/UserDashboard";
import DriverDashboard from "../pages/driver/DriverDashboard";
import Unauthorized from "../pages/Unauthorized";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminLayout from "../pages/admin/AdminLayout";
import AdminUsers from "../pages/admin/AdminUsers";
import AdminDrivers from "../pages/admin/AdminDrivers";
import AdminRides from "../pages/admin/AdminRides";

import { useAuth } from "../auth/AuthContext";

export default function AppRoutes() {
  const { auth } = useAuth();

  return (
    <Routes>
      {/* DEFAULT */}
      <Route
        path="/"
        element={
          auth ? (
            auth.role === "ADMIN" ? (
              <Navigate to="/admin" replace />
            ) : auth.role === "DRIVER" ? (
              <Navigate to="/driver" replace />
            ) : (
              <Navigate to="/user" replace />
            )
          ) : (
            <Navigate to="/login" replace />
          )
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

      {/* ADMIN */}
      <Route
        path="/admin"
        element={
          <RequireRole role="ADMIN">
            <AdminLayout />
          </RequireRole>
        }
      />
      {/* ADMIN Drivers */}
      <Route
        path="/admin/drivers"
        element={
          <RequireRole role="ADMIN">
            <AdminDrivers />
          </RequireRole>
        }
      />
      {/* ADMIN Users */}
      <Route
        path="/admin/users"
        element={
          <RequireRole role="ADMIN">
            <AdminUsers />
          </RequireRole>
        }
      />
      <Route index element={<AdminDashboard />} />
      <Route path="/admin/rides" element={<AdminRides />} />
      

      {/* FALLBACK */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}