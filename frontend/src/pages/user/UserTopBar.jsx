import { useState, useEffect } from "react";
import { FiLogOut, FiChevronDown, FiUser, FiSettings } from "react-icons/fi";
import { useAuth } from "../../auth/AuthContext";
import { getMyProfile, updateUserProfile } from "../../api/userApi";
import ProfileModal from "../../components/ProfileModal";
import ConfirmLogoutModal from "../../components/ConfirmLogoutModal";
import ThemeToggle from "../../components/ThemeToggle";
import "./css/userTopBar.css";

export default function UserTopBar() {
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
      const data = await getMyProfile();
      setProfile(data);
    } catch (error) {
      console.error("Failed to load profile", error);
    }
  };

  const handleUpdateProfile = async (data) => {
    await updateUserProfile(data);
    loadProfile(); // Refresh
  };

  if (!auth) return null;

  return (
    <>
      <div className="user-topbar">
        <div className="left">
          <h3>User Dashboard</h3>
          <span>Welcome back, {profile?.name || "User"}</span>
        </div>

        <div className="right">
          {/* Theme Toggle */}
          <div className="mr-2">
            <ThemeToggle />
          </div>

          {/* Profile Dropdown */}
          <div
            className="profile"
            onClick={() => setMenuOpen((p) => !p)}
          >
            <FiUser />
            <span>{profile?.name || auth.email}</span>
            <FiChevronDown />
          </div>

          {menuOpen && (
            <div className="dropdown">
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
      </div>

      <ProfileModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        user={profile}
        onSave={handleUpdateProfile}
        role="PASSENGER"
      />

      <ConfirmLogoutModal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={logout}
      />
    </>
  );
}