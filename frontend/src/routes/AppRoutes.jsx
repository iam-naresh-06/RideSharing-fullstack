import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import RequireRole from "../auth/RequireRole";

// Eagerly loaded public/auth pages (needed for first paint)
import LandingPage from "../pages/LandingPage";
import Unauthorized from "../pages/Unauthorized";
import NotFound from "../pages/NotFound";
import { useAuth } from "../auth/AuthContext";
import AuthPage from "../auth/AuthPage";
import DriverAuthPage from "../auth/DriverAuthPage";
import AdminAuthPage from "../auth/AdminAuthPage";
import UserLayout from "../layouts/UserLayout";
import DriverLayout from "../layouts/DriverLayout";
import AuthLayout from "../layouts/authLayout";

// Lazily loaded app pages (route-level code splitting)
const UserDashboard = lazy(() => import("../pages/user/UserDashboard"));
const WalletPage = lazy(() => import("../pages/WalletPage"));
const RideHistoryPage = lazy(() => import("../pages/RideHistoryPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));

const DriverDashboard = lazy(() => import("../pages/driver/DriverDashboard"));
const DriverRegistration = lazy(() => import("../pages/driver/DriverRegistration"));
const DriverStatus = lazy(() => import("../pages/driver/DriverStatus"));

const AdminLayout = lazy(() => import("../pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const AdminUsers = lazy(() => import("../pages/admin/AdminUsers"));
const AdminDrivers = lazy(() => import("../pages/admin/AdminDrivers"));
const AdminRides = lazy(() => import("../pages/admin/AdminRides"));
const AdminPricing = lazy(() => import("../pages/admin/AdminPricing"));

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
      <div
        role="status"
        aria-label="Loading"
        className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"
      />
    </div>
  );
}

export default function AppRoutes() {
  const { auth } = useAuth();

  return (
    <Suspense fallback={<PageLoader />}>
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
      <Route path="*" element={<NotFound />} />

    </Routes>
    </Suspense>
  );
}