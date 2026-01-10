import { useEffect, useState } from "react";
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

  const loadData = async () => {
    try {
      const available = await getAvailableRides();
      const mine = await getDriverRides();

      setAvailableRides(available);
      setMyRides(mine);
    } catch (err) {
      console.error("Failed to load driver data", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAccept = async (rideId) => {
    await acceptRide(rideId);
    loadData();
  };

  const handleDecline = async (rideId) => {
    await declineRide(rideId);
    loadData();
  };

  const handleStart = async (rideId) => {
    await startRide(rideId);
    loadData();
  };

  const handleComplete = async (rideId) => {
    await completeRide(rideId);
    loadData();
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Driver Dashboard</h2>

      {/* AVAILABLE RIDES */}
      <h3>Available Rides</h3>
      {availableRides.length === 0 && <p>No available rides</p>}

      <ul>
        {availableRides.map((r) => (
          <li key={r.id}>
            {r.pickupLocation} → {r.dropLocation}
            <button onClick={() => handleAccept(r.id)} style={{ marginLeft: 10 }}>
              Accept
            </button>
            <button onClick={() => handleDecline(r.id)} style={{ marginLeft: 5 }}>
              Decline
            </button>
          </li>
        ))}
      </ul>

      {/* MY RIDES */}
      <h3 style={{ marginTop: "20px" }}>My Rides</h3>
      {myRides.length === 0 && <p>No assigned rides</p>}

      <ul>
        {myRides.map((r) => (
          <li key={r.id}>
            {r.pickupLocation} → {r.dropLocation} ({r.status})

            {r.status === "ACCEPTED" && (
              <button onClick={() => handleStart(r.id)} style={{ marginLeft: 10 }}>
                Start
              </button>
            )}

            {r.status === "ONGOING" && (
              <button onClick={() => handleComplete(r.id)} style={{ marginLeft: 10 }}>
                Complete
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}