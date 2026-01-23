import { FiHome, FiCreditCard, FiClock, FiUser } from "react-icons/fi";
import SidebarLayout from "./SidebarLayout";

export default function UserLayout({ children }) {
  const menuItems = [
    { label: "Dashboard", path: "/user", icon: <FiHome />, end: true },
    { label: "My Wallet", path: "/user/wallet", icon: <FiCreditCard /> },
    { label: "Ride History", path: "/user/history", icon: <FiClock /> },
    { label: "Profile", path: "/user/profile", icon: <FiUser /> },
  ];

  return (
    <SidebarLayout menuItems={menuItems} role="USER">
      {children}
    </SidebarLayout>
  );
}