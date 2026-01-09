import { BrowserRouter, Routes, Route } from "react-router-dom";
import RequireRole from "../auth/RequireRole";

// PAGES
import Login from "../pages/Login";
import UserDashboard from "../pages/user/UserDashboard";
import DriverDashboard from "../pages/driver/DriverDashboard";
import Unauthorized from "../pages/Unauthorized";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>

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

      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
