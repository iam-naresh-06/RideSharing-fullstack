import { useEffect, useState } from "react";
import { getAdminAnalytics } from "../../api/adminApi";

export default function AdminAnalytics() {

  const [stats, setStats] = useState(null);

  useEffect(() => {
    getAdminAnalytics().then(setStats);
  }, []);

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