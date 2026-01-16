import { useState } from "react";
import { FiLogOut, FiChevronDown, FiTruck } from "react-icons/fi";
import { useAuth } from "../../auth/AuthContext";
import ConfirmModal from "../../components/ConfirmModal";
import "./css/driverTopBar.css";

export default function DriverTopBar() {
  const { auth, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!auth) return null;

  const handleLogout = async () => {
    setLoading(true);
    logout();
    setLoading(false);
  };

  return (
    <>
      <div className="driver-topbar">
        <h3>Driver Dashboard</h3>

        <div className="profile" onClick={() => setOpen(!open)}>
          <FiTruck />
          <span>{auth.email}</span>
          <FiChevronDown />
        </div>

        {open && (
          <div className="dropdown">
            <button onClick={() => setConfirm(true)}>
              <FiLogOut /> Logout
            </button>
          </div>
        )}
      </div>

      <ConfirmModal
        open={confirm}
        title="Logout"
        message="Do you want to logout?"
        confirmText="Logout"
        loading={loading}
        onCancel={() => setConfirm(false)}
        onConfirm={handleLogout}
      />
    </>
  );
}