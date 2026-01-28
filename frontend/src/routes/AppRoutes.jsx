import { Routes, Route, Navigate } from "react-router-dom";
import RequireRole from "../auth/RequireRole";

import UserDashboard from "../pages/user/UserDashboard";
import WalletPage from "../pages/WalletPage";
import DriverDashboard from "../pages/driver/DriverDashboard";
import RideHistoryPage from "../pages/RideHistoryPage";
import ProfilePage from "../pages/ProfilePage";
import LandingPage from "../pages/LandingPage";
import Unauthorized from "../pages/Unauthorized";

import AdminLayout from "../pages/admin/AdminLayout";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminUsers from "../pages/admin/AdminUsers";
import AdminDrivers from "../pages/admin/AdminDrivers";
import AdminRides from "../pages/admin/AdminRides";
import AdminPricing from "../pages/admin/AdminPricing";

import { useAuth } from "../auth/AuthContext";
import AuthPage from "../auth/AuthPage";
import DriverAuthPage from "../auth/DriverAuthPage";
import AdminAuthPage from "../auth/AdminAuthPage";

import DriverRegistration from "../pages/driver/DriverRegistration";
import DriverStatus from "../pages/driver/DriverStatus";

import UserLayout from "../layouts/UserLayout";
import DriverLayout from "../layouts/DriverLayout";
import AuthLayout from "../layouts/authLayout";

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
            <LandingPage />
          )
        }
      />

      {/* PUBLIC */}
      <Route path="/login"
        element={
          <AuthLayout>
            <AuthPage />
          </AuthLayout>
        } />

      <Route path="/driver/login"
        element={
          <AuthLayout>
            <DriverAuthPage />
          </AuthLayout>
        } />

      <Route path="/driver/register"
        element={
          <DriverRegistration />
        } />

      <Route path="/driver/status"
        element={
          <DriverStatus />
        } />

      <Route path="/admin/login"
        element={
          <AuthLayout>
            <AdminAuthPage />
          </AuthLayout>
        } />

      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* USER */}
      <Route
        path="/user"
        element={
          <RequireRole role="USER">
            <UserLayout>
              <UserDashboard />
            </UserLayout>
          </RequireRole>
        }
      />
      <Route
        path="/user/wallet"
        element={
          <RequireRole role="USER">
            <UserLayout>
              <WalletPage />
            </UserLayout>
          </RequireRole>
        }
      />
      <Route
        path="/user/history"
        element={
          <RequireRole role="USER">
            <UserLayout>
              <RideHistoryPage role="USER" />
            </UserLayout>
          </RequireRole>
        }
      />
      <Route
        path="/user/profile"
        element={
          <RequireRole role="USER">
            <UserLayout>
              <ProfilePage role="USER" />
            </UserLayout>
          </RequireRole>
        }
      />

      {/* DRIVER */}
      <Route
        path="/driver"
        element={
          <RequireRole role="DRIVER">
            <DriverLayout>
              <DriverDashboard />
            </DriverLayout>
          </RequireRole>
        }
      />
      <Route
        path="/driver/wallet"
        element={
          <RequireRole role="DRIVER">
            <DriverLayout>
              <WalletPage />
            </DriverLayout>
          </RequireRole>
        }
      />
      <Route
        path="/driver/history"
        element={
          <RequireRole role="DRIVER">
            <DriverLayout>
              <RideHistoryPage role="DRIVER" />
            </DriverLayout>
          </RequireRole>
        }
      />
      <Route
        path="/driver/profile"
        element={
          <RequireRole role="DRIVER">
            <DriverLayout>
              <ProfilePage role="DRIVER" />
            </DriverLayout>
          </RequireRole>
        }
      />

      {/* 🔥 ADMIN (NESTED — VERY IMPORTANT) */}
      <Route
        path="/admin"
        element={
          <RequireRole role="ADMIN">
            <AdminLayout />
          </RequireRole>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="drivers" element={<AdminDrivers />} />
        <Route path="rides" element={<AdminRides />} />
        <Route path="pricing" element={<AdminPricing />} />
      </Route>

      {/* FALLBACK */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}