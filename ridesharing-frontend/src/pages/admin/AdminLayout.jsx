import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div style={layoutStyle}>
      {/* SIDEBAR */}
      <aside style={sidebarStyle}>
        <h3>Admin</h3>

        <NavLink to="/admin" end style={linkStyle}>Dashboard</NavLink>
        <NavLink to="/admin/users" style={linkStyle}>Users</NavLink>
        <NavLink to="/admin/drivers" style={linkStyle}>Drivers</NavLink>
        <NavLink to="/admin/rides" style={linkStyle}>Rides</NavLink>

        <button onClick={handleLogout} style={logoutBtn}>Logout</button>
      </aside>

      {/* CONTENT */}
      <main style={contentStyle}>
        <Outlet />
      </main>
    </div>
  );
}

/* ===== Styles ===== */
const layoutStyle = { display: "flex", minHeight: "100vh" };

const sidebarStyle = {
  width: 220,
  background: "#1e1e2f",
  color: "#fff",
  padding: 20,
  display: "flex",
  flexDirection: "column",
  gap: 12
};

const linkStyle = ({ isActive }) => ({
  color: isActive ? "#4CAF50" : "#fff",
  textDecoration: "none",
  fontWeight: "bold"
});

const contentStyle = {
  flex: 1,
  padding: 20,
  background: "#f4f6f8"
};

const logoutBtn = {
  marginTop: "auto",
  padding: 10,
  background: "#F44336",
  color: "#fff",
  border: "none",
  cursor: "pointer"
};