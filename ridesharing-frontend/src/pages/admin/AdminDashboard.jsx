import { useEffect, useState } from "react";
import { getAllRides, getAllDrivers } from "../../api/adminApi";
import { useAuth } from "../../auth/AuthContext";
import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {

  const [rides, setRides] = useState([]);
  const [drivers, setDrivers] = useState([]);

  const { logout } = useAuth();
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      const allRides = await getAllRides();
      const allDrivers = await getAllDrivers();

      setRides(allRides);
      setDrivers(allDrivers);
    } catch (err) {
      console.error("Admin access failed", err);
      logout();
      navigate("/login", { replace: true });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Admin Dashboard</h2>

      <button onClick={handleLogout}>Logout</button>

      {/* 🚕 RIDES */}
      <h3 style={{ marginTop: "20px" }}>All Rides</h3>
      <ul>
        {rides.map((r) => (
          <li key={r.id}>
            Ride #{r.id} | {r.pickupLocation} → {r.dropLocation} | {r.status}
          </li>
        ))}
      </ul>

      {/* 🚖 DRIVERS */}
      <h3 style={{ marginTop: "20px" }}>All Drivers</h3>
      <ul>
        {drivers.map((d) => (
          <li key={d.id}>
            {d.name} | {d.email} | {d.availability}
          </li>
        ))}
      </ul>
    </div>
  );
}