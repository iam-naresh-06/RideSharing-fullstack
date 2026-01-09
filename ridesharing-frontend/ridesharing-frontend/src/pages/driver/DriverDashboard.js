import { useEffect, useState } from "react";
import {
  getDriverRides,
  acceptRide,
  declineRide,
} from "../../api/api";

export default function DriverDashboard() {
  const [rides, setRides] = useState([]);

  useEffect(() => {
    loadRides();
  }, []);

  const loadRides = async () => {
    const data = await getDriverRides();
    setRides(data);
  };

  return (
    <div>
      <h2>Driver Dashboard</h2>

      {rides.map((r) => (
        <div key={r.id}>
          {r.pickupLocation} → {r.dropLocation}
          <button onClick={() => acceptRide(r.id)}>Accept</button>
          <button onClick={() => declineRide(r.id)}>Decline</button>
        </div>
      ))}
    </div>
  );
}