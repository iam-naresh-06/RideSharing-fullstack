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

  // ❌ Hide navbar completely for admin
  if (auth?.role === "ADMIN" || location.pathname.startsWith("/admin")) {
    return null;
  }

  // 🎯 Role-based title
  const title =
    auth?.role === "DRIVER"
      ? "Driver Dashboard"
      : "User Dashboard";

  return (
    <>
      <div className="top-navbar">
        <div className="nav-left">
          <FiArrowLeft
            className="back-icon"
            title="Back"
            onClick={() => navigate(-1)}
          />
          <span className="brand">{title}</span>
        </div>

        <div className="nav-right">
          <span className="user-info">{auth?.email}</span>

          <FiLogOut
            className="logout-icon"
            title="Logout"
            onClick={() => setShowLogoutConfirm(true)}
          />
        </div>
      </div>

      {/* 🔐 Logout Confirmation */}
      {showLogoutConfirm && (
        <ConfirmModal
          title="Logout"
          message="Are you sure you want to logout?"
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={() => {
            setShowLogoutConfirm(false);
            logout();
          }}
        />
      )}
    </>
  );
}