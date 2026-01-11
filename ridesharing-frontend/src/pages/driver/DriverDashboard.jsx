import { useEffect, useState, useCallback } from "react";
import {
  getAvailableRides,
  getDriverRides,
  acceptRide,
  declineRide,
  startRide,
  completeRide
} from "../../api/driverRideApi";

export default function DriverDashboard() {
  const [availableRides, setAvailableRides] = useState([]);
  const [myRides, setMyRides] = useState([]);

  const loadData = useCallback(async () => {
    try {
      const available = await getAvailableRides();
      const mine = await getDriverRides();

      setAvailableRides(available);
      setMyRides(mine);
    } catch (err) {
      console.error("Failed to load driver data", err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAccept = async (rideId) => {
    await acceptRide(rideId);
    loadData(); // 🔁 refresh UI
  };

  const handleDecline = async (rideId) => {
    await declineRide(rideId);
    loadData(); // 🔁 refresh UI
  };

  const handleStart = async (rideId) => {
    await startRide(rideId);
    loadData(); // 🔁 refresh UI
  };

  const handleComplete = async (rideId) => {
    await completeRide(rideId);
    loadData(); // 🔁 refresh UI
  };

  return (
    <div>
      <h2>Driver Dashboard</h2>

      <h3>Available Rides</h3>
      {availableRides.length === 0 && <p>No available rides</p>}
      <ul>
        {availableRides.map((r) => (
          <li key={r.id}>
            {r.pickupLocation} → {r.dropLocation}
            <button onClick={() => handleAccept(r.id)}>Accept</button>
            <button onClick={() => handleDecline(r.id)}>Decline</button>
          </li>
        ))}
      </ul>

      <h3>My Rides</h3>
      {myRides.length === 0 && <p>No assigned rides</p>}
      <ul>
        {myRides.map((r) => (
          <li key={r.id}>
            {r.pickupLocation} → {r.dropLocation} ({r.status})
            {r.status === "ACCEPTED" && (
              <button onClick={() => handleStart(r.id)}>Start</button>
            )}
            {r.status === "ONGOING" && (
              <button onClick={() => handleComplete(r.id)}>Complete</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}