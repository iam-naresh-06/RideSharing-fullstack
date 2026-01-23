import { useState, useEffect } from "react";
import { FiLogOut, FiChevronDown, FiTruck, FiSettings } from "react-icons/fi";
import { useAuth } from "../../auth/AuthContext";
import { getDriverProfile, updateDriverProfile } from "../../api/driverApi";
import ProfileModal from "../../components/ProfileModal";
import ConfirmLogoutModal from "../../components/ConfirmLogoutModal";
import ThemeToggle from "../../components/ThemeToggle";
import "./css/driverTopBar.css";

export default function DriverTopBar() {
  const { auth, logout } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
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
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span>Online • {profile?.name}</span>
            {profile?.averageRating && (
              <span className="flex items-center gap-1 font-semibold text-amber-500">
                ⭐ {profile.averageRating.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        <div className="driver-right">
          {/* Theme Toggle */}
          <div className="mr-2">
            <ThemeToggle />
          </div>

          {/* Profile Dropdown */}
          <div
            className="driver-profile"
            onClick={() => setMenuOpen((p) => !p)}
          >
            {profile?.profilePicture ? (
              <img src={profile.profilePicture} alt="Avatar" className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <FiTruck />
            )}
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
              <button onClick={() => {
                setMenuOpen(false);
                setLogoutModalOpen(true);
              }}>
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

      <ConfirmLogoutModal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={logout}
      />
    </>
  );
}