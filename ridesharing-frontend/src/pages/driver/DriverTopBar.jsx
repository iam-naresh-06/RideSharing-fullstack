import { useState } from "react";
import { FiLogOut, FiChevronDown, FiTruck } from "react-icons/fi";
import { useAuth } from "../../auth/AuthContext";
// import ConfirmModal from "../../components/ConfirmModal";/
import "./css/driverTopBar.css";

export default function DriverTopBar() {
  const { auth, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!auth) return null;

  // const handleLogout = () => {
  //   setMenuOpen(false);
  //   setConfirmOpen(false);
  //   logout(); // 🔥 ONLY THIS — routing handled globally
  // };

  return (
    <>
      <header className="driver-topbar">
        <div className="driver-left">
          <h3>Driver Dashboard</h3>
          <span>Online</span>
        </div>

        <div className="driver-right">
          <div
            className="driver-profile"
            onClick={() => setMenuOpen((p) => !p)}
          >
            <FiTruck />
            <span className="email">{auth.email}</span>
            <FiChevronDown />
          </div>

          {menuOpen && (
            <div className="driver-dropdown">
              <button onClick={logout}>
                <FiLogOut /> Logout
              </button>
            </div>
          )}
        </div>
      </header>

      {/* <ConfirmModal
        open={confirmOpen}
        title="Logout"
        message="Are you sure you want to logout?"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleLogout}
      /> */}
    </>
  );
}