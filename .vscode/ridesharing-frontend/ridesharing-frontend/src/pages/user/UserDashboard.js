import { useEffect, useState } from "react";
import { getUserRides, requestRide } from "../../api/api";

export default function UserDashboard() {
  const [rides, setRides] = useState([]);

  useEffect(() => {
    loadRides();
  }, []);

  const loadRides = async () => {
    const data = await getUserRides();
    setRides(data);
  };

  const createRide = async () => {
    await requestRide({
      pickupLocation: "Anna Nagar",
      dropLocation: "T Nagar",
    });
    loadRides();
  };

  return (
    <div>
      <h2>User Dashboard</h2>
      <button onClick={createRide}>Request Ride</button>

      <ul>
        {rides.map((r) => (
          <li key={r.id}>
            {r.pickupLocation} → {r.dropLocation} ({r.status})
          </li>
        ))}
      </ul>
    </div>
  );
}