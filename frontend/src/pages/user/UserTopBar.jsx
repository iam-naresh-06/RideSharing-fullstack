import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiLogOut, FiChevronDown, FiUser, FiSettings, FiClock, FiCreditCard } from "react-icons/fi";
import { useAuth } from "../../auth/AuthContext";
import { getMyProfile, updateUserProfile } from "../../api/userApi";
import ProfileModal from "../../components/ProfileModal";
import RideHistoryModal from "../../components/RideHistoryModal";
import ConfirmLogoutModal from "../../components/ConfirmLogoutModal";
import ThemeToggle from "../../components/ThemeToggle";
import Skeleton from "../../components/Skeleton";
import "./css/userTopBar.css";

export default function UserTopBar() {
  const { auth, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await getMyProfile();
      setProfile(data);
    } catch (error) {
      console.error("Failed to load profile", error);
    } finally {
      setLoading(false);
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
          <span>
            {loading ? <Skeleton width="150px" height="18px" borderRadius="4px" /> : `Welcome back, ${profile?.name || "User"}`}
          </span>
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
            {loading ? (
              <Skeleton width="40px" height="40px" borderRadius="50%" />
            ) : profile?.profilePicture ? (
              <img src={profile.profilePicture} alt="Avatar" className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <FiUser />
            )}

            {loading ? <Skeleton width="80px" height="18px" borderRadius="10px" /> : <span>{profile?.name || auth.email}</span>}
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
                navigate("/user/wallet");
              }}>
                <FiCreditCard /> My Wallet
              </button>
              <button onClick={() => {
                setMenuOpen(false);
                setHistoryOpen(true);
              }}>
                <FiClock /> My Rides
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

      {/* MODALS */}
      <ProfileModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        user={profile}
        onSave={handleUpdateProfile}
        role="PASSENGER"
      />

      <RideHistoryModal
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />

      <ConfirmLogoutModal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={logout}
      />
    </>
  );
}