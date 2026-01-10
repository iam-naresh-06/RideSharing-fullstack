import { useEffect, useState } from "react";
import { getUserRides, requestRide } from "../../api/rideApi";

export default function UserDashboard() {
  const [rides, setRides] = useState([]);
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");

  // 🔄 Load rides
  const loadRides = async () => {
    try {
      const data = await getUserRides();
      setRides(data);
    } catch (err) {
      console.error("Failed to load rides", err);
    }
  };

  useEffect(() => {
    loadRides();
  }, []);

  // 🚕 Request a new ride
  const handleRequestRide = async () => {
    if (!pickup || !drop) return;

    await requestRide(pickup, drop);
    setPickup("");
    setDrop("");
    loadRides();
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>User Dashboard</h2>

      <h3>Request Ride</h3>

      <input
        placeholder="Pickup location"
        value={pickup}
        onChange={(e) => setPickup(e.target.value)}
      />

      <input
        placeholder="Drop location"
        value={drop}
        onChange={(e) => setDrop(e.target.value)}
        style={{ marginLeft: "10px" }}
      />

      <button onClick={handleRequestRide} style={{ marginLeft: "10px" }}>
        Request
      </button>

      <h3 style={{ marginTop: "20px" }}>Your Rides</h3>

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