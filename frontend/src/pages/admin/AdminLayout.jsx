import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../auth/AuthContext";
import ConfirmLogoutModal from "../../components/ConfirmLogoutModal";
import ThemeToggle from "../../components/ThemeToggle";
import {
  MdDashboard,
  MdPeople,
  MdDirectionsCar,
  MdLocalTaxi,
  MdMenu,
  MdLogout
} from "react-icons/md";
import { FiDollarSign } from "react-icons/fi";
import "./css/adminLayout.css";

export default function AdminLayout() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const handleConfirmLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className={`admin-container ${collapsed ? "collapsed" : ""}`}>
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          {!collapsed && <h3>RideSharing</h3>}
          <button onClick={() => setCollapsed(!collapsed)}>
            <MdMenu size={22} />
          </button>
        </div>

        <nav className="admin-nav">
          <NavItem to="/admin" end icon={<MdDashboard />} label="Dashboard" collapsed={collapsed} />
          <NavItem to="/admin/users" icon={<MdPeople />} label="Users" collapsed={collapsed} />
          <NavItem to="/admin/drivers" icon={<MdDirectionsCar />} label="Drivers" collapsed={collapsed} />
          <NavItem to="/admin/rides" icon={<MdLocalTaxi />} label="Rides" collapsed={collapsed} />
          <NavItem to="/admin/pricing" icon={<FiDollarSign />} label="Pricing" collapsed={collapsed} />
        </nav>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <span>{auth?.email}</span>
            <button onClick={() => setLogoutModalOpen(true)} className="logout-btn">
              <MdLogout /> Logout
            </button>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>

      <ConfirmLogoutModal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}

const NavItem = ({ to, label, icon, collapsed, end }) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) =>
      `nav-link ${isActive ? "active" : ""}`
    }
  >
    <span className="nav-icon" data-tooltip={collapsed ? label : ""}>
      {icon}
    </span>
    {!collapsed && <span className="nav-text">{label}</span>}
  </NavLink>
);