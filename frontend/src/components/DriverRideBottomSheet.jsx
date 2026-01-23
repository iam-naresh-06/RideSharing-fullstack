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

  // --- HEIGHT / DRAG CONSTANTS ---
  const SCREEN_HEIGHT = window.innerHeight;
  const MAX_HEIGHT = SCREEN_HEIGHT * 0.7;

  // Snap Points
  const FULL_VISIBLE = MAX_HEIGHT;
  const HALF_VISIBLE = SCREEN_HEIGHT * 0.45;
  const COLLAPSED_VISIBLE = SCREEN_HEIGHT * 0.2;

  const EXPANDED_Y = 0;
  const HALF_Y = MAX_HEIGHT - HALF_VISIBLE;
  const COLLAPSED_Y = MAX_HEIGHT - COLLAPSED_VISIBLE;

  // States
  const [sheetY, setSheetY] = useState(COLLAPSED_Y);
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);
  const currentY = useRef(0);

  const [showOtpInput, setShowOtpInput] = useState(false);
  const [otp, setOtp] = useState("");

  // Reset to expanded when ride changes or status updates (optional)
  useEffect(() => {
    if (activeRide?.status === "ACCEPTED") {
      setSheetY(HALF_Y); // Start at half height for accepted
    } else {
      setSheetY(EXPANDED_Y); // Active trip, full/expanded
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRide?.id, activeRide?.status]);

  // Drag Logic (Touch & Mouse)
  const handleDragStart = (clientY) => {
    startY.current = clientY;
    currentY.current = sheetY;
    setIsDragging(true);
  };

  const handleDragMove = (clientY) => {
    if (!isDragging) return;
    const delta = clientY - startY.current;

    const newY = currentY.current + delta;
    const clampedY = Math.max(EXPANDED_Y, Math.min(newY, COLLAPSED_Y)); // Clamp

    setSheetY(clampedY);
  };

  const handleDragEnd = (clientY) => {
    setIsDragging(false);

    const delta = clientY - startY.current;
    const velocityThreshold = 50;

    const distToFull = Math.abs(sheetY - EXPANDED_Y);
    const distToHalf = Math.abs(sheetY - HALF_Y);
    const distToCollapsed = Math.abs(sheetY - COLLAPSED_Y);

    if (Math.abs(delta) < 5) {
      // Tap behavior: Toggle between current and nearest opposite
      if (distToCollapsed < 50) setSheetY(HALF_Y);
      else if (distToHalf < 50) setSheetY(EXPANDED_Y);
      else setSheetY(HALF_Y);
      return;
    }

    if (delta < -velocityThreshold) {
      // Swipe Up
      if (Math.abs(sheetY - COLLAPSED_Y) < 100) setSheetY(HALF_Y);
      else setSheetY(EXPANDED_Y);
    } else if (delta > velocityThreshold) {
      // Swipe Down
      if (Math.abs(sheetY - EXPANDED_Y) < 100) setSheetY(HALF_Y);
      else setSheetY(COLLAPSED_Y);
    } else {
      // Snap to nearest
      if (distToFull < distToHalf && distToFull < distToCollapsed) setSheetY(EXPANDED_Y);
      else if (distToHalf < distToFull && distToHalf < distToCollapsed) setSheetY(HALF_Y);
      else setSheetY(COLLAPSED_Y);
    }
  };

  // Touch Handlers
  const onTouchStart = (e) => handleDragStart(e.touches[0].clientY);
  const onTouchMove = (e) => handleDragMove(e.touches[0].clientY);
  const onTouchEnd = (e) => handleDragEnd(e.changedTouches[0].clientY);

  // Mouse Handlers
  const onMouseDown = (e) => handleDragStart(e.clientY);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (isDragging) handleDragMove(e.clientY);
    };
    const onMouseUp = (e) => {
      if (isDragging) handleDragEnd(e.clientY);
    };

    if (isDragging) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDragging, sheetY]);

  if (!activeRide) return null;

  // Calculate transform
  const getTransform = () => {
    return `translateY(${sheetY}px)`;
  }

  return (
    <div
      ref={sheetRef}
      className={`driver-ride-sheet ${isDragging ? 'dragging' : ''}`}
      style={{ transform: getTransform() }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onMouseDown={onMouseDown}
    >
      <div
        className="sheet-handle"
        onClick={() => setSheetY(prev => Math.abs(prev - EXPANDED_Y) < 10 ? COLLAPSED_Y : EXPANDED_Y)}
      >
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
    </div>
  );
}