import { useState } from "react";
import { FiLogOut, FiChevronDown, FiUser } from "react-icons/fi";
import { useAuth } from "../../auth/AuthContext";
import ConfirmModal from "../../components/ConfirmModal";
import "./css/userTopBar.css";

export default function UserTopBar() {
  const { auth, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!auth) return null;

  const handleLogout = async () => {
    setLoading(true);

    // ✅ close UI first
    setConfirm(false);
    setMenuOpen(false);

    // ✅ clear auth (redirect handled by layout)
    logout();

    setLoading(false);
  };

  return (
    <>
      <div className="user-topbar">
        <div className="left">
          <h3>User Dashboard</h3>
          <span>Welcome back</span>
        </div>

        <div className="right">
          <div
            className="profile"
            onClick={() => setMenuOpen((p) => !p)}
          >
            <FiUser />
            <span>{auth.email}</span>
            <FiChevronDown />
          </div>

          {menuOpen && (
            <div className="dropdown">
              <button onClick={() => setConfirm(true)}>
                <FiLogOut /> Logout
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={confirm}
        title="Logout"
        message="Are you sure you want to logout?"
        confirmText="Logout"
        loading={loading}
        onCancel={() => setConfirm(false)}
        onConfirm={handleLogout}
      />
    </>
  );
}