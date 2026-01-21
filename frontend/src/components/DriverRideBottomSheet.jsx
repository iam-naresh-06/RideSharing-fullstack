import { useRef, useState, useEffect } from "react";
import "./css/driverRideBottomSheet.css";
import { FiNavigation, FiPhone, FiUser, FiChevronUp, FiChevronDown } from "react-icons/fi";

export default function DriverRideBottomSheet({
  activeRide,
  onStartRide,
  onCompleteRide,
  onClose,
}) {
  const sheetRef = useRef(null);

  // States
  const [isMinimized, setIsMinimized] = useState(false);
  const [startY, setStartY] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Reset minimized state when ride changes
  useEffect(() => {
    setIsMinimized(false);
    setCurrentY(0);
  }, [activeRide?.id]);

  // Drag Logic
  const onTouchStart = (e) => {
    setStartY(e.touches[0].clientY);
    setIsDragging(true);
  };

  const onTouchMove = (e) => {
    if (!isDragging) return;
    const touchY = e.touches[0].clientY;
    const diff = touchY - startY;

    // If we are minimized, allow dragging up (negative diff)
    // If we are expanded, allow dragging down (positive diff)

    if (isMinimized) {
      // Can only drag up (negative) to expand
      if (diff < 0) setCurrentY(diff);
    } else {
      // Can only drag down (positive) to minimize
      if (diff > 0) setCurrentY(diff);
    }
  };

  const onTouchEnd = () => {
    setIsDragging(false);
    const threshold = 100; // px to trigger state change

    if (isMinimized) {
      // If was minimized and dragged up enough -> EXPAND
      if (currentY < -threshold) {
        setIsMinimized(false);
      }
    } else {
      // If was expanded and dragged down enough -> MINIMIZE
      if (currentY > threshold) {
        setIsMinimized(true);
      }
    }
    // Reset drag offset - visual state is handled by class/transform
    setCurrentY(0);
  };

  if (!activeRide) return null;

  // Calculate transform based on state + drag
  // We use CSS class for base state position, and inline style for drag feedback
  const getTransform = () => {
    // Logic handled via CSS classes mostly, but we add drag offset
    return `translateY(${currentY}px)`;
  }

  return (
    <div
      ref={sheetRef}
      className={`driver-ride-sheet ${isMinimized ? 'minimized' : 'expanded'} ${isDragging ? 'dragging' : ''}`}
      style={{ transform: getTransform() }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="sheet-handle" onClick={() => setIsMinimized(!isMinimized)}>
        <div className="handle-bar" />
      </div>

      <div className="sheet-header">
        <div className="user-info">
          <div className="user-avatar">
            <FiUser size={24} />
          </div>
          <div className="text-info">
            <h4>{activeRide.userName || "Passenger"}</h4>
            <span>⭐ {activeRide.userRating ? activeRide.userRating.toFixed(1) : "New"}</span>
          </div>
        </div>
        <div className="ride-cost">
          ₹{activeRide.fare}
        </div>
      </div>

      {/* Content hidden when minimized */}
      <div className="sheet-content">
        <div className="ride-actions-row">
          <button className="action-circle-btn" onClick={() => window.open(`tel:${activeRide.userPhone || ''}`)}>
            <FiPhone />
          </button>
          <button className="action-circle-btn primary">
            <FiNavigation />
          </button>
        </div>

        <div className="ride-locations">
          <div className="loc-row">
            <div className="dot green" />
            <div className="loc-text">
              <label>Pickup</label>
              <p>{activeRide.pickupLocation || activeRide.pickupAddress}</p>
            </div>
          </div>
          <div className="line-connector" />
          <div className="loc-row">
            <div className="dot red" />
            <div className="loc-text">
              <label>Drop-off</label>
              <p>{activeRide.dropLocation || activeRide.dropAddress}</p>
            </div>
          </div>
        </div>

        <div className="main-action-area">
          {activeRide.status === "ACCEPTED" && (
            <button className="slide-btn start" onClick={(e) => { e.stopPropagation(); onStartRide(); }}>
              Start Ride
            </button>
          )}

          {activeRide.status === "STARTED" && (
            <button className="slide-btn complete" onClick={(e) => { e.stopPropagation(); onCompleteRide(); }}>
              Complete Ride
            </button>
          )}
        </div>
      </div>
    </div>
  );
}