import { useState } from "react";
import Navbar from "../../components/Navbar";
import { useUserRides } from "../../hooks/useUserRides";
import { requestRide } from "../../api/userRideApi";
import "./css/userDashboard.css";

export default function UserDashboard() {
  const { rides, loading, reload } = useUserRides();

  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRequestRide = async () => {
    if (!pickup || !drop) return alert("Enter pickup and drop");

    try {
      setSubmitting(true);
      await requestRide({ pickupLocation: pickup, dropLocation: drop });
      setPickup("");
      setDrop("");
      reload();
    } catch (err) {
      alert("Ride request failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="user-dashboard">
        <h2>Your Rides</h2>

        {/* REQUEST RIDE */}
        <div className="ride-request-card">
          <input
            placeholder="Pickup location"
            value={pickup}
            onChange={(e) => setPickup(e.target.value)}
          />
          <input
            placeholder="Drop location"
            value={drop}
            onChange={(e) => setDrop(e.target.value)}
          />
          <button onClick={handleRequestRide} disabled={submitting}>
            {submitting ? "Requesting..." : "Request Ride"}
          </button>
        </div>

        {/* RIDES LIST */}
        {loading ? (
          <p className="loading">Loading rides...</p>
        ) : rides.length === 0 ? (
          <p className="empty">No rides yet</p>
        ) : (
          <div className="rides-grid">
            {rides.map((ride) => (
              <div className="ride-card" key={ride.id}>
                <div className="ride-row">
                  <span>Pickup</span>
                  <strong>{ride.pickupLocation}</strong>
                </div>

                <div className="ride-row">
                  <span>Drop</span>
                  <strong>{ride.dropLocation}</strong>
                </div>

                <span className={`status ${ride.status.toLowerCase()}`}>
                  {ride.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}