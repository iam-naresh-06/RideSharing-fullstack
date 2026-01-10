import { useAuth } from "../auth/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // ❌ Hide navbar on login page
  if (location.pathname === "/login") return null;

  if (!auth) return null;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div
      style={{
        padding: "12px 20px",
        background: "#222",
        color: "#fff",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}
    >
      <div>
        <strong>RideSharing</strong> |
        <span style={{ marginLeft: 10 }}>
          {auth.email} ({auth.role})
        </span>
      </div>

      <button
        onClick={handleLogout}
        style={{
          background: "red",
          color: "#fff",
          border: "none",
          padding: "6px 12px",
          cursor: "pointer"
        }}
      >
        Logout
      </button>
    </div>
  );
}