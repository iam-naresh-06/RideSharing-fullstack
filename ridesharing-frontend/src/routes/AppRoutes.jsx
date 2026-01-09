import { BrowserRouter, Routes, Route } from "react-router-dom";

import RequireRole from "../auth/RequireRole";
import Login from "../auth/Login";

// Pages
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
        <Route element={<RequireRole role="USER" />}>
          <Route path="/user" element={<UserDashboard />} />
        </Route>

        {/* DRIVER ONLY */}
        <Route element={<RequireRole role="DRIVER" />}>
          <Route path="/driver" element={<DriverDashboard />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;