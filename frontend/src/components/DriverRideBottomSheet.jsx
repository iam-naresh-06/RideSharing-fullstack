import { useRef, useState, useEffect } from "react";
import "./css/driverRideBottomSheet.css";
import { FiNavigation, FiPhone, FiUser } from "react-icons/fi";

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
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState("");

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
      </div>

      {/* FOOTER - STICKY BOTTOM */}
      {!isMinimized && (
        <div className="sheet-footer">
          {activeRide.status === "ACCEPTED" && (
            !showOtpInput ? (
              <button className="slide-btn start" onClick={(e) => { e.stopPropagation(); setShowOtpInput(true); }}>
                Start Ride
              </button>
            ) : (
              <div className="flex gap-2 w-full" onClick={(e) => e.stopPropagation()}>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  className="flex-1 p-3 rounded-xl border border-slate-300 text-center font-bold text-lg tracking-widest text-slate-900"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  autoFocus
                />
                <button
                  className="bg-green-600 text-white px-6 rounded-xl font-bold disabled:opacity-50"
                  disabled={otp.length !== 4}
                  onClick={() => onStartRide(otp)}
                >
                  GO
                </button>
                <button
                  className="bg-slate-200 text-slate-700 px-4 rounded-xl font-bold hover:bg-slate-300"
                  onClick={() => setShowOtpInput(false)}
                >
                  ✕
                </button>
              </div>
            )
          )}

          {activeRide.status === "STARTED" && (
            <button className="slide-btn complete" onClick={(e) => { e.stopPropagation(); onCompleteRide(); }}>
              Complete Ride
            </button>
          )}
        </div>
      )}
    </div>
  );
}