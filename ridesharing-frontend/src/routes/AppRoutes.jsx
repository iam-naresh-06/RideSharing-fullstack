import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import RequireRole from "../auth/RequireRole";
import { useAuth } from "../auth/AuthContext";
import Login from "../auth/Login";

import UserDashboard from "../pages/user/UserDashboard";
import DriverDashboard from "../pages/driver/DriverDashboard";
import Unauthorized from "../pages/Unauthorized";

const AppRoutes = () => {
  const { auth } = useAuth();

  return (
    <BrowserRouter>
      <Routes>

        {/* ✅ DEFAULT ROUTE */}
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

        {/* USER ONLY */}
        <Route
          path="/user"
          element={
            <RequireRole role="USER">
              <UserDashboard />
            </RequireRole>
          }
        />

        {/* DRIVER ONLY */}
        <Route
          path="/driver"
          element={
            <RequireRole role="DRIVER">
              <DriverDashboard />
            </RequireRole>
          }
        />

        {/* CATCH ALL */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;