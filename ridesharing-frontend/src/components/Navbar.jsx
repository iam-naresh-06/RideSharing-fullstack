import { useLocation, useNavigate } from "react-router-dom";
import { FiLogOut, FiArrowLeft } from "react-icons/fi";
import { useAuth } from "../auth/AuthContext";
import ConfirmModal from "../components/ConfirmModal";
import { useState } from "react";
import "./css/navbar.css";

export default function Navbar() {
  const { auth, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // ❌ NEVER SHOW NAVBAR HERE
  if (
    !auth ||
    auth.role === "ADMIN" ||
    location.pathname === "/login" ||
    location.pathname.startsWith("/admin")
  ) {
    return null;
  }

  const title =
    auth.role === "DRIVER" ? "Driver Dashboard" : "User Dashboard";

  return (
    <>
      <div className="top-navbar">
        <div className="nav-left">
          {/* ✅ SAFE BACK */}
          <FiArrowLeft
            className="back-icon"
            onClick={() => {
              navigate(
                auth.role === "DRIVER" ? "/driver" : "/user",
                { replace: true }
              );
            }}
          />
          <span className="brand">{title}</span>
        </div>

        <div className="nav-right">
          <span className="user-info">{auth.email}</span>

          <FiLogOut
            className="logout-icon"
            onClick={() => setShowLogoutConfirm(true)}
          />
        </div>
      </div>

      {/* ✅ LOGOUT CONFIRM */}
      {showLogoutConfirm && (
        <ConfirmModal
          title="Logout"
          message="Are you sure you want to logout?"
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={() => {
            setShowLogoutConfirm(false);
            logout();
            navigate("/login", { replace: true }); // 🔥 CRITICAL
          }}
        />
      )}
    </>
  );
}