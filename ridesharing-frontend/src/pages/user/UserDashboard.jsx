import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import MapPicker from "../../components/MapPicker";
import { useUserRides } from "../../hooks/useUserRides";
import { requestRide } from "../../api/userRideApi";
import { calculateFare } from "../../utils/fareUtils";
import "./css/userDashboard.css";

export default function UserDashboard() {
  const { rides, loading, refresh } = useUserRides();

  const [pickup, setPickup] = useState(null);
  const [drop, setDrop] = useState(null);

  // OSRM route info
  const [routeInfo, setRouteInfo] = useState(null);

  // const [distance, setDistance] = useState(null);
  const [fare, setFare] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Update distance & fare from OSRM route
  useEffect(() => {
    if (routeInfo?.distanceKm) {
      setFare(calculateFare(routeInfo.distanceKm));
    } else {
      setFare(null);
    }
  }, [routeInfo]);

  const handleRequestRide = async () => {
    if (!pickup || !drop || !routeInfo) {
      alert("Select pickup & drop points on the map");
      return;
    }

    try {
      setSubmitting(true);

      await requestRide({
        pickupLocation: `${pickup.lat},${pickup.lng}`,
        dropLocation: `${drop.lat},${drop.lng}`,
        distance: routeInfo.distanceKm,
        fare,
      });

      // reset UI
      setPickup(null);
      setDrop(null);
      setRouteInfo(null);
      setFare(null);

      refresh();
    } catch {
      alert("Ride request failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="user-dashboard">
        <h2>Request a Ride</h2>

        {/* 🗺 Map */}
        <MapPicker
          pickup={pickup}
          drop={drop}
          setPickup={setPickup}
          setDrop={setDrop}
          setRouteInfo={setRouteInfo}
        />

        {/* 📍 Coordinates */}
        <div className="location-preview">
          <p>
            <strong>Pickup:</strong>{" "}
            {pickup
              ? `${pickup.lat.toFixed(5)}, ${pickup.lng.toFixed(5)}`
              : "Not selected"}
          </p>
          <p>
            <strong>Drop:</strong>{" "}
            {drop
              ? `${drop.lat.toFixed(5)}, ${drop.lng.toFixed(5)}`
              : "Not selected"}
          </p>
        </div>

        {/* 💰 Fare + ETA */}
        {routeInfo && (
          <div className="fare-card">
            <div>
              <span>Distance</span>
              <strong>{routeInfo.distanceKm} km</strong>
            </div>
            <div>
              <span>ETA</span>
              <strong>{routeInfo.durationMin} mins</strong>
            </div>
            <div>
              <span>Estimated Fare</span>
              <strong>₹{fare}</strong>
            </div>
          </div>
        )}

        {/* 🚕 Request */}
        <button
          className="request-btn"
          onClick={handleRequestRide}
          disabled={submitting}
        >
          {submitting ? "Requesting..." : "Request Ride"}
        </button>

        {/* 📜 Ride History */}
        <h2>Your Rides</h2>

        {loading ? (
          <p>Loading rides...</p>
        ) : rides.length === 0 ? (
          <p>No rides yet</p>
        ) : (
          <div className="rides-grid">
            {rides.map((ride) => (
              <div className="ride-card" key={ride.id}>
                <p><strong>Pickup:</strong> {ride.pickupLocation}</p>
                <p><strong>Drop:</strong> {ride.dropLocation}</p>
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