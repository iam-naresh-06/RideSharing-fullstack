import { useLocation, useNavigate } from "react-router-dom";
import { IoArrowBack, IoLogOutOutline } from "react-icons/io5";
import { useAuth } from "../auth/AuthContext";
import "./css/navbar.css";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  const { role, email } = user;

  const dashboardPath =
    role === "ADMIN"
      ? "/admin"
      : role === "DRIVER"
      ? "/driver"
      : "/user";

  const showBack =
    role !== "ADMIN" && location.pathname !== dashboardPath;

  const handleBack = () => {
    navigate(dashboardPath);
  };

  return (
    <header className="top-navbar">
      <div className="nav-left">
        {showBack && (
          <IoArrowBack
            className="back-icon"
            onClick={handleBack}
            title="Back"
          />
        )}
        <span className="brand">RideSharing</span>
      </div>

      <div className="nav-right">
        <span className="user-info">
          {email} ({role})
        </span>
        <IoLogOutOutline
          className="logout-icon"
          onClick={logout}
          title="Logout"
        />
      </div>
    </header>
  );
};

export default Navbar;