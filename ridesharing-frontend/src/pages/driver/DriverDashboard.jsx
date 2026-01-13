import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";

import {
  acceptRide,
  declineRide,
  updateDriverLocation,
} from "../../api/driverRideApi";

import { useAvailableRides } from "../../hooks/useAvailableRides";
import { useDriverRides } from "../../hooks/useDriverRides";
import "./css/driverDashboard.css";

export default function DriverDashboard() {
  const [activeRideId, setActiveRideId] = useState(null);

  const {
    rides: availableRides = [],
    loading: availableLoading,
    error: availableError,
    refresh: refreshAvailable,
  } = useAvailableRides();

  const {
    rides: myRides = [],
    loading: myRidesLoading,
    start,
    complete,
    refresh: refreshMyRides,
  } = useDriverRides();

  const handleAccept = async (id) => {
    await acceptRide(id);
    refreshAvailable();
    refreshMyRides();
  };

  const handleDecline = async (id) => {
    await declineRide(id);
    refreshAvailable();
  };

  const handleStartRide = async (id) => {
    await start(id);
    setActiveRideId(id);
    refreshMyRides();
  };

  const handleCompleteRide = async (id) => {
    await complete(id);
    setActiveRideId(null);
    refreshMyRides();
  };

  // 📍 Live driver location update
      useEffect(() => {
      if (!activeRideId) return;

      const interval = setInterval(() => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            updateDriverLocation(
              activeRideId,
              pos.coords.latitude,
              pos.coords.longitude
            );
          },
          (err) => console.error("GPS error", err),
          { enableHighAccuracy: true }
        );
      }, 5000);

      return () => clearInterval(interval);
    }, [activeRideId]);

  return (
    <>
      <Navbar title="Driver Dashboard" />

      <div className="driver-dashboard">
        {/* AVAILABLE RIDES */}
        <section className="rides-section">
          <h2>Available Rides</h2>

          {availableLoading && (
            <p className="info-text">Loading available rides…</p>
          )}

          {availableError && (
            <p className="error-text">{availableError}</p>
          )}

          {!availableLoading && availableRides.length === 0 && (
            <p className="empty-text">No available rides</p>
          )}

          <div className="rides-grid">
            {availableRides.map((ride) => (
              <div className="ride-card" key={ride.id}>
                <p>
                  <strong>{ride.pickupLocation}</strong> →{" "}
                  <strong>{ride.dropLocation}</strong>
                </p>

                <div className="ride-actions">
                  <button
                    className="accept-btn"
                    onClick={() => handleAccept(ride.id)}
                  >
                    Accept
                  </button>

                  <button
                    className="decline-btn"
                    onClick={() => handleDecline(ride.id)}
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* MY RIDES */}
        <section className="rides-section">
          <h2>My Rides</h2>

          {myRidesLoading && (
            <p className="info-text">Loading your rides…</p>
          )}

          {!myRidesLoading && myRides.length === 0 && (
            <p className="empty-text">No assigned rides</p>
          )}

          <div className="rides-grid">
            {myRides.map((ride) => (
              <div className="ride-card" key={ride.id}>
                <p>
                  <strong>{ride.pickupLocation}</strong> →{" "}
                  <strong>{ride.dropLocation}</strong>
                </p>

                <span className={`status ${ride.status.toLowerCase()}`}>
                  {ride.status}
                </span>

                {ride.status === "ACCEPTED" && (
                  <button
                    className="primary-btn"
                    onClick={() => handleStartRide(ride.id)}
                  >
                    Start Ride
                  </button>
                )}

                {ride.status === "STARTED" && (
                  <button
                    className="complete-btn"
                    onClick={() => handleCompleteRide(ride.id)}
                  >
                    Complete Ride
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}