import { useEffect, useState } from "react";
import { getAdminAnalytics } from "../../api/adminApi";
import { useNavigate } from "react-router-dom";

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getAdminAnalytics();
        setStats(data);
      } catch (err) {
        if (err.response?.status === 401) {
          navigate("/login"); // auto logout
        } else {
          setError("Failed to load analytics");
        }
      }
    };
    load();
  }, [navigate]);

  if (error) return <p>{error}</p>;
  if (!stats) return <p>Loading analytics...</p>;

  return (
    <div>
      <h3>System Analytics</h3>
      <p>Total Users: {stats.totalUsers}</p>
      <p>Total Drivers: {stats.totalDrivers}</p>
      <p>Total Rides: {stats.totalRides}</p>
      <p>Completed Rides: {stats.completedRides}</p>
    </div>
  );
}