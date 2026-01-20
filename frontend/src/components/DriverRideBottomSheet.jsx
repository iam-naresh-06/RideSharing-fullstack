import { useRef, useState, useEffect } from "react";
import "./css/driverRideBottomSheet.css";

export default function DriverRideBottomSheet({
  activeRide,
  onStartRide,
  onCompleteRide,
  onClose,
}) {
  const sheetRef = useRef(null);
  const startY = useRef(0);
  const currentY = useRef(0);

  const [expanded, setExpanded] = useState(false);
  const [dragging, setDragging] = useState(false);

  // Lock background scroll when expanded
  useEffect(() => {
    document.body.style.overflow = expanded ? "hidden" : "auto";
    return () => (document.body.style.overflow = "auto");
  }, [expanded]);

  const onTouchStart = (e) => {
    startY.current = e.touches[0].clientY;
    setDragging(true);
  };

  const onTouchMove = (e) => {
    if (!dragging) return;
    currentY.current = e.touches[0].clientY;
    const delta = currentY.current - startY.current;

    if (delta > 0 && sheetRef.current) {
      sheetRef.current.style.transform = `translateY(${delta}px)`;
    }
  };

  const onTouchEnd = () => {
    setDragging(false);

    if (!sheetRef.current) return;

    const delta = currentY.current - startY.current;
    sheetRef.current.style.transform = "";

    if (delta > 120) {
      setExpanded(false);
      onClose();
    } else {
      setExpanded(true);
    }
  };

  if (!activeRide) return null;

  return (
    <>
      {expanded && <div className="driver-sheet-backdrop" onClick={onClose} />}

      <div
        ref={sheetRef}
        className={`driver-sheet ${expanded ? "expanded" : ""}`}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="sheet-handle">
          <div className="handle-bar" />
        </div>

        <div className="sheet-content">
          <h3>Active Ride</h3>

          <div className="row">
            <span>Pickup</span>
            <strong>{activeRide.pickupLocation}</strong>
          </div>

          <div className="row">
            <span>Drop</span>
            <strong>{activeRide.dropLocation}</strong>
          </div>

          <div className="row">
            <span>Status</span>
            <strong>{activeRide.status}</strong>
          </div>

          {activeRide.status === "ACCEPTED" && (
            <button className="primary-btn" onClick={onStartRide}>
              Start Ride
            </button>
          )}

          {activeRide.status === "STARTED" && (
            <button className="danger-btn" onClick={onCompleteRide}>
              Complete Ride
            </button>
          )}
        </div>
      </div>
    </>
  );
}