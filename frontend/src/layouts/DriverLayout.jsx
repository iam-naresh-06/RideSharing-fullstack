import { FiActivity, FiClock, FiUser, FiCreditCard } from "react-icons/fi";
import SidebarLayout from "./SidebarLayout";

export default function DriverLayout({ children }) {
  const menuItems = [
    { label: "Dashboard", path: "/driver", icon: <FiActivity />, end: true },
    { label: "My Wallet", path: "/driver/wallet", icon: <FiCreditCard /> },
    { label: "Ride History", path: "/driver/history", icon: <FiClock /> },
    { label: "Profile", path: "/driver/profile", icon: <FiUser /> },
  ];

  return (
    <SidebarLayout menuItems={menuItems} role="DRIVER">
      {children}
    </SidebarLayout>
  );
}