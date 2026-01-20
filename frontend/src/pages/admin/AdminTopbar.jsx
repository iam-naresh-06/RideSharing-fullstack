import { useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import ConfirmLogoutModal from "../../components/ConfirmLogoutModal";
import ThemeToggle from "../../components/ThemeToggle";
import { useState } from "react";
import "./css/adminTopbar.css";

export default function AdminTopbar() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const getTitle = () => {
    if (location.pathname.includes("/users")) return "Users";
    if (location.pathname.includes("/drivers")) return "Drivers";
    if (location.pathname.includes("/rides")) return "Rides";
    return "Dashboard";
  };

  return (
    <header className="admin-topbar">
      {/* LEFT */}
      <div className="topbar-left">
        <h2>{getTitle()}</h2>
      </div>

      {/* RIGHT */}
      <div className="topbar-right">
        <div className="flex items-center gap-4">
          <ThemeToggle />
          <span className="text-sm font-medium text-slate-500 hidden sm:block">
            {auth?.email}
          </span>
          <span className="admin-badge">ADMIN</span>
        </div>

        <button className="topbar-logout" onClick={() => setLogoutModalOpen(true)}>
          Logout
        </button>
      </div>

      <ConfirmLogoutModal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={logout}
      />
    </header>
  );
}