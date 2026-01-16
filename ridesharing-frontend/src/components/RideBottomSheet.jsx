import { useEffect, useRef, useState } from "react";
import "./css/rideBottomSheet.css";

export default function RideBottomSheet({
  pickup,
  drop,
  routeInfo,
  fare,
  submitting,
  onRequestRide,
  onOpen,
  onClose,
  onDragStart,
  onDragEnd,
}) {
  const sheetRef = useRef(null);
  const startY = useRef(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    expanded ? onOpen?.() : onClose?.();
  }, [expanded, onOpen, onClose]);

  const startDrag = (e) => {
    if (!sheetRef.current) return;
    startY.current = e.touches[0].clientY;
    onDragStart?.();
    document.addEventListener("touchmove", onDrag);
    document.addEventListener("touchend", endDrag);
  };

  const onDrag = (e) => {
    if (!sheetRef.current) return;
    const delta = e.touches[0].clientY - startY.current;
    if (delta > 80) setExpanded(false);
  };

  const endDrag = () => {
    onDragEnd?.();
    document.removeEventListener("touchmove", onDrag);
    document.removeEventListener("touchend", endDrag);
  };

  return (
    <div
      ref={sheetRef}
      className={`bottom-sheet ${expanded ? "expanded" : ""}`}
    >
      <div className="sheet-handle" onTouchStart={startDrag}>
        <div className="handle-bar" />
      </div>

      <div className="sheet-content">
        <h3>Ride Details</h3>

        <div className="row">
          <span>Pickup</span>
          <strong>{pickup ? `${pickup.lat.toFixed(5)}, ${pickup.lng.toFixed(5)}` : "Not selected"}</strong>
        </div>

        <div className="row">
          <span>Drop</span>
          <strong>{drop ? `${drop.lat.toFixed(5)}, ${drop.lng.toFixed(5)}` : "Not selected"}</strong>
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
          disabled={submitting || !routeInfo}
          onClick={onRequestRide}
        >
          {submitting ? "Requesting..." : "Request Ride"}
        </button>
      </div>
    </div>
  );
}