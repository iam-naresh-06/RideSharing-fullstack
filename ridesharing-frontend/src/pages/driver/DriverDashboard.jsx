import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { useAvailableRides } from "../../hooks/useAvailableRides";
import { useDriverRides } from "../../hooks/useDriverRides";

import "./css/driverDashboard.css";

const DriverDashboard = () => {
  const navigate = useNavigate();

  // 🔹 Hooks (named exports)
  const {
    rides: availableRides = [],
    loading: availableLoading,
    error: availableError,
    refresh: refreshAvailable,
  } = useAvailableRides();

  const {
    rides: myRides = [],
    loading: myRidesLoading,
    error: myRidesError,
    refresh: refreshMyRides,
  } = useDriverRides();

  // 🔁 Initial fetch
  useEffect(() => {
    refreshAvailable?.();
    refreshMyRides?.();
  }, [refreshAvailable, refreshMyRides]);

  return (
    <div className="driver-dashboard">
      {/* HEADER */}
      <header className="dashboard-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ←
        </button>
        <h1>Driver Dashboard</h1>
      </header>

      {/* AVAILABLE RIDES */}
      <section className="rides-section">
        <h2>Available Rides</h2>

        {availableLoading && (
          <div className="info-text">Loading available rides...</div>
        )}

        {availableError && (
          <div className="error-text">{availableError}</div>
        )}

        {!availableLoading && availableRides.length === 0 && (
          <div className="empty-state">No available rides</div>
        )}

        <div className="rides-grid">
          {availableRides.map((ride) => (
            <div key={ride.id} className="ride-card">
              <div className="ride-info">
                <p><strong>Pickup:</strong> {ride.pickupLocation}</p>
                <p><strong>Drop:</strong> {ride.dropLocation}</p>
              </div>

              <div className="ride-actions">
                <button className="accept-btn">Accept</button>
                <button className="decline-btn">Decline</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MY RIDES */}
      <section className="rides-section">
        <h2>My Rides</h2>

        {myRidesLoading && (
          <div className="info-text">Loading your rides...</div>
        )}

        {myRidesError && (
          <div className="error-text">{myRidesError}</div>
        )}

        {!myRidesLoading && myRides.length === 0 && (
          <div className="empty-state">No assigned rides</div>
        )}

        <div className="rides-grid">
          {myRides.map((ride) => (
            <div key={ride.id} className="ride-card">
              <div className="ride-info">
                <p><strong>Pickup:</strong> {ride.pickupLocation}</p>
                <p><strong>Drop:</strong> {ride.dropLocation}</p>
                <p className={`status ${ride.status?.toLowerCase()}`}>
                  {ride.status}
                </p>
              </div>

              {ride.status === "ACCEPTED" && (
                <button className="primary-btn">Start Ride</button>
              )}

              {ride.status === "STARTED" && (
                <button className="complete-btn">Complete Ride</button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default DriverDashboard;