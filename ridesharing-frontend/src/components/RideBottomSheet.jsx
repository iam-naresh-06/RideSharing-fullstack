import { useRef, useState } from "react";
import "./css/rideBottomSheet.css";

export default function RideBottomSheet({
  pickupAddress,
  dropAddress,
  routeInfo,
  fare,
  submitting,
  onRequestRide,
}) {
  const startY = useRef(0);
  const currentY = useRef(0);

  const [expanded, setExpanded] = useState(false);
  const [dragging, setDragging] = useState(false);

  const onTouchStart = (e) => {
    startY.current = e.touches[0].clientY;
    setDragging(true);
  };

  const onTouchMove = (e) => {
    if (!dragging) return;
    currentY.current = e.touches[0].clientY;
  };

  const onTouchEnd = () => {
    if (!dragging) return;

    const delta = currentY.current - startY.current;

    if (delta < -60) setExpanded(true);
    if (delta > 60) setExpanded(false);

    setDragging(false);
  };

  return (
    <div
      className={`ride-bottom-sheet ${expanded ? "expanded" : ""}`}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="sheet-handle">
        <div className="handle-bar" />
      </div>

      <div className="sheet-content">
        <h3>Ride Details</h3>

        <div className="row">
          <span>Pickup</span>
          <strong>{pickupAddress || "Not selected"}</strong>
        </div>

        <div className="row">
          <span>Drop</span>
          <strong>{dropAddress || "Not selected"}</strong>
        </div>

        {routeInfo && (
          <div className="fare-box">
            <div>
              <span>Distance</span>
              <strong>{routeInfo.distanceKm} km</strong>
            </div>
            <div>
              <span>ETA</span>
              <strong>{routeInfo.durationMin} min</strong>
            </div>
            <div>
              <span>Fare</span>
              <strong>₹{fare}</strong>
            </div>
          </div>
        )}

        <button
          className="request-btn"
          disabled={!routeInfo || submitting}
          onClick={onRequestRide}
        >
          {submitting ? "Requesting..." : "Request Ride"}
        </button>
      </div>
    </div>
  );
}