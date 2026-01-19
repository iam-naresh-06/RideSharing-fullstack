import { useState, useEffect } from "react";
import { FiLogOut, FiChevronDown, FiTruck, FiSettings } from "react-icons/fi";
import { useAuth } from "../../auth/AuthContext";
import { getDriverProfile, updateDriverProfile } from "../../api/driverApi";
import ProfileModal from "../../components/ProfileModal";
// import ConfirmModal from "../../components/ConfirmModal";/
import "./css/driverTopBar.css";

export default function DriverTopBar() {
  const { auth, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await getDriverProfile();
      setProfile(data);
    } catch (error) {
      console.error("Failed to load driver profile", error);
    }
  };

  const handleUpdateProfile = async (data) => {
    await updateDriverProfile(data);
    loadProfile();
  };

  if (!auth) return null;

  return (
    <>
      <header className="driver-topbar">
        <div className="driver-left">
          <h3>Driver Dashboard</h3>
          <span>Online • {profile?.name}</span>
        </div>

        <div className="driver-right">
          <div
            className="driver-profile"
            onClick={() => setMenuOpen((p) => !p)}
          >
            <FiTruck />
            <span className="email">{profile?.name || auth.email}</span>
            <FiChevronDown />
          </div>

          {menuOpen && (
            <div className="driver-dropdown">
              <button onClick={() => {
                setMenuOpen(false);
                setModalOpen(true);
              }}>
                <FiSettings /> Profile
              </button>
              <button onClick={logout}>
                <FiLogOut /> Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <ProfileModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        user={profile}
        onSave={handleUpdateProfile}
        role="DRIVER"
      />
    </>
  );
}