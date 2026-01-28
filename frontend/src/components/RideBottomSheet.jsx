import { useRef, useState, useEffect } from "react";
import { calculateFare } from "../utils/fareUtils";
import { FiCreditCard } from "react-icons/fi";
import "./css/rideBottomSheet.css";

export default function RideBottomSheet({
  pickupAddress,
  dropAddress,
  routeInfo,
  fare,
  submitting,
  onRequestRide,
  vehicleType,
  setVehicleType,
  paymentMethod,
  setPaymentMethod,
  onOpen,
  onClose,
  onDragStart,
  onDragEnd
}) {
  // 70% of screen height is the max expansion
  const SCREEN_HEIGHT = window.innerHeight;
  const MAX_HEIGHT = SCREEN_HEIGHT * 0.7;

  // Snap Points (Visible amounts)
  const FULL_VISIBLE = MAX_HEIGHT;            // ~70%
  const HALF_VISIBLE = SCREEN_HEIGHT * 0.45;  // ~45%
  const COLLAPSED_VISIBLE = SCREEN_HEIGHT * 0.2; // ~20%

  // Translate Y values (0 = Full Expansion)
  // Translate = MaxHeight - VisibleAmount
  const EXPANDED_Y = 0;
  const HALF_Y = MAX_HEIGHT - HALF_VISIBLE;
  const COLLAPSED_Y = MAX_HEIGHT - COLLAPSED_VISIBLE;

  const [sheetY, setSheetY] = useState(COLLAPSED_Y);
  const [isDragging, setIsDragging] = useState(false);
  const startY = useRef(0);
  const currentY = useRef(0);
  const sheetRef = useRef(null);

  const [priority, setPriority] = useState(false);
  const [promoCode, setPromoCode] = useState("");

  // Drag Logic (Touch & Mouse)
  const handleDragStart = (clientY) => {
    startY.current = clientY;
    currentY.current = sheetY;
    setIsDragging(true);
    if (onDragStart) onDragStart();
  };

  const handleDragMove = (clientY) => {
    if (!isDragging) return;
    const delta = clientY - startY.current;

    const newY = currentY.current + delta;
    // Clamp between Full and Collapsed
    const clampedY = Math.max(EXPANDED_Y, Math.min(newY, COLLAPSED_Y));

    setSheetY(clampedY);
  };

  const handleDragEnd = (clientY) => {
    setIsDragging(false);
    if (onDragEnd) onDragEnd();

    const delta = clientY - startY.current;

    // Quick swiping detection
    const velocityThreshold = 50;

    // Distances
    const distToFull = Math.abs(sheetY - EXPANDED_Y);
    const distToHalf = Math.abs(sheetY - HALF_Y);
    const distToCollapsed = Math.abs(sheetY - COLLAPSED_Y);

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

  // We need to listen to mouse move/up on window to handle dragging outside the handle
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

  // Reset on route load to "expanded"
  useEffect(() => {
    if (routeInfo) {
      setSheetY(HALF_Y);
      if (onOpen) onOpen();
    } else {
      setSheetY(COLLAPSED_Y);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeInfo]);

  const getFinalFare = () => {
    if (!routeInfo) return 0;
    let base = calculateFare(routeInfo.distanceKm, vehicleType);
    if (priority) base *= 1.2; // 20% extra
    return Math.round(base);
  };

  return (
    <div
      ref={sheetRef}
      className="ride-bottom-sheet"
      style={{
        transform: `translateY(${sheetY}px)`,
        transition: isDragging ? 'none' : undefined
      }}
    >
      {/* HANDLE BAR */}
      <div
        className="sheet-handle-bar"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown}
        style={{ cursor: 'grab' }}
      >
        <div className="sheet-handle" />
      </div>

      <div className="sheet-content">
        <h3 className="sheet-title">Ride Details</h3>

        {/* ROUTE VISUALIZATION */}
        <div className="route-card">
          {/* Dashed line connecting dots */}
          <div className="route-line" />

          {/* PICKUP */}
          <div className="route-point">
            <div className="dot-pickup" />
            <div className="address-info">
              <span className="label-xs">Pickup</span>
              <span className="address-text">{pickupAddress || "Select Pickup..."}</span>
            </div>
          </div>

          {/* DROP */}
          <div className="route-point">
            <div className="dot-drop" />
            <div className="address-info">
              <span className="label-xs">Drop-off</span>
              <span className="address-text">{dropAddress || "Select Destination..."}</span>
            </div>
          </div>
        </div>

        {routeInfo && (
          <>
            {/* VEHICLE SELECTION */}
            <div>
              <span className="section-label">Choose Vehicle</span>
              <div className="vehicle-list">
                {["BIKE", "AUTO", "CAR"].map((type) => (
                  <div
                    key={type}
                    className={`vehicle-card ${vehicleType === type ? 'selected' : ''}`}
                    onClick={() => setVehicleType(type)}
                  >
                    <div className="vehicle-icon">
                      {type === "BIKE" && "🛵"}
                      {type === "AUTO" && "🛺"}
                      {type === "CAR" && "🚗"}
                    </div>
                    <span className="vehicle-name">{type}</span>
                    <span className="vehicle-price">
                      ₹{calculateFare(routeInfo.distanceKm, type)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* RIDE OPTIONS */}
            <div>
              <span className="section-label">Ride Options</span>
              <div className="options-row">
                <button
                  className={`option-btn ${!priority ? 'active' : ''}`}
                  onClick={() => setPriority(false)}
                >
                  Standard
                </button>
                <button
                  className={`option-btn ${priority ? 'active' : ''}`}
                  onClick={() => setPriority(true)}
                >
                  ⚡ Priority (+20%)
                </button>
              </div>
            </div>

            {/* PROMO CODE */}
            <div className="input-row">
              <input
                type="text"
                className="sheet-input"
                placeholder="Promo Code"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
              />
              <button className="apply-btn">
                Apply
              </button>
            </div>

            {/* PAYMENT METHOD */}
            <div>
              <span className="section-label">Payment Method</span>
              <div className="flex gap-2 mt-2">
                {["CASH", "WALLET", "UPI"].map((method) => (
                  <button
                    key={method}
                    className={`flex-1 py-3 rounded-xl border font-semibold text-sm transition-all ${paymentMethod === method
                      ? "border-slate-900 bg-slate-900 text-white shadow-md"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    onClick={() => setPaymentMethod(method)}
                  >
                    {method === "CASH" && "💵 Cash"}
                    {method === "WALLET" && "👛 Wallet"}
                    {method === "UPI" && "📱 UPI"}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* FOOTER - STICKY BOTTOM */}
      {routeInfo && (
        <div className="sheet-footer">
          <button
            className="confirm-btn"
            disabled={submitting}
            onClick={() => onRequestRide({ ...routeInfo, fare: getFinalFare(), vehicleType })}
          >
            {submitting ? "Requesting..." : `Confirm Ride • ₹${getFinalFare()}`}
          </button>
        </div>
      )}
    </div>
  );
}